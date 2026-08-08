'use client';

import { useEffect, useState } from 'react';
import { fetchAPI } from '@/lib/api';

export default function RealtimeDashboard() {
  const [data, setData] = useState({ activeVisitors: 0, activeSessions: 0, activePages: [] as any[] });

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    async function loadData() {
      try {
        const sites = await fetchAPI('/sites');
        if (sites && sites.length > 0) {
          const siteId = sites[0].id;
          const rtData = await fetchAPI(`/analytics/realtime/${siteId}`);
          setData(rtData);
        }
      } catch (e) {
        console.error('Failed to load realtime data:', e);
      }
    }

    loadData();
    // Short-polling every 10 seconds
    interval = setInterval(loadData, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className="header-title">Realtime Analytics</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--success)', animation: 'pulse 2s infinite' }}></div>
          <span style={{ color: 'var(--success)', fontWeight: 500 }}>Live</span>
        </div>
      </div>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 20, marginBottom: 40 }}>
        <div className="card" style={{ background: 'linear-gradient(to right bottom, var(--primary), var(--primary-hover))', color: '#fff', border: 'none' }}>
          <div className="metric-label" style={{ color: 'rgba(255,255,255,0.7)' }}>Active Visitors (5m)</div>
          <div className="metric-value">{data.activeVisitors}</div>
        </div>
        <div className="card">
          <div className="metric-label">Active Sessions (5m)</div>
          <div className="metric-value">{data.activeSessions}</div>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 20 }}>Top Active Pages</h3>
        {data.activePages.length === 0 ? (
          <div style={{ color: 'var(--text-muted)' }}>No active pages right now.</div>
        ) : (
          <table style={{ width: '100%', textAlign: 'left', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)', color: 'var(--text-muted)' }}>
                <th style={{ paddingBottom: 10 }}>Page URL</th>
                <th style={{ paddingBottom: 10, width: 100 }}>Active Viewers</th>
              </tr>
            </thead>
            <tbody>
              {data.activePages.map((page, i) => (
                <tr key={i} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '12px 0', fontFamily: 'monospace' }}>{page.url}</td>
                  <td style={{ padding: '12px 0', fontWeight: 600 }}>{page.count}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
