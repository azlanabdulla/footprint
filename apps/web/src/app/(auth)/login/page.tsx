'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchAPI('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
        credentials: 'include'
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: 'var(--background)' }}>
      <form onSubmit={handleLogin} className="card" style={{ width: 400 }}>
        <h2 style={{ marginBottom: 20 }}>Login to Footprint</h2>
        {error && <div style={{ color: 'var(--danger)', marginBottom: 15 }}>{error}</div>}
        
        <div style={{ marginBottom: 15 }}>
          <label style={{ display: 'block', marginBottom: 5 }}>Email</label>
          <input 
            type="email" 
            value={email} 
            onChange={e => setEmail(e.target.value)}
            style={{ width: '100%', padding: 10, borderRadius: 4, background: '#222', border: '1px solid var(--border)', color: '#fff' }}
            required
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', marginBottom: 5 }}>Password</label>
          <input 
            type="password" 
            value={password} 
            onChange={e => setPassword(e.target.value)}
            style={{ width: '100%', padding: 10, borderRadius: 4, background: '#222', border: '1px solid var(--border)', color: '#fff' }}
            required
          />
        </div>

        <button type="submit" style={{ width: '100%', padding: 10, background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
          Log In
        </button>
        
        <div style={{ marginTop: 15, textAlign: 'center', color: 'var(--text-muted)' }}>
          Don't have an account? <a href="/signup" style={{ color: 'var(--primary)' }}>Sign up</a>
        </div>
      </form>
    </div>
  );
}
