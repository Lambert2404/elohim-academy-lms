import type { IssuedCertificate } from '../types/brand';
import { getBrandConfig } from '../config/brandConfig';

const STORAGE_CERTS_KEY = 'elohim_lms_issued_certificates_v1';

export const OFFICIAL_REGISTRY_BASE = 'https://lambert2404.github.io/elohim-academy-lms/';

const DEFAULT_CERTIFICATES: IssuedCertificate[] = [
  {
    certificateId: 'EA-NET-2026-8891',
    studentId: 'EA-STU-1001',
    studentName: 'Lambert Mmuni',
    courseTitle: 'Networking Basics – From Zero to Practical Networking',
    completionDate: '2026-11-28',
    score: 96,
    status: 'valid',
    verificationUrl: `${OFFICIAL_REGISTRY_BASE}?verify=EA-NET-2026-8891`,
    founderName: 'Dr. S. K. Elohim',
    founderDesignation: 'Founder, Elohim Academy'
  }
];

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
    if (url.hostname.endsWith('github.io')) {
      if (!basePath.includes('elohim-academy-lms')) {
        basePath = '/elohim-academy-lms/';
      }
      return `${url.origin}${basePath}?verify=${encodeURIComponent(certId)}`;
    }
    // In local dev, allow localhost verification link while still maintaining repo compatibility
    if (url.hostname === 'localhost' || url.hostname === '127.0.0.1') {
      return `${url.origin}${basePath}?verify=${encodeURIComponent(certId)}`;
    }
    return `${url.origin}${basePath}?verify=${encodeURIComponent(certId)}`;
  }
  return `${OFFICIAL_REGISTRY_BASE}?verify=${encodeURIComponent(certId)}`;
}

function getStoredCertificates(): IssuedCertificate[] {
  try {
    const raw = localStorage.getItem(STORAGE_CERTS_KEY);
    if (raw) {
      let parsed: IssuedCertificate[] = JSON.parse(raw);
      // Ensure foundational certificate exists
      if (!parsed.some(c => c.certificateId === 'EA-NET-2026-8891')) {
        parsed.unshift(...DEFAULT_CERTIFICATES);
      }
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
    } else {
      saveCertificates(DEFAULT_CERTIFICATES);
      return [...DEFAULT_CERTIFICATES];
    }
  } catch (e) {
    console.error('Failed to read certificates', e);
  }

  return [...DEFAULT_CERTIFICATES];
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

  async findCertificate(certificateId: string): Promise<IssuedCertificate | null> {
    const local = this.getCertificate(certificateId);
    if (local) return local;

    // Attempt Supabase fetch if configured
    try {
      const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || '';
      const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';
      if (SUPABASE_URL && SUPABASE_ANON_KEY) {
        const res = await fetch(`${SUPABASE_URL}/rest/v1/certificates?certificate_id=eq.${encodeURIComponent(certificateId)}&limit=1`, {
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
          }
        });
        if (res.ok) {
          const rows = await res.json();
          if (rows && rows.length > 0) {
            const row = rows[0];
            const cert: IssuedCertificate = {
              certificateId: row.certificate_id,
              studentId: row.student_id,
              studentName: row.student_name,
              courseTitle: row.course_title,
              completionDate: row.completion_date,
              score: row.score,
              status: row.status,
              verificationUrl: row.verification_url || getAppVerificationUrl(row.certificate_id),
              founderName: row.founder_name,
              founderDesignation: row.founder_designation
            };
            return cert;
          }
        }
      }
    } catch (e) {
      console.warn('Supabase certificate lookup skipped or failed', e);
    }

    return null;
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
    courseTitle?: string;
    courseId?: string;
  }): IssuedCertificate {
    const certs = getStoredCertificates();
    const brand = getBrandConfig();
    const resolvedTitle = params.courseTitle || 'Networking Basics – From Zero to Practical Networking';

    // Check if student already has a valid certificate for THIS specific course
    const existing = certs.find(
      c => c.studentId === params.studentId && c.status === 'valid' && c.courseTitle === resolvedTitle
    );
    if (existing) {
      return existing;
    }

    const prefix = params.courseId === 'course-cyber-net-02' ? 'EA-CYB' : (params.courseId && params.courseId !== 'course-net-01' ? 'EA-CRS' : 'EA-NET');
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const certId = `${prefix}-${new Date().getFullYear()}-${randomSuffix}`;

    const newCert: IssuedCertificate = {
      certificateId: certId,
      studentId: params.studentId,
      studentName: params.studentName,
      courseTitle: resolvedTitle,
      completionDate: new Date().toISOString().split('T')[0],
      score: params.score,
      status: 'valid',
      verificationUrl: getAppVerificationUrl(certId),
      founderName: brand.founderName,
      founderDesignation: brand.founderDesignation
    };

    certs.push(newCert);
    saveCertificates(certs);

    // Asynchronously replicate to Supabase if configured
    try {
      const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || '';
      const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';
      if (SUPABASE_URL && SUPABASE_ANON_KEY) {
        fetch(`${SUPABASE_URL}/rest/v1/certificates`, {
          method: 'POST',
          headers: {
            'apikey': SUPABASE_ANON_KEY,
            'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
            'Prefer': 'resolution=merge-duplicates'
          },
          body: JSON.stringify({
            certificate_id: newCert.certificateId,
            student_id: newCert.studentId,
            student_name: newCert.studentName,
            course_title: newCert.courseTitle,
            completion_date: newCert.completionDate,
            score: newCert.score,
            status: newCert.status,
            verification_url: newCert.verificationUrl,
            founder_name: newCert.founderName,
            founder_designation: newCert.founderDesignation
          })
        }).catch(() => {});
      }
    } catch {}

    return newCert;
  },

  revokeCertificate(certificateId: string): boolean {
    const certs = getStoredCertificates();
    const cert = certs.find(c => c.certificateId === certificateId);
    if (!cert) return false;
    cert.status = 'revoked';
    saveCertificates(certs);
    return true;
  },

  /**
   * Generates a high-resolution, institutional-grade certificate image (PNG)
   * and triggers an automatic download to the user's device.
   */
  async downloadCertificateImage(cert: IssuedCertificate): Promise<void> {
    const width = 1600;
    const height = 1130;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Crisp White / Light Formal Paper Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);

    const washGrad = ctx.createLinearGradient(0, 0, width, height);
    washGrad.addColorStop(0, '#f8fafc');
    washGrad.addColorStop(0.5, '#ffffff');
    washGrad.addColorStop(1, '#f0fdfa');
    ctx.fillStyle = washGrad;
    ctx.fillRect(36, 36, width - 72, height - 72);

    // 2. Formal Borders & Architectural Corner Brackets
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 6;
    ctx.strokeRect(32, 32, width - 64, height - 64);

    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, 48, width - 96, height - 96);

    const cornerSize = 44;
    ctx.fillStyle = '#0e7490';
    ctx.fillRect(32, 32, cornerSize, 6);
    ctx.fillRect(32, 32, 6, cornerSize);
    ctx.fillRect(width - 32 - cornerSize, 32, cornerSize, 6);
    ctx.fillRect(width - 38, 32, 6, cornerSize);
    ctx.fillRect(32, height - 38, cornerSize, 6);
    ctx.fillRect(32, height - 32 - cornerSize, 6, cornerSize);
    ctx.fillRect(width - 32 - cornerSize, height - 38, cornerSize, 6);
    ctx.fillRect(width - 38, height - 32 - cornerSize, 6, cornerSize);

    // 3. Institution Header Pill
    ctx.fillStyle = '#ecfeff';
    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 1.5;
    const badgeW = 360;
    const badgeH = 46;
    const badgeX = (width - badgeW) / 2;
    const badgeY = 85;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 23);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0e7490';
    ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '3px';
    ctx.fillText('ELOHIM ACADEMY', width / 2, badgeY + 29);

    // 4. Main Certificate Title
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 46px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '4px';
    ctx.fillText('CERTIFICATE OF COMPLETION', width / 2, 198);

    ctx.fillStyle = '#475569';
    ctx.font = '18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '0px';
    ctx.fillText('Empowering Minds. Building Skills. Transforming Futures.', width / 2, 238);

    // Divider Line
    const divGrad = ctx.createLinearGradient(width / 2 - 250, 0, width / 2 + 250, 0);
    divGrad.addColorStop(0, 'transparent');
    divGrad.addColorStop(0.5, '#0e7490');
    divGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 250, 275);
    ctx.lineTo(width / 2 + 250, 275);
    ctx.stroke();

    // 5. Recipient Section
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '3px';
    ctx.fillText('THIS IS TO CERTIFY THAT', width / 2, 345);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 50px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '1px';
    ctx.fillText(cert.studentName, width / 2, 420);

    // Name Underline Rule
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 320, 445);
    ctx.lineTo(width / 2 + 320, 445);
    ctx.stroke();

    // 6. Curriculum Statement
    ctx.fillStyle = '#334155';
    ctx.font = '18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '0px';
    const isNetBasics = cert.courseTitle.toLowerCase().includes('networking basics');
    if (isNetBasics) {
      ctx.fillText('has successfully satisfied all 17 curriculum modules, passed 13 guided practical network labs,', width / 2, 495);
      ctx.fillText('and demonstrated verified technical competency in the comprehensive final assessment for:', width / 2, 525);
    } else {
      ctx.fillText('has successfully completed all required curriculum modules, practical checkpoints,', width / 2, 495);
      ctx.fillText('and demonstrated verified technical proficiency in the comprehensive final assessment for:', width / 2, 525);
    }

    // Course Title
    ctx.fillStyle = '#0e7490';
    ctx.font = 'bold 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(cert.courseTitle, width / 2, 585);

    ctx.fillStyle = '#64748b';
    ctx.font = '15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(
      isNetBasics
        ? '22 Learning Hours • OSI & TCP/IP Architecture, IPv4 Subnetting, Ethernet MAC Forwarding, Layer 3 Routing, DHCP, DNS & Diagnostics'
        : 'Elohim Academy Official Course Certificate • Verified Practical Curriculum Standard',
      width / 2,
      625
    );

    // 7. Credential Info Box
    const boxW = 1200;
    const boxH = 100;
    const boxX = (width - boxW) / 2;
    const boxY = 675;
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 16);
    ctx.fill();
    ctx.stroke();

    // Date Issued
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'left';
    ctx.fillText('DATE ISSUED', boxX + 60, boxY + 38);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(cert.completionDate, boxX + 60, boxY + 68);

    // Score
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ACADEMIC SCORE', width / 2, boxY + 38);
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${cert.score}% (PASSED)`, width / 2, boxY + 68);

    // Certificate ID
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('CERTIFICATE ID', boxX + boxW - 60, boxY + 38);
    ctx.fillStyle = '#0e7490';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(cert.certificateId, boxX + boxW - 60, boxY + 68);

    // 8. Formal Authority Titles & Verification Seal (no fake cursive glyphs)
    const sigY = 905;

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(cert.founderName || 'Dr. S. K. Elohim', 360, sigY - 15);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(220, sigY);
    ctx.lineTo(500, sigY);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(cert.founderDesignation || 'Founder, Elohim Academy', 360, sigY + 22);

    // Center Seal Badge
    const sealX = width / 2;
    const sealY = sigY - 5;
    const sealRadius = 54;

    ctx.fillStyle = '#ecfeff';
    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sealX, sealY, sealRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sealX, sealY, sealRadius - 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('ELOHIM', sealX, sealY - 10);
    ctx.fillStyle = '#047857';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('VERIFIED', sealX, sealY + 10);
    ctx.fillStyle = '#0e7490';
    ctx.font = 'bold 9px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('CREDENTIAL', sealX, sealY + 27);

    // Right Authority Title
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('Academic Registry', width - 360, sigY - 15);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width - 500, sigY);
    ctx.lineTo(width - 220, sigY);
    ctx.stroke();
    ctx.fillStyle = '#64748b';
    ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('Office of Assessments & Records', width - 360, sigY + 22);

    // 9. Public Verification Footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#475569';
    ctx.font = '13px monospace';
    const verifyUrl = `${OFFICIAL_REGISTRY_BASE}?verify=${encodeURIComponent(cert.certificateId)}`;
    ctx.fillText(`Public Verification Registry: ${verifyUrl}`, width / 2, height - 60);

    // 10. Trigger Instant Download File
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve();
          return;
        }
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Elohim_Academy_Certificate_${cert.certificateId}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        resolve();
      }, 'image/png');
    });
  }
};
