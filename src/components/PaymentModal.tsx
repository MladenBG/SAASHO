'use client';

import React, { useState, useEffect } from 'react';
import GlassCard from './GlassCard';
import { 
  CheckCircle, 
  Loader2, 
  ShieldCheck, 
  ArrowRight,
  Copy,
  Check,
  QrCode
} from 'lucide-react';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  amount: number;
  itemName: string;
  itemType: 'domain' | 'hosting' | 'builder_plan';
  onSuccess: () => void;
}

export default function PaymentModal({
  isOpen,
  onClose,
  amount,
  itemName,
  itemType,
  onSuccess
}: PaymentModalProps) {
  const [selectedTab, setSelectedTab] = useState<'paypal' | 'nowpayments'>('paypal');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [paypalLoaded, setPaypalLoaded] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  // Check auth on modal open
  useEffect(() => {
    if (isOpen) {
      setCheckingAuth(true);
      fetch('/api/auth/me')
        .then(res => res.json())
        .then(data => {
          if (data.success && data.user) {
            setIsAuthenticated(true);
          } else {
            setIsAuthenticated(false);
          }
          setCheckingAuth(false);
        })
        .catch(() => {
          setIsAuthenticated(false);
          setCheckingAuth(false);
        });
    }
  }, [isOpen]);

  const [authTab, setAuthTab] = useState<'login' | 'register'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [country, setCountry] = useState('');
  const [town, setTown] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    try {
      if (authTab === 'register') {
        if (!email || !password || !companyName || !firstName || !lastName || !country || !town) {
          setAuthError('All registration fields are required.');
          setAuthLoading(false);
          return;
        }

        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email,
            password,
            company_name: companyName,
            first_name: firstName,
            last_name: lastName,
            country,
            town
          })
        });

        const data = await res.json();
        if (data.success) {
          setIsAuthenticated(true);
        } else {
          setAuthError(data.error || 'Registration failed.');
        }
      } else {
        // Login
        if (!email || !password) {
          setAuthError('Email and Password are required.');
          setAuthLoading(false);
          return;
        }

        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });

        const data = await res.json();
        if (data.success) {
          setIsAuthenticated(true);
        } else {
          setAuthError(data.error || 'Invalid credentials.');
        }
      }
    } catch (err: any) {
      setAuthError('Connection error: ' + err.message);
    } finally {
      setAuthLoading(false);
    }
  };

  // Load PayPal SDK script dynamically when PayPal tab is selected
  useEffect(() => {
    if (isOpen && selectedTab === 'paypal') {
      if ((window as any).paypal) {
        setPaypalLoaded(true);
        return;
      }
      const script = document.createElement('script');
      script.src = `https://www.paypal.com/sdk/js?client-id=Ae0yQmVKayQtlh_5G7xjRVrCmMK7iw3uu6RiHQ8SnbV_yrfvMt49BcDCZV2kPrj5syR86LitPFY0jkee&currency=USD`;
      script.addEventListener('load', () => setPaypalLoaded(true));
      script.addEventListener('error', () => {
        console.error('Failed to load PayPal SDK');
      });
      document.body.appendChild(script);
    }
  }, [isOpen, selectedTab]);

  // Render PayPal buttons once SDK is loaded and container is available
  useEffect(() => {
    if (paypalLoaded && selectedTab === 'paypal' && isOpen) {
      const container = document.getElementById('paypal-button-container');
      if (container) {
        container.innerHTML = ''; // prevent duplicates
        try {
          (window as any).paypal.Buttons({
            style: {
              layout: 'vertical',
              color: 'gold',
              shape: 'rect',
              label: 'paypal',
              height: 40
            },
             createOrder: async (data: any, actions: any) => {
              if (!isAuthenticated) {
                if (!email || !password || !firstName || !lastName || !country || !town) {
                  setAuthError('All registration fields are required.');
                  alert('All registration fields are required.');
                  throw new Error('Registration fields missing');
                }

                setAuthLoading(true);
                try {
                  const regRes = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      email,
                      password,
                      company_name: 'Individual',
                      first_name: firstName,
                      last_name: lastName,
                      country,
                      town
                    })
                  });
                  const regData = await regRes.json();
                  if (!regData.success) {
                    setAuthError(regData.error || 'Registration failed.');
                    alert('Registration failed: ' + regData.error);
                    throw new Error(regData.error);
                  }
                  setIsAuthenticated(true);
                } catch (err: any) {
                  setAuthError(err.message);
                  throw err;
                } finally {
                  setAuthLoading(false);
                }
              }

              return actions.order.create({
                purchase_units: [{
                  description: itemName,
                  amount: {
                    currency_code: 'USD',
                    value: amount.toString()
                  }
                }]
              });
            },
            onApprove: async (data: any, actions: any) => {
              setIsProcessing(true);
              try {
                await actions.order.capture();
                // Send transaction log to database
                const res = await fetch('/api/billing/charge', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ amount, item_type: itemType })
                });
                const responseData = await res.json();
                if (responseData.success) {
                  setIsProcessing(false);
                  setIsSuccess(true);
                } else {
                  alert('Billing verification failed.');
                  setIsProcessing(false);
                }
              } catch (err) {
                console.error('PayPal Approve Error:', err);
                setIsProcessing(false);
              }
            },
            onError: (err: any) => {
              console.error('PayPal Transaction Error:', err);
            }
          }).render('#paypal-button-container');
        } catch (e) {
          console.error('PayPal render error:', e);
        }
      }
    }
  }, [paypalLoaded, selectedTab, isOpen, amount, itemName, itemType, checkingAuth, isAuthenticated]);

  // NOWPayments Crypto States
  const [invoiceUrl, setInvoiceUrl] = useState('');
  const [isLoadingInvoice, setIsLoadingInvoice] = useState(false);

  // Fetch real NOWPayments invoice URL when crypto tab is active
  useEffect(() => {
    if (isOpen && selectedTab === 'nowpayments' && isAuthenticated) {
      const getInvoice = async () => {
        setIsLoadingInvoice(true);
        try {
          const res = await fetch('/api/billing/nowpayments/create-invoice', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ amount, itemName, itemType })
          });
          const data = await res.json();
          if (data.success) {
            setInvoiceUrl(data.invoice_url);
          }
        } catch (e) {
          console.error('Failed to create NOWPayments invoice:', e);
        } finally {
          setIsLoadingInvoice(false);
        }
      };
      getInvoice();
    } else if (!isOpen || !isAuthenticated) {
      setInvoiceUrl('');
    }
  }, [isOpen, selectedTab, amount, itemName, itemType, isAuthenticated]);

  // Reset tab to correct default based on item type when modal opens or itemType changes
  useEffect(() => {
    if (isOpen) {
      setSelectedTab(itemType === 'domain' ? 'nowpayments' : 'paypal');
    }
  }, [itemType, isOpen]);

  if (!isOpen) return null;

  const triggerSuccessAction = () => {
    onSuccess();
    setIsSuccess(false);
    onClose();
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(4, 5, 8, 0.85)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 3000,
        padding: '20px',
        fontFamily: "'Outfit', sans-serif"
      }}
    >
      <div style={{ width: '100%', maxWidth: '500px', position: 'relative' }}>
        <GlassCard glow glowColor="purple" style={{ padding: '30px', position: 'relative' }}>
          
          {/* Close button */}
          {!isProcessing && !isSuccess && (
            <button
              onClick={onClose}
              aria-label="Close modal"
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
          )}

          {checkingAuth ? (
            <div style={{ textAlign: 'center', padding: '50px 0' }}>
              <Loader2 size={44} className="animate-spin" style={{ color: 'var(--primary)', margin: '0 auto 20px' }} />
              <h4 style={{ fontSize: '16px', color: 'white', margin: 0 }}>Checking checkout session...</h4>
            </div>
          ) : isSuccess ? (
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div 
                style={{
                  width: '70px',
                  height: '70px',
                  borderRadius: '50%',
                  background: 'rgba(16, 185, 129, 0.1)',
                  border: '1px solid rgba(16, 185, 129, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '32px',
                  margin: '0 auto 20px',
                  boxShadow: '0 0 20px rgba(16, 185, 129, 0.2)',
                  color: '#10b981'
                }}
              >
                <CheckCircle size={36} />
              </div>
              <h3 style={{ fontSize: '24px', fontWeight: 800, color: 'white', margin: '0 0 10px 0' }}>
                Payment Successful!
              </h3>
              <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.6, margin: '0 0 25px 0', maxWidth: '340px', marginLeft: 'auto', marginRight: 'auto' }}>
                Your transaction for **"{itemName}"** of **${amount}** was successfully processed. Your service has been provisioned!
              </p>
              
              <button
                onClick={triggerSuccessAction}
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                  color: 'white',
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-neon)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                Continue <ArrowRight size={16} />
              </button>
            </div>
          ) : isProcessing ? (
            /* Processing Screen */
            <div style={{ textAlign: 'center', padding: '50px 0' }}>
              <Loader2 size={48} className="animate-spin" style={{ color: 'var(--primary)', margin: '0 auto 20px' }} />
              <h4 style={{ fontSize: '18px', fontWeight: 700, color: 'white', margin: '0 0 8px 0' }}>
                Verifying Transaction...
              </h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0 }}>
                Connecting to payment gateways. Please do not close or reload this page.
              </p>
            </div>
          ) : (
            /* Standard Checkout Screens */
            <div>
              {/* Header Invoice info */}
              <div style={{ borderBottom: '1px solid var(--border-glass)', paddingBottom: '20px', marginBottom: '20px' }}>
                <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                  Secure Reseller Invoice
                </span>
                <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'white', margin: '4px 0 8px 0' }}>
                  {itemName}
                </h3>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>Subtotal:</span>
                  <strong style={{ color: 'white', fontSize: '22px', fontWeight: 800 }}>${amount}</strong>
                </div>
              </div>

              {/* IF NOT AUTHENTICATED: RENDER REGISTRATION FIELDS DIRECTLY */}
              {!isAuthenticated && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px', paddingBottom: '20px', borderBottom: '1px solid var(--border-glass)', textAlign: 'left' }}>
                  <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px' }}>
                    1. Create Your Reseller Account (Required)
                  </span>
                  
                  {authError && (
                    <div style={{ color: '#ef4444', fontSize: '12px', background: 'rgba(239, 68, 68, 0.1)', padding: '10px 14px', borderRadius: '8px', border: '1px solid rgba(239, 68, 68, 0.2)', lineHeight: '1.4' }}>
                      {authError}
                    </div>
                  )}

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>First Name</label>
                      <input type="text" value={firstName} onChange={e => setFirstName(e.target.value)} required style={{ padding: '8px 12px', background: '#0b0c15', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'white', fontSize: '12px', outline: 'none' }} placeholder="John" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Last Name</label>
                      <input type="text" value={lastName} onChange={e => setLastName(e.target.value)} required style={{ padding: '8px 12px', background: '#0b0c15', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'white', fontSize: '12px', outline: 'none' }} placeholder="Smith" />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Email Address</label>
                      <input type="email" value={email} onChange={e => setEmail(e.target.value)} required style={{ padding: '8px 12px', background: '#0b0c15', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'white', fontSize: '12px', outline: 'none' }} placeholder="yourmail@hotmail.com" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Password</label>
                      <input type="password" value={password} onChange={e => setPassword(e.target.value)} required style={{ padding: '8px 12px', background: '#0b0c15', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'white', fontSize: '12px', outline: 'none' }} placeholder="••••••••" />
                    </div>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Country</label>
                      <input type="text" value={country} onChange={e => setCountry(e.target.value)} required style={{ padding: '8px 12px', background: '#0b0c15', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'white', fontSize: '12px', outline: 'none' }} placeholder="United States" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ fontSize: '11px', color: 'var(--text-secondary)', fontWeight: 600 }}>Town</label>
                      <input type="text" value={town} onChange={e => setTown(e.target.value)} required style={{ padding: '8px 12px', background: '#0b0c15', border: '1px solid var(--border-glass)', borderRadius: '6px', color: 'white', fontSize: '12px', outline: 'none' }} placeholder="New York" />
                    </div>
                  </div>
                </div>
              )}

              {/* Gateway Tabs */}
              {itemType !== 'domain' && (
                <div 
                  style={{ 
                    display: 'flex', 
                    gap: '4px', 
                    background: '#0b0c15', 
                    padding: '3px', 
                    borderRadius: '10px', 
                    border: '1px solid var(--border-glass)',
                    marginBottom: '20px'
                  }}
                >
                  {[
                    { id: 'paypal', label: 'PayPal Checkout' },
                    { id: 'nowpayments', label: 'Crypto (NOW)' }
                  ].map(t => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setSelectedTab(t.id as any)}
                      style={{
                        flex: 1,
                        padding: '8px',
                        borderRadius: '8px',
                        background: selectedTab === t.id ? '#1e2030' : 'transparent',
                        color: selectedTab === t.id ? 'white' : 'var(--text-secondary)',
                        border: 'none',
                        fontWeight: 600,
                        fontSize: '12px',
                        cursor: 'pointer',
                        transition: '0.2s ease-out'
                      }}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              )}

              <span style={{ fontSize: '11px', color: 'var(--primary)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '10px', textAlign: 'left' }}>
                {!isAuthenticated ? '2. Select Payment Method' : 'Select Payment Method'}
              </span>

              {/* Tab Contents */}
              <div style={{ marginTop: '5px' }}>
                
                {/* 2. PAYPAL TAB */}
                {selectedTab === 'paypal' && itemType !== 'domain' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    {!isAuthenticated ? (
                      <button
                        type="button"
                        disabled={authLoading}
                        onClick={async () => {
                          if (!email || !password || !firstName || !lastName || !country || !town) {
                            setAuthError('All registration fields are required.');
                            alert('All registration fields are required.');
                            return;
                          }
                          setAuthLoading(true);
                          setAuthError('');
                          try {
                            const regRes = await fetch('/api/auth/register', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                email,
                                password,
                                company_name: 'Individual',
                                first_name: firstName,
                                last_name: lastName,
                                country,
                                town
                              })
                            });
                            const regData = await regRes.json();
                            if (regData.success) {
                              setIsAuthenticated(true);
                            } else {
                              setAuthError(regData.error || 'Registration failed.');
                            }
                          } catch (err: any) {
                            setAuthError(err.message);
                          } finally {
                            setAuthLoading(false);
                          }
                        }}
                        style={{
                          width: '100%',
                          padding: '14px',
                          borderRadius: '8px',
                          background: 'linear-gradient(135deg, #0070ba, #003087)',
                          color: 'white',
                          fontWeight: 700,
                          fontSize: '14px',
                          border: 'none',
                          cursor: 'pointer',
                          boxShadow: '0 0 15px rgba(0, 112, 186, 0.3)',
                          textAlign: 'center',
                          opacity: authLoading ? 0.7 : 1
                        }}
                      >
                        {authLoading ? 'Registering Account...' : 'Register & Pay with PayPal'}
                      </button>
                    ) : (
                      <>
                        <div id="paypal-button-container" style={{ minHeight: '150px' }}></div>
                        {!paypalLoaded && (
                          <div style={{ textAlign: 'center', padding: '20px 0', border: '1px dashed var(--border-glass)', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
                            <Loader2 size={24} className="animate-spin" style={{ color: 'var(--primary)', margin: '0 auto 10px' }} />
                            <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Loading PayPal Checkout...</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                )}

                {/* 3. NOWPAYMENTS CRYPTO TAB */}
                {selectedTab === 'nowpayments' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    
                    {!isAuthenticated ? (
                      <button
                        type="button"
                        disabled={authLoading}
                        onClick={async () => {
                          if (!email || !password || !firstName || !lastName || !country || !town) {
                            setAuthError('All registration fields are required.');
                            alert('All registration fields are required.');
                            return;
                          }
                          setAuthLoading(true);
                          setAuthError('');
                          try {
                            const regRes = await fetch('/api/auth/register', {
                              method: 'POST',
                              headers: { 'Content-Type': 'application/json' },
                              body: JSON.stringify({
                                email,
                                password,
                                company_name: 'Individual',
                                first_name: firstName,
                                last_name: lastName,
                                country,
                                town
                              })
                            });
                            const regData = await regRes.json();
                            if (regData.success) {
                              setIsAuthenticated(true);
                              // Trigger NOWPayments invoice generation
                              setIsLoadingInvoice(true);
                              const resInvoice = await fetch('/api/billing/nowpayments/create-invoice', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ amount, itemName, itemType })
                              });
                              const dataInvoice = await resInvoice.json();
                              if (dataInvoice.success) {
                                setInvoiceUrl(dataInvoice.invoice_url);
                                window.open(dataInvoice.invoice_url, '_blank');
                              } else {
                                alert('Failed to generate crypto invoice.');
                              }
                            } else {
                              setAuthError(regData.error || 'Registration failed.');
                            }
                          } catch (err: any) {
                            setAuthError(err.message);
                          } finally {
                            setAuthLoading(false);
                          }
                        }}
                        style={{
                          width: '100%',
                          padding: '14px',
                          borderRadius: '8px',
                          background: 'linear-gradient(135deg, #f7931a, #627eea)',
                          color: 'white',
                          fontWeight: 700,
                          fontSize: '14px',
                          border: 'none',
                          cursor: 'pointer',
                          boxShadow: '0 0 15px rgba(247, 147, 26, 0.3)',
                          textAlign: 'center',
                          opacity: authLoading ? 0.7 : 1
                        }}
                      >
                        {authLoading ? 'Registering Account...' : 'Register & Pay with Crypto'}
                      </button>
                    ) : isLoadingInvoice ? (
                      <div style={{ textAlign: 'center', padding: '25px 0', border: '1px dashed var(--border-glass)', borderRadius: '8px', background: 'rgba(255,255,255,0.01)' }}>
                        <Loader2 size={24} className="animate-spin" style={{ color: 'var(--primary)', margin: '0 auto 10px' }} />
                        <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Generating Secure Invoice...</span>
                      </div>
                    ) : invoiceUrl ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        <a
                          href={invoiceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '8px',
                            width: '100%',
                            padding: '14px',
                            borderRadius: '8px',
                            background: 'linear-gradient(135deg, #f7931a, #627eea)', // BTC / ETH colors
                            color: 'white',
                            fontWeight: 700,
                            fontSize: '14px',
                            textDecoration: 'none',
                            boxShadow: '0 0 15px rgba(247, 147, 26, 0.3)',
                            textAlign: 'center',
                            transition: 'all 0.3s ease'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.boxShadow = '0 0 25px rgba(247, 147, 26, 0.6)';
                            e.currentTarget.style.transform = 'translateY(-1px)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.boxShadow = '0 0 15px rgba(247, 147, 26, 0.3)';
                            e.currentTarget.style.transform = 'translateY(0)';
                          }}
                        >
                          <QrCode size={18} /> Pay securely with NOWPayments ↗
                        </a>

                        <div 
                          style={{ 
                            fontSize: '12px', 
                            color: 'var(--text-muted)', 
                            lineHeight: '1.6', 
                            textAlign: 'center',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px solid var(--border-glass)',
                            padding: '12px',
                            borderRadius: '8px'
                          }}
                        >
                          After clicking the button above, you will be redirected to NOWPayments to pay securely. Once paid, the network will automatically confirm your purchase and activate your order.
                        </div>

                        <button
                          type="button"
                          onClick={async () => {
                            setIsProcessing(true);
                            try {
                              // Send transaction log to database
                              const res = await fetch('/api/billing/charge', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ amount, item_type: itemType })
                              });
                              const responseData = await res.json();
                              if (responseData.success) {
                                setIsProcessing(false);
                                setIsSuccess(true);
                              } else {
                                alert('Billing verification failed.');
                                setIsProcessing(false);
                              }
                            } catch (err) {
                              console.error('Crypto success verification error:', err);
                              setIsProcessing(false);
                            }
                          }}
                          style={{
                            width: '100%',
                            padding: '12px',
                            borderRadius: '8px',
                            background: 'rgba(16, 185, 129, 0.1)',
                            border: '1px solid rgba(16, 185, 129, 0.3)',
                            color: '#10b981',
                            fontWeight: 700,
                            fontSize: '13px',
                            cursor: 'pointer',
                            transition: 'all 0.2s ease',
                            marginTop: '5px'
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'rgba(16, 185, 129, 0.1)';
                          }}
                        >
                          I have completed the payment
                        </button>
                      </div>
                    ) : null}
                  </div>
                )}
              </div>

              {/* Secure Trust Seal */}
              <div 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  gap: '6px', 
                  marginTop: '20px', 
                  borderTop: '1px solid var(--border-glass)',
                  paddingTop: '12px',
                  color: 'var(--text-muted)',
                  fontSize: '11px'
                }}
              >
                <ShieldCheck size={14} style={{ color: '#10b981' }} />
                <span>SSL Encrypted Checkout | Powered by Melting Host Gateways</span>
              </div>
            </div>
          )}

        </GlassCard>
      </div>
    </div>
  );
}
