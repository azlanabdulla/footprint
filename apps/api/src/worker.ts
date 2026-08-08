import cron from 'node-cron';
import { prisma } from '@footprint/db';

// Run every hour at the top of the hour
export const startWorker = () => {
  cron.schedule('0 * * * *', async () => {
    console.log('Running hourly data aggregation...');
    
    try {
      // Find all sites
      const sites = await prisma.site.findMany({ select: { id: true } });
      
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      yesterday.setHours(0, 0, 0, 0);

      // We'll aggregate data for 'yesterday'
      // In a real high scale app, you'd probably aggregate hour by hour using a more complex system.
      // This is a simplified daily roll-up.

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

        // Upsert into DailySiteStat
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
      
      console.log('Hourly data aggregation completed.');
    } catch (error) {
      console.error('Error in aggregation worker:', error);
    }
  });
};
