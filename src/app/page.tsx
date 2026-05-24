import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import SupportChatWidget from '@/components/SupportChatWidget';

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100vh', paddingTop: '110px', position: 'relative' }}>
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
          Build & Resell Premium Websites in Minutes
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
          Fully integrated SaaS: Create high-speed websites for hair salons, car dealerships, restaurants, and blogs. Bundled with domain registration, free Let's Encrypt SSL certificates, and Nebula & Vortex reseller VPS hosting!
        </p>

        <div style={{ display: 'flex', gap: '20px' }}>
          <Link
            href="/dashboard"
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px' }}>
          <GlassCard glow glowColor="purple">
            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🎨</div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>Stunning Website Builder</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
              Choose a niche template, adjust themes and styles in real-time, and download or deploy static high-performance code instantly.
            </p>
          </GlassCard>

          <GlassCard glow glowColor="pink">
            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🖥️</div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>Nebula & Vortex VPS Reseller</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
              Provision virtual servers, restart instances, and query statuses directly via built-in developer cloud management modules.
            </p>
          </GlassCard>

          <GlassCard glow glowColor="cyan">
            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🔒</div>
            <h3 style={{ fontSize: '20px', fontWeight: 600, marginBottom: '12px' }}>Domain & Auto SSL Marketplace</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6 }}>
              Register `.com`, `.net`, `.org` domains and automatically provision free Let's Encrypt certificates to protect customer projects.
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

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px' }}>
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

      {/* Interactive Pricing Section */}
      <section id="pricing" style={{ padding: '80px 20px', maxWidth: '1000px', margin: '0 auto', borderTop: '1px solid var(--border-glass)' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <h2 style={{ fontSize: '38px', fontWeight: 700, marginBottom: '16px' }}>Transparent, Flexible Pricing</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px' }}>Scale your SaaS agency matching your client growth goals.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '40px' }}>
          <GlassCard>
            <span style={{ color: 'var(--text-muted)', fontSize: '14px', fontWeight: 600, textTransform: 'uppercase' }}>Starter Reseller</span>
            <h3 style={{ fontSize: '42px', fontWeight: 800, margin: '15px 0' }}>$29<span style={{ fontSize: '16px', fontWeight: 400, color: 'var(--text-secondary)' }}>/month</span></h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '30px' }}>Perfect for individual freelancers starting their agency.</p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px', color: 'var(--text-secondary)' }}>
              <li>✅ Build up to 5 Active Sites</li>
              <li>✅ Nebula / Vortex Mock Connectors</li>
              <li>✅ 1 Domain Name Reseller Hook</li>
              <li>✅ Auto Let's Encrypt Integration</li>
            </ul>
            <Link href="/dashboard" style={{ display: 'block', textAlign: 'center', padding: '12px', borderRadius: 'var(--radius-md)', background: 'var(--primary)', color: 'white', fontWeight: 600, textDecoration: 'none' }}>Get Started</Link>
          </GlassCard>

          <GlassCard glow glowColor="pink">
            <span style={{ color: 'var(--secondary)', fontSize: '14px', fontWeight: 600, textTransform: 'uppercase' }}>Agency Premium</span>
            <h3 style={{ fontSize: '42px', fontWeight: 800, margin: '15px 0' }}>$89<span style={{ fontSize: '16px', fontWeight: 400, color: 'var(--text-secondary)' }}>/month</span></h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '15px', marginBottom: '30px' }}>Best for fully fledged agencies looking to automate VPS reseller flows.</p>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '40px', color: 'var(--text-secondary)' }}>
              <li>✅ Unlimited Active Sites</li>
              <li>✅ Live Nebula & Vortex API Keys</li>
              <li>✅ Whitelabel Hosting Dashboard</li>
              <li>✅ Free Dedicated SSL Renewals</li>
            </ul>
            <Link href="/dashboard" style={{ display: 'block', textAlign: 'center', padding: '12px', borderRadius: 'var(--radius-md)', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', color: 'white', fontWeight: 600, textDecoration: 'none' }}>Go Pro &rarr;</Link>
          </GlassCard>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-glass)', padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
        <p>&copy; {new Date().getFullYear()} WebCraft SaaS Builder Platform. Powered by Next.js & PostgreSQL.</p>
      </footer>

      {/* Persistent Customer Support Chat Widget */}
      <SupportChatWidget />
    </div>
  );
}
