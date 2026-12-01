import React, { useState } from 'react';
import type { UserProfile } from '../../types/auth';
import { whatsappService } from '../../services/whatsappService';
import { MessageCircle, X, Send, ShieldCheck, ChevronRight } from 'lucide-react';

interface WhatsAppSupportWidgetProps {
  currentUser?: UserProfile | null;
  activeCourseTitle?: string;
  activeCourseId?: string;
  hidden?: boolean;
}

export const WhatsAppSupportWidget: React.FC<WhatsAppSupportWidgetProps> = ({
  currentUser,
  activeCourseTitle,
  activeCourseId,
  hidden = false
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<'enrollment' | 'payment_assistance' | 'support' | 'general'>('enrollment');
  const [customNote, setCustomNote] = useState('');

  if (hidden) return null;

  const handleLaunchWhatsApp = () => {
    const url = whatsappService.generateWhatsAppLink({
      studentName: currentUser ? currentUser.fullName : 'Prospective Student',
      studentEmail: currentUser?.email,
      courseTitle: activeCourseTitle,
      courseId: activeCourseId,
      inquiryType: selectedTopic,
      customMessage: customNote.trim() || undefined
    });

    window.open(url, '_blank', 'noopener,noreferrer');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 select-none">
      {/* Compact Unobtrusive Floating WhatsApp Icon Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label="WhatsApp Support"
          title="WhatsApp Support"
          className="group w-11 h-11 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center shadow-lg shadow-emerald-500/25 transition-all transform hover:scale-105 active:scale-95"
        >
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            className="w-5 h-5"
            aria-hidden="true"
          >
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.97L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.8 14.07c-.24.68-1.41 1.3-1.95 1.38-.5.08-1.13.11-1.83-.11-.42-.14-.96-.31-1.66-.61-2.92-1.26-4.82-4.21-4.97-4.41-.14-.19-1.18-1.57-1.18-3 0-1.43.75-2.13 1.01-2.42.26-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.59.82 2.02.9 2.17.07.15.12.32.02.52-.1.19-.15.32-.29.49-.15.17-.31.38-.44.51-.14.15-.3.31-.13.6.17.29.75 1.24 1.62 2.01 1.11.99 2.05 1.3 2.34 1.44.29.15.46.12.63-.07.17-.19.73-.85.92-1.14.19-.29.39-.24.66-.15.27.1 1.71.81 2 .95.29.15.49.22.56.34.07.12.07.7-.17 1.38z" />
          </svg>
        </button>
      )}

      {/* Floating Expanded Popover */}
      {isOpen && (
        <div className="bg-slate-950 border border-slate-800 rounded-3xl w-80 sm:w-96 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-950 border-b border-slate-800 relative">
            <button
              onClick={() => setIsOpen(false)}
              className="absolute top-3.5 right-3.5 p-1.5 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition"
              aria-label="Close WhatsApp Support"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-emerald-500/20">
                <MessageCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Elohim Academy Support</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-[11px] text-emerald-400">
                  Official WhatsApp Help Desk
                </div>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-4 space-y-4 text-xs">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Select Inquiry Topic:
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {[
                  { id: 'enrollment', label: 'Course Enrollment & Pricing' },
                  { id: 'payment_assistance', label: 'Mobile Money Payment Help' },
                  { id: 'support', label: 'Student Learning & Access Support' },
                  { id: 'general', label: 'General Certification Inquiries' }
                ].map(topic => (
                  <button
                    key={topic.id}
                    onClick={() => setSelectedTopic(topic.id as any)}
                    className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition flex items-center justify-between ${
                      selectedTopic === topic.id
                        ? 'bg-emerald-500/10 text-emerald-300 font-bold border-emerald-500/40 shadow-xs'
                        : 'bg-slate-900 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span>{topic.label}</span>
                    {selectedTopic === topic.id && <ChevronRight className="w-3.5 h-3.5 text-emerald-400" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom note */}
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Additional Note (Optional):
              </label>
              <textarea
                value={customNote}
                onChange={(e) => setCustomNote(e.target.value)}
                placeholder="Type any questions or notes..."
                rows={2}
                className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 resize-none"
              />
            </div>

            {/* Send CTA */}
            <button
              onClick={handleLaunchWhatsApp}
              className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Start WhatsApp Conversation</span>
            </button>
          </div>

          {/* Footer disclaimer */}
          <div className="px-4 py-2 bg-slate-900/60 border-t border-slate-900 text-[10px] text-slate-500 text-center">
            Official direct chat with authorized Elohim Academy admissions.
          </div>
        </div>
      )}
    </div>
  );
};
