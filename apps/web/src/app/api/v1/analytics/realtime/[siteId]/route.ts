import { NextResponse } from 'next/server';
import { prisma } from '@footprint/db';
import { requireAuth } from '@/lib/auth';

export async function GET(request: Request, context: { params: Promise<{ siteId: string }> }) {
  try {
    await requireAuth();
    const { siteId } = await context.params;
    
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

    return NextResponse.json({
      activeVisitors: activeVisitors.length,
      activeSessions: activeSessions.length,
      activePages: activePages.map(p => ({ url: p.url, count: p._count.url }))
    });
  } catch (error) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
}
