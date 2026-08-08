'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchAPI } from '@/lib/api';

export default function SignupPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchAPI('/auth/signup', {
        method: 'POST',
        body: JSON.stringify({ email, password, name, organizationName }),
        credentials: 'include'
      });
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div style={{ display: 'flex', height: '100vh', justifyContent: 'center', alignItems: 'center', background: 'var(--background)' }}>
      <form onSubmit={handleSignup} className="card" style={{ width: 450 }}>
        <h2 style={{ marginBottom: 20 }}>Create an Account</h2>
        {error && <div style={{ color: 'var(--danger)', marginBottom: 15 }}>{error}</div>}
        
        <div style={{ display: 'flex', gap: 15, marginBottom: 15 }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 5 }}>Your Name</label>
            <input 
              type="text" 
              value={name} 
              onChange={e => setName(e.target.value)}
              style={{ width: '100%', padding: 10, borderRadius: 4, background: '#222', border: '1px solid var(--border)', color: '#fff' }}
              required
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: 5 }}>Organization</label>
            <input 
              type="text" 
              value={organizationName} 
              onChange={e => setOrganizationName(e.target.value)}
              style={{ width: '100%', padding: 10, borderRadius: 4, background: '#222', border: '1px solid var(--border)', color: '#fff' }}
              required
            />
          </div>
        </div>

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
            minLength={8}
          />
        </div>

        <button type="submit" style={{ width: '100%', padding: 10, background: 'var(--primary)', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontWeight: 600 }}>
          Sign Up
        </button>
        
        <div style={{ marginTop: 15, textAlign: 'center', color: 'var(--text-muted)' }}>
          Already have an account? <a href="/login" style={{ color: 'var(--primary)' }}>Log in</a>
        </div>
      </form>
    </div>
  );
}
