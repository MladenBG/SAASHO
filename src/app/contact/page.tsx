'use client';

import React, { useState } from 'react';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import { Mail, Phone, MapPin, Send, MessageSquare, CheckCircle, RefreshCw } from 'lucide-react';

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Inquiry',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      alert('Please fill out all required fields.');
      return;
    }
    
    setIsSubmitting(true);
    // Simulate API request send delay
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({
        name: '',
        email: '',
        subject: 'General Inquiry',
        message: ''
      });
    }, 1200);
  };

  return (
    <div style={{ minHeight: '100vh', paddingTop: '110px', position: 'relative', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Glow circles backgrounds */}
      <div 
        style={{
          position: 'absolute',
          top: '10%',
          left: '5%',
          width: '400px',
          height: '400px',
          background: 'radial-gradient(circle, var(--primary-glow) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />
      <div 
        style={{
          position: 'absolute',
          bottom: '20%',
          right: '5%',
          width: '350px',
          height: '350px',
          background: 'radial-gradient(circle, var(--secondary-glow) 0%, transparent 70%)',
          pointerEvents: 'none',
          zIndex: 0,
        }}
      />

      <main style={{ flex: 1, position: 'relative', zIndex: 1, maxWidth: '1100px', width: '100%', margin: '0 auto', padding: '40px 20px' }}>
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '50px' }}>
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
            📬 Connect with us
          </span>
          <h1 style={{ fontSize: '48px', fontWeight: 800, marginBottom: '16px' }} className="text-gradient">Get in Touch</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '18px', maxWidth: '600px', margin: '0 auto' }}>
            Have questions about our whitelabel hosting, premium SSL trust certificates, or SaaS developer tools? Drop us a line.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '4fr 6fr', gap: '40px', alignItems: 'start' }}>
          
          {/* Left Column: Contact details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <GlassCard glow glowColor="cyan">
              <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <MessageSquare style={{ color: 'var(--accent)' }} size={20} /> Support Channels
              </h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(6, 182, 212, 0.1)', border: '1px solid rgba(6, 182, 212, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--accent)' }}>
                    <Mail size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'white', margin: '0 0 4px 0' }}>Email Support</h4>
                    <a href="mailto:support@meltinghost.com" style={{ color: 'var(--text-secondary)', fontSize: '13px', textDecoration: 'none', transition: 'var(--transition)' }}>
                      support@meltinghost.com
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--primary)' }}>
                    <Phone size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'white', margin: '0 0 4px 0' }}>Call Sales & Inquiries</h4>
                    <a href="tel:+38111234567" style={{ color: 'var(--text-secondary)', fontSize: '13px', textDecoration: 'none' }}>
                      +381 (11) 234-567
                    </a>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'rgba(236, 72, 153, 0.1)', border: '1px solid rgba(236, 72, 153, 0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: 'var(--secondary)' }}>
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600, color: 'white', margin: '0 0 4px 0' }}>Headquarters</h4>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '13px', margin: 0, lineHeight: 1.4 }}>
                      Knez Mihailova 10,<br/>
                      11000 Belgrade, Serbia
                    </p>
                  </div>
                </div>
              </div>
            </GlassCard>

            <GlassCard style={{ padding: '20px', background: 'rgba(255, 255, 255, 0.01)' }}>
              <h4 style={{ color: 'white', fontSize: '15px', fontWeight: 600, marginBottom: '8px' }}>⚡ Instant Ticket System</h4>
              <p style={{ color: 'var(--text-secondary)', fontSize: '13px', lineHeight: 1.5, margin: 0 }}>
                If you are a registered reseller, please open a support ticket directly inside your user dashboard for prioritised API assistance.
              </p>
            </GlassCard>
          </div>

          {/* Right Column: Contact form */}
          <div>
            <GlassCard glow glowColor="purple">
              {isSubmitted ? (
                <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                  <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '60px', height: '60px', borderRadius: '50px', background: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.3)', color: '#22c55e', marginBottom: '20px' }}>
                    <CheckCircle size={32} />
                  </div>
                  <h3 style={{ fontSize: '24px', fontWeight: 700, color: 'white', marginBottom: '10px' }}>Message Sent!</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '15px', lineHeight: 1.6, marginBottom: '25px' }}>
                    Thank you for reaching out. A developer support representative will review your message and reply via email within 24 hours.
                  </p>
                  <button
                    onClick={() => setIsSubmitted(false)}
                    style={{
                      padding: '10px 24px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--border-glass)',
                      borderRadius: 'var(--radius-md)',
                      color: 'white',
                      fontWeight: 600,
                      cursor: 'pointer',
                      fontSize: '13px',
                      transition: 'var(--transition)'
                    }}
                  >
                    Send Another Message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  <h3 style={{ fontSize: '20px', fontWeight: 700, color: 'white', marginBottom: '5px' }}>Send Us a Message</h3>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Your Name *</label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        value={formData.name}
                        onChange={e => setFormData({ ...formData, name: e.target.value })}
                        required
                        style={{
                          padding: '12px',
                          background: '#11131f',
                          border: '1px solid var(--border-glass)',
                          color: 'white',
                          borderRadius: 'var(--radius-md)',
                          outline: 'none',
                          fontSize: '14px'
                        }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Email Address *</label>
                      <input
                        type="email"
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        required
                        style={{
                          padding: '12px',
                          background: '#11131f',
                          border: '1px solid var(--border-glass)',
                          color: 'white',
                          borderRadius: 'var(--radius-md)',
                          outline: 'none',
                          fontSize: '14px'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Subject</label>
                    <select
                      value={formData.subject}
                      onChange={e => setFormData({ ...formData, subject: e.target.value })}
                      style={{
                        padding: '12px',
                        background: '#11131f',
                        border: '1px solid var(--border-glass)',
                        color: 'white',
                        borderRadius: 'var(--radius-md)',
                        outline: 'none',
                        fontSize: '14px'
                      }}
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Billing & Pricing">Billing & Pricing</option>
                      <option value="Hosting API Support">Hosting API Support</option>
                      <option value="SSL Whitelabeling">SSL Whitelabeling</option>
                      <option value="Partnership & Reselling">Partnership & Reselling</option>
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ fontSize: '12px', color: 'var(--text-secondary)', fontWeight: 600 }}>Your Message *</label>
                    <textarea
                      placeholder="Describe your inquiry in detail..."
                      rows={5}
                      value={formData.message}
                      onChange={e => setFormData({ ...formData, message: e.target.value })}
                      required
                      style={{
                        padding: '12px',
                        background: '#11131f',
                        border: '1px solid var(--border-glass)',
                        color: 'white',
                        borderRadius: 'var(--radius-md)',
                        outline: 'none',
                        fontSize: '14px',
                        resize: 'vertical'
                      }}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    style={{
                      padding: '14px',
                      borderRadius: 'var(--radius-md)',
                      background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                      border: 'none',
                      color: 'white',
                      fontWeight: 700,
                      fontSize: '14px',
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-neon-lg)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      transition: 'var(--transition)',
                      marginTop: '10px'
                    }}
                  >
                    {isSubmitting ? <RefreshCw size={18} className="animate-spin" /> : <Send size={18} />}
                    {isSubmitting ? 'Sending Message...' : 'Send Message'}
                  </button>
                </form>
              )}
            </GlassCard>
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid var(--border-glass)', padding: '40px 20px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '14px', marginTop: 'auto' }}>
        <p>&copy; {new Date().getFullYear()} Melting Host Reseller Platform. Powered by Next.js & PostgreSQL.</p>
      </footer>
    </div>
  );
}
