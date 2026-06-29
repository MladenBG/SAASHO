'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from '@/hooks/useTranslation';

const flagMap: Record<string, { name: string, code: string, flag: string }> = {
  en: { name: 'English (US)', code: 'US', flag: 'https://flagcdn.com/w40/us.png' },
  fr: { name: 'Français', code: 'FR', flag: 'https://flagcdn.com/w40/fr.png' },
  es: { name: 'Español', code: 'ES', flag: 'https://flagcdn.com/w40/es.png' },
  pt: { name: 'Português', code: 'PT', flag: 'https://flagcdn.com/w40/pt.png' }
};

export default function LanguageSelector() {
  const { locale, changeLocale } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const current = flagMap[locale] || flagMap.en;

  return (
    <div ref={dropdownRef} style={{ position: 'relative', display: 'inline-block', fontFamily: "'Outfit', sans-serif" }}>
      {/* Selected Language Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Select language"
        style={{
          background: 'rgba(255, 255, 255, 0.05)',
          border: '1px solid var(--border-glass)',
          padding: '8px 12px',
          borderRadius: '8px',
          color: 'white',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          fontSize: '13px',
          fontWeight: 600,
          outline: 'none',
          transition: 'all 0.2s ease-out'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
        }}
        onMouseLeave={(e) => {
          if (!isOpen) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
        }}
      >
        <img src={current.flag} alt={current.name} style={{ width: '20px', height: '14px', borderRadius: '2px', objectFit: 'cover' }} />
        <span>{current.code}</span>
        <span style={{ fontSize: '10px', opacity: 0.7, transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)', transition: '0.2s' }}>▼</span>
      </button>

      {/* Dropdown list */}
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            top: '42px',
            right: 0,
            background: 'rgba(10, 11, 22, 0.95)',
            backdropFilter: 'blur(15px)',
            border: '1px solid var(--border-glass)',
            borderRadius: '8px',
            padding: '6px',
            minWidth: '150px',
            display: 'flex',
            flexDirection: 'column',
            gap: '2px',
            boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
            zIndex: 10000
          }}
        >
          {Object.entries(flagMap).map(([langKey, data]) => {
            const isSelected = langKey === locale;
            return (
              <button
                key={langKey}
                type="button"
                onClick={() => {
                  changeLocale(langKey);
                  setIsOpen(false);
                }}
                aria-label={`Switch to ${data.name}`}
                style={{
                  background: isSelected ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                  border: 'none',
                  padding: '8px 12px',
                  borderRadius: '6px',
                  color: isSelected ? 'var(--primary)' : 'white',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px',
                  fontSize: '13px',
                  fontWeight: isSelected ? 700 : 500,
                  textAlign: 'left',
                  width: '100%',
                  outline: 'none',
                  transition: 'background 0.2s'
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) e.currentTarget.style.background = 'transparent';
                }}
              >
                <img src={data.flag} alt={data.name} style={{ width: '20px', height: '14px', borderRadius: '2px', objectFit: 'cover' }} />
                <span style={{ flex: 1 }}>{data.name}</span>
                {isSelected && <span style={{ color: 'var(--primary)', fontSize: '11px' }}>✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
