'use client';

import { useState, useEffect } from 'react';
import en from '@/messages/en.json';
import fr from '@/messages/fr.json';
import es from '@/messages/es.json';
import pt from '@/messages/pt.json';

const dictionaries: Record<string, any> = { en, fr, es, pt };

export function useTranslation() {
  const [locale, setLocale] = useState('en');

  useEffect(() => {
    // Read the current locale cookie
    const savedLocale = document.cookie
      .split('; ')
      .find((row) => row.startsWith('NEXT_LOCALE='))
      ?.split('=')[1];
    
    if (savedLocale && ['en', 'fr', 'es', 'pt'].includes(savedLocale)) {
      setLocale(savedLocale);
    }
  }, []);

  const changeLocale = (newLocale: string) => {
    setLocale(newLocale);
    document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
    window.location.reload();
  };

  const t = (keyPath: string, defaultValue: string = ''): string => {
    const dict = dictionaries[locale] || dictionaries['en'];
    const keys = keyPath.split('.');
    let result: any = dict;
    
    for (const key of keys) {
      if (result && typeof result === 'object' && key in result) {
        result = result[key];
      } else {
        return defaultValue || keyPath;
      }
    }
    
    return typeof result === 'string' ? result : (defaultValue || keyPath);
  };

  return { t, locale, changeLocale };
}
