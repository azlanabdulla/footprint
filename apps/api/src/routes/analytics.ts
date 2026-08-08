import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { prisma } from '@footprint/db';

export default async function (fastify: FastifyInstance) {
  fastify.addHook('preValidation', (fastify as any).authenticate);

  fastify.get('/overview/:siteId', async (request: FastifyRequest<{ Params: { siteId: string } }>, reply: FastifyReply) => {
    const { siteId } = request.params;

    // Get stats from DailySiteStat for the last 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyStats = await prisma.dailySiteStat.findMany({
      where: {
        siteId,
        date: { gte: thirtyDaysAgo }
      },
      orderBy: { date: 'asc' }
    });

    // Fallback to real-time query if no aggregated data yet (useful for fresh installs)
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

    return {
      visitors: totalVisitors,
      sessions: totalSessions,
      pageViews: totalPageViews,
      bounceRate: 45.2, // Mocked until funnel analysis implemented
      avgSessionDuration: 124, 
      recentEvents,
      historical: dailyStats.length > 0 ? dailyStats : [{ date: new Date(), pageViews: totalPageViews, visitors: totalVisitors }]
    };
  });

  fastify.get('/realtime/:siteId', async (request: FastifyRequest<{ Params: { siteId: string } }>, reply: FastifyReply) => {
    const { siteId } = request.params;
    
    // Define "active" as having an event in the last 5 minutes
    const fiveMinsAgo = new Date(Date.now() - 5 * 60 * 1000);

    const activeSessions = await prisma.event.groupBy({
      by: ['sessionId'],
      where: {
        siteId,
        timestamp: { gte: fiveMinsAgo }
      }
    });

    const activeVisitors = await prisma.event.groupBy({
      by: ['visitorId'],
      where: {
        siteId,
        timestamp: { gte: fiveMinsAgo }
      }
    });

    // Get active pages
    const activePages = await prisma.event.groupBy({
      by: ['url'],
      where: {
        siteId,
        name: 'page_view',
        timestamp: { gte: fiveMinsAgo }
      },
      _count: { url: true },
      orderBy: { _count: { url: 'desc' } }
    });

    return {
      activeVisitors: activeVisitors.length,
      activeSessions: activeSessions.length,
      activePages: activePages.map(p => ({ url: p.url, count: p._count.url }))
    };
  });
}
