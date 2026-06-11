'use client';

import React from 'react';
import { LogOut } from 'lucide-react';

interface LogoutButtonProps {
  style?: React.CSSProperties;
  className?: string;
  variant?: 'nav' | 'sidebar' | 'admin';
}

export default function LogoutButton({ style, className, variant = 'nav' }: LogoutButtonProps) {
  const handleLogout = async () => {
    try {
      const res = await fetch('/api/auth/logout', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        window.location.href = '/';
      }
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  if (variant === 'sidebar') {
    return (
      <button
        onClick={handleLogout}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          padding: '12px 16px',
          borderRadius: 'var(--radius-md)',
          color: '#ef4444',
          background: 'transparent',
          border: '1px solid transparent',
          fontSize: '14px',
          cursor: 'pointer',
          textAlign: 'left',
          width: '100%',
          marginTop: '10px',
          transition: 'all 0.2s ease',
          ...style
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.05)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'transparent';
        }}
      >
        <LogOut size={16} />
        Logout
      </button>
    );
  }

  if (variant === 'admin') {
    return (
      <button
        onClick={handleLogout}
        style={{
          padding: '12px 24px',
          borderRadius: '10px',
          background: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          color: '#ef4444',
          fontWeight: 600,
          cursor: 'pointer',
          fontSize: '14px',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          transition: 'all 0.2s ease',
          ...style
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
        }}
      >
        <LogOut size={14} /> Logout
      </button>
    );
  }

  return (
    <button
      onClick={handleLogout}
      style={{
        padding: '10px 20px',
        borderRadius: 'var(--radius-md)',
        background: 'rgba(239, 68, 68, 0.1)',
        border: '1px solid rgba(239, 68, 68, 0.3)',
        color: '#ef4444',
        fontWeight: 600,
        cursor: 'pointer',
        transition: 'var(--transition)',
        ...style
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.2)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)';
      }}
    >
      Logout
    </button>
  );
}
