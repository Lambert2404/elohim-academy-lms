import React from 'react';
import type { Course } from '../../types/course';
import type { UserProfile } from '../../types/auth';
import { paymentService } from '../../services/paymentService';
import { whatsappService } from '../../services/whatsappService';
import { useTranslation } from '../../i18n/LanguageContext';
import {
  Lock,
  ShieldAlert,
  ArrowRight,
  MessageSquare,
  CheckCircle2,
  ExternalLink,
  Sparkles
} from 'lucide-react';

interface CourseAccessGuardProps {
  course: Course;
  currentUser: UserProfile | null;
  onOpenCheckout: (course: Course) => void;
  onOpenAuth: () => void;
  children: React.ReactNode;
}

export const CourseAccessGuard: React.FC<CourseAccessGuardProps> = ({
  course,
  currentUser,
  onOpenCheckout,
  onOpenAuth,
  children
}) => {
  const { t } = useTranslation();
  const userId = currentUser ? currentUser.id : 'guest-student';
  const hasAccess = paymentService.hasCourseAccess(userId, course.id, course.accessType);

  if (hasAccess) {
    return <>{children}</>;
  }

  const priceTzs = course.priceTzs || (course.price ? course.price * 2600 : 65000);

  const handleOpenWhatsApp = () => {
    const url = whatsappService.generateWhatsAppLink({
      studentName: currentUser?.fullName || 'Prospective Student',
      studentEmail: currentUser?.email,
      courseTitle: course.title,
      courseId: course.id,
      priceTzs,
      inquiryType: 'enrollment'
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-100 p-6 lg:p-12 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-slate-950 border border-slate-800 rounded-3xl p-8 lg:p-10 shadow-2xl relative overflow-hidden space-y-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Lock Banner */}
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5" />
              {t('guard_badge')}
            </div>
            <h2 className="text-xl lg:text-2xl font-black text-white">
              {t('guard_title')}
            </h2>
          </div>
        </div>

        {/* Course Info */}
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              {course.category}
            </span>
            <div className="text-right">
              {course.accessType === 'paid' ? (
                <>
                  <span className="text-xl font-black text-cyan-400 font-mono">
                    TZS {priceTzs.toLocaleString()}
                  </span>
                  <span className="text-[10px] text-slate-500 ml-1 font-mono">
                    (~${course.priceUsd || Math.round(priceTzs / 2600)} USD)
                  </span>
                </>
              ) : (
                <span className="text-xs font-bold uppercase px-2.5 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {course.accessType === 'admin_assigned' ? 'Admin Assigned Only' : 'Restricted Cohort'}
                </span>
              )}
            </div>
          </div>

          <h3 className="text-base font-bold text-white">
            {course.title}
          </h3>

          <p className="text-xs text-slate-400 leading-relaxed">
            {course.subtitle || course.description}
          </p>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-[11px] text-slate-300">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Full Video Lecture Stream</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Interactive Checkpoints</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Verifiable Certificate</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Official WhatsApp Support</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="space-y-3 pt-2">
          {course.accessType === 'paid' ? (
            <button
              onClick={() => onOpenCheckout(course)}
              className="w-full py-3.5 px-6 rounded-2xl font-bold text-xs bg-cyan-500 hover:bg-cyan-400 text-slate-950 transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t('guard_enroll_btn')} (TZS {priceTzs.toLocaleString()})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="p-4 rounded-2xl bg-purple-950/30 border border-purple-500/30 text-xs text-purple-200 text-center leading-relaxed">
              This is an <strong>{course.accessType === 'admin_assigned' ? 'Admin-Assigned' : 'Restricted'}</strong> academic program. Contact Elohim Academy Admissions on WhatsApp (+255789418753) to request manual cohort activation.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={handleOpenWhatsApp}
              className="py-2.5 px-4 rounded-xl font-semibold text-xs bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 transition flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>{t('guard_whatsapp_btn')}</span>
              <ExternalLink className="w-3 h-3" />
            </button>

            {!currentUser && (
              <button
                onClick={onOpenAuth}
                className="py-2.5 px-4 rounded-xl font-semibold text-xs bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 transition"
              >
                {t('guard_signin_btn')}
              </button>
            )}
          </div>
        </div>

        {/* Security Notice */}
        <div className="text-center text-[10px] text-slate-500 leading-tight">
          Protected by Elohim Academy Server-Side Authorization. Access is automatically activated upon verified Mobile Money payment or authorized manual administrator approval.
        </div>
      </div>
    </div>
  );
};
