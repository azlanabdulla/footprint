import { NextResponse } from 'next/server';
import { prisma } from '@footprint/db';

// Vercel Cron jobs use this endpoint
export async function GET(request: Request) {
  // Optional: Verify the request is actually coming from Vercel using the CRON_SECRET
  // const authHeader = request.headers.get('authorization');
  // if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
  //   return new Response('Unauthorized', { status: 401 });
  // }

  try {
    const sites = await prisma.site.findMany({ select: { id: true } });
    
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    for (const site of sites) {
      const siteId = site.id;

      const visitors = await prisma.visitor.count({
        where: {
          siteId,
          firstSeenAt: {
            gte: yesterday,
            lt: new Date(yesterday.getTime() + 24 * 60 * 60 * 1000)
          }
        }
      });

      const sessions = await prisma.session.count({
        where: {
          siteId,
          startedAt: {
            gte: yesterday,
            lt: new Date(yesterday.getTime() + 24 * 60 * 60 * 1000)
          }
        }
      });

      const pageViews = await prisma.event.count({
        where: {
          siteId,
          name: 'page_view',
          timestamp: {
            gte: yesterday,
            lt: new Date(yesterday.getTime() + 24 * 60 * 60 * 1000)
          }
        }
      });

      await prisma.dailySiteStat.upsert({
        where: {
          siteId_date: {
            siteId,
            date: yesterday
          }
        },
        update: {
          visitors,
          sessions,
          pageViews,
        },
        create: {
          siteId,
          date: yesterday,
          visitors,
          sessions,
          pageViews,
        }
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Cron Error:', error);
    return NextResponse.json({ error: 'Failed to aggregate data' }, { status: 500 });
  }
}
