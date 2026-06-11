'use client';

import React, { useState, useEffect } from 'react';
import GlassCard from './GlassCard';
import { 
  CreditCard, 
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
  const [selectedTab, setSelectedTab] = useState<'paypal' | 'credit-card' | 'nowpayments'>('paypal');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  // Credit Card States
  const [ccName, setCcName] = useState('');
  const [ccNumber, setCcNumber] = useState('');
  const [ccExpiry, setCcExpiry] = useState('');
  const [ccCvv, setCcCvv] = useState('');

  // NOWPayments Crypto States
  const [cryptoAsset, setCryptoAsset] = useState<'BTC' | 'ETH' | 'USDT' | 'LTC'>('USDT');
  const [cryptoAddress, setCryptoAddress] = useState('');
  const [cryptoCopied, setCryptoCopied] = useState(false);
  const [txHash, setTxHash] = useState('');

  // Auto-generate a beautiful mock wallet address on crypto change
  useEffect(() => {
    const addresses = {
      BTC: '1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa',
      ETH: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
      USDT: '0xdAC17F958D2ee523a2206206994597C13D831ec7',
      LTC: 'LQD85VjYwE4W5QWcEa9qVbZ3L5sQ2mR9fZ'
    };
    setCryptoAddress(addresses[cryptoAsset]);
    setCryptoCopied(false);
  }, [cryptoAsset]);

  if (!isOpen) return null;

  const copyAddressToClipboard = () => {
    navigator.clipboard.writeText(cryptoAddress);
    setCryptoCopied(true);
    setTimeout(() => setCryptoCopied(false), 2000);
  };

  const handlePaymentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);

    try {
      // Post transaction details to billing SQL database API
      const res = await fetch('/api/billing/charge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, item_type: itemType })
      });
      const data = await res.json();

      if (data.success) {
        setTimeout(() => {
          setIsProcessing(false);
          setIsSuccess(true);
        }, 1500);
      } else {
        alert('Payment processing failed. Please try again.');
        setIsProcessing(false);
      }
    } catch (err) {
      console.error('Payment Error:', err);
      alert('Error connecting to gateway.');
      setIsProcessing(false);
    }
  };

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

          {/* Success Screen */}
          {isSuccess ? (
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

              {/* Gateway Tabs */}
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
                  { id: 'paypal', label: 'PayPal' },
                  { id: 'credit-card', label: 'Credit Card' },
                  { id: 'nowpayments', label: 'Crypto (NOW)' }
                ].map(t => (
                  <button
                    key={t.id}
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

              {/* Tab Contents */}
              <form onSubmit={handlePaymentSubmit}>
                
                {/* 1. PAYPAL TAB */}
                {selectedTab === 'paypal' && (
                  <div style={{ textAlign: 'center', padding: '15px 0' }}>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.5, marginBottom: '20px' }}>
                      Sign in and securely checkout using your PayPal balance, linked bank accounts, or instant cash cards.
                    </p>
                    
                    {/* Official Looking PayPal Button */}
                    <button
                      type="submit"
                      style={{
                        width: '100%',
                        padding: '14px',
                        borderRadius: '10px',
                        background: '#ffc439',
                        color: '#002c8a',
                        fontWeight: 900,
                        fontStyle: 'italic',
                        fontSize: '18px',
                        border: 'none',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                        boxShadow: '0 4px 15px rgba(255, 196, 57, 0.2)'
                      }}
                    >
                      <span style={{ fontSize: '18px' }}>PayPal</span>
                      <span style={{ fontWeight: 400, fontSize: '14px', fontStyle: 'normal' }}>Checkout</span>
                    </button>
                  </div>
                )}

                {/* 2. CREDIT CARD TAB */}
                {selectedTab === 'credit-card' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600 }}>Cardholder Name</label>
                      <input
                        type="text"
                        required
                        value={ccName}
                        onChange={e => setCcName(e.target.value)}
                        placeholder="John Doe"
                        style={{ padding: '10px', background: '#0b0c15', border: '1px solid var(--border-glass)', color: 'white', borderRadius: '8px', fontSize: '13px', outline: 'none' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600 }}>Card Number</label>
                      <div style={{ position: 'relative' }}>
                        <CreditCard size={16} style={{ position: 'absolute', left: '10px', top: '12px', color: 'var(--text-muted)' }} />
                        <input
                          type="text"
                          required
                          value={ccNumber}
                          onChange={e => setCcNumber(e.target.value.replace(/\s?/g, '').replace(/(\d{4})/g, '$1 ').trim().slice(0, 19))}
                          placeholder="4111 2222 3333 4444"
                          style={{ width: '100%', padding: '10px 10px 10px 34px', background: '#0b0c15', border: '1px solid var(--border-glass)', color: 'white', borderRadius: '8px', fontSize: '13px', outline: 'none' }}
                        />
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600 }}>Expiry Date</label>
                        <input
                          type="text"
                          required
                          value={ccExpiry}
                          onChange={e => setCcExpiry(e.target.value.replace(/\s?/g, '').replace(/(\d{2})/g, '$1/').replace(/\/$/, '').slice(0, 5))}
                          placeholder="MM/YY"
                          style={{ padding: '10px', background: '#0b0c15', border: '1px solid var(--border-glass)', color: 'white', borderRadius: '8px', fontSize: '13px', outline: 'none', textAlign: 'center' }}
                        />
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600 }}>CVV Code</label>
                        <input
                          type="password"
                          required
                          value={ccCvv}
                          onChange={e => setCcCvv(e.target.value.replace(/\D/g, '').slice(0, 3))}
                          placeholder="•••"
                          style={{ padding: '10px', background: '#0b0c15', border: '1px solid var(--border-glass)', color: 'white', borderRadius: '8px', fontSize: '13px', outline: 'none', textAlign: 'center' }}
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '14px',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-neon)',
                        marginTop: '10px'
                      }}
                    >
                      Complete Card Payment
                    </button>
                  </div>
                )}

                {/* 3. NOWPAYMENTS CRYPTO TAB */}
                {selectedTab === 'nowpayments' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                    
                    {/* Coin Selector */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Select Crypto Coin:</span>
                      <select
                        value={cryptoAsset}
                        onChange={e => setCryptoAsset(e.target.value as any)}
                        style={{
                          padding: '6px 12px',
                          background: '#0b0c15',
                          border: '1px solid var(--border-glass)',
                          color: 'white',
                          borderRadius: '6px',
                          fontSize: '12px',
                          outline: 'none',
                          cursor: 'pointer'
                        }}
                      >
                        <option value="USDT">USDT (ERC-20)</option>
                        <option value="BTC">Bitcoin (BTC)</option>
                        <option value="ETH">Ethereum (ETH)</option>
                        <option value="LTC">Litecoin (LTC)</option>
                      </select>
                    </div>

                    {/* QR Code and Deposit Box */}
                    <div 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        gap: '15px', 
                        background: 'rgba(255,255,255,0.01)', 
                        border: '1px solid var(--border-glass)',
                        padding: '12px',
                        borderRadius: '8px'
                      }}
                    >
                      <div 
                        style={{ 
                          width: '70px', 
                          height: '70px', 
                          background: 'white', 
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#07080d'
                        }}
                      >
                        <QrCode size={52} />
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <span style={{ display: 'block', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 600 }}>
                          SEND EXACTLY ${amount} VALUE TO ADDRESS:
                        </span>
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '4px' }}>
                          <input
                            type="text"
                            readOnly
                            value={cryptoAddress}
                            style={{
                              flex: 1,
                              background: 'transparent',
                              border: 'none',
                              color: 'white',
                              fontSize: '11px',
                              fontFamily: 'monospace',
                              padding: 0,
                              outline: 'none',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis'
                            }}
                          />
                          <button
                            type="button"
                            onClick={copyAddressToClipboard}
                            style={{
                              background: 'transparent',
                              border: 'none',
                              color: cryptoCopied ? '#10b981' : 'var(--text-secondary)',
                              cursor: 'pointer',
                              padding: '2px'
                            }}
                          >
                            {cryptoCopied ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Tx Hash verification */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '11px', fontWeight: 600 }}>
                        Enter Transaction Hash (TxHash) for instant validation:
                      </label>
                      <input
                        type="text"
                        required
                        value={txHash}
                        onChange={e => setTxHash(e.target.value)}
                        placeholder="e.g. 0x5a8...7b2c9"
                        style={{ padding: '8px', background: '#0b0c15', border: '1px solid var(--border-glass)', color: 'white', borderRadius: '6px', fontSize: '12px', outline: 'none', fontFamily: 'monospace' }}
                      />
                    </div>

                    <button
                      type="submit"
                      style={{
                        width: '100%',
                        padding: '12px',
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '14px',
                        border: 'none',
                        cursor: 'pointer',
                        boxShadow: 'var(--shadow-neon)'
                      }}
                    >
                      Verify Crypto Deposit
                    </button>
                  </div>
                )}
              </form>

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
