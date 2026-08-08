import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@footprint/db';
import { z } from 'zod';

const eventSchema = z.object({
  site_id: z.string(),
  visitor_id: z.string(),
  session_id: z.string(),
  event: z.string(),
  page: z.object({
    url: z.string().optional(),
    title: z.string().optional(),
  }).optional(),
  referrer: z.string().optional(),
  properties: z.record(z.any()).optional(),
  timestamp: z.string().optional(),
});

export default async function (fastify: FastifyInstance) {
  fastify.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const data = eventSchema.parse(request.body);

      // Verify site exists (could be cached in Redis in a real scale scenario)
      const site = await prisma.site.findUnique({
        where: { id: data.site_id },
        select: { id: true }
      });

      if (!site) {
        return reply.status(404).send({ error: 'Site not found' });
      }

      // Upsert Visitor
      await prisma.visitor.upsert({
        where: {
          id_siteId: {
            id: data.visitor_id,
            siteId: data.site_id,
          }
        },
        update: {
          lastSeenAt: new Date(),
        },
        create: {
          id: data.visitor_id,
          siteId: data.site_id,
        }
      });

      // Upsert Session
      await prisma.session.upsert({
        where: {
          id_siteId: {
            id: data.session_id,
            siteId: data.site_id,
          }
        },
        update: {
          // If it's the end of session or continuing, you'd update duration here or via a worker
        },
        create: {
          id: data.session_id,
          siteId: data.site_id,
          visitorId: data.visitor_id,
          entryPage: data.page?.url,
          referrer: data.referrer,
        }
      });

      // Insert Event
      const eventTime = data.timestamp ? new Date(data.timestamp) : new Date();
      await prisma.event.create({
        data: {
          visitorId: data.visitor_id,
          sessionId: data.session_id,
          siteId: data.site_id,
          name: data.event,
          url: data.page?.url,
          pageTitle: data.page?.title,
          referrer: data.referrer,
          properties: data.properties || {},
          timestamp: eventTime,
        }
      });

      // For a scalable architecture, we wouldn't await all these DB calls here.
      // We would push to Redis/Kafka and return immediately. But for this MVP, it's direct to Postgres.
      
      return reply.send({ success: true });
    } catch (error) {
      fastify.log.error(error);
      return reply.status(400).send({ error: 'Invalid payload' });
    }
  });
}
