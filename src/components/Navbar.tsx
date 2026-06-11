'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import MeltingLogo from './MeltingLogo';
import LogoutButton from './LogoutButton';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(1200);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    // Sync viewport width dynamically
    setWindowWidth(window.innerWidth);
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.success && data.user) {
          setIsAuthenticated(true);
        } else {
          setIsAuthenticated(false);
        }
      } catch (e) {
        setIsAuthenticated(false);
      }
    };
    checkAuth();
  }, []);

  const isMobile = windowWidth < 1350;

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
      {/* Brand logo container */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <MeltingLogo size={32} />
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
          Melting Host
        </Link>
      </div>

      {/* Desktop Menu links (Hidden on mobile) */}
      {!isMobile && (
        <nav style={{ display: 'flex', gap: '25px', alignItems: 'center' }}>
          <a href="/#features" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Features</a>
          <a href="/#templates" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Templates</a>
          <Link href="/dashboard/builder" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Website Builder</Link>
          <a href="/#hosting" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Hosting</a>
          <Link href="/domains" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Domains</Link>
          <a href="/#ssl" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>SSL Certificates</a>
          <a href="/#pricing" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Pricing</a>
          <Link href="/marketplace" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Code Packages</Link>
          <Link href="/contact" style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 500, transition: 'var(--transition)' }}>Contact</Link>
        </nav>
      )}

      {/* Desktop Dashboard Actions CTA */}
      {!isMobile && (
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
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
          {isAuthenticated && <LogoutButton />}
        </div>
      )}

      {/* Mobile Hamburger Menu Toggle Trigger */}
      {isMobile && (
        <button
          onClick={() => setIsOpen(!isOpen)}
          style={{
            background: 'transparent',
            border: 'none',
            color: 'white',
            cursor: 'pointer',
            padding: '8px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            outline: 'none'
          }}
        >
          {isOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      )}

      {/* Dropdown Mobile Menu Overlay Slider */}
      {isMobile && isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '80px',
            left: 0,
            right: 0,
            background: 'rgba(10, 11, 22, 0.95)',
            backdropFilter: 'blur(20px)',
            border: '1px solid var(--border-glass)',
            borderRadius: 'var(--radius-md)',
            padding: '30px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: '20px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
            zIndex: 999
          }}
        >
          <a href="/#features" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>Features</a>
          <a href="/#templates" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>Templates</a>
          <Link href="/dashboard/builder" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>Website Builder</Link>
          <a href="/#hosting" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>Hosting</a>
          <Link href="/domains" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>Domains</Link>
          <a href="/#ssl" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>SSL Certificates</a>
          <a href="/#pricing" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>Pricing</a>
          <Link href="/marketplace" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>Code Packages</Link>
          <Link href="/contact" onClick={() => setIsOpen(false)} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600, fontSize: '16px' }}>Contact</Link>
          <Link 
            href="/dashboard" 
            onClick={() => setIsOpen(false)}
            style={{
              padding: '12px',
              borderRadius: 'var(--radius-md)',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              color: 'white',
              fontWeight: 700,
              textDecoration: 'none',
              textAlign: 'center',
              boxShadow: 'var(--shadow-neon)',
              marginTop: '10px'
            }}
          >
            Go to Dashboard &rarr;
          </Link>
          {isAuthenticated && (
            <LogoutButton variant="admin" style={{ width: '100%', justifyContent: 'center', boxSizing: 'border-box' }} />
          )}
        </div>
      )}
    </header>
  );
}
