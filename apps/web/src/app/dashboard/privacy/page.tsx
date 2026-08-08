'use client';

export default function PrivacyDashboard() {
  return (
    <div>
      <h1 className="header-title">Privacy Center</h1>
      
      <div className="card" style={{ marginBottom: 40 }}>
        <h3 style={{ marginBottom: 20 }}>Data Collection Transparency</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: 15 }}>
          Footprint is designed to be fully GDPR and CCPA compliant by requiring explicit consent before any data collection begins.
        </p>
        <ul style={{ listStylePosition: 'inside', color: 'var(--text-muted)', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <li>No tracking cookies are set without consent.</li>
          <li>IP addresses are dropped immediately after coarse region extraction (server-side).</li>
          <li>Device fingerprints are never collected.</li>
          <li>Cross-site tracking is completely disabled by architecture.</li>
        </ul>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: 20 }}>Data Retention Policy</h3>
        <div style={{ display: 'flex', gap: 20, alignItems: 'center' }}>
          <select style={{ padding: 10, borderRadius: 4, background: '#222', border: '1px solid var(--border)', color: '#fff', width: 200 }}>
            <option value="30">30 Days</option>
            <option value="90">90 Days (Default)</option>
            <option value="180">180 Days</option>
            <option value="365">1 Year</option>
          </select>
          <button style={{ padding: '10px 20px', background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
            Save Policy
          </button>
        </div>
        <p style={{ color: 'var(--text-muted)', marginTop: 15, fontSize: 14 }}>
          Raw events older than the retention period are permanently deleted. Aggregated statistical data is kept indefinitely for historical charts.
        </p>
      </div>
    </div>
  );
}
