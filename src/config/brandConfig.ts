import type { BrandConfig } from '../types/brand';

const STORAGE_KEY_BRAND = 'elohim_lms_brand_config_v1';

export const defaultBrandConfig: BrandConfig = {
  academyName: 'Elohim Academy',
  tagline: 'Empowering Minds. Building Skills. Transforming Futures.',
  logoUrl: '', // Uses clean SVG placeholder when empty
  logoPlaceholderText: 'ELOHIM ACADEMY',
  faviconUrl: '/favicon.svg',
  founderName: 'Dr. S. K. Elohim',
  founderDesignation: 'Founder, Elohim Academy',
  signatureImageUrl: '', // Placeholder until founder uploads authentic signature
  isAuthenticSignatureSupplied: false,
  sealImageUrl: '',
  contact: {
    email: 'admissions@elohim.academy',
    phone: '+1 (800) 555-ELOHIM',
    address: 'Campus Innovation Center, 100 Academic Way',
    website: 'https://elohim.academy',
    socials: {
      twitter: 'https://twitter.com/elohimacademy',
      linkedin: 'https://linkedin.com/school/elohim-academy',
      youtube: 'https://youtube.com/@ElohimAcademy'
    }
  },
  officialColors: {
    primaryNavy: '#0F172A',
    softBlue: '#38BDF8',
    mutedTeal: '#0D9488',
    warmWhite: '#F8FAFC',
    charcoal: '#1E293B'
  }
};

export function getBrandConfig(): BrandConfig {
  try {
    const saved = localStorage.getItem(STORAGE_KEY_BRAND);
    if (saved) {
      return { ...defaultBrandConfig, ...JSON.parse(saved) };
    }
  } catch (e) {
    console.error('Failed to load brand config', e);
  }
  return defaultBrandConfig;
}

export function saveBrandConfig(config: BrandConfig): void {
  try {
    localStorage.setItem(STORAGE_KEY_BRAND, JSON.stringify(config));
  } catch (e) {
    console.error('Failed to persist brand config', e);
  }
}
