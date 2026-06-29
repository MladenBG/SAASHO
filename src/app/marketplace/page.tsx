'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import DynamicPreviewBox from '@/components/DynamicPreviewBox';
import PaymentModal from '@/components/PaymentModal';
import { getMarketplaceAssets, UIAsset } from '@/lib/marketplaceAssets';
import { useTranslation } from '@/hooks/useTranslation';
import { 
  Layers,
  Menu,
  Grid,
  Sparkles,
  Copy,
  Code
} from 'lucide-react';

export default function PublicMarketplacePage() {
  const { t } = useTranslation();
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTabMap, setActiveTabMap] = useState<Record<string, 'html-css-js' | 'react-tailwind'>>({});
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [checkoutAmount, setCheckoutAmount] = useState<number>(9.99);
  const [selectedAssetName, setSelectedAssetName] = useState<string>('');
  const [unlockedAssets, setUnlockedAssets] = useState<string[]>([]);
  const [isUpgraded, setIsUpgraded] = useState<boolean>(false);
  const [checkoutItemName, setCheckoutItemName] = useState<string>('');
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then(res => res.json())
      .then(data => {
        if (data.success && data.user && data.user.role === 'admin') {
          setIsAdmin(true);
        }
      })
      .catch(err => console.error('Error fetching admin status:', err));
  }, []);
  
  // Load 90 distinct premium UI assets
  const assets: UIAsset[] = getMarketplaceAssets();

  // Filtering assets
  const filteredAssets = selectedCategory === 'all' 
    ? assets 
    : assets.filter(a => a.category === selectedCategory);

  const handleActionClick = (assetId: string, assetName: string) => {
    setSelectedAssetName(assetId);
    setCheckoutAmount(9.99);
    setCheckoutItemName(`Single Component: ${assetName}`);
    setShowPaymentModal(true);
  };

  const handleCheckoutSuccess = () => {
    if (selectedAssetName) {
      localStorage.setItem(`purchased_${selectedAssetName}`, 'true');
      setUnlockedAssets(prev => [...prev, selectedAssetName]);
      alert(`🎉 Success! Component unlocked.`);
      setShowPaymentModal(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-dark, #07080d)', color: 'var(--text-primary)', fontFamily: "'Outfit', sans-serif" }}>
      <title>{`${t('seo.title')} - ${t('navbar.codes')}`}</title>
      <meta name="description" content={t('seo.description')} />
      <meta name="keywords" content={t('seo.keywords')} />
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
            🔥 {t('marketplace.badge', 'Premium Design Assets (90 Packages Available)')}
          </span>
          <h1 style={{ fontSize: '46px', fontWeight: 900, color: 'white', margin: '0 0 16px 0', lineHeight: 1.1 }} className="text-gradient">
            {t('marketplace.title', 'UI Components & Web Packages')}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', lineHeight: 1.6, margin: 0 }}>
            {t('marketplace.subtitle', 'Browse and interact with our fully pre-coded, highly animated components. Review real-time previews before unlocking source packages for HTML/Tailwind/JS or Next.js!')}
          </p>
        </div>

        {/* Category filtering tab bar */}
        <div 
          style={{ 
            display: 'flex', 
            justifyContent: 'center',
            gap: '10px', 
            flexWrap: 'wrap',
            paddingBottom: '10px',
            borderBottom: '1px solid var(--border-glass)' 
          }}
        >
          {[
            { id: 'all', key: 'all', label: 'All UI Packages', icon: Layers },
            { id: 'navbar', key: 'navbar', label: '30 Navbars & Headers', icon: Menu },
            { id: 'layout', key: 'layout', label: '30 Grids & Layouts', icon: Grid },
            { id: 'fiber3d', key: 'fiber3d', label: '30 Fiber 3D Animations', icon: Sparkles },
            { id: 'html-core', key: 'html_core', label: '30 HTML Navbars & Layouts', icon: Code }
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
                {t(`marketplace.cat_${cat.key}`, cat.label)}
              </button>
            );
          })}
        </div>

        {/* Asset Catalog Gallery Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(500px, 1fr))', gap: '30px' }}>
          {filteredAssets.map((asset, idx) => {
            const activeTab = activeTabMap[asset.id] || 'html-css-js';
            const sampleCode = activeTab === 'html-css-js' 
              ? `/* === HTML === */\n${asset.htmlCode}\n\n/* === JS === */\n${asset.jsCode}` 
              : asset.reactCode;

            return (
              <GlassCard key={asset.id} style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
                {/* Info Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'white', margin: '0 0 4px 0' }}>{t(`marketplace.asset_${asset.id}_name`, asset.name)}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>
                      {t(`marketplace.asset_${asset.id}_desc`, asset.description)}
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
                    {t(`marketplace.diff_${asset.difficulty.toLowerCase()}`, asset.difficulty)}
                  </span>
                </div>

                {/* Shared Interactive Physics Sandbox Previewer */}
                <div>
                  <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '8px' }}>
                    🟢 {t('marketplace.live_canvas', 'Interactive Live Canvas')}
                  </span>
                  <DynamicPreviewBox category={asset.category} index={parseInt(asset.id.split('-').pop() || '1') - 1} />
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
                        HTML/Tailwind/JS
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
                      onClick={() => {
                        const isUnlocked = isAdmin || (typeof window !== 'undefined' && (localStorage.getItem(`purchased_${asset.id}`) === 'true' || unlockedAssets.includes(asset.id)));
                        if (isUnlocked) {
                          navigator.clipboard.writeText(sampleCode);
                          alert(t('marketplace.copy_success', "Code copied to clipboard successfully!"));
                        } else {
                          handleActionClick(asset.id, asset.name);
                        }
                      }}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 14px',
                        borderRadius: '8px',
                        background: 'rgba(255, 255, 255, 0.02)',
                        border: '1px solid var(--border-glass)',
                        color: 'white',
                        fontWeight: 600,
                        fontSize: '11px',
                        cursor: 'pointer'
                      }}
                    >
                      <Copy size={12} /> {t('marketplace.copy_btn', 'Copy Code')}
                    </button>
                  </div>

                  {/* Code Box */}
                  {(() => {
                    const isUnlocked = isAdmin || (typeof window !== 'undefined' && (localStorage.getItem(`purchased_${asset.id}`) === 'true' || unlockedAssets.includes(asset.id)));
                    return (
                      <div style={{ height: '200px', position: 'relative', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                        <textarea
                          readOnly
                          value={
                            isUnlocked
                              ? sampleCode
                              : sampleCode.split('\n').slice(0, 5).join('\n') + `\n\n... [🔒 ${t('marketplace.locked_textarea', 'PURCHASE TO UNLOCK PRODUCTION CODE')}]`
                          }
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
                            filter: isUnlocked ? 'none' : 'blur(5.5px)',
                            userSelect: isUnlocked ? 'auto' : 'none',
                            pointerEvents: isUnlocked ? 'auto' : 'none',
                            lineHeight: 1.6
                          }}
                        />

                        {/* Locked Paywall Glass Layer */}
                        {!isUnlocked && (
                          <div
                            style={{
                              position: 'absolute',
                              top: 0,
                              left: 0,
                              right: 0,
                              bottom: 0,
                              background: 'rgba(7, 8, 13, 0.85)',
                              backdropFilter: 'blur(8px)',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              justifyContent: 'center',
                              padding: '20px',
                              gap: '12px',
                              zIndex: 10,
                              textAlign: 'center'
                            }}
                          >
                            <h4 style={{ fontSize: '15px', fontWeight: 800, color: 'white', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                              🔒 {t('marketplace.locked_title', 'Component Code Locked')}
                            </h4>
                            <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0, maxWidth: '280px', lineHeight: 1.4 }}>
                              {t('marketplace.locked_desc', 'Purchase this single component codebase to copy and use it.')}
                            </p>
                            <button
                              onClick={() => handleActionClick(asset.id, asset.name)}
                              style={{
                                padding: '6px 14px',
                                borderRadius: 'var(--radius-sm)',
                                background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                                border: 'none',
                                color: 'white',
                                fontWeight: 700,
                                fontSize: '11px',
                                cursor: 'pointer',
                                boxShadow: 'var(--shadow-neon)'
                              }}
                            >
                              {t('marketplace.unlock_btn', 'Unlock Code Package $9.99')}
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </div>
              </GlassCard>
            );
          })}
        </div>
      </main>

      {/* Premium Neomorphic Checkout Modal */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={checkoutAmount}
        itemName={checkoutItemName}
        itemType="builder_plan"
        onSuccess={handleCheckoutSuccess}
      />
    </div>
  );
}
