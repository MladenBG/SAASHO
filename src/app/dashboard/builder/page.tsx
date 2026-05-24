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
    featuresJson: JSON.stringify(['Modern Haircuts', 'Premium Coloring', 'Beard Grooming', 'Bridal Styling']),
    
    // Customization fields
    primaryHue: 260,
    primarySaturation: 90,
    primaryLightness: 66,
    bgLightness: 5,
    cardOpacity: 70,
    heroImageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1200&auto=format&fit=crop',
    aboutImageUrl: 'https://images.unsplash.com/photo-1521590832167-7bcbfea60f2d?q=80&w=600&auto=format&fit=crop',
    ctaText: 'Book Now',
    aboutTitle: 'About Aurora Hair Saloon',
    aboutText: 'We are a dedicated collective of professional hair stylists and barbers. Founded on the principle of premium aesthetics, we aim to ensure every guest walks out feeling confident, refreshed, and completely redefined. We only use premium organic hair care products, ensuring that your hair stays healthy, shiny, and fully nourished.',
    featureImagesJson: JSON.stringify(['', '', '', ''])
  });

  const [featuresList, setFeaturesList] = useState<string[]>([
    'Modern Haircuts', 'Premium Coloring', 'Beard Grooming', 'Bridal Styling'
  ]);

  const [featureImages, setFeatureImages] = useState<string[]>(['', '', '', '']);

  const [generatedSite, setGeneratedSite] = useState<GeneratedSite | null>(null);
  const [previewTab, setPreviewTab] = useState<'html' | 'css' | 'js' | 'visual'>('visual');
  const [isDeploying, setIsDeploying] = useState(false);
  const [customizerTab, setCustomizerTab] = useState<'general' | 'theme' | 'media' | 'copywriting'>('general');
  const [userPlan, setUserPlan] = useState<'starter' | 'agency'>('starter');

  useEffect(() => {
    const checkUserPlan = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.success && data.user) {
          setUserPlan(data.user.plan || 'starter');
        }
      } catch (e) {
        console.error('Error fetching user plan:', e);
      }
    };
    checkUserPlan();
  }, []);

  // Sync features array with featuresJson
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      featuresJson: JSON.stringify(featuresList)
    }));
  }, [featuresList]);

  // Sync feature images array with featureImagesJson
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      featureImagesJson: JSON.stringify(featureImages)
    }));
  }, [featureImages]);

  // Generate site dynamically as inputs modify
  useEffect(() => {
    const site = generateNicheSite(formData);
    setGeneratedSite(site);
  }, [formData]);

  const handleNicheChange = (niche: 'hairdresser' | 'car_dealership' | 'restaurant' | 'blog') => {
    let defaults: Partial<BuilderInput> = {};
    let features: string[] = [];
    let featImgs: string[] = ['', '', '', ''];

    if (niche === 'hairdresser') {
      defaults = {
        name: 'Aurora Hair Saloon',
        heroTitle: 'Redefine Your Personal Style Standards',
        heroSubtitle: 'Premium organic treatments, haircuts, and custom hair styling by expert professionals in the heart of London.',
        accentColor: '#8b5cf6',
        primaryHue: 260,
        primarySaturation: 90,
        primaryLightness: 66,
        bgLightness: 5,
        cardOpacity: 70,
        heroImageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1200&auto=format&fit=crop',
        aboutImageUrl: 'https://images.unsplash.com/photo-1521590832167-7bcbfea60f2d?q=80&w=600&auto=format&fit=crop',
        ctaText: 'Book Now',
        aboutTitle: 'About Aurora Hair Saloon',
        aboutText: 'We are a dedicated collective of professional hair stylists and barbers. Founded on the principle of premium aesthetics, we aim to ensure every guest walks out feeling confident, refreshed, and completely redefined. We only use premium organic hair care products, ensuring that your hair stays healthy, shiny, and fully nourished.'
      };
      features = ['Modern Haircuts', 'Premium Coloring', 'Beard Grooming', 'Bridal Styling'];
      featImgs = ['', '', '', ''];
    } else if (niche === 'car_dealership') {
      defaults = {
        name: 'Velocity Auto Club',
        heroTitle: 'Uncompromising Performance Luxury Vehicles',
        heroSubtitle: 'Explore our hand-picked vehicle showroom and schedule your custom Speed-Test Drive today.',
        accentColor: '#06b6d4',
        primaryHue: 190,
        primarySaturation: 95,
        primaryLightness: 44,
        bgLightness: 6,
        cardOpacity: 80,
        heroImageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop',
        aboutImageUrl: 'https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=600&auto=format&fit=crop',
        ctaText: 'Browse Fleet',
        aboutTitle: 'About Our Showroom',
        aboutText: `At Velocity Auto Club, we hold our vehicle standards to the highest degree. We believe buying a car is more than a transaction — it's an investment in your lifestyle, speed, and safety. Our dedicated financial consultants can customize leasing and loan opportunities to perfectly align with your target budget.`
      };
      features = ['Pre-Owned Luxury Cars', 'Certified Pre-Owned', 'Flexible Financing', 'Trade-In Service'];
      featImgs = ['', '', '', ''];
    } else if (niche === 'restaurant') {
      defaults = {
        name: 'Bella Vista Bistro',
        heroTitle: 'Exquisite Gastronomy & Fine Dining',
        heroSubtitle: 'Experience hand-prepared Michelin-starred European recipes created with locally sourced organic ingredients.',
        accentColor: '#ec4899',
        primaryHue: 330,
        primarySaturation: 85,
        primaryLightness: 60,
        bgLightness: 7,
        cardOpacity: 75,
        heroImageUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1200&auto=format&fit=crop',
        aboutImageUrl: 'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?q=80&w=600&auto=format&fit=crop',
        ctaText: 'Reserve Table',
        aboutTitle: 'About Bella Vista Bistro',
        aboutText: `We pride ourselves on offering a comprehensive gastronomic journey. Established in 2012, our dining concept bridges traditional European heritage with visionary modern cooking styles. Every dish tells a unique culinary story. Join us today and elevate your dining standards.`
      };
      features = ['Gourmet Pizzas', 'Handcrafted Pastas', 'Authentic Desserts', 'Exquisite Wine List'];
      featImgs = ['', '', '', ''];
    } else {
      defaults = {
        name: 'Modern Tech Dev Blog',
        heroTitle: 'Full-Stack Engineering Editorial Publications',
        heroSubtitle: 'Weekly educational guides, deep-dives into modern clean code architecture and PostgreSQL scaling patterns.',
        accentColor: '#10b981',
        primaryHue: 150,
        primarySaturation: 75,
        primaryLightness: 47,
        bgLightness: 8,
        cardOpacity: 70,
        heroImageUrl: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200&auto=format&fit=crop',
        aboutImageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=600&auto=format&fit=crop',
        ctaText: 'Subscribe',
        aboutTitle: 'Never Miss an Update',
        aboutText: 'Subscribe to the Modern Tech Dev Blog newsletter and get full-length technical research guides delivered straight to your inbox weekly.'
      };
      features = ['Web Development Tips', 'Next.js Tutorials', 'UI/UX Best Practices', 'Database Guides'];
      featImgs = ['', '', '', ''];
    }

    setFeaturesList(features);
    setFeatureImages(featImgs);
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, fieldName: 'heroImageUrl' | 'aboutImageUrl') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({
        ...prev,
        [fieldName]: reader.result as string
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleCardImageUpload = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const updated = [...featureImages];
      updated[index] = reader.result as string;
      setFeatureImages(updated);
    };
    reader.readAsDataURL(file);
  };

  // Triggers mock compilation and local ZIP bundle generation
  const downloadSourceFiles = () => {
    if (userPlan === 'starter') {
      alert(`🔒 Code Download Locked!
Your reseller account is currently on the free/trial Starter Plan.
Upgrade to Agency Premium to download full HTML/CSS/JS source packages!`);
      return;
    }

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
    if (userPlan === 'starter') {
      alert(`🔒 Live Subdomain Deployment Locked!
Your reseller account is currently on the free/trial Starter Plan.
Upgrade to Agency Premium to host and deploy whitelabel client sites!`);
      return;
    }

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
            
            {/* Customizer Subtabs Bar */}
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '12px', borderBottom: '1px solid var(--border-glass)', marginBottom: '20px' }}>
              {[
                { id: 'general', label: 'General', icon: '📋' },
                { id: 'theme', label: 'Theme', icon: '🎨' },
                { id: 'media', label: 'Media', icon: '🖼️' },
                { id: 'copywriting', label: 'Copy', icon: '✍️' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setCustomizerTab(t.id as any)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: customizerTab === t.id ? 'var(--primary)' : 'rgba(255,255,255,0.02)',
                    border: customizerTab === t.id ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '12px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'var(--transition)'
                  }}
                >
                  <span style={{ marginRight: '4px' }}>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* TAB 1: GENERAL */}
              {customizerTab === 'general' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Business / Brand Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)' }}
                    />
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
                </>
              )}

              {/* TAB 2: THEME & COLOR SLIDERS */}
              {customizerTab === 'theme' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Brand Hue Spectrum</label>
                        <span style={{ fontSize: '12px', color: 'white', fontWeight: 'bold' }}>{formData.primaryHue || 0}°</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="360"
                        value={formData.primaryHue || 0}
                        onChange={e => setFormData({ ...formData, primaryHue: parseInt(e.target.value) })}
                        style={{
                          width: '100%',
                          height: '6px',
                          borderRadius: '10px',
                          outline: 'none',
                          cursor: 'pointer',
                          background: 'linear-gradient(to right, #ff0000 0%, #ffff00 17%, #00ff00 33%, #00ffff 50%, #0000ff 67%, #ff00ff 83%, #ff0000 100%)',
                          appearance: 'none',
                          WebkitAppearance: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Color Saturation</label>
                        <span style={{ fontSize: '12px', color: 'white', fontWeight: 'bold' }}>{formData.primarySaturation || 0}%</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={formData.primarySaturation || 0}
                        onChange={e => setFormData({ ...formData, primarySaturation: parseInt(e.target.value) })}
                        style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--primary)' }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Accent Lightness</label>
                        <span style={{ fontSize: '12px', color: 'white', fontWeight: 'bold' }}>{formData.primaryLightness || 0}%</span>
                      </div>
                      <input
                        type="range"
                        min="15"
                        max="85"
                        value={formData.primaryLightness || 0}
                        onChange={e => setFormData({ ...formData, primaryLightness: parseInt(e.target.value) })}
                        style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--primary)' }}
                      />
                    </div>

                    <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '12px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Background Theme Tone</label>
                        <span style={{ fontSize: '12px', color: 'white', fontWeight: 'bold' }}>
                          {(formData.bgLightness || 0) > 50 ? '☀️ Pristine Light' : '🌙 Deep Dark'} ({formData.bgLightness || 0}%)
                        </span>
                      </div>
                      <input
                        type="range"
                        min="2"
                        max="95"
                        value={formData.bgLightness || 0}
                        onChange={e => setFormData({ ...formData, bgLightness: parseInt(e.target.value) })}
                        style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--primary)' }}
                      />
                    </div>

                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Glass Card Opacity</label>
                        <span style={{ fontSize: '12px', color: 'white', fontWeight: 'bold' }}>{formData.cardOpacity || 0}%</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="100"
                        value={formData.cardOpacity || 0}
                        onChange={e => setFormData({ ...formData, cardOpacity: parseInt(e.target.value) })}
                        style={{ width: '100%', cursor: 'pointer', accentColor: 'var(--primary)' }}
                      />
                    </div>

                    <div style={{
                      marginTop: '15px',
                      padding: '12px',
                      borderRadius: 'var(--radius-sm)',
                      background: `hsl(${formData.primaryHue || 260}, ${formData.primarySaturation || 90}%, ${formData.primaryLightness || 66}%)`,
                      color: (formData.primaryLightness || 66) > 60 ? '#111' : '#fff',
                      textAlign: 'center',
                      fontWeight: 700,
                      fontSize: '13px',
                      boxShadow: `0 0 20px hsla(${formData.primaryHue || 260}, ${formData.primarySaturation || 90}%, ${formData.primaryLightness || 66}%, 0.3)`
                    }}>
                      Live Swatch: hsl({formData.primaryHue || 260}, {formData.primarySaturation || 90}%, {formData.primaryLightness || 66}%)
                    </div>
                  </div>
                </>
              )}

              {/* TAB 3: IMAGES & MEDIA */}
              {customizerTab === 'media' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Hero Background Image</label>
                      <input
                        type="text"
                        value={formData.heroImageUrl || ''}
                        onChange={e => setFormData({ ...formData, heroImageUrl: e.target.value })}
                        placeholder="Paste image URL here"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                      />
                      
                      {/* Local File Upload Button */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Or Upload Local Image:</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={e => handleImageUpload(e, 'heroImageUrl')}
                          style={{
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px dashed var(--border-glass)',
                            padding: '8px',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            outline: 'none'
                          }}
                        />
                      </div>
                      
                      {/* Suggestion list */}
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '8px' }}>Quick Suggestions (Click to apply):</span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
                        {[
                          { name: '💇 Salon Style', url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?q=80&w=1200' },
                          { name: '🚗 Luxury Car', url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200' },
                          { name: '🍔 Fine Food', url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=1200' },
                          { name: '💻 Clean Office', url: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=1200' }
                        ].map((suggestion, idx) => (
                          <button
                            key={idx}
                            onClick={() => setFormData({ ...formData, heroImageUrl: suggestion.url })}
                            style={{
                              padding: '6px',
                              borderRadius: '4px',
                              background: 'rgba(255,255,255,0.02)',
                              border: '1px solid var(--border-glass)',
                              color: 'var(--text-secondary)',
                              fontSize: '11px',
                              cursor: 'pointer',
                              textAlign: 'left'
                            }}
                          >
                            {suggestion.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>About Section Image</label>
                      <input
                        type="text"
                        value={formData.aboutImageUrl || ''}
                        onChange={e => setFormData({ ...formData, aboutImageUrl: e.target.value })}
                        placeholder="Paste image URL here"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                      />
                      
                      {/* Local File Upload Button */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Or Upload Local Image:</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={e => handleImageUpload(e, 'aboutImageUrl')}
                          style={{
                            fontSize: '11px',
                            color: 'var(--text-secondary)',
                            background: 'rgba(255,255,255,0.02)',
                            border: '1px dashed var(--border-glass)',
                            padding: '8px',
                            borderRadius: 'var(--radius-sm)',
                            cursor: 'pointer',
                            outline: 'none'
                          }}
                        />
                      </div>
                    </div>

                    {/* Individual Service Showcase Card Image Customizer */}
                    {formData.niche !== 'hairdresser' && (
                      <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>Individual Showcase Card Images</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {featuresList.slice(0, 4).map((feat, i) => (
                            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.02)' : 'none', paddingBottom: i < 3 ? '10px' : '0' }}>
                              <label style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{feat || `Card #${i+1}`} Image URL</label>
                              <input
                                type="text"
                                value={featureImages[i] || ''}
                                onChange={e => {
                                  const updated = [...featureImages];
                                  updated[i] = e.target.value;
                                  setFeatureImages(updated);
                                }}
                                placeholder="Default template image"
                                style={{ padding: '8px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                              />
                              
                              {/* Local Card Image Upload Button */}
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Or Upload Card Image:</span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={e => handleCardImageUpload(e, i)}
                                  style={{
                                    fontSize: '10px',
                                    color: 'var(--text-secondary)',
                                    background: 'rgba(255,255,255,0.01)',
                                    border: '1px dashed var(--border-glass)',
                                    padding: '6px',
                                    borderRadius: 'var(--radius-sm)',
                                    cursor: 'pointer',
                                    outline: 'none'
                                  }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* TAB 4: COPYWRITING */}
              {customizerTab === 'copywriting' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>Button Call-To-Action (CTA)</label>
                      <input
                        type="text"
                        value={formData.ctaText || ''}
                        onChange={e => setFormData({ ...formData, ctaText: e.target.value })}
                        placeholder="CTA Button Text"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>About Section Title</label>
                      <input
                        type="text"
                        value={formData.aboutTitle || ''}
                        onChange={e => setFormData({ ...formData, aboutTitle: e.target.value })}
                        placeholder="About Section Title"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>About Section Detailed Story</label>
                      <textarea
                        rows={5}
                        value={formData.aboutText || ''}
                        onChange={e => setFormData({ ...formData, aboutText: e.target.value })}
                        placeholder="Write detailed about copy..."
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', resize: 'none', fontSize: '13px', lineHeight: 1.5 }}
                      />
                    </div>
                  </div>
                </>
              )}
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
                  value={userPlan === 'starter' ? generatedSite.html.split('\n').slice(0, 5).join('\n') + '\n\n... [SOURCE CODE LOCKED - UPGRADE TO AGENCY PREMIUM]' : generatedSite.html}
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
                    outline: 'none',
                    filter: userPlan === 'starter' ? 'blur(5px)' : 'none',
                    userSelect: userPlan === 'starter' ? 'none' : 'auto',
                    pointerEvents: userPlan === 'starter' ? 'none' : 'auto'
                  }}
                />
              )}

              {previewTab === 'css' && generatedSite && (
                <textarea
                  readOnly
                  value={userPlan === 'starter' ? generatedSite.css.split('\n').slice(0, 5).join('\n') + '\n\n... [SOURCE CODE LOCKED - UPGRADE TO AGENCY PREMIUM]' : generatedSite.css}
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
                    outline: 'none',
                    filter: userPlan === 'starter' ? 'blur(5px)' : 'none',
                    userSelect: userPlan === 'starter' ? 'none' : 'auto',
                    pointerEvents: userPlan === 'starter' ? 'none' : 'auto'
                  }}
                />
              )}

              {previewTab === 'js' && generatedSite && (
                <textarea
                  readOnly
                  value={userPlan === 'starter' ? generatedSite.js.split('\n').slice(0, 5).join('\n') + '\n\n... [SOURCE CODE LOCKED - UPGRADE TO AGENCY PREMIUM]' : generatedSite.js}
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
                    outline: 'none',
                    filter: userPlan === 'starter' ? 'blur(5px)' : 'none',
                    userSelect: userPlan === 'starter' ? 'none' : 'auto',
                    pointerEvents: userPlan === 'starter' ? 'none' : 'auto'
                  }}
                />
              )}

              {previewTab !== 'visual' && userPlan === 'starter' && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(7, 8, 13, 0.75)',
                    backdropFilter: 'blur(10px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '16px',
                    padding: '30px',
                    zIndex: 10,
                  }}
                >
                  <div 
                    style={{
                      width: '60px',
                      height: '60px',
                      borderRadius: '50%',
                      background: 'rgba(139, 92, 246, 0.1)',
                      border: '1px solid rgba(139, 92, 246, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      marginBottom: '10px',
                      boxShadow: '0 0 20px rgba(139, 92, 246, 0.2)'
                    }}
                  >
                    🔒
                  </div>
                  <h3 style={{ fontSize: '20px', fontWeight: 800, color: 'white', margin: 0 }}>
                    {previewTab.toUpperCase()} Code Lock Active
                  </h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'center', maxWidth: '360px', margin: 0, lineHeight: 1.6 }}>
                    Free reseller accounts are restricted from inspecting or copying website code packages. Upgrade to <strong>Agency Premium</strong> to unlock instant access.
                  </p>
                  <button
                    onClick={() => {
                      alert("⚡ Activating Reseller Agency Premium Plan (Simulated Checkout Success)!");
                      setUserPlan('agency');
                    }}
                    style={{
                      marginTop: '10px',
                      padding: '12px 28px',
                      borderRadius: 'var(--radius-md)',
                      background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                      color: 'white',
                      fontWeight: 700,
                      border: 'none',
                      cursor: 'pointer',
                      boxShadow: 'var(--shadow-neon)',
                      fontSize: '14px',
                      transition: 'var(--transition)'
                    }}
                  >
                    Upgrade to Agency Premium
                  </button>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
