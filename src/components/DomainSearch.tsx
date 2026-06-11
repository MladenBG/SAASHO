"use client";

import React, { useState } from 'react';
import Input from './ui/Input';
import Button from './ui/Button';

export default function DomainSearch() {
  const [domain, setDomain] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');
  const [purchaseSuccess, setPurchaseSuccess] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    setError('');
    setPurchaseSuccess('');

    try {
      const res = await fetch(`/api/domains?domain=${encodeURIComponent(domain)}`);
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Error searching for domains.');
      }
      
      setResult(data.results || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handlePurchase = async (selectedDomain: string) => {
    setLoading(true);
    setError('');
    setPurchaseSuccess('');
    
    try {
      const res = await fetch('/api/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: selectedDomain, years: 1 })
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data.error || 'Error purchasing domain.');
      }
      
      setPurchaseSuccess(data.message);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="glass-panel" 
      style={{ 
        width: '100%',
        maxWidth: '1000px',
        margin: '0 auto',
        padding: '40px',
        borderRadius: '24px',
        background: 'rgba(17, 19, 31, 0.7)',
        backdropFilter: 'blur(30px)',
        border: '1px solid var(--border-glass)',
        boxShadow: '0 30px 60px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.1)'
      }}
    >
      <div style={{ textAlign: 'center', marginBottom: '40px' }}>
        <h2 className="glow-text text-gradient" style={{ fontSize: '42px', fontWeight: 800, marginBottom: '12px', letterSpacing: '-0.5px' }}>
          Find Your Perfect Domain
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '18px', fontWeight: 500 }}>
          Over 20 premium extensions available for instant registration.
        </p>
      </div>

      <form 
        onSubmit={handleSearch} 
        style={{ 
          display: 'flex', 
          flexDirection: 'row',
          flexWrap: 'wrap',
          gap: '16px', 
          marginBottom: '40px', 
          alignItems: 'center' 
        }}
      >
        <div style={{ flex: 1, minWidth: '280px' }}>
          <Input
            type="text"
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            placeholder="mybusiness"
            icon={<span style={{ color: 'var(--text-muted)', fontSize: '18px', fontWeight: 800 }}>www.</span>}
            required
          />
        </div>
        <Button 
          type="submit" 
          size="xl"
          isLoading={loading && !result}
          style={{ height: '58px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          Search
        </Button>
      </form>

      {error && (
        <div className="ds-alert ds-alert-error">
          <span style={{ fontSize: '28px' }}>⚠️</span>
          <p>{error}</p>
        </div>
      )}

      {purchaseSuccess && (
        <div className="ds-alert ds-alert-success">
          <span style={{ fontSize: '28px' }}>✅</span>
          <p>{purchaseSuccess}</p>
        </div>
      )}

      {/* Rotating Loading Animation */}
      {loading && !result && (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '60px 0', gap: '20px' }}>
          <div 
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              border: '3px solid rgba(255, 255, 255, 0.05)',
              borderTopColor: 'var(--primary)',
              animation: 'spin 0.8s linear infinite',
              boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)'
            }}
          />
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px', fontWeight: 600, animation: 'pulseGlow 1.5s infinite ease-in-out', letterSpacing: '0.5px' }}>
            Wait a sec!!!
          </p>
        </div>
      )}

      {result && Array.isArray(result) && result.length > 0 && !purchaseSuccess && (
        <div>
          <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '20px', paddingLeft: '8px' }}>
            Available extensions for registration:
          </h3>
          <div className="ds-card-grid">
            {result.map((item: any, index: number) => {
              const isAvailable = item.available !== false;
              return (
                <div 
                  key={index} 
                  className="ds-domain-card"
                  style={{
                    opacity: isAvailable ? 1 : 0.6,
                    borderColor: isAvailable ? 'var(--border-glass)' : 'rgba(239, 68, 68, 0.25)',
                    background: isAvailable ? 'rgba(15, 17, 28, 0.7)' : 'rgba(10, 10, 15, 0.55)',
                    transition: 'all 0.3s ease'
                  }}
                >
                  <div>
                    <h3 
                      className="ds-domain-title"
                      style={{
                        color: isAvailable ? 'white' : 'var(--text-muted)',
                        textDecoration: isAvailable ? 'none' : 'line-through',
                        fontSize: '22px',
                        fontWeight: '800'
                      }}
                    >
                      {item.domain}
                    </h3>
                    <div 
                      className="ds-price-tag"
                      style={{ 
                        opacity: isAvailable ? 1 : 0, 
                        pointerEvents: isAvailable ? 'auto' : 'none',
                        margin: '10px 0 20px'
                      }}
                    >
                      <span className="ds-price-value">${item.pricing.registration}</span>
                      <span className="ds-price-period">/ yr</span>
                    </div>
                  </div>
                  <Button 
                    onClick={() => isAvailable && handlePurchase(item.domain)}
                    disabled={loading || !isAvailable}
                    variant={isAvailable ? "primary" : "secondary"}
                    style={{ 
                      width: '100%', 
                      marginTop: '16px',
                      background: isAvailable ? 'linear-gradient(135deg, var(--primary), var(--secondary))' : 'rgba(255, 255, 255, 0.05)',
                      color: isAvailable ? 'white' : 'var(--text-muted)',
                      cursor: isAvailable ? 'pointer' : 'not-allowed'
                    }}
                  >
                    {isAvailable ? 'Buy Domain' : 'Taken'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {result && Array.isArray(result) && result.length === 0 && !loading && !error && (
        <div className="ds-empty-state">
          <h4 className="ds-empty-title">No domains available</h4>
          <p className="ds-empty-text">
            This domain is taken on all extensions or is blocked by the provider (Check API configurations).
          </p>
        </div>
      )}
    </div>
  );
}
