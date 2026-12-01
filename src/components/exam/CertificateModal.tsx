import React, { useRef, useEffect, useState } from 'react';
import type { FinalExamResult } from '../../types/user';
import { Award, CheckCircle2, Printer, X, ShieldCheck, QrCode, Download, Loader2 } from 'lucide-react';
import { getBrandConfig } from '../../config/brandConfig';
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
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  result,
  studentId = 'EA-STD-1001',
  courseId = 'course-net-01',
  courseTitle = 'Networking Basics – From Zero to Practical Networking',
  courseDescription,
  onClose,
  onOpenVerify
}) => {
  const certRef = useRef<HTMLDivElement>(null);
  const brand = getBrandConfig();
  const [issuedCert, setIssuedCert] = useState<IssuedCertificate | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    // Automatically issue and register in central credential registry
    const cert = certificateService.issueCertificate({
      studentId,
      studentName: result.studentName,
      score: result.percentage,
      courseTitle,
      courseId
    });
    setIssuedCert(cert);
  }, [studentId, result.studentName, result.percentage, courseTitle, courseId]);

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

        {/* Certificate Canvas */}
        <div className="p-8 bg-slate-950 flex items-center justify-center">
          <div
            id="printable-certificate"
            ref={certRef}
            className="w-full max-w-3xl bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 border-4 border-cyan-500/40 rounded-2xl p-10 text-center relative shadow-2xl overflow-hidden"
          >
            {/* Elegant Background Accents */}
            <div className="absolute top-0 left-0 w-40 h-40 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Institution Header */}
            <div className="mb-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-800/80 text-cyan-300 text-xs font-semibold tracking-wider uppercase mb-2">
                <Award className="w-3.5 h-3.5" />
                {brand.academyName}
              </div>
              <h1 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-blue-300 to-cyan-200 uppercase tracking-widest">
                Certificate of Completion
              </h1>
              <p className="text-xs text-slate-400 italic mt-1">
                {brand.tagline}
              </p>
            </div>

            <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-cyan-500 to-transparent mx-auto my-4" />

            {/* Body */}
            <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">
              This is to certify that
            </p>

            <h2 className="text-2xl font-bold text-white mb-3 tracking-wide border-b border-slate-800 pb-2 inline-block px-8">
              {result.studentName}
            </h2>

            <p className="text-xs text-slate-300 max-w-lg mx-auto leading-relaxed mb-4">
              {courseId === 'course-net-01'
                ? 'has successfully completed all 17 curriculum modules, passed 13 guided practical network labs, and demonstrated practical competency in the comprehensive final assessment for:'
                : 'has successfully completed all required curriculum modules, practical checkpoints, and demonstrated verified proficiency in the comprehensive final assessment for:'}
            </p>

            <div className="text-lg font-bold text-cyan-300 mb-1">
              {courseTitle}
            </div>
            <div className="text-xs text-slate-400 mb-6">
              {courseDescription || (courseId === 'course-net-01'
                ? '22 Learning Hours • OSI & TCP/IP Architecture, IPv4 Subnetting, Ethernet MAC Forwarding, Layer 3 Routing, DHCP, DNS, and Diagnostic Troubleshooting.'
                : 'Elohim Academy Accredited Institutional Credential • Verified Practical Curriculum & Competency Standard')}
            </div>

            {/* Credential Details Grid */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-800/80 text-left text-xs">
              <div>
                <span className="block text-slate-500 text-[10px] uppercase font-mono">Date Issued</span>
                <span className="text-slate-200 font-medium">{result.completedAt}</span>
              </div>

              <div className="text-center">
                <span className="block text-slate-500 text-[10px] uppercase font-mono">Academic Score</span>
                <span className="text-emerald-400 font-bold font-mono text-sm">{result.percentage}% (PASSED)</span>
              </div>

              <div className="text-right">
                <span className="block text-slate-500 text-[10px] uppercase font-mono">Certificate ID</span>
                <span className="text-cyan-400 font-mono text-xs font-bold">{activeCertId}</span>
              </div>
            </div>

            {/* Signatures & Seal */}
            <div className="mt-8 pt-6 border-t border-slate-800/80 flex items-center justify-between px-6 text-xs text-slate-400">
              <div className="text-center w-48">
                {brand.isAuthenticSignatureSupplied && brand.signatureImageUrl ? (
                  <img
                    src={brand.signatureImageUrl}
                    alt={brand.founderName}
                    className="h-10 mx-auto object-contain mb-1"
                  />
                ) : (
                  <div className="font-serif italic text-slate-200 text-sm mb-1">{brand.founderName}</div>
                )}
                <div className="border-t border-slate-700 pt-1 text-[10px] uppercase">
                  {brand.founderDesignation}
                </div>
              </div>

              {/* Institution Seal Badge */}
              <div className="w-14 h-14 rounded-full border-2 border-cyan-500/50 flex flex-col items-center justify-center text-cyan-400 bg-cyan-950/40 shadow-inner">
                <CheckCircle2 className="w-6 h-6" />
                <span className="text-[8px] font-mono tracking-tighter">OFFICIAL</span>
              </div>

              <div className="text-center w-48">
                <div className="font-serif italic text-slate-200 text-sm mb-1">Academic Department</div>
                <div className="border-t border-slate-700 pt-1 text-[10px] uppercase">
                  Registry of Examinations
                </div>
              </div>
            </div>

            {/* Verification Link Info */}
            <div className="mt-6 pt-4 border-t border-slate-900 flex items-center justify-between text-[11px] text-slate-500 font-mono">
              <div className="flex items-center gap-1.5 truncate max-w-md">
                <QrCode className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                <span>Verify at: </span>
                <a
                  href={issuedCert?.verificationUrl || getAppVerificationUrl(activeCertId)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 hover:underline truncate"
                >
                  {issuedCert?.verificationUrl || getAppVerificationUrl(activeCertId)}
                </a>
              </div>
              <span className="shrink-0">Elohim Academy Standard</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
