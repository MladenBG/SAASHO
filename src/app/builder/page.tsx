'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import GlassCard from '@/components/GlassCard';
import PaymentModal from '@/components/PaymentModal';
import { generateNicheSite, BuilderInput, GeneratedSite } from '@/lib/templates';
import { Download, CloudLightning, RefreshCw, Palette, ArrowLeft } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

import Sidebar from '@/components/Sidebar';
import Navbar from '@/components/Navbar';

export default function WebsiteBuilderPage() {
  const { t } = useTranslation();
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
    aboutImageUrl: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=600&auto=format&fit=crop',
    ctaText: 'Book Now',
    aboutTitle: 'About Aurora Hair Saloon',
    aboutText: 'We are a dedicated collective of professional hair stylists and barbers. Founded on the principle of premium aesthetics, we aim to ensure every guest walks out feeling confident, refreshed, and completely redefined. We only use premium organic hair care products, ensuring that your hair stays healthy, shiny, and fully nourished.',
    servicesTitle: 'Our Premium Services',
    servicesSubtitle: 'Treat yourself to a luxury styling experience tailored exclusively to you.',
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
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
  const [backHover, setBackHover] = useState(false);
  const [previewDevice, setPreviewDevice] = useState<'laptop' | 'tablet' | 'mobile'>('laptop');


  // Checkout Payment States
  const [showPaymentModal, setShowPaymentModal] = useState<boolean>(false);
  const [checkoutAmount, setCheckoutAmount] = useState<number>(9.99);
  const [checkoutItemName, setCheckoutItemName] = useState<string>('Custom Template Download');
  const [checkoutItemType, setCheckoutItemType] = useState<'domain' | 'hosting' | 'builder_plan'>('builder_plan');
  const [pendingAction, setPendingAction] = useState<'download' | 'deploy' | null>(null);

  useEffect(() => {
    const checkUserPlan = async () => {
      try {
        const res = await fetch('/api/auth/me');
        const data = await res.json();
        if (data.success && data.user) {
          setIsAuthenticated(true);
          setUserPlan(data.user.plan || 'starter');
          setIsAdmin(data.user.role === 'admin');
        } else {
          setIsAuthenticated(false);
          setUserPlan('starter');
          setIsAdmin(false);
        }
      } catch (e) {
        console.error('Error fetching user plan:', e);
        setIsAuthenticated(false);
        setUserPlan('starter');
        setIsAdmin(false);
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

  const handleNicheChange = (niche: 'hairdresser' | 'car_dealership' | 'restaurant' | 'blog' | 'auto_mechanic' | 'perfumes') => {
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
        aboutImageUrl: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?q=80&w=600&auto=format&fit=crop',
        ctaText: 'Book Now',
        aboutTitle: 'About Aurora Hair Saloon',
        aboutText: 'We are a dedicated collective of professional hair stylists and barbers. Founded on the principle of premium aesthetics, we aim to ensure every guest walks out feeling confident, refreshed, and completely redefined. We only use premium organic hair care products, ensuring that your hair stays healthy, shiny, and fully nourished.',
        servicesTitle: 'Our Premium Services',
        servicesSubtitle: 'Treat yourself to a luxury styling experience tailored exclusively to you.'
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
        aboutText: `At Velocity Auto Club, we hold our vehicle standards to the highest degree. We believe buying a car is more than a transaction — it's an investment in your lifestyle, speed, and safety. Our dedicated financial consultants can customize leasing and loan opportunities to perfectly align with your target budget.`,
        servicesTitle: 'Featured Vehicle Showroom',
        servicesSubtitle: 'Hand-picked, high-performance vehicles waiting for their next adventure.'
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
        aboutText: `We pride ourselves on offering a comprehensive gastronomic journey. Established in 2012, our dining concept bridges traditional European heritage with visionary modern cooking styles. Every dish tells a unique culinary story. Join us today and elevate your dining standards.`,
        servicesTitle: 'Our Culinary Masterpieces',
        servicesSubtitle: 'Exquisite dishes created using local organic ingredients by our Michelin-starred chefs.'
      };
      features = ['Gourmet Pizzas', 'Handcrafted Pastas', 'Authentic Desserts', 'Exquisite Wine List'];
      featImgs = ['', '', '', ''];
    } else if (niche === 'blog') {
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
        aboutText: 'Subscribe to the Modern Tech Dev Blog newsletter and get full-length technical research guides delivered straight to your inbox weekly.',
        servicesTitle: 'Latest Editorial Articles',
        servicesSubtitle: 'Educational content, technical breakdowns, and current industry trends.'
      };
      features = ['Web Development Tips', 'Next.js Tutorials', 'UI/UX Best Practices', 'Database Guides'];
      featImgs = ['', '', '', ''];
    } else if (niche === 'auto_mechanic') {
      defaults = {
        name: 'Precision Auto Care',
        heroTitle: 'Certified Auto Maintenance & Repairs',
        heroSubtitle: 'Expert diagnostics, certified mechanics, and comprehensive service warranties to keep your vehicle performing at its best.',
        accentColor: '#f97316',
        primaryHue: 25,
        primarySaturation: 85,
        primaryLightness: 50,
        bgLightness: 5,
        cardOpacity: 80,
        heroImageUrl: 'https://images.unsplash.com/photo-1486006920555-c77dce18193b?q=80&w=1200&auto=format&fit=crop',
        aboutImageUrl: 'https://images.unsplash.com/photo-1517524206127-48bbd363f3d7?q=80&w=600&auto=format&fit=crop',
        ctaText: 'Book Service',
        aboutTitle: 'About Precision Auto Care',
        aboutText: 'We are a team of certified master technicians dedicated to providing high-quality repair and maintenance services. From routine oil changes and brake alignments to complex engine diagnostics, we use state-of-the-art diagnostic equipment to ensure your vehicle gets the premium care it deserves.',
        servicesTitle: 'Our Mechanical Services',
        servicesSubtitle: 'Certified auto maintenance and precision diagnostic repairs for all makes and models.'
      };
      features = ['Engine Diagnostics', 'Brake Systems Repair', 'Routine Maintenance', 'Transmission Service'];
      featImgs = ['', '', '', ''];
    } else {
      // perfumes niche
      defaults = {
        name: 'Aroma Luxe Fragrances',
        heroTitle: 'Exquisite Signature Perfumes & Colognes',
        heroSubtitle: 'Discover our curated collection of luxury fragrances, hand-poured artisanal scents, and bespoke oil blends.',
        accentColor: '#e11d48',
        primaryHue: 350,
        primarySaturation: 80,
        primaryLightness: 55,
        bgLightness: 5,
        cardOpacity: 70,
        heroImageUrl: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?q=80&w=1200&auto=format&fit=crop',
        aboutImageUrl: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?q=80&w=600&auto=format&fit=crop',
        ctaText: 'Shop Collection',
        aboutTitle: 'About Aroma Luxe',
        aboutText: 'Founded by passionate master perfumers, Aroma Luxe represents the pinnacle of luxury olfactory craftsmanship. We source rare, organic botanical extracts from around the world to blend perfumes that evoke emotion, capture memories, and outline your unique identity.',
        servicesTitle: 'Our Signature Collection',
        servicesSubtitle: 'Hand-poured luxury scents, artisanal fragrances, and custom essential oils.'
      };
      features = ['Artisanal Perfumes', 'Luxury Colognes', 'Essential Oil Blends', 'Custom Fragrance Profiling'];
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

  // Triggers actual download
  const triggerActualDownload = () => {
    if (!generatedSite) return;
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

  // Saves the deployed website directly to PostgreSQL database via API
  const triggerActualDeployment = async () => {
    setIsDeploying(true);
    try {
      const subdomain = formData.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-');
      const res = await fetch('/api/websites', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          niche: formData.niche,
          subdomain: `${subdomain}-${Date.now().toString().slice(-4)}`,
          custom_domain: null,
          html_content: generatedSite?.html || '',
          css_content: generatedSite?.css || '',
          js_content: generatedSite?.js || ''
        })
      });
      const data = await res.json();
      setIsDeploying(false);
      if (data.success) {
        alert(`Success! "${formData.name}" has been published into your PostgreSQL websites table. Your subdomain is now live!`);
      } else {
        alert('Deployment failed: ' + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error('Deployment error:', err);
      setIsDeploying(false);
      alert('Error connecting to deployment database.');
    }
  };

  const handleCheckoutSuccess = async () => {
    if (checkoutAmount === 89.00) {
      setUserPlan('agency');
      try {
        await fetch('/api/auth/upgrade', { method: 'POST' });
      } catch (err) {
        console.error('Error upgrading plan on backend:', err);
      }
    }

    if (pendingAction === 'download') {
      triggerActualDownload();
    } else if (pendingAction === 'deploy') {
      triggerActualDeployment();
    }
    setPendingAction(null);
  };

  // Triggers mock compilation and local ZIP bundle generation
  const downloadSourceFiles = () => {
    if (isAdmin) {
      triggerActualDownload();
      return;
    }

    const wantPurchase = window.confirm(
      `🔒 Code Download Feature!\n\n` +
      `Would you like to purchase the source code of this template for $9.99?`
    );
    if (wantPurchase) {
      setCheckoutAmount(9.99);
      setCheckoutItemName(`Single Template Download: ${formData.name}`);
      setCheckoutItemType('builder_plan');
      setPendingAction('download');
      setShowPaymentModal(true);
    }
  };

  // Simulates raw Postgres database saving & domain publishing
  const deploySiteToDatabase = () => {
    if (isAdmin) {
      triggerActualDeployment();
      return;
    }

    const wantPurchase = window.confirm(
      `🔒 Live Subdomain Deployment Feature!\n\n` +
      `Would you like to purchase the deployment of this template for $9.99?`
    );
    if (wantPurchase) {
      setCheckoutAmount(9.99);
      setCheckoutItemName(`Single Site Deployment: ${formData.name}`);
      setCheckoutItemType('builder_plan');
      setPendingAction('deploy');
      setShowPaymentModal(true);
    }
  };

  const mainContent = (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <Link
          href={isAuthenticated ? "/dashboard" : "/"}
          onMouseEnter={() => setBackHover(true)}
          onMouseLeave={() => setBackHover(false)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            color: backHover ? 'var(--primary)' : 'var(--text-secondary)',
            textDecoration: 'none',
            fontSize: '13px',
            fontWeight: 600,
            transition: 'all 0.2s ease'
          }}
        >
          <ArrowLeft size={14} /> {t('builder.back', 'Back to Overview')}
        </Link>
        <div>
          <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'white', margin: '4px 0 0 0' }}>{t('navbar.builder', 'Website Builder')}</h1>
          <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0 0' }}>{t('builder.subtitle', 'Customize, preview, and download high-performance HTML/CSS/JS niche websites instantly.')}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '5fr 7fr', gap: '30px', alignItems: 'start' }}>
        {/* LEFT COLUMN: Controls Sidebar */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Template niche selector */}
          <GlassCard>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '16px' }}>{t('builder.niche_select', '1. Select Industry Niche')}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
              {[
                { id: 'hairdresser', key: 'hair', name: 'Hair Salon', icon: '💇' },
                { id: 'car_dealership', key: 'car', name: 'Car Sales', icon: '🚗' },
                { id: 'restaurant', key: 'rest', name: 'Restaurant', icon: '🍔' },
                { id: 'blog', key: 'blog', name: 'Tech Blog', icon: '📝' },
                { id: 'auto_mechanic', key: 'auto', name: 'Auto Repair', icon: '🔧' },
                { id: 'perfumes', key: 'perfumes', name: 'Perfume Shop', icon: '💎' }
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
                  {t(`builder.niche_${n.key}`, n.name)}
                </button>
              ))}
            </div>
          </GlassCard>

          {/* Form details Customizer */}
          <GlassCard>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: 'white', marginBottom: '16px' }}>{t('builder.customizer', '2. Business Customizer')}</h3>
            
            {/* Customizer Subtabs Bar */}
            <div style={{ display: 'flex', gap: '6px', overflowX: 'auto', paddingBottom: '12px', borderBottom: '1px solid var(--border-glass)', marginBottom: '20px' }}>
              {[
                { id: 'general', key: 'general', label: 'General', icon: '📋' },
                { id: 'theme', key: 'theme', label: 'Theme', icon: '🎨' },
                { id: 'media', key: 'media', label: 'Media', icon: '🖼️' },
                { id: 'copywriting', key: 'copy', label: 'Copy', icon: '✍️' }
              ].map(tabObj => (
                <button
                  key={tabObj.id}
                  onClick={() => setCustomizerTab(tabObj.id as any)}
                  style={{
                    padding: '8px 12px',
                    borderRadius: 'var(--radius-sm)',
                    background: customizerTab === tabObj.id ? 'var(--primary)' : 'rgba(255,255,255,0.02)',
                    border: customizerTab === tabObj.id ? '1px solid var(--primary)' : '1px solid var(--border-glass)',
                    color: 'white',
                    fontWeight: 600,
                    fontSize: '12px',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'var(--transition)'
                  }}
                >
                  <span style={{ marginRight: '4px' }}>{tabObj.icon}</span> {t(`builder.tab_${tabObj.key}`, tabObj.label)}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {/* TAB 1: GENERAL */}
              {customizerTab === 'general' && (
                <>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.field_brand', 'Business / Brand Name')}</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.field_title', 'Hero Main Title')}</label>
                    <input
                      type="text"
                      value={formData.heroTitle}
                      onChange={e => setFormData({ ...formData, heroTitle: e.target.value })}
                      style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)' }}
                    />
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.field_desc', 'Hero Short Description')}</label>
                    <textarea
                      rows={3}
                      value={formData.heroSubtitle}
                      onChange={e => setFormData({ ...formData, heroSubtitle: e.target.value })}
                      style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', resize: 'none' }}
                    />
                  </div>

                  <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                    <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>{t('builder.field_services', 'Services / Feature Grid List')}</label>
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
                      <button onClick={addFeature} style={{ padding: '8px', background: 'rgba(255,255,255,0.02)', border: '1px dashed var(--border-glass)', color: 'var(--primary)', fontWeight: 600, cursor: 'pointer', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}>{t('builder.btn_add_custom', '+ Add Custom Service')}</button>
                    </div>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                    <h4 style={{ fontSize: '14px', color: 'white' }}>{t('builder.contact_title', 'Company Contact Info')}</h4>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                      <div>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>{t('builder.field_email', 'Email Address')}</label>
                        <input
                          type="text"
                          value={formData.contactEmail}
                          onChange={e => setFormData({ ...formData, contactEmail: e.target.value })}
                          style={{ width: '100%', padding: '8px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                        />
                      </div>
                      <div>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>{t('builder.field_phone', 'Phone Number')}</label>
                        <input
                          type="text"
                          value={formData.contactPhone}
                          onChange={e => setFormData({ ...formData, contactPhone: e.target.value })}
                          style={{ width: '100%', padding: '8px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                        />
                      </div>
                    </div>
                    <div>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '11px' }}>{t('builder.field_address', 'Street Address')}</label>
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
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.theme_hue', 'Brand Hue Spectrum')}</label>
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
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.theme_sat', 'Color Saturation')}</label>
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
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.theme_light', 'Accent Lightness')}</label>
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
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.theme_bg', 'Background Theme Tone')}</label>
                        <span style={{ fontSize: '12px', color: 'white', fontWeight: 'bold' }}>
                          {(formData.bgLightness || 0) > 50 ? `☀️ ${t('builder.theme_bg_light', 'Pristine Light')}` : `🌙 ${t('builder.theme_bg_dark', 'Deep Dark')}`} ({formData.bgLightness || 0}%)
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
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.theme_opacity', 'Glass Card Opacity')}</label>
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
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.media_about', 'About Section Image')}</label>
                      <input
                        type="text"
                        value={formData.aboutImageUrl || ''}
                        onChange={e => setFormData({ ...formData, aboutImageUrl: e.target.value })}
                        placeholder="Paste image URL here"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '12px' }}
                      />
                      
                      {/* Local File Upload Button */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', marginTop: '4px' }}>
                        <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{t('builder.media_upload_local', 'Or Upload Local Image:')}</span>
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
                    {formData.niche !== 'hairdresser' && formData.niche !== 'auto_mechanic' && (
                      <div style={{ borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                        <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600, display: 'block', marginBottom: '8px' }}>{t('builder.media_showcase_cards', 'Individual Showcase Card Images')}</label>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                          {featuresList.slice(0, 4).map((feat, i) => (
                            <div key={i} style={{ display: 'flex', flexDirection: 'column', gap: '4px', borderBottom: i < 3 ? '1px solid rgba(255,255,255,0.02)' : 'none', paddingBottom: i < 3 ? '10px' : '0' }}>
                              <label style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{feat || `Card #${i+1}`} {t('builder.media_card_img', 'Image URL')}</label>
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
                                <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>{t('builder.media_card_upload', 'Or Upload Card Image:')}</span>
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
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.copy_cta', 'Button Call-To-Action (CTA)')}</label>
                      <input
                        type="text"
                        value={formData.ctaText || ''}
                        onChange={e => setFormData({ ...formData, ctaText: e.target.value })}
                        placeholder="CTA Button Text"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.copy_services_title', 'Services Section Title')}</label>
                      <input
                        type="text"
                        value={formData.servicesTitle || ''}
                        onChange={e => setFormData({ ...formData, servicesTitle: e.target.value })}
                        placeholder="Services Section Title"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.copy_services_subtitle', 'Services Section Subtitle')}</label>
                      <textarea
                        rows={3}
                        value={formData.servicesSubtitle || ''}
                        onChange={e => setFormData({ ...formData, servicesSubtitle: e.target.value })}
                        placeholder="Services Section Subtitle"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', resize: 'none', fontSize: '13px', lineHeight: 1.5 }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid var(--border-glass)', paddingTop: '15px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.copy_about_title', 'About Section Title')}</label>
                      <input
                        type="text"
                        value={formData.aboutTitle || ''}
                        onChange={e => setFormData({ ...formData, aboutTitle: e.target.value })}
                        placeholder="About Section Title"
                        style={{ padding: '10px', background: '#11131f', border: '1px solid var(--border-glass)', color: 'white', borderRadius: 'var(--radius-sm)', fontSize: '13px' }}
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <label style={{ color: 'var(--text-secondary)', fontSize: '13px', fontWeight: 600 }}>{t('builder.copy_about_story', 'About Section Detailed Story')}</label>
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
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '15px' }}>
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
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

                {/* Device Resize Bar (Visible only when tab is 'visual') */}
                {previewTab === 'visual' && (
                  <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,0.02)', padding: '4px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-glass)' }}>
                    {[
                      { id: 'laptop', label: '💻 Laptop' },
                      { id: 'tablet', label: '📟 Tablet' },
                      { id: 'mobile', label: '📱 Mobile' }
                    ].map(dev => (
                      <button
                        key={dev.id}
                        onClick={() => setPreviewDevice(dev.id as any)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: 'var(--radius-sm)',
                          background: previewDevice === dev.id ? 'var(--primary)' : 'transparent',
                          border: 'none',
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '11px',
                          cursor: 'pointer',
                          transition: 'var(--transition)'
                        }}
                      >
                        {dev.label}
                      </button>
                    ))}
                  </div>
                )}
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
                  <Download size={14} /> {t('builder.btn_download', 'Download ZIP')}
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
                <div 
                  style={{
                    width: previewDevice === 'laptop' ? '100%' : previewDevice === 'tablet' ? '768px' : '375px',
                    height: '100%',
                    margin: '0 auto',
                    transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    background: 'white',
                    overflow: 'hidden',
                    boxShadow: '0 0 40px rgba(0, 0, 0, 0.5)'
                  }}
                >
                  <iframe
                    title="Website Builder Live Preview"
                    srcDoc={
                      generatedSite.html
                        .replace('<link rel="stylesheet" href="style.css">', `<style>${generatedSite.css}</style>`)
                        .replace('<script src="script.js"></script>', `<script>${generatedSite.js}</script>`)
                    }
                    style={{
                      width: '100%',
                      height: '100%',
                      border: 'none',
                      background: 'white'
                    }}
                  />
                </div>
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
                    outline: 'none',
                    filter: userPlan === 'starter' ? 'blur(6px)' : 'none',
                    userSelect: userPlan === 'starter' ? 'none' : 'auto',
                    pointerEvents: userPlan === 'starter' ? 'none' : 'auto'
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
                    outline: 'none',
                    filter: userPlan === 'starter' ? 'blur(6px)' : 'none',
                    userSelect: userPlan === 'starter' ? 'none' : 'auto',
                    pointerEvents: userPlan === 'starter' ? 'none' : 'auto'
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
                    outline: 'none',
                    filter: userPlan === 'starter' ? 'blur(6px)' : 'none',
                    userSelect: userPlan === 'starter' ? 'none' : 'auto',
                    pointerEvents: userPlan === 'starter' ? 'none' : 'auto'
                  }}
                />
              )}

              {/* Locked Paywall Glass Layer */}
              {previewTab !== 'visual' && userPlan === 'starter' && (
                <div
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    background: 'rgba(7, 8, 13, 0.85)',
                    backdropFilter: 'blur(8px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '30px',
                    gap: '16px',
                    zIndex: 10,
                    textAlign: 'center'
                  }}
                >
                  <div 
                    style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '20px',
                      color: '#ef4444',
                      boxShadow: '0 0 20px rgba(239, 68, 68, 0.2)',
                      marginBottom: '8px'
                    }}
                  >
                    🔒
                  </div>
                  <h4 style={{ fontSize: '18px', fontWeight: 800, color: 'white', margin: 0 }}>
                    Template Source Code Locked
                  </h4>
                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)', margin: 0, maxWidth: '320px', lineHeight: 1.5 }}>
                    Free trial accounts are restricted from accessing clean HTML, CSS, and JS source code arrays.
                  </p>
                  
                  <div style={{ display: 'flex', gap: '10px', width: '100%', justifyContent: 'center', marginTop: '8px' }}>
                    <button
                      onClick={() => {
                        setCheckoutAmount(9.99);
                        setCheckoutItemName(`Single Template Download: ${formData.name}`);
                        setCheckoutItemType('builder_plan');
                        setPendingAction('download');
                        setShowPaymentModal(true);
                      }}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'rgba(255,255,255,0.05)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px'
                      }}
                    >
                      Buy Template $9.99
                    </button>
                    <button
                      onClick={() => {
                        setCheckoutAmount(89.00);
                        setCheckoutItemName('Reseller Agency Plan Upgrade');
                        setCheckoutItemType('builder_plan');
                        setPendingAction('download');
                        setShowPaymentModal(true);
                      }}
                      style={{
                        padding: '8px 16px',
                        borderRadius: 'var(--radius-sm)',
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        border: 'none',
                        color: 'white',
                        fontWeight: 700,
                        fontSize: '12px',
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        boxShadow: 'var(--shadow-neon)'
                      }}
                    >
                      Upgrade Reseller Plan
                    </button>
                  </div>
                </div>
              )}
            </div>
          </GlassCard>
        </div>
      </div>


      {/* Checkout Payment Modal Overlay */}
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={checkoutAmount}
        itemName={checkoutItemName}
        itemType={checkoutItemType}
        onSuccess={handleCheckoutSuccess}
      />
    </div>
  );

  if (isAuthenticated) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg-dark, #07080d)' }}>
        <Sidebar isAdmin={isAdmin} />
        <main 
          style={{
            flex: 1,
            marginLeft: '300px',
            padding: '40px 40px 40px 0',
            minWidth: 0,
          }}
        >
          {mainContent}
        </main>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg-dark, #07080d)' }}>
      <Navbar />
      <main style={{ maxWidth: '1400px', margin: '0 auto', padding: '120px 20px 60px 20px' }}>
        {mainContent}
      </main>
    </div>
  );
}
