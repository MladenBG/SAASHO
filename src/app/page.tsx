'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import SupportChatWidget from '@/components/SupportChatWidget';
import PaymentModal from '@/components/PaymentModal';
import TechBackground from '@/components/TechBackground';

export default function LandingPage() {
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [checkoutAmount, setCheckoutAmount] = useState(0);
  const [checkoutItemName, setCheckoutItemName] = useState('');
  const [checkoutItemType, setCheckoutItemType] = useState<'domain' | 'hosting' | 'builder_plan'>('builder_plan');
  const [windowWidth, setWindowWidth] = useState(1200);
  const [sslProducts, setSslProducts] = useState<any[]>([]);
  const [sslSearch, setSslSearch] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [isLoadingSsl, setIsLoadingSsl] = useState(true);
  const [showFullCatalog, setShowFullCatalog] = useState(false);

  React.useEffect(() => {
    setWindowWidth(window.innerWidth);
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    
    const fetchSsl = async () => {
      try {
        const res = await fetch('/api/ssl');
        const data = await res.json();
        if (data.success && data.products) {
          setSslProducts(data.products);
        }
      } catch (err) {
        console.error('Failed to fetch SSL catalog:', err);
      } finally {
        setIsLoadingSsl(false);
      }
    };
    fetchSsl();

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
          ✨ Next-Gen SaaS Builder Platform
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
          Build Websites
        </h1>

        <p 
          style={{
            fontSize: '20px',
            color: 'var(--text-secondary)',
            marginBottom: '40px',
            maxWidth: '700px',
            lineHeight: 1.6,
          }}
        >
          We offer many SSL certificates, hosting plans, domains, and much more!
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
            Launch Builder Platform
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
            Explore Integrations
          </a>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ padding: '80px 20px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '38px', fontWeight: 700, marginBottom: '16px' }}>Enterprise Integrations & Tools</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>Everything you need to launch websites and manage infrastructure.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: windowWidth < 768 ? 'repeat(1, 1fr)' : windowWidth < 992 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: '30px' }}>
          <GlassCard glow glowColor="purple">
            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🎨</div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>Stunning Website Builder</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
              Choose a niche template, adjust themes and styles in real-time, and download or deploy static high-performance code instantly.
            </p>
          </GlassCard>

          <GlassCard glow glowColor="pink">
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
              <div style={{ fontSize: '36px', marginBottom: '15px' }}>🖥️</div>
              <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>Hosting</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '15px', flex: 1 }}>
                Provision virtual servers (Shared or Dedicated) instantly, toggle power status, and monitor virtual machine resources using API-connected dashboard widgets.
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
                CLICK HERE &rarr;
              </a>
            </div>
          </GlassCard>

          <GlassCard glow glowColor="cyan">
            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🔒</div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>Premium SSL Marketplace</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
              Automatically secure your web platforms with commercial CertShield, SwiftCert, ApexSign, and SecureTrust trust seals.
            </p>
          </GlassCard>
        </div>
      </section>

      {/* Niche Templates Section */}
      <section id="templates" style={{ padding: '80px 20px', maxWidth: '1200px', margin: '0 auto', borderTop: '1px solid var(--border-glass)' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '38px', fontWeight: 700, marginBottom: '16px' }}>Built-in Professional Templates</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>Launch instant, fully operational websites tailored to major business niches.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: windowWidth < 992 ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: '20px' }}>
          {[
            { title: 'Hairdresser & Salon', icon: '💇', desc: 'Bookings, portfolios, styling lists, and staff catalogs.', color: 'purple' },
            { title: 'Car Dealership', icon: '🚗', desc: 'Vehicle search grids, leasing deals, specifications.', color: 'cyan' },
            { title: 'Restaurant & Cafe', icon: '🍔', desc: 'Interactive food menus, reservation hooks, schedules.', color: 'pink' },
            { title: 'Developer & Tech Blog', icon: '📝', desc: 'Technical categorizations, newsletters, article posts.', color: 'purple' }
          ].map((tmpl, idx) => (
            <GlassCard key={idx} glow glowColor={tmpl.color as any}>
              <div style={{ fontSize: '32px', marginBottom: '12px' }}>{tmpl.icon}</div>
              <h4 style={{ fontSize: '18px', fontWeight: 600, marginBottom: '8px' }}>{tmpl.title}</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.5 }}>{tmpl.desc}</p>
            </GlassCard>
          ))}
        </div>
      </section>


      {/* SSL Certificates Section */}
      <section id="ssl" style={{ padding: '80px 20px', maxWidth: '1200px', margin: '0 auto', borderTop: '1px solid var(--border-glass)' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <span 
            style={{ 
              padding: '6px 16px', 
              borderRadius: '20px', 
              background: 'rgba(6, 182, 212, 0.12)', 
              border: '1px solid rgba(6, 182, 212, 0.3)', 
              color: 'var(--accent)',
              fontSize: '12px',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              display: 'inline-block',
              marginBottom: '15px'
            }}
          >
            🔒 Premium SSL Reseller Store
          </span>
          <h2 style={{ fontSize: '38px', fontWeight: 700, marginBottom: '16px' }}>SSL Certificates</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '700px', margin: '0 auto' }}>
            Secure your online brand identity. Select from a complete catalog of commercial CertShield, SwiftCert, ApexSign, GlobalTrust, and ExpressSSL trust seals.
          </p>
        </div>

        {/* Featured 6 SSL Tiers Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: windowWidth < 768 ? 'repeat(1, 1fr)' : windowWidth < 992 ? 'repeat(2, 1fr)' : 'repeat(3, 1fr)', gap: '20px', marginBottom: '40px' }}>
          {[
            { id: 66, name: 'SecureTrust Domain SSL', desc: 'Secure a single domain with instant DV trust indicators.', price: 11.00, brand: 'SecureTrust', wildcard: 'no', type: 'DV' },
            { id: 45, name: 'CertShield PositiveSSL', desc: 'The most popular budget DV certificate worldwide.', price: 13.03, brand: 'CertShield', wildcard: 'no', type: 'DV' },
            { id: 67, name: 'SecureTrust Wildcard SSL', desc: 'Secure unlimited subdomains under your main hostname.', price: 70.00, brand: 'SecureTrust', wildcard: 'yes', type: 'DV' },
            { id: 118, name: 'CertShield PositiveSSL EV', desc: 'Green address bar indicators and maximum assurance.', price: 109.98, brand: 'CertShield', wildcard: 'no', type: 'EV' },
            { id: 175, name: 'ApexSign Basic EV SSL', desc: 'Premium enterprise-grade high assurance trust seals.', price: 443.00, brand: 'ApexSign', wildcard: 'no', type: 'EV' },
            { id: 36, name: 'SwiftCert SSL 123', desc: 'Fast, secure, and globally recognized DV trust cert.', price: 52.80, brand: 'SwiftCert', wildcard: 'no', type: 'DV' }
          ].map((p, index) => (
            <GlassCard key={index} glow={true} glowColor={p.type === 'EV' ? 'pink' : p.wildcard === 'yes' ? 'purple' : 'cyan' as any}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <span style={{ 
                  padding: '3px 8px', 
                  borderRadius: '4px', 
                  background: 'rgba(255,255,255,0.03)',
                  color: 'white',
                  fontSize: '11px',
                  fontWeight: 700
                }}>
                  {p.brand}
                </span>
                <span style={{ 
                  color: p.type === 'EV' ? '#10b981' : p.type === 'OV' ? '#06b6d4' : '#9ca3af',
                  fontSize: '12px',
                  fontWeight: 800
                }}>
                  {p.type} {p.wildcard === 'yes' ? 'Wildcard' : ''}
                </span>
              </div>
              <h4 style={{ fontSize: '18px', fontWeight: 700, color: 'white', margin: '0 0 8px 0' }}>{p.name}</h4>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--accent)', marginBottom: '10px' }}>
                ${p.price.toFixed(2)}<span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 400 }}>/yr</span>
              </div>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.5, margin: '0 0 20px 0', minHeight: '60px' }}>
                {p.desc}
              </p>
              <button 
                onClick={() => triggerPayment(p.name, p.price, 'domain')}
                style={{ 
                  display: 'block', 
                  width: '100%', 
                  textAlign: 'center', 
                  padding: '10px', 
                  borderRadius: 'var(--radius-sm)', 
                  background: p.type === 'EV' ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(255,255,255,0.02)', 
                  border: p.type === 'EV' ? 'none' : '1px solid var(--border-glass)', 
                  color: 'white', 
                  fontSize: '13px', 
                  fontWeight: 600, 
                  cursor: 'pointer',
                  transition: 'var(--transition)'
                }}
              >
                Purchase SSL
              </button>
            </GlassCard>
          ))}
        </div>

        {/* Dynamic Full Catalog Expandable Section */}
        <div style={{ textAlign: 'center', marginTop: '30px' }}>
          <button
            onClick={() => setShowFullCatalog(!showFullCatalog)}
            style={{
              padding: '12px 30px',
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid var(--border-glass)',
              borderRadius: 'var(--radius-md)',
              color: 'white',
              fontWeight: 600,
              fontSize: '14px',
              cursor: 'pointer',
              transition: 'var(--transition)'
            }}
          >
            {showFullCatalog ? 'Hide Reseller Catalog ▲' : 'Show All 86 Premium SSL Certificates ▼'}
          </button>
        </div>

        {showFullCatalog && (
          <div style={{ marginTop: '40px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <GlassCard>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
                <div>
                  <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'white' }}>🛡️ Premium SSL Reseller Catalog (86 Products)</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Filter by brand or search for specific domain validation (DV), organization validation (OV), or extended validation (EV) seals.</p>
                </div>
                <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', width: '100%', maxWidth: '600px' }}>
                  <input
                    type="text"
                    placeholder="Search certificate name..."
                    value={sslSearch}
                    onChange={e => setSslSearch(e.target.value)}
                    style={{
                      flex: 1,
                      padding: '10px 14px',
                      background: '#11131f',
                      border: '1px solid var(--border-glass)',
                      color: 'white',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '14px',
                      outline: 'none',
                      minWidth: '200px'
                    }}
                  />
                  <select
                    value={selectedBrand}
                    onChange={e => setSelectedBrand(e.target.value)}
                    style={{
                      padding: '10px 14px',
                      background: '#11131f',
                      border: '1px solid var(--border-glass)',
                      color: 'white',
                      borderRadius: 'var(--radius-md)',
                      fontSize: '14px',
                      outline: 'none'
                    }}
                  >
                    <option value="All">All Brands</option>
                    <option value="SecureTrust">SecureTrust</option>
                    <option value="CertShield">CertShield</option>
                    <option value="ApexSign">ApexSign</option>
                    <option value="SwiftCert">SwiftCert</option>
                    <option value="GlobalTrust">GlobalTrust</option>
                    <option value="ExpressSSL">ExpressSSL</option>
                  </select>
                </div>
              </div>

              {isLoadingSsl ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading live SSL pricing ...
                </div>
              ) : (
                <div style={{ overflowX: 'auto', maxHeight: '450px', overflowY: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '700px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', fontSize: '13px', fontWeight: 600 }}>
                        <th style={{ padding: '12px' }}>Product</th>
                        <th style={{ padding: '12px' }}>Brand</th>
                        <th style={{ padding: '12px' }}>Type</th>
                        <th style={{ padding: '12px' }}>Wildcard</th>
                        <th style={{ padding: '12px' }}>Retail Price</th>
                        <th style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sslProducts
                        .filter(p => {
                          const matchesSearch = p.name.toLowerCase().includes(sslSearch.toLowerCase());
                          const matchesBrand = selectedBrand === 'All' || p.brand === selectedBrand;
                          return matchesSearch && matchesBrand;
                        })
                        .map((p, idx) => (
                          <tr 
                            key={idx} 
                            style={{ 
                              borderBottom: '1px solid rgba(255,255,255,0.03)', 
                              fontSize: '13px', 
                              color: 'white'
                            }}
                          >
                            <td style={{ padding: '12px', fontWeight: 600 }}>{p.name}</td>
                            <td style={{ padding: '12px' }}>
                              <span style={{ 
                                padding: '2px 6px', 
                                borderRadius: '4px', 
                                background: p.brand === 'CertShield' ? 'rgba(139, 92, 246, 0.1)' : p.brand === 'ApexSign' ? 'rgba(6, 182, 212, 0.1)' : 'rgba(236, 72, 153, 0.1)',
                                color: p.brand === 'CertShield' ? 'var(--primary)' : p.brand === 'ApexSign' ? 'var(--accent)' : 'var(--secondary)',
                                fontSize: '10px',
                                fontWeight: 700
                              }}>
                                {p.brand}
                              </span>
                            </td>
                            <td style={{ padding: '12px', fontWeight: 600, color: p.type === 'EV' ? '#10b981' : p.type === 'OV' ? '#06b6d4' : '#9ca3af' }}>{p.type}</td>
                            <td style={{ padding: '12px', color: 'var(--text-secondary)' }}>{p.wildcard === 'yes' ? '✅ Yes' : 'No'}</td>
                            <td style={{ padding: '12px', fontWeight: 700, color: 'var(--accent)' }}>${parseFloat(p.resellerPrice).toFixed(2)}/yr</td>
                            <td style={{ padding: '12px', textAlign: 'right' }}>
                              <button
                                onClick={() => triggerPayment(p.name, parseFloat(p.resellerPrice), 'domain')}
                                style={{
                                  padding: '5px 12px',
                                  background: 'rgba(255,255,255,0.03)',
                                  border: '1px solid var(--border-glass)',
                                  borderRadius: '4px',
                                  color: 'white',
                                  cursor: 'pointer',
                                  fontSize: '11px'
                                }}
                              >
                                Purchase
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              )}
            </GlassCard>
          </div>
        )}
      </section>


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
