'use client';

import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { fetchAPI } from '@/lib/api';

const mockData = [
  { name: 'Mon', visitors: 4000, pageViews: 2400 },
  { name: 'Tue', visitors: 3000, pageViews: 1398 },
  { name: 'Wed', visitors: 2000, pageViews: 9800 },
  { name: 'Thu', visitors: 2780, pageViews: 3908 },
  { name: 'Fri', visitors: 1890, pageViews: 4800 },
  { name: 'Sat', visitors: 2390, pageViews: 3800 },
  { name: 'Sun', visitors: 3490, pageViews: 4300 },
];

export default function DashboardOverview() {
  const [stats, setStats] = useState({ visitors: 0, sessions: 0, pageViews: 0, bounceRate: 0, avgSessionDuration: 0 });
  const [chartData, setChartData] = useState<{name: string, visitors: number, pageViews: number}[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        // Fetch sites first to get the active siteId
        const sites = await fetchAPI('/sites');
        if (sites && sites.length > 0) {
          const siteId = sites[0].id;
          const data = await fetchAPI(`/analytics/overview/${siteId}`);
          
          setStats({
            visitors: data.visitors,
            sessions: data.sessions,
            pageViews: data.pageViews,
            bounceRate: data.bounceRate,
            avgSessionDuration: data.avgSessionDuration
          });

          // Map historical data for chart
          const formattedHistorical = data.historical.map((d: any) => ({
            name: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
            visitors: d.visitors,
            pageViews: d.pageViews,
          }));
          setChartData(formattedHistorical);
        }
      } catch (e) {
        console.error('Failed to load dashboard data:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) return <div style={{ padding: 40 }}>Loading analytics...</div>;

  return (
    <div>
      <h1 className="header-title">Overview</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 40 }}>
        <div className="card">
          <div className="metric-label">Total Visitors</div>
          <div className="metric-value">{stats.visitors.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="metric-label">Total Sessions</div>
          <div className="metric-value">{stats.sessions.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="metric-label">Page Views</div>
          <div className="metric-value">{stats.pageViews.toLocaleString()}</div>
        </div>
        <div className="card">
          <div className="metric-label">Bounce Rate</div>
          <div className="metric-value">{stats.bounceRate}%</div>
        </div>
      </div>

      <div className="card" style={{ height: 400 }}>
        <h3 style={{ marginBottom: 20 }}>Traffic Overview</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
            <XAxis dataKey="name" stroke="#888" />
            <YAxis stroke="#888" />
            <Tooltip contentStyle={{ backgroundColor: '#111', border: '1px solid #333' }} />
            <Bar dataKey="pageViews" fill="var(--primary)" radius={[4, 4, 0, 0]} />
            <Bar dataKey="visitors" fill="var(--success)" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
