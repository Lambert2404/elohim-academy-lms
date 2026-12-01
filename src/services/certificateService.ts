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

    // 1. Background Gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width, height);
    bgGrad.addColorStop(0, '#020617');
    bgGrad.addColorStop(0.5, '#0b1329');
    bgGrad.addColorStop(1, '#020617');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    // Subtle Radial Glow Accents
    const radialTopLeft = ctx.createRadialGradient(200, 200, 10, 200, 200, 450);
    radialTopLeft.addColorStop(0, 'rgba(6, 182, 212, 0.12)');
    radialTopLeft.addColorStop(1, 'transparent');
    ctx.fillStyle = radialTopLeft;
    ctx.fillRect(0, 0, 800, 600);

    const radialBottomRight = ctx.createRadialGradient(width - 200, height - 200, 10, width - 200, height - 200, 450);
    radialBottomRight.addColorStop(0, 'rgba(59, 130, 246, 0.12)');
    radialBottomRight.addColorStop(1, 'transparent');
    ctx.fillStyle = radialBottomRight;
    ctx.fillRect(800, 500, 800, 630);

    // 2. Borders & Geometric Frames
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 6;
    ctx.strokeRect(30, 30, width - 60, height - 60);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 2;
    ctx.strokeRect(46, 46, width - 92, height - 92);

    // Corner Ornaments
    const cornerSize = 40;
    ctx.fillStyle = '#06b6d4';
    // Top-Left
    ctx.fillRect(30, 30, cornerSize, 6);
    ctx.fillRect(30, 30, 6, cornerSize);
    // Top-Right
    ctx.fillRect(width - 30 - cornerSize, 30, cornerSize, 6);
    ctx.fillRect(width - 36, 30, 6, cornerSize);
    // Bottom-Left
    ctx.fillRect(30, height - 36, cornerSize, 6);
    ctx.fillRect(30, height - 30 - cornerSize, 6, cornerSize);
    // Bottom-Right
    ctx.fillRect(width - 30 - cornerSize, height - 36, cornerSize, 6);
    ctx.fillRect(width - 36, height - 30 - cornerSize, 6, cornerSize);

    // 3. Header Institution Badge
    ctx.fillStyle = '#083344';
    ctx.strokeStyle = '#0e7490';
    ctx.lineWidth = 1.5;
    const badgeW = 340;
    const badgeH = 46;
    const badgeX = (width - badgeW) / 2;
    const badgeY = 85;
    ctx.beginPath();
    ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 23);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.textAlign = 'center';
    ctx.letterSpacing = '3px';
    ctx.fillText('ELOHIM ACADEMY', width / 2, badgeY + 29);

    // 4. Main Certificate Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 48px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '5px';
    ctx.fillText('CERTIFICATE OF COMPLETION', width / 2, 200);

    ctx.fillStyle = '#94a3b8';
    ctx.font = 'italic 18px Georgia, serif';
    ctx.letterSpacing = '0px';
    ctx.fillText('Empowering Minds. Building Skills. Transforming Futures.', width / 2, 240);

    // Divider Line
    const divGrad = ctx.createLinearGradient(width / 2 - 250, 0, width / 2 + 250, 0);
    divGrad.addColorStop(0, 'transparent');
    divGrad.addColorStop(0.5, '#06b6d4');
    divGrad.addColorStop(1, 'transparent');
    ctx.strokeStyle = divGrad;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 250, 275);
    ctx.lineTo(width / 2 + 250, 275);
    ctx.stroke();

    // 5. Recipient Section
    ctx.fillStyle = '#94a3b8';
    ctx.font = 'bold 16px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '3px';
    ctx.fillText('THIS IS TO OFFICIALLY CERTIFY THAT', width / 2, 345);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 50px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '1px';
    ctx.fillText(cert.studentName, width / 2, 420);

    // Name Underline Rule
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 320, 445);
    ctx.lineTo(width / 2 + 320, 445);
    ctx.stroke();

    // 6. Curriculum Statement
    ctx.fillStyle = '#cbd5e1';
    ctx.font = '18px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.letterSpacing = '0px';
    const isNetBasics = cert.courseTitle.toLowerCase().includes('networking basics');
    if (isNetBasics) {
      ctx.fillText('has successfully satisfied all 17 curriculum modules, passed 13 guided practical network labs,', width / 2, 495);
      ctx.fillText('and demonstrated verified technical competency in the comprehensive final assessment for:', width / 2, 525);
    } else {
      ctx.fillText('has successfully completed all required curriculum modules, practical checkpoints,', width / 2, 495);
      ctx.fillText('and demonstrated verified professional mastery in the final qualification assessment for:', width / 2, 525);
    }

    // Course Title
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 34px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(cert.courseTitle, width / 2, 585);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(
      isNetBasics
        ? '22 Learning Hours • OSI & TCP/IP Architecture, IPv4 Subnetting, Ethernet MAC Forwarding, Layer 3 Routing, DHCP, DNS & Diagnostics'
        : 'Elohim Academy Accredited Institutional Credential • Verified Practical Curriculum & Competency Standard',
      width / 2,
      625
    );

    // 7. Credential Info Box
    const boxW = 1200;
    const boxH = 100;
    const boxX = (width - boxW) / 2;
    const boxY = 675;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#334155';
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
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 20px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(cert.completionDate, boxX + 60, boxY + 68);

    // Score
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('ACADEMIC SCORE', width / 2, boxY + 38);
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 22px monospace';
    ctx.fillText(`${cert.score}% (PASSED - HONORS)`, width / 2, boxY + 68);

    // Certificate ID
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 12px monospace';
    ctx.textAlign = 'right';
    ctx.fillText('CERTIFICATE ID', boxX + boxW - 60, boxY + 38);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 20px monospace';
    ctx.fillText(cert.certificateId, boxX + boxW - 60, boxY + 68);

    // 8. Signatures & Official Academy Seal
    const sigY = 905;

    // Left Signature: Founder
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'italic 26px Georgia, serif';
    ctx.fillText(cert.founderName || 'Dr. S. K. Elohim', 360, sigY - 15);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(220, sigY);
    ctx.lineTo(500, sigY);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText(cert.founderDesignation || 'Founder, Elohim Academy', 360, sigY + 22);

    // Center Seal Badge
    const sealX = width / 2;
    const sealY = sigY - 5;
    const sealRadius = 54;

    ctx.fillStyle = '#083344';
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(sealX, sealY, sealRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(sealX, sealY, sealRadius - 6, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 11px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('OFFICIAL', sealX, sealY - 8);
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('★ 2026 ★', sealX, sealY + 12);
    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 9px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('ACCREDITED', sealX, sealY + 27);

    // Right Signature: Academic Registry
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'italic 24px Georgia, serif';
    ctx.fillText('Academic Department', width - 360, sigY - 15);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width - 500, sigY);
    ctx.lineTo(width - 220, sigY);
    ctx.stroke();
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
    ctx.fillText('Registry of Examinations & Standards', width - 360, sigY + 22);

    // 9. Public Verification Footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#64748b';
    ctx.font = '13px monospace';
    const verifyUrl = `${OFFICIAL_REGISTRY_BASE}?verify=${encodeURIComponent(cert.certificateId)}`;
    ctx.fillText(`Official Public Verification Registry: ${verifyUrl}`, width / 2, height - 60);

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
