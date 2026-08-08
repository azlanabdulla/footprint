'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function DemoPage() {
  useEffect(() => {
    // Inject the SDK script dynamically for the demo
    const script = document.createElement('script');
    script.src = '/footprint.js';
    script.setAttribute('data-site-id', 'demo-site-123');
    script.setAttribute('data-endpoint', 'http://localhost:4000/api/v1/events');
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, []);

  return (
    <div>
      <header className="demo-header">
        <div style={{ fontSize: 24, fontWeight: 'bold' }}>Footprint</div>
        <nav className="demo-nav">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/pricing">Pricing</Link>
          <Link href="/dashboard" style={{ color: 'var(--primary)' }}>Login to Dashboard</Link>
        </nav>
      </header>
      
      <main className="demo-hero">
        <h1 style={{ fontSize: 48, fontWeight: 800, marginBottom: 20 }}>Privacy-First Web Analytics</h1>
        <p style={{ fontSize: 20, maxWidth: 600, margin: '0 auto 40px', color: '#555' }}>
          Understand how your website is used, without needing to know who your visitors are.
        </p>
        <div style={{ display: 'flex', gap: 20, justifyContent: 'center' }}>
          <button style={{ background: 'var(--primary)', color: '#fff', padding: '12px 24px', border: 'none', borderRadius: 8, fontSize: 16, cursor: 'pointer' }}>
            Get Started
          </button>
          <button style={{ background: '#fff', color: '#000', border: '1px solid #ddd', padding: '12px 24px', borderRadius: 8, fontSize: 16, cursor: 'pointer' }}>
            View Documentation
          </button>
        </div>
      </main>
    </div>
  );
}
