'use client';

import React, { useState } from 'react';
import GlassCard from '@/components/GlassCard';
import { searchDomain, registerDomainAndIssueSSL, DomainSearchInfo } from '@/lib/ssl';
import { Globe, Search, ShieldCheck, Lock, RefreshCw } from 'lucide-react';

export default function DomainsAndSslPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<DomainSearchInfo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isRegistering, setIsRegistering] = useState<string | null>(null);

  // Active domains list state (starting with our default mock DB)
  const [activeDomains, setActiveDomains] = useState([
    { id: 1, name: 'aurorahair.com', ssl: 'active', expiry: 'Aug 19, 2026', registered: 'May 21, 2026' }
  ]);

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
    
    // Provision domain + Let's Encrypt SSL certificate
    const result = await registerDomainAndIssueSSL(domainName);
    
    if (result.success) {
      const newDomain = {
        id: activeDomains.length + 1,
        name: domainName,
        ssl: result.sslStatus,
        expiry: new Date(result.expiry).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
        registered: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
      };
      
      setActiveDomains([newDomain, ...activeDomains]);
      // Remove registered domain from search results
      setSearchResults(searchResults.filter(r => r.domain !== domainName));
      alert(`Success! "${domainName}" domain has been registered, and Let's Encrypt Auto SSL certificate is now active!`);
    }

    setIsRegistering(null);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div>
        <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>Domains & SSL Manager</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Register custom domains for clients and automatically provision free Let's Encrypt SSL certificates.</p>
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
                      <Lock size={12} style={{ color: 'var(--accent)' }} /> Includes Free Let's Encrypt SSL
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
              {activeDomains.map(d => (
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
                      <strong style={{ color: 'white', fontSize: '16px' }}>{d.name}</strong>
                    </div>
                    <span 
                      style={{
                        padding: '4px 10px',
                        background: 'rgba(34, 197, 94, 0.1)',
                        border: '1px solid rgba(34, 197, 94, 0.3)',
                        borderRadius: '50px',
                        color: '#22c55e',
                        fontSize: '12px',
                        fontWeight: 600,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      <ShieldCheck size={14} /> SSL Active
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '15px', borderTop: '1px solid rgba(255,255,255,0.04)', paddingTop: '12px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <div>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>Registered Date</span>
                      {d.registered}
                    </div>
                    <div>
                      <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '11px', marginBottom: '2px' }}>Next Auto-SSL Renewal</span>
                      {d.expiry} (Let's Encrypt)
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
