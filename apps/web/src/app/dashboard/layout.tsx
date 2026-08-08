'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { fetchAPI } from '@/lib/api';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    fetchAPI('/auth/me', { credentials: 'include' })
      .then(() => setAuthenticated(true))
      .catch(() => router.push('/login'));
  }, [router]);

  if (!authenticated) return null; // Or a loading spinner

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <div style={{ width: 24, height: 24, background: 'var(--primary)', borderRadius: 4 }}></div>
          Footprint
        </div>
        <nav className="sidebar-nav">
          <Link href="/dashboard" className={`nav-item ${pathname === '/dashboard' ? 'active' : ''}`}>
            Overview
          </Link>
          <Link href="/dashboard/realtime" className={`nav-item ${pathname === '/dashboard/realtime' ? 'active' : ''}`}>
            Realtime
          </Link>
          <Link href="/dashboard/settings" className={`nav-item ${pathname === '/dashboard/settings' ? 'active' : ''}`}>
            Settings
          </Link>
          <Link href="/dashboard/privacy" className={`nav-item ${pathname === '/dashboard/privacy' ? 'active' : ''}`}>
            Privacy
          </Link>
        </nav>
        <div style={{ marginTop: 'auto' }}>
          <button onClick={() => {
            fetchAPI('/auth/logout', { method: 'POST', credentials: 'include' }).finally(() => router.push('/login'));
          }} style={{ width: '100%', padding: 10, background: 'transparent', color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: 4, cursor: 'pointer' }}>
            Log Out
          </button>
        </div>
      </aside>
      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
