import { cookies } from 'next/headers';

// Define the supported locales
export type Locale = 'en' | 'fr' | 'es' | 'pt';

export const DEFAULT_LOCALE: Locale = 'en';

// Define localized dictionaries mapping
const dictionaries = {
  en: () => import('@/messages/en.json').then((module) => module.default),
  fr: () => import('@/messages/fr.json').then((module) => module.default),
  es: () => import('@/messages/es.json').then((module) => module.default),
  pt: () => import('@/messages/pt.json').then((module) => module.default)
};

/**
 * Localization Proxy Controller
 * Handles loading translations, getting the current locale from cookies/headers,
 * and proxying translated dictionary keys.
 */
export const localeProxy = {
  /**
   * Retrieves the current locale set in cookies, falling back to English.
   */
  async getLocale(): Promise<Locale> {
    try {
      const cookieStore = await cookies();
      const localeCookie = cookieStore.get('NEXT_LOCALE');
      if (localeCookie?.value && ['en', 'fr', 'es', 'pt'].includes(localeCookie.value)) {
        return localeCookie.value as Locale;
      }
    } catch (e) {
      // Fallback for environment contexts where headers/cookies aren't available
    }
    return DEFAULT_LOCALE;
  },

  /**
   * Updates the user's preferred locale by setting a cookie.
   */
  async setLocale(locale: Locale) {
    try {
      const cookieStore = await cookies();
      cookieStore.set('NEXT_LOCALE', locale, {
        path: '/',
        maxAge: 60 * 60 * 24 * 365, // 1 year
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production'
      });
    } catch (e) {
      console.error('Failed to set locale cookie via proxy:', e);
    }
  },

  /**
   * Loads the active dictionary based on the current locale
   */
  async getDictionary() {
    const locale = await this.getLocale();
    return dictionaries[locale]();
  },

  /**
   * Helper that proxies and returns a specific nested translation key
   */
  async translate(keyPath: string, defaultValue: string = ''): Promise<string> {
    try {
      const dict = await this.getDictionary() as Record<string, any>;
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
    } catch (error) {
      return defaultValue || keyPath;
    }
  }
};
