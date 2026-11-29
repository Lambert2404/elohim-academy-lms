import type { IssuedCertificate } from '../types/brand';
import { getBrandConfig } from '../config/brandConfig';

const STORAGE_CERTS_KEY = 'elohim_lms_issued_certificates_v1';

/**
 * Returns the canonical verification URL for a given certificate.
 * Correctly accounts for GitHub Pages repository paths (e.g. /elohim-academy-lms/)
 * and custom domain or localhost environments.
 */
export function getAppVerificationUrl(certId: string): string {
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    let basePath = url.pathname.replace(/\/index\.html$/, '');
    if (!basePath.endsWith('/')) {
      basePath += '/';
    }
    // If hosted on github.io and basePath doesn't include the repo name, ensure it is added
    if (url.hostname.endsWith('github.io') && !basePath.includes('elohim-academy-lms')) {
      basePath = '/elohim-academy-lms/';
    }
    return `${url.origin}${basePath}?verify=${encodeURIComponent(certId)}`;
  }
  return `https://lambert2404.github.io/elohim-academy-lms/?verify=${encodeURIComponent(certId)}`;
}

function getStoredCertificates(): IssuedCertificate[] {
  try {
    const raw = localStorage.getItem(STORAGE_CERTS_KEY);
    if (raw) {
      const parsed: IssuedCertificate[] = JSON.parse(raw);
      let updated = false;
      parsed.forEach(c => {
        const correctUrl = getAppVerificationUrl(c.certificateId);
        if (c.verificationUrl !== correctUrl) {
          c.verificationUrl = correctUrl;
          updated = true;
        }
      });
      if (updated) {
        saveCertificates(parsed);
      }
      return parsed;
    }
  } catch (e) {
    console.error('Failed to read certificates', e);
  }

  // Pre-seed a sample verified certificate for instant testing
  const seedCerts: IssuedCertificate[] = [
    {
      certificateId: 'EA-NET-2026-8891',
      studentId: 'EA-STD-1001',
      studentName: 'Alex Vance',
      courseTitle: 'Networking Basics – From Zero to Practical Networking',
      completionDate: '2026-11-28',
      score: 96,
      status: 'valid',
      verificationUrl: getAppVerificationUrl('EA-NET-2026-8891'),
      founderName: 'Dr. S. K. Elohim',
      founderDesignation: 'Founder, Elohim Academy'
    }
  ];

  localStorage.setItem(STORAGE_CERTS_KEY, JSON.stringify(seedCerts));
  return seedCerts;
}

function saveCertificates(certs: IssuedCertificate[]): void {
  localStorage.setItem(STORAGE_CERTS_KEY, JSON.stringify(certs));
}

export const certificateService = {
  getCertificate(certificateId: string): IssuedCertificate | null {
    const certs = getStoredCertificates();
    const found = certs.find(c => c.certificateId.trim().toUpperCase() === certificateId.trim().toUpperCase());
    return found || null;
  },

  getStudentCertificates(studentId: string): IssuedCertificate[] {
    const certs = getStoredCertificates();
    return certs.filter(c => c.studentId === studentId);
  },

  getAllCertificates(): IssuedCertificate[] {
    return getStoredCertificates();
  },

  issueCertificate(params: {
    studentId: string;
    studentName: string;
    score: number;
  }): IssuedCertificate {
    const certs = getStoredCertificates();
    const brand = getBrandConfig();

    // Check if student already has a valid certificate
    const existing = certs.find(c => c.studentId === params.studentId && c.status === 'valid');
    if (existing) {
      return existing;
    }

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const certId = `EA-NET-${new Date().getFullYear()}-${randomSuffix}`;

    const newCert: IssuedCertificate = {
      certificateId: certId,
      studentId: params.studentId,
      studentName: params.studentName,
      courseTitle: 'Networking Basics – From Zero to Practical Networking',
      completionDate: new Date().toISOString().split('T')[0],
      score: params.score,
      status: 'valid',
      verificationUrl: getAppVerificationUrl(certId),
      founderName: brand.founderName,
      founderDesignation: brand.founderDesignation
    };

    certs.push(newCert);
    saveCertificates(certs);
    return newCert;
  },

  revokeCertificate(certificateId: string): boolean {
    const certs = getStoredCertificates();
    const cert = certs.find(c => c.certificateId === certificateId);
    if (!cert) return false;
    cert.status = 'revoked';
    saveCertificates(certs);
    return true;
  }
};
