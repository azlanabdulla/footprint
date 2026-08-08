import { NextResponse } from 'next/server';
import { prisma } from '@footprint/db';
import { z } from 'zod';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

const eventSchema = z.object({
  siteId: z.string(),
  name: z.string(),
  url: z.string(),
  referrer: z.string().optional(),
  visitorId: z.string(),
  sessionId: z.string(),
});

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function POST(request: Request) {
  try {
    let body;
    const text = await request.text();
    try {
      body = JSON.parse(text);
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400, headers: corsHeaders });
    }

    // sendBeacon sends an array of events
    const payloads = Array.isArray(body) ? body : [body];

    for (const payload of payloads) {
      const data = eventSchema.parse(payload);
      
      const site = await prisma.site.findUnique({ where: { id: data.siteId } });
      if (!site) continue; 

      await prisma.visitor.upsert({
        where: { id: data.visitorId },
        update: {},
        create: { id: data.visitorId, siteId: site.id },
      });

      await prisma.session.upsert({
        where: { id: data.sessionId },
        update: {},
        create: { id: data.sessionId, siteId: site.id, visitorId: data.visitorId },
      });

      await prisma.event.create({
        data: {
          siteId: site.id,
          visitorId: data.visitorId,
          sessionId: data.sessionId,
          name: data.name,
          url: data.url,
          referrer: data.referrer,
        }
      });
    }

    return NextResponse.json({ success: true }, { headers: corsHeaders });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: 'Invalid payload' }, { status: 400, headers: corsHeaders });
  }
}
