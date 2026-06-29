'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import SupportChatWidget from '@/components/SupportChatWidget';
import PaymentModal from '@/components/PaymentModal';
import TechBackground from '@/components/TechBackground';
import { useTranslation } from '@/hooks/useTranslation';

export default function LandingPage() {
  const { t } = useTranslation();
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [checkoutAmount, setCheckoutAmount] = useState(0);
  const [checkoutItemName, setCheckoutItemName] = useState('');
  const [checkoutItemType, setCheckoutItemType] = useState<'domain' | 'hosting' | 'builder_plan'>('builder_plan');
  const [windowWidth, setWindowWidth] = useState(1200);
  React.useEffect(() => {
    setWindowWidth(window.innerWidth);
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const triggerPayment = (name: string, price: number, type: 'domain' | 'hosting' | 'builder_plan') => {
    setCheckoutAmount(price);
    setCheckoutItemName(name);
    setCheckoutItemType(type);
    setShowPaymentModal(true);
  };

  const handleCheckoutSuccess = () => {
    alert(`🎉 Success! Your payment for "${checkoutItemName}" ($${checkoutAmount}) was received. Service provisioned!`);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#07080d', color: '#f3f4f6', fontFamily: "'Outfit', sans-serif", position: 'relative', overflow: 'hidden' }}>
      <TechBackground />
      <Navbar />

      <main>
        {/* Hero Section */}
        <section 
        id="hero" 
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: '80px 20px 120px',
          maxWidth: '900px',
          margin: '0 auto',
          position: 'relative',
        }}
      >
        {/* Glow circles */}
        <div 
          style={{
            position: 'absolute',
            top: '-20px',
            width: '300px',
            height: '300px',
            background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)',
            pointerEvents: 'none',
            zIndex: 0,
          }}
        />

        <div 
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: '50px',
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--border-glass)',
            marginBottom: '30px',
            fontSize: '14px',
            fontWeight: 500,
            color: 'var(--secondary)',
          }}
        >
        </div>

        <h1 
          style={{
            fontSize: '68px',
            fontWeight: 800,
            lineHeight: 1.15,
            marginBottom: '24px',
            letterSpacing: '-1px',
          }}
          className="text-gradient"
        >
          {t('hero.title', 'Build Websites')}
        </h1>

        <p 
          style={{
            fontSize: '20px',
            color: 'var(--text-secondary)',
            marginBottom: '20px',
            maxWidth: '700px',
            lineHeight: 1.6,
          }}
        >
          {t('hero.subtitle', 'We offer many SSL certificates, hosting plans, domains, and much more!')}
        </p>

        <p 
          style={{
            fontSize: '16px',
            color: 'var(--accent)',
            marginBottom: '40px',
            maxWidth: '700px',
            lineHeight: 1.6,
            fontWeight: 500,
            textShadow: '0 0 10px rgba(6, 182, 212, 0.3)'
          }}
        >
          🚀 {t('hero.benefits', 'Our hosting packages include a free website builder, premium WordPress themes, free website migration, and a trial hosting period to get you started risk-free!')}
          <span style={{ display: 'block', marginTop: '10px', color: 'var(--text-primary)', fontWeight: 600 }}>
            📞 {t('hero.support', '24x7 Support!')}
          </span>
        </p>
        <div style={{ display: 'flex', gap: '20px' }}>
          <Link
            href="/dashboard/builder"
            style={{
              padding: '16px 36px',
              borderRadius: 'var(--radius-lg)',
              background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
              color: 'white',
              fontSize: '18px',
              fontWeight: 700,
              textDecoration: 'none',
              transition: 'var(--transition)',
              boxShadow: 'var(--shadow-neon-lg)',
            }}
          >
            {t('hero.btn_launch', 'Launch Builder Platform')}
          </Link>
          <a
            href="#features"
            style={{
              padding: '16px 36px',
              borderRadius: 'var(--radius-lg)',
              background: 'transparent',
              color: 'var(--text-primary)',
              fontSize: '18px',
              fontWeight: 600,
              textDecoration: 'none',
              border: '1px solid var(--border-glass)',
              transition: 'var(--transition)',
            }}
          >
            {t('hero.btn_explore', 'Explore Integrations')}
          </a>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ padding: '80px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '38px', fontWeight: 700, marginBottom: '16px' }}>{t('features.title', 'Enterprise Integrations & Tools')}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>{t('features.subtitle', 'Everything you need to launch websites and manage infrastructure.')}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: windowWidth < 768 ? 'repeat(1, 1fr)' : windowWidth < 992 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: '30px' }}>
          <GlassCard glow glowColor="purple">
            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🎨</div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>{t('features.builder_title', 'Stunning Website Builder')}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
              {t('features.builder_desc', 'Choose a niche template, adjust themes and styles in real-time, and download static high-performance code instantly.')}
            </p>
          </GlassCard>

          <GlassCard glow glowColor="pink">
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ fontSize: '36px', marginBottom: '15px' }}>🖥️</div>
              <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>{t('features.hosting_title', 'Hosting')}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '15px', flex: 1 }}>
                {t('features.hosting_desc', 'Provision virtual servers (Shared or Dedicated) instantly, toggle power status, and monitor virtual machine resources using API-connected dashboard widgets.')}
              </p>
              <a 
                href="/hosting" 
                style={{ 
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '10px 20px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  color: 'white',
                  textDecoration: 'none',
                  fontWeight: 800,
                  fontSize: '13px',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  boxShadow: '0 0 15px rgba(236, 72, 153, 0.5), 0 0 5px rgba(139, 92, 246, 0.5)',
                  transition: 'all 0.3s ease',
                  marginTop: 'auto',
                  textAlign: 'center',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 0 25px rgba(236, 72, 153, 0.8), 0 0 10px rgba(139, 92, 246, 0.8)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 0 15px rgba(236, 72, 153, 0.5), 0 0 5px rgba(139, 92, 246, 0.5)';
                }}
              >
                {t('features.hosting_btn', 'CLICK HERE')} &rarr;
              </a>
            </div>
          </GlassCard>

          <GlassCard glow glowColor="cyan">
            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🔒</div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>{t('features.ssl_title', 'Premium SSL Marketplace')}</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
              {t('features.ssl_desc', 'Automatically secure your web platforms with commercial Certificates.')}
            </p>
          </GlassCard>
        </div>
      </section>

      {/* Niche Templates Section */}
      <section id="templates" style={{ padding: '80px 20px', maxWidth: '1200px', margin: '0 auto', borderTop: '1px solid var(--border-glass)' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '38px', fontWeight: 700, marginBottom: '16px' }}>{t('templates.title', 'Built-in Professional Templates')}</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>{t('templates.subtitle', 'Launch instant, fully operational websites tailored to major business niches.')}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: windowWidth < 992 ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: '20px' }}>
          {[
            { key: 'hair', title: 'Hairdresser & Salon', icon: '💇', desc: 'Bookings, portfolios, styling lists, and staff catalogs.', color: 'purple' },
            { key: 'car', title: 'Car Dealership', icon: '🚗', desc: 'Vehicle search grids, leasing deals, specifications.', color: 'cyan' },
            { key: 'rest', title: 'Restaurant & Cafe', icon: '🍔', desc: 'Interactive food menus, reservation hooks, schedules.', color: 'pink' },
            { key: 'blog', title: 'Developer & Tech Blog', icon: '📝', desc: 'Technical categorizations, newsletters, article posts.', color: 'purple' }
          ].map((tmpl, idx) => (
            <GlassCard key={idx} glow glowColor={tmpl.color as any}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{tmpl.icon}</div>
              <h3 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>{t(`templates.tmpl_${tmpl.key}_title`, tmpl.title)}</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>{t(`templates.tmpl_${tmpl.key}_desc`, tmpl.desc)}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-glass)', padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
        <p>&copy; {new Date().getFullYear()} Melting Host</p>
      </footer>

      {/* Checkout Payment Modal Overlay */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={checkoutAmount}
        itemName={checkoutItemName}
        itemType={checkoutItemType}
        onSuccess={handleCheckoutSuccess}
      />

      {/* Persistent Customer Support Chat Widget */}
      <SupportChatWidget />
    </div>
  );
}
