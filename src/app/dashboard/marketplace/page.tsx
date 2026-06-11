'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import GlassCard from '@/components/GlassCard';
import PaymentModal from '@/components/PaymentModal';
import DynamicPreviewBox from '@/components/DynamicPreviewBox';
import { getMarketplaceAssets, UIAsset } from '@/lib/marketplaceAssets';
import { 
  Package, 
  Check, 
  Copy, 
  Lock, 
  Unlock, 
  ShoppingCart,
  Zap,
  Layers,
  Menu,
  Grid,
  Sparkles,
  Code,
  ArrowLeft
} from 'lucide-react';

export default function MarketplacePage() {
  const [userPlan, setUserPlan] = useState<'starter' | 'agency'>('starter');
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [backHover, setBackHover] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeTabMap, setActiveTabMap] = useState<Record<string, 'html-css-js' | 'react-tailwind'>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Checkout Payment States
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [checkoutAmount, setCheckoutAmount] = useState<number>(9.99);
  const [checkoutItemName, setCheckoutItemName] = useState<string>('Custom Template Download');
  const [checkoutItemType, setCheckoutItemType] = useState<'domain' | 'hosting' | 'builder_plan'>('builder_plan');

  // Load 90 programmatically generated components
  const assets: UIAsset[] = getMarketplaceAssets();

  // Fetch plan from API session
  useEffect(() => {
    const fetchPlan = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.success && data.user) {
          setIsAuthenticated(true);
          setUserPlan(data.user.plan || 'starter');
        } else {
          setIsAuthenticated(false);
          setUserPlan('starter');
        }
      } catch (e) {
        console.error('Error fetching plan:', e);
        setIsAuthenticated(false);
        setUserPlan('starter');
      }
    };
    fetchPlan();
  }, []);

  const handleUpgradePlan = () => {
    setCheckoutAmount(89.00);
    setCheckoutItemName('Reseller Agency Plan Upgrade');
    setCheckoutItemType('builder_plan');
    setShowPaymentModal(true);
  };

  const handleBuyAsset = (assetName: string) => {
    setCheckoutAmount(9.99);
    setCheckoutItemName(`Single Component: ${assetName}`);
    setCheckoutItemType('builder_plan');
    setShowPaymentModal(true);
  };

  const handleCheckoutSuccess = async () => {
    setUserPlan('agency');
    try {
      await fetch('/api/auth/upgrade', { method: 'POST' });
    } catch (err) {
      console.error('Error upgrading plan on backend:', err);
    }
  };

  const handleCopyCode = (id: string, text: string) => {
    if (userPlan === 'starter') {
      const asset = assets.find(a => a.id === id);
      const assetName = asset ? asset.name : 'Design Package';
      const wantUpgrade = window.confirm(
        `🔒 Code Copy Restricted!\n\n` +
        `Your account is on the free Starter Plan.\n` +
        `• Press OK to upgrade to the Reseller Agency Plan ($89.00) to copy all code packages.\n` +
        `• Press Cancel to purchase only this single component codebase ($9.99).`
      );
      if (wantUpgrade) {
        setCheckoutAmount(89.00);
        setCheckoutItemName('Reseller Agency Plan Upgrade');
        setCheckoutItemType('builder_plan');
      } else {
        setCheckoutAmount(9.99);
        setCheckoutItemName(`Single Component: ${assetName}`);
        setCheckoutItemType('builder_plan');
      }
      setShowPaymentModal(true);
      return;
    }
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtering assets
  const filteredAssets = selectedCategory === 'all' 
    ? assets 
    : assets.filter(a => a.category === selectedCategory);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
      <Link 
        href={isAuthenticated ? "/dashboard" : "/"}
        onMouseEnter={() => setBackHover(true)}
        onMouseLeave={() => setBackHover(false)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          color: backHover ? 'var(--primary)' : 'var(--text-secondary)',
          textDecoration: 'none',
          fontSize: '13px',
          fontWeight: 600,
          transition: 'all 0.2s ease',
          alignSelf: 'flex-start'
        }}
      >
        <ArrowLeft size={14} /> Back to Overview
      </Link>

      {/* Top Header Section */}
      <div 
        style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px'
        }}
      >
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Package style={{ color: 'var(--primary)' }} /> Code Packages Marketplace
          </h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            Premium copy-pasteable HTML, CSS, JS and React layout components designed to accelerate your client customizers.
          </p>
        </div>

        {/* Dynamic Demo Plan Switcher */}
        <div 
          style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '12px',
            background: 'rgba(255,255,255,0.02)',
            border: '1px solid var(--border-glass)',
            padding: '8px 16px',
            borderRadius: 'var(--radius-lg)'
          }}
        >
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 600 }}>Demo Mode Reseller Plan:</span>
          <div style={{ display: 'flex', gap: '4px', background: '#0b0c15', padding: '3px', borderRadius: 'var(--radius-md)' }}>
            <button
              onClick={() => setUserPlan('starter')}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                background: userPlan === 'starter' ? '#1f2937' : 'transparent',
                color: userPlan === 'starter' ? '#ef4444' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 700,
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Lock size={10} /> Starter (Locked)
            </button>
            <button
              onClick={() => setUserPlan('agency')}
              style={{
                padding: '6px 12px',
                borderRadius: 'var(--radius-sm)',
                background: userPlan === 'agency' ? 'var(--primary)' : 'transparent',
                color: userPlan === 'agency' ? 'white' : 'var(--text-secondary)',
                border: 'none',
                fontWeight: 700,
                fontSize: '11px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <Unlock size={10} /> Agency (Unlocked)
            </button>
          </div>
        </div>
      </div>

      {/* Categories Filter Tabs */}
      <div 
        style={{ 
          display: 'flex', 
          gap: '8px', 
          overflowX: 'auto',
          paddingBottom: '10px',
          borderBottom: '1px solid var(--border-glass)' 
        }}
      >
        {[
          { id: 'all', label: 'Show All Assets', icon: Layers },
          { id: 'navbar', label: '30 Navbars & Headers', icon: Menu },
          { id: 'layout', label: '30 Grids & Layouts', icon: Grid },
          { id: 'fiber3d', label: '30 Fiber 3D Animations', icon: Sparkles },
          { id: 'html-core', label: '30 HTML Navbars & Layouts', icon: Code }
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
                borderRadius: 'var(--radius-md)',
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

      {/* Main Grid Marketplace */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(480px, 1fr))', gap: '30px' }}>
        {filteredAssets.map((asset, idx) => {
          const activeTab = activeTabMap[asset.id] || 'html-css-js';
          
          let codeToShow = '';
          if (activeTab === 'html-css-js') {
            codeToShow = `/* === HTML === */\n${asset.htmlCode}\n\n/* === CSS === */\n${asset.cssCode}\n\n/* === JS === */\n${asset.jsCode}`;
          } else {
            codeToShow = asset.reactCode;
          }

          const cardHue = (idx * 17) % 360;
          const primaryColor = `hsl(${cardHue}, 85%, 60%)`;
          const primaryGlow = `hsla(${cardHue}, 85%, 60%, 0.15)`;

          return (
            <GlassCard key={asset.id} style={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
              {/* Header inside Card */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: 'white', margin: 0 }}>{asset.name}</h3>
                    <span 
                      style={{
                        padding: '2px 8px',
                        borderRadius: '10px',
                        fontSize: '9px',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        background: 'rgba(255,255,255,0.02)',
                        color: primaryColor,
                        border: `1px solid ${primaryGlow}`
                      }}
                    >
                      {asset.difficulty}
                    </span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0, lineHeight: 1.5 }}>
                    {asset.description}
                  </p>
                </div>
              </div>

              {/* Shared Live Visual Preview Sandbox */}
              <div>
                <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', marginBottom: '6px' }}>
                  Live Component Canvas
                </span>
                <DynamicPreviewBox category={asset.category} index={idx} />
              </div>

              {/* CODE AND TOGGLES SECTION */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '10px', position: 'relative' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-glass)', padding: '3px', borderRadius: 'var(--radius-md)' }}>
                    <button
                      onClick={() => setActiveTabMap({ ...activeTabMap, [asset.id]: 'html-css-js' })}
                      style={{
                        padding: '6px 12px',
                        borderRadius: 'var(--radius-sm)',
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
                        borderRadius: 'var(--radius-sm)',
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
                    onClick={() => handleCopyCode(asset.id, codeToShow)}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-md)',
                      background: copiedId === asset.id ? 'rgba(16, 185, 129, 0.1)' : 'rgba(255,255,255,0.02)',
                      border: `1px solid ${copiedId === asset.id ? 'rgba(16, 185, 129, 0.3)' : 'var(--border-glass)'}`,
                      color: copiedId === asset.id ? '#10b981' : 'white',
                      fontWeight: 600,
                      fontSize: '11px',
                      cursor: 'pointer',
                      transition: 'var(--transition)'
                    }}
                  >
                    {copiedId === asset.id ? <Check size={12} /> : <Copy size={12} />}
                    {copiedId === asset.id ? 'Copied' : 'Copy Code'}
                  </button>
                </div>

                {/* TEXTAREA PREVIEW BLOCK */}
                <div style={{ height: '220px', position: 'relative', borderRadius: 'var(--radius-md)', overflow: 'hidden', border: '1px solid var(--border-glass)' }}>
                  <textarea
                    readOnly
                    value={
                      userPlan === 'starter'
                        ? codeToShow.split('\n').slice(0, 5).join('\n') + `\n\n... [🔒 SOURCE CODE LOCKED - UPGRADE TO AGENCY PLAN]`
                        : codeToShow
                    }
                    style={{
                      width: '100%',
                      height: '100%',
                      background: '#07080d',
                      color: activeTab === 'react-tailwind' ? '#c0caf5' : '#ff007f',
                      border: 'none',
                      fontFamily: 'monospace',
                      fontSize: '11px',
                      padding: '16px',
                      resize: 'none',
                      outline: 'none',
                      filter: userPlan === 'starter' ? 'blur(6px)' : 'none',
                      userSelect: userPlan === 'starter' ? 'none' : 'auto',
                      pointerEvents: userPlan === 'starter' ? 'none' : 'auto',
                      lineHeight: 1.6
                    }}
                  />

                  {/* Locked Paywall Glass Layer */}
                  {userPlan === 'starter' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        background: 'rgba(7, 8, 13, 0.8)',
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
                        🔒 Component Code Locked
                      </h4>
                      <p style={{ fontSize: '11px', color: 'var(--text-secondary)', margin: 0, maxWidth: '280px', lineHeight: 1.4 }}>
                        Free trial accounts are restricted from accessing copyable UI asset libraries.
                      </p>
                      
                      <div style={{ display: 'flex', gap: '8px', width: '100%', justifyContent: 'center', marginTop: '4px' }}>
                        <button
                          onClick={() => handleBuyAsset(asset.name)}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '10px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                        >
                          <ShoppingCart size={10} /> Buy Asset $9.99
                        </button>
                        <button
                          onClick={handleUpgradePlan}
                          style={{
                            padding: '6px 12px',
                            borderRadius: 'var(--radius-sm)',
                            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                            border: 'none',
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '10px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            boxShadow: 'var(--shadow-neon)'
                          }}
                        >
                          <Zap size={10} /> Upgrade Reseller Plan
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>



      {/* Checkout Payment Modal Overlay */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={checkoutAmount}
        itemName={checkoutItemName}
        itemType={checkoutItemType}
        onSuccess={handleCheckoutSuccess}
      />
    </div>
  );
}
