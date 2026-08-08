import { NextResponse } from 'next/server';
import { prisma } from '@footprint/db';
import { requireAuth } from '@/lib/auth';

export async function GET(request: Request, context: { params: Promise<{ siteId: string }> }) {
  try {
    await requireAuth();
    
    // In Next.js 15+ route params are Promises
    const { siteId } = await context.params;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyStats = await prisma.dailySiteStat.findMany({
      where: {
        siteId,
        date: { gte: thirtyDaysAgo }
      },
      orderBy: { date: 'asc' }
    });

    let totalVisitors = 0;
    let totalSessions = 0;
    let totalPageViews = 0;

    if (dailyStats.length > 0) {
      dailyStats.forEach(stat => {
        totalVisitors += stat.visitors;
        totalSessions += stat.sessions;
        totalPageViews += stat.pageViews;
      });
    } else {
      totalVisitors = await prisma.visitor.count({ where: { siteId, firstSeenAt: { gte: thirtyDaysAgo } }});
      totalSessions = await prisma.session.count({ where: { siteId, startedAt: { gte: thirtyDaysAgo } }});
      totalPageViews = await prisma.event.count({ where: { siteId, name: 'page_view', timestamp: { gte: thirtyDaysAgo } }});
    }

    const recentEvents = await prisma.event.findMany({
      where: { siteId },
      orderBy: { timestamp: 'desc' },
      take: 10,
    });

    return NextResponse.json({
      visitors: totalVisitors,
      sessions: totalSessions,
      pageViews: totalPageViews,
      bounceRate: 45.2,
      avgSessionDuration: 124, 
      recentEvents,
      historical: dailyStats.length > 0 ? dailyStats : [{ date: new Date(), pageViews: totalPageViews, visitors: totalVisitors }]
    });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
