import React from 'react';
import Link from 'next/link';

export default function Navbar() {
  return (
    <header 
      style={{
        position: 'fixed',
        top: '20px',
        left: '20px',
        right: '20px',
        height: '70px',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 30px',
      }}
      className="glass-panel"
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <div 
          style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '18px',
            color: 'white',
          }}
        >
          ⚡
        </div>
        <Link 
          href="/" 
          style={{ 
            fontSize: '22px', 
            fontWeight: '800', 
            textDecoration: 'none',
            color: 'var(--text-primary)',
          }}
          className="text-gradient"
        >
          WebCraft SaaS
        </Link>
      </div>

      <nav style={{ display: 'flex', gap: '30px', alignItems: 'center' }}>
        <a href="#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Features</a>
        <a href="#templates" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Templates</a>
        <a href="#pricing" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Pricing</a>
        <Link href="/marketplace" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Code Packages</Link>
      </nav>

      <div style={{ display: 'flex', gap: '15px' }}>
        <Link 
          href="/dashboard" 
          style={{
            padding: '10px 20px',
            borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            color: 'white',
            fontWeight: 600,
            textDecoration: 'none',
            border: 'none',
            cursor: 'pointer',
            transition: 'var(--transition)',
            boxShadow: 'var(--shadow-neon)',
          }}
        >
          Go to Dashboard &rarr;
        </Link>
      </div>
    </header>
  );
}
