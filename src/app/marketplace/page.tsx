'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import DynamicPreviewBox from '@/components/DynamicPreviewBox';
import { getMarketplaceAssets, UIAsset } from '@/lib/marketplaceAssets';
import { 
  Layers,
  Menu,
  Grid,
  Sparkles,
  Copy
} from 'lucide-react';

export default function PublicMarketplacePage() {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTabMap, setActiveTabMap] = useState<Record<string, 'html-css-js' | 'react-tailwind'>>({});
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [selectedAssetName, setSelectedAssetName] = useState<string>('');
  
  // Load 90 distinct premium UI assets
  const assets: UIAsset[] = getMarketplaceAssets();

  // Filtering assets
  const filteredAssets = selectedCategory === 'all' 
    ? assets 
    : assets.filter(a => a.category === selectedCategory);

  const handleActionClick = (assetName: string) => {
    setSelectedAssetName(assetName);
    setShowAuthModal(true);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-dark, #07080d)', color: 'var(--text-primary)', fontFamily: "'Outfit', sans-serif" }}>
      {/* Universal landing navigation */}
      <Navbar />

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '140px 20px 80px 20px', display: 'flex', flexDirection: 'column', gap: '40px' }}>
        
        {/* Header Hero Branding */}
        <div style={{ textAlign: 'center', maxWidth: '800px', margin: '0 auto' }}>
          <span 
            style={{ 
              padding: '6px 16px', 
              borderRadius: '20px', 
              background: 'rgba(139, 92, 246, 0.12)', 
              border: '1px solid rgba(139, 92, 246, 0.3)', 
              color: 'var(--primary)',
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              display: 'inline-block',
              marginBottom: '15px'
            }}
          >
            🔥 Premium Design Assets (90 Packages Available)
          </span>
          <h1 style={{ fontSize: '46px', fontWeight: 900, color: 'white', margin: '0 0 16px 0', lineHeight: 1.1 }} className="text-gradient">
            UI Components & Web Packages
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6, margin: 0 }}>
            Browse and interact with our fully pre-coded, highly animated components. Review real-time previews before unlocking source packages for HTML/CSS/JS or Next.js!
          </p>
        </div>

        {/* Category filtering tab bar */}
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: 'center',
            gap: '10px', 
            overflowX: 'auto',
            paddingBottom: '10px',
            borderBottom: '1px solid var(--border-glass)' 
          }}
        >
          {[
            { id: 'all', label: 'All UI Packages', icon: Layers },
            { id: 'navbar', label: '30 Navbars & Headers', icon: Menu },
            { id: 'layout', label: '30 Grids & Layouts', icon: Grid },
            { id: 'fiber3d', label: '30 Fiber 3D Animations', icon: Sparkles }
          ].map(cat => {
            const Icon = cat.icon;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 18px',
                  borderRadius: '30px',
                  background: selectedCategory === cat.id ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(255,255,255,0.02)',
                  border: selectedCategory === cat.id ? 'none' : '1px solid var(--border-glass)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '13px',
                  cursor: 'pointer',
                  transition: 'var(--transition)',
                  whiteSpace: 'nowrap',
                  boxShadow: selectedCategory === cat.id ? 'var(--shadow-neon)' : 'none'
                }}
              >
                <Icon size={14} />
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Asset Catalog Gallery Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(500px, 1fr))', gap: '30px' }}>
          {filteredAssets.map((asset, idx) => {
            const activeTab = activeTabMap[asset.id] || 'html-css-js';
            const sampleCode = activeTab === 'html-css-js' 
              ? `/* === HTML & CSS === */\n${asset.htmlCode}\n${asset.cssCode}` 
              : asset.reactCode;

            return (
              <GlassCard key={asset.id} style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
                {/* Info Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'white', margin: '0 0 4px 0' }}>{asset.name}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>
                      {asset.description}
                    </p>
                  </div>
                  <span 
                    style={{
                      padding: '4px 10px',
                      borderRadius: '30px',
                      fontSize: '10px',
                      fontWeight: 700,
                      background: 'rgba(139, 92, 246, 0.1)',
                      color: 'var(--primary)',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {asset.difficulty}
                  </span>
                </div>

                {/* Shared Interactive Physics Sandbox Previewer */}
                <div>
                  <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                    🟢 Interactive Live Canvas
                  </span>
                  <DynamicPreviewBox category={asset.category} index={idx} />
                </div>

                {/* Blurred Paywall Code Block */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', padding: '3px', borderRadius: '8px' }}>
                      <button
                        onClick={() => setActiveTabMap({ ...activeTabMap, [asset.id]: 'html-css-js' })}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          background: activeTab === 'html-css-js' ? '#1e2030' : 'transparent',
                          color: activeTab === 'html-css-js' ? 'white' : 'var(--text-secondary)',
                          border: 'none',
                          fontWeight: 600,
                          fontSize: '11px',
                          cursor: 'pointer'
                        }}
                      >
                        HTML/CSS/JS
                      </button>
                      <button
                        onClick={() => setActiveTabMap({ ...activeTabMap, [asset.id]: 'react-tailwind' })}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '6px',
                          background: activeTab === 'react-tailwind' ? '#1e2030' : 'transparent',
                          color: activeTab === 'react-tailwind' ? 'white' : 'var(--text-secondary)',
                          border: 'none',
                          fontWeight: 600,
                          fontSize: '11px',
                          cursor: 'pointer'
                        }}
                      >
                        React/Tailwind
                      </button>
                    </div>

                    <button
                      onClick={() => handleActionClick(asset.name)}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 14px',
                        borderRadius: '8px',
                        background: 'rgba(255,255,255,0.02)',
                        border: '1px solid var(--border-glass)',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      <Copy size={12} /> Copy Code
                    </button>
                  </div>

                  {/* Blurred Code Box */}
                  <div style={{ height: '200px', position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                    <textarea
                      readOnly
                      value={`${sampleCode}\n\n... [🔒 SOURCE CODE LOCKED - LOG IN OR REGISTER]`}
                      style={{
                        width: '100%',
                        height: '100%',
                        background: '#07080d',
                        color: '#ff007f',
                        border: 'none',
                        fontFamily: 'monospace',
                        fontSize: '11px',
                        padding: '16px',
                        resize: 'none',
                        outline: 'none',
                        filter: 'blur(5.5px)',
                        userSelect: 'none',
                        pointerEvents: 'none',
                        lineHeight: 1.6
                      }}
                    />

                    {/* Guest Conversion Glass Layer Overlay */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(7, 8, 13, 0.85)',
                        backdropFilter: 'blur(6px)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '24px',
                        gap: '12px',
                        zIndex: 10,
                        textAlign: 'center'
                      }}
                    >
                      <div 
                        style={{
                          width: '45px',
                          height: '45px',
                          borderRadius: '50%',
                          background: 'rgba(139, 92, 246, 0.1)',
                          border: '1px solid rgba(139, 92, 246, 0.3)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '18px',
                          boxShadow: '0 0 15px rgba(139, 92, 246, 0.2)'
                        }}
                      >
                        🔒
                      </div>
                      <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'white', margin: 0 }}>
                        Code Package Locked
                      </h4>
                      <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: 0, maxWidth: '320px', lineHeight: 1.4 }}>
                        Get copy-paste rights and download fully functioning source codes! Sign up or log in to unlock this pack.
                      </p>
                      
                      <div style={{ display: 'flex', gap: '10px', width: '100%', justifyContent: 'center', marginTop: '4px' }}>
                        <Link
                          href="/login"
                          style={{
                            padding: '8px 18px',
                            borderRadius: '8px',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '11px',
                            textDecoration: 'none',
                            transition: 'var(--transition)'
                          }}
                        >
                          Sign In
                        </Link>
                        <Link
                          href="/register"
                          style={{
                            padding: '8px 18px',
                            borderRadius: '8px',
                            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '11px',
                            textDecoration: 'none',
                            boxShadow: 'var(--shadow-neon)',
                            transition: 'var(--transition)'
                          }}
                        >
                          Register Free &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      </main>

      {/* Auth Prompt Modal Overlay */}
      {showAuthModal && (
        <div
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(4, 5, 8, 0.8)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 2000,
            padding: '20px'
          }}
        >
          <div style={{ width: '100%', maxWidth: '440px' }}>
            <GlassCard glow glowColor="purple" style={{ padding: '40px', position: 'relative' }}>
              <button
                onClick={() => setShowAuthModal(false)}
                style={{
                  position: 'absolute',
                  top: '15px',
                  right: '15px',
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-muted)',
                  fontSize: '18px',
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>

              <div style={{ textAlign: 'center', marginBottom: '24px' }}>
                <div 
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '50%',
                    background: 'rgba(139, 92, 246, 0.1)',
                    border: '1px solid rgba(139, 92, 246, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    margin: '0 auto 16px',
                    boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)'
                  }}
                >
                  ⚡
                </div>
                <h3 style={{ fontSize: '22px', fontWeight: 800, color: 'white', margin: '0 0 8px 0' }}>
                  Register / Sign In Required
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                  To download or copy the clean codebase for **"{selectedAssetName}"**, you need to have a registered WebCraft Reseller Account.
                </p>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <Link
                  href="/register"
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    color: 'white',
                    fontWeight: 700,
                    textDecoration: 'none',
                    textAlign: 'center',
                    boxShadow: 'var(--shadow-neon)',
                    display: 'block'
                  }}
                >
                  Create Free Reseller Account
                </Link>
                <Link
                  href="/login"
                  style={{
                    padding: '12px',
                    borderRadius: '10px',
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: 'white',
                    fontWeight: 600,
                    textDecoration: 'none',
                    textAlign: 'center',
                    display: 'block'
                  }}
                >
                  Log In to Existing Profile
                </Link>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
