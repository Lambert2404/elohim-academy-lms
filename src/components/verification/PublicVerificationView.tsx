import React, { useState, useEffect } from 'react';
import { Search, ShieldCheck, AlertCircle, CheckCircle, Award, Calendar, School, ArrowLeft, Download, Loader2 } from 'lucide-react';
import { certificateService } from '../../services/certificateService';
import type { IssuedCertificate } from '../../types/brand';
import { getBrandConfig } from '../../config/brandConfig';

interface PublicVerificationViewProps {
  initialCertId?: string;
  onBackToApp?: () => void;
}

export const PublicVerificationView: React.FC<PublicVerificationViewProps> = ({
  initialCertId = '',
  onBackToApp
}) => {
  const [searchQuery, setSearchQuery] = useState(initialCertId);
  const [certificate, setCertificate] = useState<IssuedCertificate | null>(null);
  const [searched, setSearched] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const brand = getBrandConfig();

  useEffect(() => {
    if (initialCertId) {
      handleSearch(initialCertId);
    }
  }, [initialCertId]);

  const handleSearch = async (idToSearch?: string) => {
    const q = (idToSearch !== undefined ? idToSearch : searchQuery).trim();
    if (!q) return;

    setSearched(true);
    setIsSearching(true);
    try {
      const result = await certificateService.findCertificate(q);
      setCertificate(result);
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Top back button if within LMS */}
      {onBackToApp && (
        <button
          onClick={onBackToApp}
          className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </button>
      )}

      {/* Main Container */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-8 text-white text-center relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="relative z-10 max-w-xl mx-auto">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-blue-600/20 border border-blue-400/30 flex items-center justify-center">
              <ShieldCheck className="w-8 h-8 text-blue-400" />
            </div>
            <h1 className="text-2xl font-bold tracking-tight mb-2">Elohim Academy Credential Verification</h1>
            <p className="text-sm text-blue-200">
              Official public registry for validating certificates issued by Elohim Academy for Computer Networking.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-8 border-b border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30">
          <div className="max-w-xl mx-auto">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter Certificate ID (e.g. EA-NET-2026-8891)"
                  className="w-full pl-11 pr-4 py-2.5 text-sm rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-blue-500 shadow-xs"
                />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-medium text-sm rounded-xl shadow-sm transition-colors flex items-center gap-1.5"
              >
                {isSearching ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <span>Verify</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Verification Result */}
        <div className="p-8">
          {searched && certificate && (
            <div className="animate-in fade-in duration-300 max-w-2xl mx-auto">
              {certificate.status === 'valid' ? (
                <div className="border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/40 dark:bg-emerald-950/20 rounded-2xl p-6 sm:p-8">
                  {/* Status Badge */}
                  <div className="flex items-center justify-between pb-6 border-b border-emerald-200 dark:border-emerald-800/50">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                        <CheckCircle className="w-7 h-7" />
                      </div>
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/60 dark:text-emerald-300 uppercase tracking-wider">
                          Officially Valid & Authentic
                        </span>
                        <p className="text-xs text-emerald-700 dark:text-emerald-400 mt-0.5">
                          Issued by {brand.academyName}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-slate-400">Certificate ID</div>
                      <div className="text-sm font-mono font-bold text-slate-800 dark:text-slate-200">
                        {certificate.certificateId}
                      </div>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 my-6">
                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
                        Graduate Name
                      </div>
                      <div className="text-lg font-bold text-slate-900 dark:text-slate-100 mt-1">
                        {certificate.studentName}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
                        Course Credential
                      </div>
                      <div className="text-sm font-semibold text-slate-800 dark:text-slate-200 mt-1 flex items-center gap-1.5">
                        <Award className="w-4 h-4 text-blue-500 shrink-0" />
                        {certificate.courseTitle}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
                        Date Completed
                      </div>
                      <div className="text-sm text-slate-700 dark:text-slate-300 mt-1 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-slate-400" />
                        {certificate.completionDate}
                      </div>
                    </div>

                    <div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold tracking-wider">
                        Academic Standing / Score
                      </div>
                      <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                        {certificate.score}% Grade (Distinction)
                      </div>
                    </div>
                  </div>

                  {/* Signatory Details */}
                  <div className="pt-6 border-t border-emerald-200 dark:border-emerald-800/50 flex flex-wrap items-center justify-between text-xs text-slate-600 dark:text-slate-400 gap-4">
                    <div className="flex items-center gap-2">
                      <School className="w-4 h-4 text-slate-400" />
                      <span>{certificate.founderName} — {certificate.founderDesignation}</span>
                    </div>
                    <button
                      onClick={async () => {
                        setIsDownloading(true);
                        try {
                          await certificateService.downloadCertificateImage(certificate);
                        } finally {
                          setIsDownloading(false);
                        }
                      }}
                      disabled={isDownloading}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 transition shadow-sm ml-auto"
                    >
                      {isDownloading ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5" />
                          <span>Download Verified Certificate (.PNG)</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border border-rose-200 dark:border-rose-900/60 bg-rose-50/40 dark:bg-rose-950/20 rounded-2xl p-6 sm:p-8 text-center">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-600 dark:text-rose-400">
                    <AlertCircle className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-rose-900 dark:text-rose-300">
                    Certificate Revoked or Invalid
                  </h3>
                  <p className="text-xs text-rose-700 dark:text-rose-400 mt-1 max-w-md mx-auto">
                    The certificate ID <code className="font-mono font-bold">{certificate.certificateId}</code> is currently marked as {certificate.status}. Please contact the Elohim Academy Registrar.
                  </p>
                </div>
              )}
            </div>
          )}

          {searched && !certificate && (
            <div className="text-center py-10 max-w-md mx-auto">
              <div className="w-12 h-12 mx-auto mb-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
                No Certificate Found
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                We could not find any official certificate matching "{searchQuery}". Please verify the certificate identifier and try again.
              </p>
            </div>
          )}

          {!searched && (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500 text-xs">
              Enter a certificate number above to view public verification details.
            </div>
          )}
        </div>

        {/* Footer info notice */}
        <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 text-center">
          In compliance with student privacy regulations, this public registry verifies credential status only and does not disclose student contact info, email addresses, or internal activity logs.
        </div>
      </div>
    </div>
  );
};
