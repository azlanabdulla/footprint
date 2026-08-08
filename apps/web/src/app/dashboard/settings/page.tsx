'use client';

import { useEffect, useState } from 'react';
import { fetchAPI } from '@/lib/api';

export default function SettingsDashboard() {
  const [sites, setSites] = useState<any[]>([]);
  const [newSiteName, setNewSiteName] = useState('');
  const [newSiteDomain, setNewSiteDomain] = useState('');

  useEffect(() => {
    async function loadSites() {
      try {
        const data = await fetchAPI('/sites');
        setSites(data);
      } catch (e) {
        console.error('Failed to load sites', e);
      }
    }
    loadSites();
  }, []);

  const handleCreateSite = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const site = await fetchAPI('/sites', {
        method: 'POST',
        body: JSON.stringify({ name: newSiteName, domain: newSiteDomain })
      });
      setSites([...sites, site]);
      setNewSiteName('');
      setNewSiteDomain('');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div>
      <h1 className="header-title">Settings</h1>
      
      <div className="card" style={{ marginBottom: 40 }}>
        <h3 style={{ marginBottom: 20 }}>Your Websites</h3>
        {sites.length === 0 ? (
          <p style={{ color: 'var(--text-muted)' }}>No websites found.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 15 }}>
            {sites.map(site => (
              <div key={site.id} style={{ padding: 15, background: '#222', borderRadius: 8, border: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 600, fontSize: 16 }}>{site.name}</div>
                <div style={{ color: 'var(--text-muted)', fontSize: 14 }}>{site.domain || 'No domain configured'}</div>
                
                <div style={{ marginTop: 15 }}>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 5 }}>Tracking Snippet:</div>
                  <pre style={{ background: '#000', padding: 10, borderRadius: 4, overflowX: 'auto', fontSize: 12 }}>
{`<script src="https://your-domain.com/footprint.js" data-site-id="${site.id}"></script>`}
                  </pre>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 20 }}>Add New Website</h3>
        <form onSubmit={handleCreateSite} style={{ display: 'flex', gap: 15, alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 5 }}>Site Name</label>
            <input 
              value={newSiteName} onChange={e => setNewSiteName(e.target.value)} required
              style={{ width: '100%', padding: 10, borderRadius: 4, background: '#222', border: '1px solid var(--border)', color: '#fff' }}
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 5 }}>Domain (optional)</label>
            <input 
              value={newSiteDomain} onChange={e => setNewSiteDomain(e.target.value)}
              style={{ width: '100%', padding: 10, borderRadius: 4, background: '#222', border: '1px solid var(--border)', color: '#fff' }}
            />
          </div>
          <button type="submit" style={{ padding: '10px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
            Create
          </button>
        </form>
      </div>
    </div>
  );
}
