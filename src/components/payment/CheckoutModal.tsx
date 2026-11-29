import React, { useState } from 'react';
import type { Course, PaymentMethod, PaymentRecord } from '../../types/course';
import type { UserProfile } from '../../types/auth';
import { paymentService, TANZANIA_PAYMENT_CHANNELS } from '../../services/paymentService';
import { whatsappService } from '../../services/whatsappService';
import {
  X,
  CreditCard,
  Phone,
  ShieldCheck,
  Clock,
  ArrowRight,
  MessageSquare,
  AlertCircle,
  Copy,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  course: Course;
  currentUser: UserProfile | null;
  onClose: () => void;
  onOpenAuth: () => void;
  onPaymentSuccess: (payment: PaymentRecord) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  course,
  currentUser,
  onClose,
  onOpenAuth,
  onPaymentSuccess
}) => {
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('mpesa');
  const [studentPhone, setStudentPhone] = useState(currentUser?.email ? '' : '');
  const [activeStep, setActiveStep] = useState<'select' | 'pay_online' | 'pay_whatsapp' | 'submitted'>('select');
  const [currentOrder, setCurrentOrder] = useState<PaymentRecord | null>(null);
  const [transactionIdInput, setTransactionIdInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verificationError, setVerificationError] = useState('');

  if (!isOpen) return null;

  const priceTzs = course.priceTzs || (course.price ? course.price * 2600 : 65000);
  const channelInfo = TANZANIA_PAYMENT_CHANNELS[selectedMethod] || TANZANIA_PAYMENT_CHANNELS.mpesa;

  // Initialize or retrieve order
  const handleProceedToPayment = () => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }

    const order = paymentService.createPaymentOrder({
      studentId: currentUser.id,
      studentName: currentUser.fullName,
      studentEmail: currentUser.email,
      studentPhone: studentPhone || undefined,
      courseId: course.id,
      courseTitle: course.title,
      amountTzs: priceTzs,
      paymentMethod: selectedMethod
    });

    setCurrentOrder(order);

    if (selectedMethod === 'whatsapp_manual') {
      setActiveStep('pay_whatsapp');
    } else {
      setActiveStep('pay_online');
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Launch WhatsApp Chat with verified contextual prefill
  const handleOpenWhatsAppChat = () => {
    const waUrl = whatsappService.generateWhatsAppLink({
      studentName: currentUser ? currentUser.fullName : 'Prospective Student',
      studentEmail: currentUser?.email,
      studentPhone,
      courseTitle: course.title,
      courseId: course.id,
      enrollmentReference: currentOrder?.enrollmentReference || 'EA-ENR-' + Date.now().toString().slice(-6),
      paymentReference: currentOrder?.paymentReference || 'EA-PAY-' + Date.now().toString().slice(-6),
      priceTzs,
      inquiryType: 'payment_assistance'
    });

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  // Student submits operator transaction code (e.g. Vodacom/Tigo MPESA SMS code)
  const handleSubmitManualTransaction = () => {
    if (!currentOrder || !transactionIdInput.trim()) {
      setVerificationError('Please enter the transaction reference code received via SMS.');
      return;
    }

    setIsVerifying(true);
    setVerificationError('');

    // In a live integration, this triggers a gateway query or queues for admin verification.
    // For transparent verification: record transaction ID and mark pending/manually submitted.
    setTimeout(() => {
      setIsVerifying(false);
      currentOrder.providerTransactionId = transactionIdInput.trim();
      currentOrder.notes = `Student submitted transaction code: ${transactionIdInput.trim()}`;
      setActiveStep('submitted');
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-950 border border-slate-800 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="relative p-6 border-b border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900 to-cyan-950/40">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 p-2 rounded-full bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2 mb-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              Verified Course Enrollment
            </span>
            <span className="text-[10px] font-mono text-slate-400">
              Elohim Academy Admissions
            </span>
          </div>

          <h2 className="text-lg font-bold text-white line-clamp-1 pr-8">
            {course.title}
          </h2>

          <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-slate-800/80">
            <span className="text-xs text-slate-400">Total Course Fee:</span>
            <div className="text-right">
              <span className="text-2xl font-black text-cyan-400 font-mono">
                TZS {priceTzs.toLocaleString()}
              </span>
              <span className="text-[11px] text-slate-500 ml-2 font-mono">
                (~${course.priceUsd || Math.round(priceTzs / 2600)} USD)
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {/* STEP 1: Method Selection */}
          {activeStep === 'select' && (
            <div className="space-y-5">
              {!currentUser && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-amber-200">Account Authentication Required</div>
                    <div className="text-slate-300">
                      Please log in or register before enrolling so your course access and certificate are permanently linked to your student ID.
                    </div>
                    <button
                      onClick={onOpenAuth}
                      className="mt-2 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition inline-flex items-center gap-1"
                    >
                      <span>Sign In / Create Account</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Mobile Phone Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span>Student Phone Number (for Mobile Money & WhatsApp):</span>
                  <span className="text-[10px] text-slate-500 font-normal">e.g. 0789418753 / +255...</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    placeholder="+255 789 418 753"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Payment Methods */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">
                  Select Payment Method (Tanzania):
                </label>

                <div className="grid grid-cols-1 gap-2.5">
                  {(['mpesa', 'mixx', 'airtel', 'halopesa', 'whatsapp_manual'] as PaymentMethod[]).map((method) => {
                    const info = TANZANIA_PAYMENT_CHANNELS[method];
                    const isSelected = selectedMethod === method;

                    return (
                      <div
                        key={method}
                        onClick={() => setSelectedMethod(method)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-cyan-500/10 border-cyan-500/50 shadow-sm'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl ${info.iconBg} flex items-center justify-center text-white font-bold text-xs shadow-xs`}>
                            {method === 'whatsapp_manual' ? <MessageSquare className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white flex items-center gap-2">
                              <span>{info.name}</span>
                              {method === 'whatsapp_manual' && (
                                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                                  Assisted
                                </span>
                              )}
                            </div>
                            <div className="text-[11px] text-slate-400">{info.operator}</div>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-[11px] text-emerald-400 font-semibold font-mono">
                            Fee: 0 TZS
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Action Proceed */}
              <div className="pt-2">
                <button
                  onClick={handleProceedToPayment}
                  disabled={!currentUser}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 transition flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20"
                >
                  <span>Continue to Checkout</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2A: Pay Online (Mobile Money Instructions & Reference) */}
          {activeStep === 'pay_online' && currentOrder && (
            <div className="space-y-5">
              <div className="p-4 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Payment Reference:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-cyan-300">{currentOrder.paymentReference}</span>
                    <button
                      onClick={() => handleCopy(currentOrder.paymentReference)}
                      className="p-1 rounded text-cyan-400 hover:text-white"
                      title="Copy Reference"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Enrollment Reference:</span>
                  <span className="font-mono font-semibold text-slate-200">{currentOrder.enrollmentReference}</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Amount to Pay:</span>
                  <span className="font-mono font-black text-white">TZS {currentOrder.amountTzs.toLocaleString()}</span>
                </div>

                {copied && (
                  <div className="text-[10px] text-emerald-400 font-semibold text-right">
                    ✓ Copied to clipboard!
                  </div>
                )}
              </div>

              {/* Step by step operator instructions */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 space-y-3">
                <div className="text-xs font-bold text-slate-200 flex items-center gap-2">
                  <div className={`w-5 h-5 rounded ${channelInfo.iconBg} flex items-center justify-center text-[10px] text-white font-bold`}>
                    1
                  </div>
                  <span>How to Pay via {channelInfo.name}:</span>
                </div>

                <ol className="text-xs text-slate-300 space-y-2 pl-4 list-decimal leading-relaxed">
                  <li>{channelInfo.instructions}</li>
                  <li>Enter Merchant / Paybill: <strong className="text-white font-mono">{channelInfo.paybillNumber}</strong></li>
                  <li>Enter Account Number / Reference: <strong className="text-cyan-300 font-mono">{currentOrder.paymentReference}</strong></li>
                  <li>Enter exact Amount: <strong className="text-white font-mono">TZS {priceTzs.toLocaleString()}</strong></li>
                  <li>Confirm recipient is <strong className="text-white">{channelInfo.accountName}</strong> and enter your PIN.</li>
                </ol>
              </div>

              {/* Option to submit SMS code or open WhatsApp */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">
                  Enter SMS Transaction ID (Optional for fast verification):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={transactionIdInput}
                    onChange={(e) => setTransactionIdInput(e.target.value)}
                    placeholder="e.g. 9JA38KD0P2"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 font-mono uppercase"
                  />
                  <button
                    onClick={handleSubmitManualTransaction}
                    disabled={isVerifying}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition shrink-0"
                  >
                    {isVerifying ? 'Verifying...' : 'Submit ID'}
                  </button>
                </div>
                {verificationError && (
                  <div className="text-[11px] text-rose-400">{verificationError}</div>
                )}
              </div>

              {/* WhatsApp Alternative */}
              <div className="pt-2 border-t border-slate-900 flex items-center justify-between">
                <span className="text-xs text-slate-400">Prefer WhatsApp guidance?</span>
                <button
                  onClick={handleOpenWhatsAppChat}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Pay via WhatsApp Desk</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2B: Pay through WhatsApp Assistance */}
          {activeStep === 'pay_whatsapp' && currentOrder && (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider">
                  <MessageSquare className="w-4 h-4" />
                  <span>Elohim Academy Official Admissions WhatsApp</span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  You can complete your course enrollment directly with an official admissions counselor via WhatsApp. Your message will be automatically prepared with your verified enrollment details.
                </p>

                <div className="p-3 rounded-xl bg-slate-950/80 border border-emerald-500/20 font-mono text-[11px] text-slate-300 space-y-1">
                  <div>Course: <span className="text-white">{course.title}</span></div>
                  <div>Student: <span className="text-white">{currentUser?.fullName}</span></div>
                  <div>Reference: <span className="text-emerald-300 font-bold">{currentOrder.paymentReference}</span></div>
                  <div>Fee: <span className="text-cyan-400 font-bold">TZS {priceTzs.toLocaleString()}</span></div>
                </div>
              </div>

              <div className="space-y-3">
                <button
                  onClick={handleOpenWhatsAppChat}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Open WhatsApp Conversation (+255789418753)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => setActiveStep('pay_online')}
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
                >
                  Switch to Mobile Money USSD
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Submitted Confirmation */}
          {activeStep === 'submitted' && currentOrder && (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mx-auto">
                <Clock className="w-7 h-7" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Payment Details Submitted</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Your reference <strong className="text-cyan-300 font-mono">{currentOrder.paymentReference}</strong> has been logged. Our admissions desk verifies incoming mobile money alerts continuously.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-left text-xs space-y-1.5 max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-slate-400">Transaction ID:</span>
                  <span className="font-mono text-white font-bold">{transactionIdInput || 'Pending verification'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Course:</span>
                  <span className="text-slate-200 truncate max-w-[200px]">{course.title}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Status:</span>
                  <span className="text-amber-400 font-semibold uppercase text-[10px]">Awaiting Verification</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  onClick={handleOpenWhatsAppChat}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs transition flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Notify via WhatsApp</span>
                </button>
                <button
                  onClick={() => {
                    onPaymentSuccess(currentOrder);
                    onClose();
                  }}
                  className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition"
                >
                  Done
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
            <span>Official Admissions Desk (+255789418753)</span>
          </div>
          <span>Secure Tanzania Mobile Money</span>
        </div>
      </div>
    </div>
  );
};
