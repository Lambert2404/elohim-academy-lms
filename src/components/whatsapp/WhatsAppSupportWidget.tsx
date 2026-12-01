import React, { useState } from 'react';
import type { UserProfile } from '../../types/auth';
import { whatsappService, OFFICIAL_WHATSAPP_PHONE } from '../../services/whatsappService';
import { MessageSquare, X, Send, ShieldCheck, ChevronRight } from 'lucide-react';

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
    <div className="fixed bottom-6 right-6 z-40 select-none">
      {/* Floating Toggle Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-2.5 px-4 py-3 rounded-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-2xl shadow-emerald-500/40 transition-all transform hover:scale-105 active:scale-95"
          title="Chat with Official Elohim Academy WhatsApp (+255789418753)"
        >
          <div className="relative">
            <MessageSquare className="w-5 h-5 text-slate-950" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-950 rounded-full animate-ping" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-300 rounded-full" />
          </div>
          <span className="hidden sm:inline font-extrabold tracking-wide">
            WhatsApp Support (+255789418753)
          </span>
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
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-emerald-500/20">
                <MessageSquare className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>Elohim Academy Desk</span>
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-[11px] text-emerald-400 font-mono">
                  {OFFICIAL_WHATSAPP_PHONE}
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
