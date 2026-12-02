import React, { useRef, useEffect, useState } from 'react';
import type { FinalExamResult } from '../../types/user';
import { Award, CheckCircle2, Printer, X, ShieldCheck, QrCode, Download, Loader2 } from 'lucide-react';
import { getBrandConfig } from '../../config/brandConfig';
import { BrandLogo } from '../common/BrandLogo';
import { certificateService, getAppVerificationUrl } from '../../services/certificateService';
import type { IssuedCertificate } from '../../types/brand';

interface CertificateModalProps {
  result: FinalExamResult;
  studentId?: string;
  courseId?: string;
  courseTitle?: string;
  courseDescription?: string;
  onClose: () => void;
  onOpenVerify?: (certId: string) => void;
  isPreview?: boolean;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  result,
  studentId = 'EA-STD-1001',
  courseId = 'course-net-01',
  courseTitle = 'Networking Basics – From Zero to Practical Networking',
  courseDescription,
  onClose,
  onOpenVerify,
  isPreview = false
}) => {
  const certRef = useRef<HTMLDivElement>(null);
  const brand = getBrandConfig();
  const [issuedCert, setIssuedCert] = useState<IssuedCertificate | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    // Do not persist template previews into the real certificate registry
    if (isPreview || result.certificateId === 'EA-PREVIEW-2026') {
      return;
    }
    // Automatically issue and register in central credential registry
    const cert = certificateService.issueCertificate({
      studentId,
      studentName: result.studentName,
      score: result.percentage,
      courseTitle,
      courseId
    });
    setIssuedCert(cert);
  }, [isPreview, result.certificateId, studentId, result.studentName, result.percentage, courseTitle, courseId]);

  const handlePrint = () => {
    window.print();
  };

  const prefix = courseId === 'course-cyber-net-02' ? 'EA-CYB' : (courseId !== 'course-net-01' ? 'EA-CRS' : 'EA-NET');
  const activeCertId = issuedCert ? issuedCert.certificateId : (result.certificateId || `${prefix}-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);

  const handleDownload = async () => {
    const certToDownload: IssuedCertificate = issuedCert || {
      certificateId: activeCertId,
      studentId,
      studentName: result.studentName,
      courseTitle,
      completionDate: result.completedAt || new Date().toISOString().split('T')[0],
      score: result.percentage,
      status: 'valid',
      verificationUrl: getAppVerificationUrl(activeCertId),
      founderName: brand.founderName,
      founderDesignation: brand.founderDesignation
    };

    setIsDownloading(true);
    try {
      await certificateService.downloadCertificateImage(certToDownload);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col my-6">
        {/* Modal Toolbar */}
        <div className="flex items-center justify-between px-6 py-3 bg-slate-950 border-b border-slate-800">
          <div className="flex items-center gap-2 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
            <Award className="w-4 h-4" />
            <span>{brand.academyName} Official Credential</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownload}
              disabled={isDownloading}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs rounded-lg font-bold transition shadow-sm"
            >
              {isDownloading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Certificate (.PNG)</span>
                </>
              )}
            </button>
            {onOpenVerify && (
              <button
                onClick={() => {
                  onClose();
                  onOpenVerify(activeCertId);
                }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-blue-600/30 hover:bg-blue-600/50 text-blue-300 text-xs rounded-lg font-medium transition border border-blue-500/30"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                Public Registry
              </button>
            )}
            <button
              onClick={handlePrint}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs rounded-lg font-medium transition"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
            <button
              onClick={onClose}
              className="p-1 rounded text-slate-400 hover:text-white transition ml-2"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Printable Paper (Crisp White/Light Formal Layout) */}
        <div className="p-4 sm:p-6 bg-slate-100 dark:bg-slate-950/90 flex items-start justify-center overflow-y-auto max-h-[82vh]">
          <div
            id="printable-certificate"
            ref={certRef}
            className="w-full max-w-3xl bg-white text-slate-900 border-4 border-slate-900 rounded-xl p-6 sm:p-8 text-center relative shadow-2xl overflow-hidden my-auto"
          >
            {/* Inner Formal Double Border & Architectural Corner Brackets */}
            <div className="absolute inset-2.5 border border-cyan-700/40 rounded-lg pointer-events-none" />
            <div className="absolute top-2.5 left-2.5 w-6 h-6 border-t-4 border-l-4 border-cyan-700 rounded-tl-md pointer-events-none" />
            <div className="absolute top-2.5 right-2.5 w-6 h-6 border-t-4 border-r-4 border-cyan-700 rounded-tr-md pointer-events-none" />
            <div className="absolute bottom-2.5 left-2.5 w-6 h-6 border-b-4 border-l-4 border-cyan-700 rounded-bl-md pointer-events-none" />
            <div className="absolute bottom-2.5 right-2.5 w-6 h-6 border-b-4 border-r-4 border-cyan-700 rounded-br-md pointer-events-none" />

            {/* Institution Header */}
            <div className="mb-4 relative z-10 flex flex-col items-center">
              <BrandLogo size="md" tone="light" showSlogan={false} className="mb-3" />
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 uppercase tracking-widest">
                Certificate of Completion
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {brand.tagline}
              </p>
            </div>

            <div className="w-28 h-0.5 bg-gradient-to-r from-transparent via-cyan-700 to-transparent mx-auto my-4" />

            {/* Body */}
            <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-widest mb-2">
              This is to certify that
            </p>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-950 mb-3 tracking-wide border-b-2 border-slate-200 pb-2 inline-block px-8">
              {result.studentName}
            </h2>

            <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed mb-4">
              {courseId === 'course-net-01'
                ? 'has successfully completed all 17 curriculum modules, passed 13 guided practical network labs, and demonstrated practical competency in the comprehensive final assessment for:'
                : 'has successfully completed all required curriculum modules, practical checkpoints, and demonstrated verified proficiency in the comprehensive final assessment for:'}
            </p>

            <div className="text-lg font-extrabold text-cyan-800 mb-1">
              {courseTitle}
            </div>
            <div className="text-xs text-slate-500 mb-6">
              {courseDescription || (courseId === 'course-net-01'
                ? '22 Learning Hours • OSI & TCP/IP Architecture, IPv4 Subnetting, Ethernet MAC Forwarding, Layer 3 Routing, DHCP, DNS, and Diagnostic Troubleshooting.'
                : 'Elohim Academy Verified Practical Curriculum Standard')}
            </div>

            {/* Credential Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs">
              <div>
                <span className="block text-slate-500 text-[10px] uppercase font-mono">Date Issued</span>
                <span className="text-slate-900 font-semibold">{result.completedAt}</span>
              </div>

              <div className="sm:text-center">
                <span className="block text-slate-500 text-[10px] uppercase font-mono">Academic Score</span>
                <span className="text-emerald-700 font-bold font-mono text-sm">{result.percentage}% (PASSED)</span>
              </div>

              <div className="sm:text-right">
                <span className="block text-slate-500 text-[10px] uppercase font-mono">Certificate ID</span>
                <span className="text-cyan-800 font-mono text-xs font-bold">{activeCertId}</span>
              </div>
            </div>

            {/* Authority Titles & Verification Seal (never render fake cursive signatures) */}
            <div className="mt-7 pt-5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 px-4 text-xs text-slate-600">
              <div className="text-center w-48">
                {brand.isAuthenticSignatureSupplied && brand.signatureImageUrl ? (
                  <img
                    src={brand.signatureImageUrl}
                    alt={brand.founderName}
                    className="h-10 mx-auto object-contain mb-1"
                  />
                ) : (
                  <div className="font-semibold text-slate-900 text-xs mb-1">{brand.founderName}</div>
                )}
                <div className="border-t border-slate-300 pt-1 text-[10px] uppercase text-slate-500">
                  {brand.founderDesignation}
                </div>
              </div>

              {/* Verification Seal Badge */}
              <div className="w-16 h-16 rounded-full border-2 border-cyan-700 flex flex-col items-center justify-center text-cyan-800 bg-cyan-50 shadow-xs">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-[8px] font-mono font-bold tracking-tight">VERIFIED</span>
              </div>

              <div className="text-center w-48">
                <div className="font-semibold text-slate-900 text-xs mb-1">Academic Registry</div>
                <div className="border-t border-slate-300 pt-1 text-[10px] uppercase text-slate-500">
                  Office of Assessments
                </div>
              </div>
            </div>

            {/* Verification Link Info */}
            <div className="mt-6 pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] text-slate-500 font-mono">
              <div className="flex items-center gap-1.5 truncate max-w-full sm:max-w-md">
                <QrCode className="w-4 h-4 text-cyan-700 shrink-0" />
                <span>Verify at: </span>
                <a
                  href={issuedCert?.verificationUrl || getAppVerificationUrl(activeCertId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-800 hover:underline truncate font-semibold"
                >
                  {issuedCert?.verificationUrl || getAppVerificationUrl(activeCertId)}
                </a>
              </div>
              <span className="shrink-0 font-semibold text-slate-700">{brand.academyName}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
