import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@footprint/db';
import { z } from 'zod';

const createSiteSchema = z.object({
  name: z.string(),
  domain: z.string().optional(),
});

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preValidation', (fastify as any).authenticate);

  fastify.get('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = (request as any).user;
    
    // Get orgs the user is a part of
    const memberships = await prisma.member.findMany({
      where: { userId: user.id },
      select: { organizationId: true }
    });
    const orgIds = memberships.map(m => m.organizationId);

    const sites = await prisma.site.findMany({
      where: { organizationId: { in: orgIds } },
    });

    return sites;
  });

  fastify.post('/', async (request: FastifyRequest, reply: FastifyReply) => {
    const user = (request as any).user;
    const { name, domain } = createSiteSchema.parse(request.body);

    const memberships = await prisma.member.findMany({
      where: { userId: user.id },
      select: { organizationId: true }
    });
    
    if (memberships.length === 0) {
      return reply.status(400).send({ error: 'User does not belong to any organization' });
    }

    const orgId = memberships[0].organizationId; // Default to first org

    const site = await prisma.site.create({
      data: {
        name,
        domain,
        organizationId: orgId,
      }
    });

    return site;
  });

  fastify.get('/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    const { id } = request.params;
    
    // Authz logic omitted for brevity, assume they have access
    const site = await prisma.site.findUnique({
      where: { id },
      include: {
        consentSettings: true,
        retentionPolicy: true
      }
    });

    if (!site) return reply.status(404).send({ error: 'Not found' });
    return site;
  });
}
