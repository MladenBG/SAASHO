'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import { useTranslation } from '@/hooks/useTranslation';

export default function HostingPublicPage() {
  const [isLoading, setIsLoading] = useState(true);
  const { t } = useTranslation();

  return (
    <main 
      style={{
        minHeight: '100vh',
        background: '#040508',
        paddingTop: '90px',
        color: '#f8fafc',
        fontFamily: "'Outfit', sans-serif",
        overflow: 'hidden'
      }}
    >
      <title>{`${t('seo.title')} - ${t('navbar.hosting')}`}</title>
      <meta name="description" content={t('seo.description')} />
      <meta name="keywords" content={t('seo.keywords')} />
      <Navbar />

      <div style={{ position: 'relative', width: '100%', height: 'calc(100vh - 90px)' }}>
        {isLoading && (
          <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            background: '#040508',
            zIndex: 10
          }}>
            <div className="spinner" style={{
              width: '50px',
              height: '50px',
              border: '3px solid rgba(6, 182, 212, 0.1)',
              borderTop: '3px solid #06b6d4',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite'
            }} />
            <p style={{ marginTop: '15px', color: 'var(--text-secondary)', fontSize: '14px' }}>
              Loading Melting Host Portal...
            </p>
          </div>
        )}

        <iframe 
          src="/api/proxy-store/" 
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            background: 'white'
          }}
          onLoad={() => setIsLoading(false)}
        />
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}} />
    </main>
  );
}
