'use client';

import React, { useState, useEffect } from 'react';
import GlassCard from '@/components/GlassCard';
import { generateNicheSite, BuilderInput, GeneratedSite } from '@/lib/templates';
import { Download, CloudLightning, RefreshCw, Palette } from 'lucide-react';

export default function WebsiteBuilderPage() {
  // Input builder state
  const [formData, setFormData] = useState<BuilderInput>({
    name: 'Aurora Hair Saloon',
    niche: 'hairdresser',
    accentColor: '#8b5cf6',
    heroTitle: 'Redefine Your Personal Style Standards',
    heroSubtitle: 'Premium organic treatments, haircuts, and custom hair styling by expert professionals in the heart of London.',
    contactEmail: 'booking@aurorasaloon.com',
    contactPhone: '+44 20 7946 0958',
    address: '42 Baker Street, London, UK',
    featuresJson: JSON.stringify(['Modern Haircuts', 'Premium Coloring', 'Beard Grooming', 'Bridal Styling'])
  });

  const [featuresList, setFeaturesList] = useState<string[]>([
    'Modern Haircuts', 'Premium Coloring', 'Beard Grooming', 'Bridal Styling'
  ]);

  const [generatedSite, setGeneratedSite] = useState<GeneratedSite | null>(null);
  const [previewTab, setPreviewTab] = useState<'html' | 'css' | 'js' | 'visual'>('visual');
  const [isDeploying, setIsDeploying] = useState(false);

  // Sync features array with featuresJson
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      featuresJson: JSON.stringify(featuresList)
    }));
  }, [featuresList]);

  // Generate site dynamically as inputs modify
  useEffect(() => {
    const site = generateNicheSite(formData);
    setGeneratedSite(site);
  }, [formData]);

  const handleNicheChange = (niche: 'hairdresser' | 'car_dealership' | 'restaurant' | 'blog') => {
    let defaults: Partial<BuilderInput> = {};
    let features: string[] = [];

    if (niche === 'hairdresser') {
      defaults = {
        name: 'Aurora Hair Saloon',
        heroTitle: 'Redefine Your Personal Style Standards',
        heroSubtitle: 'Premium organic treatments, haircuts, and custom hair styling by expert professionals in the heart of London.',
        accentColor: '#8b5cf6'
      };
      features = ['Modern Haircuts', 'Premium Coloring', 'Beard Grooming', 'Bridal Styling'];
    } else if (niche === 'car_dealership') {
      defaults = {
        name: 'Velocity Auto Club',
        heroTitle: 'Uncompromising Performance Luxury Vehicles',
        heroSubtitle: 'Explore our hand-picked vehicle showroom and schedule your custom Speed-Test Drive today.',
        accentColor: '#06b6d4'
      };
      features = ['Pre-Owned Luxury Cars', 'Certified Pre-Owned', 'Flexible Financing', 'Trade-In Service'];
    } else if (niche === 'restaurant') {
      defaults = {
        name: 'Bella Vista Bistro',
        heroTitle: 'Exquisite Gastronomy & Fine Dining',
        heroSubtitle: 'Experience hand-prepared Michelin-starred European recipes created with locally sourced organic ingredients.',
        accentColor: '#ec4899'
      };
      features = ['Gourmet Pizzas', 'Handcrafted Pastas', 'Authentic Desserts', 'Exquisite Wine List'];
    } else {
      defaults = {
        name: 'Modern Tech Dev Blog',
        heroTitle: 'Full-Stack Engineering Editorial Publications',
        heroSubtitle: 'Weekly educational guides, deep-dives into modern clean code architecture and PostgreSQL scaling patterns.',
        accentColor: '#10b981'
      };
      features = ['Web Development Tips', 'Next.js Tutorials', 'UI/UX Best Practices', 'Database Guides'];
    }

    setFeaturesList(features);
    setFormData(prev => ({
      ...prev,
      ...defaults,
      niche
    }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    const updated = [...featuresList];
    updated[index] = value;
    setFeaturesList(updated);
  };

  const addFeature = () => {
    setFeaturesList([...featuresList, 'New Premium Service Item']);
  };

  const removeFeature = (index: number) => {
    setFeaturesList(featuresList.filter((_, i) => i !== index));
  };

  // Triggers mock compilation and local ZIP bundle generation
  const downloadSourceFiles = () => {
    if (!generatedSite) return;
    
    // Create separate downloaded blobs
    const files = [
      { name: 'index.html', content: generatedSite.html, type: 'text/html' },
      { name: 'style.css', content: generatedSite.css, type: 'text/css' },
      { name: 'script.js', content: generatedSite.js, type: 'text/javascript' }
    ];

    files.forEach(file => {
      const blob = new Blob([file.content], { type: file.type });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
    });
  };

  // Simulates raw Postgres database saving & domain publishing
  const deploySiteToDatabase = () => {
    setIsDeploying(true);
    setTimeout(() => {
      setIsDeploying(false);
      alert(`Success! "${formData.name}" has been published into your PostgreSQL websites table. Your subdomain is now live!`);
    }, 1500);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
      <div>
        <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white' }}>Website Builder</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Customize, preview, and deploy high-performance HTML/CSS/JS niche websites instantly.</p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: '30px', alignItems: 'start' }}>
        {/* LEFT COLUMN: Controls Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Template niche selector */}
          <GlassCard>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '16px' }}>1. Select Industry Niche</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {[
                { id: 'hairdresser', name: 'Hair Salon', icon: '💇' },
                { id: 'car_dealership', name: 'Car Sales', icon: '🚗' },
                { id: 'restaurant', name: 'Restaurant', icon: '🍔' },
                { id: 'blog', name: 'Tech Blog', icon: '📝' }
              ].map(n => (
                <button
                  key={n.id}
                  onClick={() => handleNicheChange(n.id as any)}
                  style={{
                    padding: '12px',
                    borderRadius: 'var(--radius-md)',
                    background: formData.niche === n.id ? 'var(--primary)' : 'rgba(255,255,255,0.02)',
                    border: formData.niche === n.id ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                    color: 'white',
                    fontWeight: 600,
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '6px',
                    transition: 'var(--transition)'
                  }}
                >
                  <span style={{ fontSize: '20px' }}>{n.icon}</span>
                  {n.name}
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Form details Customizer */}
          <GlassCard>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '16px' }}>2. Business Customizer</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Business / Brand Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={e => setFormData({ ...formData, name: e.target.value })}
                  style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', flex: 1 }}>
                  <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Accent Brand Color</label>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <input
                      type="color"
                      value={formData.accentColor}
                      onChange={e => setFormData({ ...formData, accentColor: e.target.value })}
                      style={{ border: 'none', background: 'transparent', width: '40px', height: '40px', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{formData.accentColor}</span>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Hero Main Title</label>
                <input
                  type="text"
                  value={formData.heroTitle}
                  onChange={e => setFormData({ ...formData, heroTitle: e.target.value })}
                  style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Hero Short Description</label>
                <textarea
                  rows={3}
                  value={formData.heroSubtitle}
                  onChange={e => setFormData({ ...formData, heroSubtitle: e.target.value })}
                  style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', resize: 'none' }}
                />
              </div>

              <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Services / Feature Grid List</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {featuresList.map((feat, i) => (
                    <div key={i} style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="text"
                        value={feat}
                        onChange={e => handleFeatureChange(i, e.target.value)}
                        style={{ flex: 1, padding: '8px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}
                      />
                      <button onClick={() => removeFeature(i)} style={{ padding: '0 10px', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', cursor: 'pointer', borderRadius: 'var(--radius-sm)' }}>&times;</button>
                    </div>
                  ))}
                  <button onClick={addFeature} style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--border-glass)', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}>+ Add Custom Service</button>
                </div>
              </div>

              <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <h4 style={{ fontSize: '14px', color: 'white' }}>Company Contact Info</h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                  <div>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>Email Address</label>
                    <input
                      type="text"
                      value={formData.contactEmail}
                      onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                      style={{ width: '100%', padding: '8px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                    />
                  </div>
                  <div>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>Phone Number</label>
                    <input
                      type="text"
                      value={formData.contactPhone}
                      onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                      style={{ width: '100%', padding: '8px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                    />
                  </div>
                </div>
                <div>
                  <label style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>Street Address</label>
                  <input
                    type="text"
                    value={formData.address}
                    onChange={e => setFormData({ ...formData, address: e.target.value })}
                    style={{ width: '100%', padding: '8px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                  />
                </div>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* RIGHT COLUMN: Output Preview Canvas */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', position: 'sticky', top: '20px' }}>
          <GlassCard style={{ padding: '16px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
              <div style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)' }}>
                {['visual', 'html', 'css', 'js'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setPreviewTab(tab as any)}
                    style={{
                      padding: '6px 14px',
                      borderRadius: 'var(--radius-sm)',
                      background: previewTab === tab ? '#1e2030' : 'transparent',
                      border: 'none',
                      color: previewTab === tab ? 'white' : 'var(--text-secondary)',
                      fontWeight: 600,
                      fontSize: '13px',
                      cursor: 'pointer',
                      textTransform: 'uppercase'
                    }}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  onClick={downloadSourceFiles}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'rgba(255,255,255,0.02)',
                    border: '1px solid var(--border-glass)',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer'
                  }}
                >
                  <Download size={14} /> Download ZIP
                </button>
                <button
                  onClick={deploySiteToDatabase}
                  disabled={isDeploying}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 16px',
                    borderRadius: 'var(--radius-md)',
                    background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                    border: 'none',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '13px',
                    cursor: 'pointer',
                    boxShadow: 'var(--shadow-neon)'
                  }}
                >
                  {isDeploying ? (
                    <RefreshCw size={14} className="animate-spin" />
                  ) : (
                    <CloudLightning size={14} />
                  )}
                  {isDeploying ? 'Deploying...' : 'Deploy to Live Subdomain'}
                </button>
              </div>
            </div>

            {/* Content area based on selected preview tab */}
            <div 
              style={{
                height: '700px',
                borderRadius: 'var(--radius-md)',
                background: '#07080d',
                border: '1px solid var(--border-glass)',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              {previewTab === 'visual' && generatedSite && (
                <iframe
                  title="Website Builder Live Preview"
                  srcDoc={generatedSite.html.replace('<link rel="stylesheet" href="style.css">', `<style>${generatedSite.css}</style>`)}
                  style={{
                    width: '100%',
                    height: '100%',
                    border: 'none',
                    background: 'white'
                  }}
                />
              )}

              {previewTab === 'html' && generatedSite && (
                <textarea
                  readOnly
                  value={generatedSite.html}
                  style={{
                    width: '100%',
                    height: '100%',
                    background: '#0b0c15',
                    color: '#c0caf5',
                    border: 'none',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    padding: '20px',
                    resize: 'none',
                    outline: 'none'
                  }}
                />
              )}

              {previewTab === 'css' && generatedSite && (
                <textarea
                  readOnly
                  value={generatedSite.css}
                  style={{
                    width: '100%',
                    height: '100%',
                    background: '#0b0c15',
                    color: '#ff007f',
                    border: 'none',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    padding: '20px',
                    resize: 'none',
                    outline: 'none'
                  }}
                />
              )}

              {previewTab === 'js' && generatedSite && (
                <textarea
                  readOnly
                  value={generatedSite.js}
                  style={{
                    width: '100%',
                    height: '100%',
                    background: '#0b0c15',
                    color: '#00ffcc',
                    border: 'none',
                    fontFamily: 'monospace',
                    fontSize: '12px',
                    padding: '20px',
                    resize: 'none',
                    outline: 'none'
                  }}
                />
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
