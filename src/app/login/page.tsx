'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import GlassCard from '@/components/GlassCard';
import { Shield, Mail, Lock, ArrowRight, Sparkles, AlertCircle, ArrowLeft, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [backHover, setBackHover] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Login failed. Please check credentials.');
      }

      // Successful login
      // Redirect to correct panel depending on role!
      if (data.user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      style={{
        minHeight: '100vh',
        background: '#040508',
        backgroundImage: 'radial-gradient(circle at 50% 30%, rgba(139, 92, 246, 0.1) 0%, transparent 50%), radial-gradient(circle at 10% 80%, rgba(236, 72, 153, 0.05) 0%, transparent 40%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px',
        fontFamily: "'Outfit', sans-serif",
        position: 'relative'
      }}
    >
      {/* Absolute Back Button */}
      <Link 
        href="/"
        onMouseEnter={() => setBackHover(true)}
        onMouseLeave={() => setBackHover(false)}
        style={{
          position: 'absolute',
          top: '30px',
          left: '30px',
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          color: backHover ? 'white' : 'var(--text-secondary)',
          textDecoration: 'none',
          fontSize: '14px',
          fontWeight: 600,
          padding: '8px 16px',
          borderRadius: '20px',
          background: backHover ? 'rgba(255, 255, 255, 0.06)' : 'rgba(255, 255, 255, 0.02)',
          border: '1px solid var(--border-glass)',
          boxShadow: backHover ? 'var(--shadow-neon-sm)' : 'none',
          transition: 'all 0.2s ease'
        }}
      >
        <ArrowLeft size={16} /> Back to Home
      </Link>

      <div style={{ width: '100%', maxWidth: '420px', display: 'flex', flexDirection: 'column', gap: '30px' }}>
        
        {/* Header Branding */}
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
          <div 
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-neon-lg)',
              color: 'white',
              fontSize: '24px',
            }}
          >
            ⚡
          </div>
          <div>
            <h1 style={{ fontSize: '28px', fontWeight: 800, color: 'white', margin: 0, letterSpacing: '-0.5px' }}>
              Welcome to Melting Host
            </h1>
            <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>
              Sign in to manage your reseller command console
            </p>
          </div>
        </div>

        {/* Login Card */}
        <GlassCard style={{ padding: '35px' }} glow glowColor="purple">
          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Error banner */}
            {error && (
              <div 
                style={{
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-md)',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.2)',
                  color: '#ef4444',
                  fontSize: '13px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  animation: 'fadeIn 0.2s ease-out'
                }}
              >
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Email Field */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Email Address</label>
              <div style={{ position: 'relative' }}>
                <Mail 
                  size={16} 
                  style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} 
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  autoComplete="new-email"
                  style={{
                    width: '100%',
                    padding: '10px 16px 10px 40px',
                    background: '#07080f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'var(--transition)'
                  }}
                  className="auth-input"
                />
              </div>
            </div>

            {/* Password Field */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Password</label>
              <div style={{ position: 'relative' }}>
                <Lock 
                  size={16} 
                  style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-muted)' }} 
                />
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoComplete="new-password"
                  style={{
                    width: '100%',
                    padding: '10px 40px 10px 40px',
                    background: '#07080f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '14px',
                    outline: 'none',
                    transition: 'var(--transition)'
                  }}
                  className="auth-input"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: 'absolute',
                    right: '12px',
                    top: '12px',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0
                  }}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLoading}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: 'var(--radius-md)',
                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                color: 'white',
                border: 'none',
                fontWeight: 700,
                fontSize: '15px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                transition: 'var(--transition)',
                boxShadow: 'var(--shadow-neon)',
                marginTop: '10px'
              }}
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
              {!isLoading && <ArrowRight size={16} />}
            </button>
          </form>
        </GlassCard>

        {/* Register Redirect footer */}
        <p style={{ textAlign: 'center', color: 'var(--text-secondary)', fontSize: '14px' }}>
          Don't have an reseller agency account?{' '}
          <Link href="/register" style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none' }}>
            Register here &rarr;
          </Link>
        </p>

      </div>
    </div>
  );
}
