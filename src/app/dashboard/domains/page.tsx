'use client';

import React, { useState, useEffect } from 'react';
import GlassCard from '@/components/GlassCard';
import { searchDomain, registerDomainAndIssueSSL, DomainSearchInfo } from '@/lib/ssl';
import { Globe, Search, ShieldCheck, Lock, RefreshCw } from 'lucide-react';

export default function DomainsAndSslPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<DomainSearchInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isRegistering, setIsRegistering] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);

  // Active domains list state
  const [activeDomains, setActiveDomains] = useState<any[]>([]);

  // GoGetSSL States
  const [sslProducts, setSslProducts] = useState<any[]>([
    { id: '66', name: 'SecureTrust Domain SSL', brand: 'SecureTrust', wildcard: 'no', type: 'DV', resellerPrice: '14.99' },
    { id: '67', name: 'SecureTrust Wildcard SSL', brand: 'SecureTrust', wildcard: 'yes', type: 'DV', resellerPrice: '89.99' },
    { id: '68', name: 'SecureTrust Multi-Domain SSL', brand: 'SecureTrust', wildcard: 'no', type: 'DV', resellerPrice: '29.99' },
    { id: '139', name: 'SecureTrust Multi-Domain Wildcard SSL', brand: 'SecureTrust', wildcard: 'yes', type: 'DV', resellerPrice: '159.99' },
    { id: '45', name: 'CertShield PositiveSSL', brand: 'CertShield', wildcard: 'no', type: 'DV', resellerPrice: '19.99' },
    { id: '46', name: 'CertShield PositiveSSL Wildcard', brand: 'CertShield', wildcard: 'yes', type: 'DV', resellerPrice: '119.99' },
    { id: '77', name: 'CertShield PositiveSSL Multi-Domain', brand: 'CertShield', wildcard: 'no', type: 'DV', resellerPrice: '34.99' },
    { id: '99', name: 'CertShield PositiveSSL Multi-Domain Wildcard', brand: 'CertShield', wildcard: 'yes', type: 'DV', resellerPrice: '219.99' },
    { id: '118', name: 'CertShield PositiveSSL EV', brand: 'CertShield', wildcard: 'no', type: 'EV', resellerPrice: '149.99' },
    { id: '119', name: 'CertShield PositiveSSL EV MDC', brand: 'CertShield', wildcard: 'no', type: 'EV', resellerPrice: '229.99' },
    { id: '82', name: 'CertShield SSL Certificate', brand: 'CertShield', wildcard: 'no', type: 'OV', resellerPrice: '24.99' },
    { id: '105', name: 'CertShield SSL Wildcard', brand: 'CertShield', wildcard: 'yes', type: 'OV', resellerPrice: '149.99' },
    { id: '85', name: 'CertShield SSL UCC DV', brand: 'CertShield', wildcard: 'no', type: 'DV', resellerPrice: '44.99' },
    { id: '53', name: 'CertShield SSL UCC OV', brand: 'CertShield', wildcard: 'no', type: 'OV', resellerPrice: '169.99' },
    { id: '120', name: 'CertShield UCC DV Wildcard SSL', brand: 'CertShield', wildcard: 'yes', type: 'DV', resellerPrice: '189.99' },
    { id: '128', name: 'CertShield UCC OV Wildcard SSL', brand: 'CertShield', wildcard: 'yes', type: 'OV', resellerPrice: '279.99' },
    { id: '134', name: 'SecureTrust BusinessTrust', brand: 'SecureTrust', wildcard: 'no', type: 'OV', resellerPrice: '49.99' },
    { id: '132', name: 'SecureTrust BusinessTrust EV', brand: 'SecureTrust', wildcard: 'no', type: 'EV', resellerPrice: '99.99' },
    { id: '135', name: 'SecureTrust BusinessTrust Wildcard', brand: 'SecureTrust', wildcard: 'yes', type: 'OV', resellerPrice: '159.99' },
    { id: '136', name: 'SecureTrust BusinessTrust SAN', brand: 'SecureTrust', wildcard: 'no', type: 'OV', resellerPrice: '109.99' },
    { id: '133', name: 'SecureTrust BusinessTrust EV SAN', brand: 'SecureTrust', wildcard: 'no', type: 'EV', resellerPrice: '189.99' },
    { id: '36', name: 'SwiftCert SSL 123', brand: 'SwiftCert', wildcard: 'no', type: 'DV', resellerPrice: '39.99' },
    { id: '111', name: 'SwiftCert SSL 123 Wildcard', brand: 'SwiftCert', wildcard: 'yes', type: 'DV', resellerPrice: '129.99' },
    { id: '35', name: 'SwiftCert Web Server SSL', brand: 'SwiftCert', wildcard: 'no', type: 'OV', resellerPrice: '69.99' },
    { id: '37', name: 'SwiftCert Web Server EV', brand: 'SwiftCert', wildcard: 'no', type: 'EV', resellerPrice: '199.99' },
    { id: '38', name: 'SwiftCert Wildcard SSL Certificate', brand: 'SwiftCert', wildcard: 'yes', type: 'OV', resellerPrice: '169.99' },
    { id: '173', name: 'ApexSign Basic OV', brand: 'ApexSign', wildcard: 'no', type: 'OV', resellerPrice: '249.99' },
    { id: '175', name: 'ApexSign Basic EV SSL', brand: 'ApexSign', wildcard: 'no', type: 'EV', resellerPrice: '459.99' },
    { id: '180', name: 'ApexSign Multi-Domain SSL', brand: 'ApexSign', wildcard: 'no', type: 'OV', resellerPrice: '299.99' },
    { id: '182', name: 'ApexSign EV Multi-Domain', brand: 'ApexSign', wildcard: 'no', type: 'EV', resellerPrice: '569.99' }
  ]);
  const [selectedSslDomain, setSelectedSslDomain] = useState('');
  const [selectedSslProduct, setSelectedSslProduct] = useState('66');
  const [dcvMethod, setDcvMethod] = useState('dns');
  const [approverEmail, setApproverEmail] = useState('admin@yourdomain.com');
  const [isOrderingSsl, setIsOrderingSsl] = useState(false);
  const [sslOrderResult, setSslOrderResult] = useState<any>(null);
  const [sslSearchQuery, setSslSearchQuery] = useState('');

  useEffect(() => {
    const checkAuthAndLoad = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (!data.success || !data.user) {
          window.location.href = '/login';
          return;
        }
        setIsAuthenticated(true);
      } catch (authErr) {
        console.error('Authentication check failed:', authErr);
        window.location.href = '/login';
        return;
      }

      // Fetch domains from backend PostgreSQL API
      try {
        const domRes = await fetch('/api/domains');
        const domData = await domRes.json();
        if (domData.success && domData.domains && domData.domains.length > 0) {
          setActiveDomains(domData.domains);
          setSelectedSslDomain(domData.domains[0].domain_name || domData.domains[0].name);
        } else if (activeDomains.length > 0) {
          setSelectedSslDomain(activeDomains[0].domain_name);
        }
      } catch (domErr) {
        console.error('Failed to load domains in background:', domErr);
      }

      // Fetch SSL products from backend GoGetSSL reseller API
      try {
        const sslRes = await fetch('/api/ssl');
        const sslData = await sslRes.json();
        if (sslData.success && sslData.products && sslData.products.length > 0) {
          setSslProducts(sslData.products);
          setSelectedSslProduct(sslData.products[0].id);
        }
      } catch (sslErr) {
        console.error('Failed to load SSL products in background:', sslErr);
      }
    };
    checkAuthAndLoad();
  }, []);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    // Simulate domain provider network lookup delay
    setTimeout(async () => {
      const results = await searchDomain(searchQuery);
      setSearchResults(results);
      setIsSearching(false);
    }, 800);
  };

  const handleRegister = async (domainName: string) => {
    setIsRegistering(domainName);
    
    // Provision domain + GoGetSSL Domain SSL certificate
    const result = await registerDomainAndIssueSSL(domainName);
    
    if (result.success) {
      let isManual = true;
      try {
        // Save domain registration to PostgreSQL database via API
        const dbRes = await fetch('/api/domains', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            domain_name: domainName,
            ssl_status: result.sslStatus
          })
        });
        const dbData = await dbRes.json();
        
        if (dbData.success) {
          setActiveDomains([dbData.domain, ...activeDomains]);
          isManual = dbData.domain.status === 'pending_manual';
        } else {
          // Fallback to local state if database fails
          const newDomain = {
            id: activeDomains.length + 1,
            domain_name: domainName,
            ssl_status: result.sslStatus,
            ssl_expiry: result.expiry,
            registration_date: new Date().toISOString(),
            status: 'pending_manual'
          } as any;
          setActiveDomains([newDomain, ...activeDomains]);
        }
      } catch (dbErr) {
        console.error('Database register domain error:', dbErr);
        // Fallback
        const newDomain = {
          id: activeDomains.length + 1,
          domain_name: domainName,
          ssl_status: result.sslStatus,
          ssl_expiry: result.expiry,
          registration_date: new Date().toISOString(),
          status: 'pending_manual'
        } as any;
        setActiveDomains([newDomain, ...activeDomains]);
      }
      
      // Remove registered domain from search results
      setSearchResults(searchResults.filter(r => r.domain !== domainName));
      if (isManual) {
        alert(`Success! Your request to register the domain "${domainName}" has been received. Your domain will be ready in a few hours.`);
      } else {
        alert(`Success! "${domainName}" domain has been registered! You can now order a SecureTrust certificate for it below.`);
      }
    }

    setIsRegistering(null);
  };

  const handleOrderSsl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSslDomain) {
      alert('Please select a registered domain first.');
      return;
    }
    setIsOrderingSsl(true);
    setSslOrderResult(null);

    try {
      const res = await fetch('/api/ssl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: selectedSslDomain,
          productId: selectedSslProduct,
          dcvMethod,
          approverEmail
        })
      });
      const data = await res.json();
      if (data.success) {
        setSslOrderResult(data.order);
        alert(`🎉 SSL Certificate Order placed successfully! Your SSL certificate will be ready in a few hours.`);
      } else {
        alert(`SSL Order Error: ${data.error || 'Unknown error'}`);
      }
    } catch (err: any) {
      alert(`Network Error: ${err.message}`);
    } finally {
      setIsOrderingSsl(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div>
        <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>Domains & SSL Manager</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Register custom domains for clients and purchase commercial SecureTrust trust certificates.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
        {/* Left Side: Domain Registration / Marketplace Search */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <GlassCard>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '16px' }}>Domain Marketplace Search</h3>
            <form onSubmit={handleSearch} style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
              <div style={{ flex: 1, position: 'relative' }}>
                <input
                  type="text"
                  placeholder="search-your-dream-domain..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px 16px 12px 42px',
                    background: '#11131f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '15px',
                    outline: 'none',
                    transition: 'var(--transition)'
                  }}
                />
                <Search size={18} style={{ position: 'absolute', left: '15px', top: '15px', color: 'var(--text-muted)' }} />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                style={{
                  padding: '0 24px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  border: 'none',
                  color: 'white',
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {isSearching ? <RefreshCw size={16} className="animate-spin" /> : 'Search'}
              </button>
            </form>

            {/* Results Grid */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {searchResults.map((res, i) => (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '14px 18px',
                    background: 'rgba(255,255,255,0.01)',
                    border: '1px solid var(--border-glass)',
                    borderRadius: 'var(--radius-md)'
                  }}
                >
                  <div>
                    <strong style={{ color: 'white', fontSize: '15px' }}>{res.domain}</strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                      <Lock size={12} style={{ color: 'var(--accent)' }} /> Add a reseller Premium SSL certificate
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <span style={{ fontSize: '18px', fontWeight: 800, color: 'var(--accent)' }}>${res.price.toFixed(2)}<span style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 400 }}>/yr</span></span>
                    {res.available ? (
                      <button
                        onClick={() => handleRegister(res.domain)}
                        disabled={isRegistering !== null}
                        style={{
                          padding: '8px 16px',
                          background: 'rgba(6, 182, 212, 0.1)',
                          border: '1px solid rgba(6, 182, 212, 0.3)',
                          borderRadius: 'var(--radius-sm)',
                          color: 'var(--accent)',
                          fontWeight: 600,
                          fontSize: '13px',
                          cursor: 'pointer',
                          transition: 'var(--transition)'
                        }}
                      >
                        {isRegistering === res.domain ? 'Provisioning...' : 'Register'}
                      </button>
                    ) : (
                      <span style={{ fontSize: '13px', color: '#ef4444', fontWeight: 600 }}>Taken</span>
                    )}
                  </div>
                </div>
              ))}
              {searchResults.length === 0 && !isSearching && (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                  Search for a domain name above to explore extensions (.com, .net, .org, .io) and check reseller pricing.
                </div>
              )}
            </div>
          </GlassCard>
        </div>

        {/* Right Side: Active registered domains */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <GlassCard>
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '16px' }}>Registered Domains & SSL Credentials</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {activeDomains.length === 0 ? (
                <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px' }}>
                  No active custom domains found. Register a new domain name on the left to activate SecureTrust SSL.
                </div>
              ) : (
                activeDomains.map(d => (
                  <div
                    key={d.id}
                    style={{
                      padding: '20px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-glass)',
                      borderRadius: 'var(--radius-lg)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Globe size={18} style={{ color: 'var(--primary)' }} />
                        <strong style={{ color: 'white', fontSize: '16px' }}>{d.domain_name || d.name}</strong>
                      </div>
                      <span 
                        style={{
                          padding: '4px 10px',
                          background: d.ssl_status === 'active' ? 'rgba(34, 197, 94, 0.1)' : 'rgba(234, 179, 8, 0.1)',
                          border: d.ssl_status === 'active' ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid rgba(234, 179, 8, 0.3)',
                          borderRadius: '50px',
                          color: d.ssl_status === 'active' ? '#22c55e' : '#eab308',
                          fontSize: '12px',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '6px'
                        }}
                      >
                        <ShieldCheck size={14} /> 
                        {d.ssl_status === 'active' ? 'SSL Active' : 
                         d.ssl_status === 'pending_domain' ? 'Awaiting Domain Setup' :
                         d.ssl_status === 'pending_manual' ? 'Awaiting SSL Setup' : 
                         d.ssl_status === 'pending_api' ? 'SSL API Pending' : 'Awaiting Setup'}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                      <div>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>Registered Date</span>
                        {d.registration_date ? new Date(d.registration_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : d.registered}
                      </div>
                      <div>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>Next Auto-SSL Renewal</span>
                        {d.ssl_expiry ? new Date(d.ssl_expiry).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : d.expiry} (SecureTrust)
                      </div>
                    </div>

                    {d.ssl_status === 'pending_domain' && (
                      <div style={{ marginTop: '12px', padding: '10px 14px', background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.2)', borderRadius: '6px', color: '#eab308', fontSize: '12px', textAlign: 'center', fontWeight: 600 }}>
                        ⏳ Your domain will be ready in a few hours.
                      </div>
                    )}
                    {d.ssl_status === 'pending_manual' && (
                      <div style={{ marginTop: '12px', padding: '10px 14px', background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.2)', borderRadius: '6px', color: '#eab308', fontSize: '12px', textAlign: 'center', fontWeight: 600 }}>
                        ⏳ Your SSL certificate will be ready in a few hours.
                      </div>
                    )}
                    {(d.ssl_status === 'pending_api' || d.ssl_status === 'pending') && (
                      <div style={{ marginTop: '12px', padding: '10px 14px', background: 'rgba(234, 179, 8, 0.08)', border: '1px solid rgba(234, 179, 8, 0.2)', borderRadius: '6px', color: '#eab308', fontSize: '12px', textAlign: 'center', fontWeight: 600 }}>
                        ⏳ Your SSL certificate is provisioning and will be ready shortly.
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </GlassCard>

          {/* GoGetSSL Certificates Purchase Form */}
          <GlassCard glow glowColor="pink">
            <h3 style={{ fontSize: '18px', fontWeight: 700, color: 'white', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🔒</span> Premium SSL Reseller Store
            </h3>
            
            <form onSubmit={handleOrderSsl} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                  Select Target Domain:
                </label>
                <select
                  value={selectedSslDomain}
                  onChange={(e) => setSelectedSslDomain(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: '#11131f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                    fontSize: '14px'
                  }}
                  required
                >
                  <option value="" disabled>-- Choose domain --</option>
                  {activeDomains.map((d, index) => {
                    const name = d.domain_name || d.name;
                    return (
                      <option key={index} value={name}>{name}</option>
                    );
                  })}
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                  Choose Certificate Tier:
                </label>
                <select
                  value={selectedSslProduct}
                  onChange={(e) => setSelectedSslProduct(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '12px',
                    background: '#11131f',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    borderRadius: 'var(--radius-md)',
                    outline: 'none',
                    fontSize: '14px'
                  }}
                  required
                >
                  {sslProducts.map((p, index) => (
                    <option key={index} value={p.id}>
                      {p.name} (${p.resellerPrice}/yr) {p.wildcard === 'yes' ? '[Wildcard]' : ''}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                    DCV Validation Method:
                  </label>
                  <select
                    value={dcvMethod}
                    onChange={(e) => setDcvMethod(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: '#11131f',
                      border: '1px solid var(--border-glass)',
                      color: 'white',
                      borderRadius: 'var(--radius-md)',
                      outline: 'none',
                      fontSize: '14px'
                    }}
                  >
                    <option value="dns">DNS (CNAME Record)</option>
                    <option value="http">HTTP File</option>
                    <option value="https">HTTPS File</option>
                    <option value="email">Email Verification</option>
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '6px', fontWeight: 600 }}>
                    Approver Email (For Email DCV):
                  </label>
                  <input
                    type="email"
                    value={approverEmail}
                    onChange={(e) => setApproverEmail(e.target.value)}
                    disabled={dcvMethod !== 'email'}
                    placeholder="admin@yourdomain.com"
                    style={{
                      width: '100%',
                      padding: '12px',
                      background: dcvMethod !== 'email' ? 'rgba(255,255,255,0.02)' : '#11131f',
                      border: '1px solid var(--border-glass)',
                      color: dcvMethod !== 'email' ? 'var(--text-muted)' : 'white',
                      borderRadius: 'var(--radius-md)',
                      outline: 'none',
                      fontSize: '14px',
                      cursor: dcvMethod !== 'email' ? 'not-allowed' : 'text'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isOrderingSsl}
                style={{
                  width: '100%',
                  padding: '14px',
                  borderRadius: 'var(--radius-md)',
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  border: 'none',
                  color: 'white',
                  fontWeight: 700,
                  fontSize: '14px',
                  cursor: 'pointer',
                  marginTop: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  transition: 'var(--transition)'
                }}
              >
                {isOrderingSsl ? <RefreshCw size={16} className="animate-spin" /> : '🔒 Order & Issue Certificate'}
              </button>
            </form>

            {sslOrderResult && (
              <div 
                style={{ 
                  marginTop: '20px', 
                  padding: '15px', 
                  background: 'rgba(34, 197, 94, 0.1)', 
                  border: '1px solid rgba(34, 197, 94, 0.3)', 
                  borderRadius: 'var(--radius-md)',
                  fontSize: '13px',
                  color: '#22c55e'
                }}
              >
                <div style={{ fontWeight: 700, marginBottom: '6px' }}>✓ SSL Order Created:</div>
                <div style={{ color: 'white', fontFamily: 'monospace', marginBottom: '8px' }}>
                  Order ID: {sslOrderResult.order_id || 'mock_order_10293'}<br/>
                  Status: {sslOrderResult.status || 'pending'}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: '12px' }}>
                  {sslOrderResult.status === 'pending_manual'
                    ? 'Your manual SSL certificate issuance request has been received. Your SSL certificate will be ready in a few hours.'
                    : 'If you selected DNS validation, please set the required validation records inside your domain DNS management panel. If HTTP validation was selected, place the validation file in your website root.'}
                </p>
              </div>
            )}
          </GlassCard>
        </div>
      </div>

      {/* Full-width GoGetSSL Certificate Catalog Section */}
      <div style={{ marginTop: '40px' }}>
        <GlassCard>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
            <div>
              <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'white' }}>🛡️ Premium SSL Certificates Catalog (86 Products)</h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Explore and purchase trust seals, DV/OV/EV levels, and wildcard certificates directly.</p>
            </div>
            <div style={{ position: 'relative', width: '300px' }}>
              <input
                type="text"
                placeholder="Filter certificates..."
                value={sslSearchQuery}
                onChange={e => setSslSearchQuery(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px 10px 38px',
                  background: '#11131f',
                  border: '1px solid var(--border-glass)',
                  color: 'white',
                  borderRadius: 'var(--radius-md)',
                  fontSize: '14px',
                  outline: 'none',
                  transition: 'var(--transition)'
                }}
              />
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
            </div>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '800px' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-glass)', color: 'var(--text-muted)', fontSize: '13px', fontWeight: 600 }}>
                  <th style={{ padding: '12px' }}>Product</th>
                  <th style={{ padding: '12px' }}>Brand</th>
                  <th style={{ padding: '12px' }}>Validation</th>
                  <th style={{ padding: '12px' }}>Wildcard</th>
                  <th style={{ padding: '12px' }}>Retail Price</th>
                  <th style={{ padding: '12px', textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {sslProducts
                  .filter(p => p.name.toLowerCase().includes(sslSearchQuery.toLowerCase()) || p.brand?.toLowerCase().includes(sslSearchQuery.toLowerCase()))
                  .map((p, index) => (
                    <tr 
                      key={index} 
                      style={{ 
                        borderBottom: '1px solid rgba(255,255,255,0.03)', 
                        fontSize: '14px', 
                        color: 'white',
                        transition: 'background 0.2s'
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.01)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                    >
                      <td style={{ padding: '16px 12px', fontWeight: 700 }}>{p.name}</td>
                      <td style={{ padding: '16px 12px' }}>
                        <span style={{ 
                          padding: '3px 8px', 
                          borderRadius: '4px', 
                          background: p.brand === 'CertShield' ? 'rgba(139, 92, 246, 0.1)' : p.brand === 'ApexSign' ? 'rgba(6, 182, 212, 0.1)' : 'rgba(236, 72, 153, 0.1)',
                          color: p.brand === 'CertShield' ? 'var(--primary)' : p.brand === 'ApexSign' ? 'var(--accent)' : 'var(--secondary)',
                          fontSize: '11px',
                          fontWeight: 700
                        }}>
                          {p.brand || 'SecureTrust'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 12px', fontWeight: 600 }}>
                        <span style={{ 
                          color: p.type === 'EV' ? '#10b981' : p.type === 'OV' ? '#06b6d4' : '#9ca3af'
                        }}>
                          {p.type || 'DV'}
                        </span>
                      </td>
                      <td style={{ padding: '16px 12px', color: 'var(--text-secondary)' }}>
                        {p.wildcard === 'yes' ? '✅ Yes' : 'No'}
                      </td>
                      <td style={{ padding: '16px 12px', fontWeight: 800, color: 'var(--accent)', fontSize: '16px' }}>
                        ${p.resellerPrice}/yr
                      </td>
                      <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                        <button
                          onClick={() => {
                            setSelectedSslProduct(p.id);
                            // Scroll to form smoothly
                            const formElement = document.querySelector('form');
                            if (formElement) {
                              formElement.scrollIntoView({ behavior: 'smooth' });
                            }
                          }}
                          style={{
                            padding: '6px 14px',
                            background: selectedSslProduct === p.id ? 'var(--primary)' : 'rgba(255,255,255,0.03)',
                            border: selectedSslProduct === p.id ? 'none' : '1px solid var(--border-glass)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'white',
                            fontWeight: 600,
                            fontSize: '12px',
                            cursor: 'pointer',
                            transition: 'var(--transition)'
                          }}
                        >
                          {selectedSslProduct === p.id ? 'Selected' : 'Select Tier'}
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </GlassCard>
      </div>
    </div>
  );
}
