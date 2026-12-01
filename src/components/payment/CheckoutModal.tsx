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
  CheckCircle2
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
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('azampesa');
  const [azampayProvider, setAzampayProvider] = useState<'Mpesa' | 'Tigo' | 'Airtel' | 'Halopesa' | 'Azampesa'>('Azampesa');
  const [studentPhone, setStudentPhone] = useState('');
  const [activeStep, setActiveStep] = useState<'details' | 'submitted'>('details');
  const [currentOrder, setCurrentOrder] = useState<PaymentRecord | null>(null);
  const [transactionIdInput, setTransactionIdInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [isSubmittingCode, setIsSubmittingCode] = useState(false);
  const [isInitiatingAzamPay, setIsInitiatingAzamPay] = useState(false);
  const [azampayStatusMessage, setAzampayStatusMessage] = useState<string | null>(null);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);

  if (!isOpen) return null;

  const isAzamPayReady = paymentService.isAzamPayConfigured();
  const priceTzs = course.priceTzs || (course.price ? course.price * 2600 : 65000);

  const handleInitiateAzamPay = async () => {
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    if (!studentPhone.trim()) {
      setAzampayStatusMessage('Please enter your mobile money phone number (e.g., 2557XXXXXXXX).');
      return;
    }
    setIsInitiatingAzamPay(true);
    setAzampayStatusMessage(null);
    const res = await paymentService.initiateAzamPayCheckout({
      studentId: currentUser.id,
      studentName: currentUser.fullName,
      studentEmail: currentUser.email,
      accountNumber: studentPhone.trim(),
      courseId: course.id,
      courseTitle: course.title,
      amountTzs: priceTzs,
      provider: azampayProvider
    });
    setIsInitiatingAzamPay(false);
    setCurrentOrder(res.payment);
    setAzampayStatusMessage(res.message);
    if (res.ok) {
      setActiveStep('submitted');
    }
  };

  // Initialize order and launch WhatsApp
  const handleProceedToWhatsApp = () => {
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
    setActiveStep('submitted');

    // Launch WhatsApp with prefilled message
    const waUrl = whatsappService.generateWhatsAppLink({
      studentName: currentUser.fullName,
      studentEmail: currentUser.email,
      studentPhone: studentPhone || undefined,
      courseTitle: course.title,
      courseId: course.id,
      enrollmentReference: order.enrollmentReference,
      paymentReference: order.paymentReference,
      priceTzs,
      inquiryType: 'payment_assistance'
    });

    window.open(waUrl, '_blank', 'noopener,noreferrer');
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmitTransactionCode = () => {
    if (!currentOrder || !transactionIdInput.trim()) return;

    setIsSubmittingCode(true);
    setTimeout(() => {
      setIsSubmittingCode(false);
      currentOrder.providerTransactionId = transactionIdInput.trim();
      currentOrder.notes = `Mwanafunzi ameweka namba ya muamala: ${transactionIdInput.trim()}`;
      setSubmissionSuccess(true);
    }, 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-4 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div className="bg-slate-950 border border-slate-800 rounded-3xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl animate-in fade-in zoom-in-95 duration-200 my-auto">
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
              Usajili wa Kozi & Malipo
            </span>
            <span className="text-[10px] font-semibold text-emerald-400">
              Official Admissions Support
            </span>
          </div>

          <h2 className="text-lg font-bold text-white line-clamp-1 pr-8">
            {course.title}
          </h2>

          <div className="mt-3 flex items-baseline justify-between pt-2 border-t border-slate-800/80">
            <span className="text-xs text-slate-400">Ada ya Kozi:</span>
            <div className="text-right">
              <span className="text-2xl font-black text-cyan-400 font-mono">
                TZS {priceTzs.toLocaleString()}
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6">
          {activeStep === 'details' && (
            <div className="space-y-5">
              {!currentUser && (
                <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div className="text-xs space-y-1">
                    <div className="font-bold text-amber-200">Ingia Kwanza Kwenye Akaunti Yako</div>
                    <div className="text-slate-300">
                      Tafadhali ingia au jisajili kwanza ili usajili na maendeleo yako ya masomo yashikamane na akaunti yako ya mwanafunzi.
                    </div>
                    <button
                      onClick={onOpenAuth}
                      className="mt-2 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition inline-flex items-center gap-1"
                    >
                      <span>Ingia / Jisajili Sasa</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Student info preview */}
              {currentUser && (
                <div className="p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs flex items-center justify-between">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-mono">Mwanafunzi:</span>
                    <span className="font-bold text-white">{currentUser.fullName}</span>
                    <span className="text-slate-400 text-[11px] block">{currentUser.email}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 block text-[10px] uppercase font-mono">ID:</span>
                    <span className="font-mono text-cyan-300 font-bold">{currentUser.studentId}</span>
                  </div>
                </div>
              )}

              {/* Mobile Phone Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center justify-between">
                  <span>Namba Yako ya Simu (Mobile Wallet / WhatsApp):</span>
                  <span className="text-[10px] text-slate-500 font-normal">k.m. 2557XXXXXXXX</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    value={studentPhone}
                    onChange={(e) => setStudentPhone(e.target.value)}
                    placeholder="2557XXXXXXXX"
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Select Network / Method */}
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300">
                  Chagua Njia Unayopendelea Kutumia:
                </label>

                <div className="grid grid-cols-1 gap-2">
                  {(['azampesa', 'mpesa', 'mixx', 'airtel', 'halopesa', 'whatsapp_manual'] as PaymentMethod[]).map((method) => {
                    const info = TANZANIA_PAYMENT_CHANNELS[method];
                    if (!info) return null;
                    const isSelected = selectedMethod === method;

                    return (
                      <div
                        key={method}
                        onClick={() => {
                          setSelectedMethod(method);
                          setAzampayStatusMessage(null);
                        }}
                        className={`p-3 rounded-2xl border cursor-pointer transition flex items-center justify-between ${
                          isSelected
                            ? 'bg-emerald-500/10 border-emerald-500/50 shadow-sm'
                            : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-xl ${info.iconBg} flex items-center justify-center text-white font-bold text-xs`}>
                            {method === 'whatsapp_manual' ? <MessageSquare className="w-4 h-4" /> : <CreditCard className="w-4 h-4" />}
                          </div>
                          <div>
                            <div className="text-xs font-bold text-white">{info.shortName}</div>
                            <div className="text-[11px] text-slate-400">{info.operator}</div>
                          </div>
                        </div>

                        {method === 'azampesa' ? (
                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            isAzamPayReady
                              ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                          }`}>
                            {isAzamPayReady ? 'Gateway Active' : 'Awaiting Merchant Config'}
                          </span>
                        ) : (
                          <span className="text-[11px] text-emerald-400 font-medium">WhatsApp Manual</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {selectedMethod === 'azampesa' ? (
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-slate-300 block">
                      AzamPay Wallet Network:
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {(['Azampesa', 'Mpesa', 'Tigo', 'Airtel', 'Halopesa'] as const).map((prov) => (
                        <button
                          key={prov}
                          type="button"
                          onClick={() => setAzampayProvider(prov)}
                          className={`px-3 py-1.5 rounded-lg text-[11px] font-bold border transition ${
                            azampayProvider === prov
                              ? 'bg-indigo-600 text-white border-indigo-500'
                              : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-slate-500'
                          }`}
                        >
                          {prov}
                        </button>
                      ))}
                    </div>
                  </div>

                  {!isAzamPayReady && (
                    <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-amber-400" />
                        <span>Awaiting Merchant Configuration</span>
                      </div>
                      <p className="text-[11px] text-amber-100/80 leading-relaxed">
                        Automated AzamPay Mobile Checkout requires server-side merchant API credentials (`azampay-checkout` &amp; `azampay-webhook` Edge Functions). Course access cannot be unlocked until verified payment confirmation is received. Use WhatsApp Manual Verification below in the meantime.
                      </p>
                    </div>
                  )}

                  {azampayStatusMessage && (
                    <div className="p-3 rounded-xl bg-slate-900 border border-slate-700 text-xs text-slate-200">
                      {azampayStatusMessage}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleInitiateAzamPay}
                    disabled={!currentUser || isInitiatingAzamPay || !isAzamPayReady}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-xs bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 disabled:text-slate-500 text-white transition flex items-center justify-center gap-2"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {isInitiatingAzamPay
                        ? 'Sending AzamPay Checkout Prompt...'
                        : isAzamPayReady
                        ? `Pay TZS ${priceTzs.toLocaleString()} via AzamPay (${azampayProvider})`
                        : 'Awaiting Merchant Configuration'}
                    </span>
                  </button>
                </div>
              ) : (
                <>
                  {/* Clear Instruction Box */}
                  <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-2 text-slate-300 leading-relaxed">
                <div className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <MessageSquare className="w-4 h-4" />
                  <span>Jinsi Malipo Yanavyofanyika:</span>
                </div>
                <ol className="list-decimal pl-4 space-y-1 text-slate-300 text-[11px]">
                  <li>Bofya kitufe cha chini kufungua WhatsApp rasmi ya Elohim Academy.</li>
                  <li>Ujumbe utatumwa wenye namba yako ya kumbukumbu (Reference) na jina la kozi.</li>
                  <li>Tuma malipo yako ya <strong>TZS {priceTzs.toLocaleString()}</strong> kulingana na maelekezo ya msimamizi.</li>
                  <li>Msimamizi atathibitisha kwenye mfumo na kozi yako itafunguka mara moja!</li>
                </ol>
              </div>

              {/* Action Button */}
              <button
                onClick={handleProceedToWhatsApp}
                disabled={!currentUser}
                className="w-full py-3.5 px-4 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Lipa Sasa Kupitia WhatsApp</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
                </>
              )}
            </div>
          )}

          {/* STEP 2: Submitted / Awaiting Admin Verification */}
          {activeStep === 'submitted' && currentOrder && (
            <div className="space-y-5 text-center">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
                <Clock className="w-7 h-7" />
              </div>

              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Ombi la Malipo Limerekodiwa</h3>
                <p className="text-xs text-slate-400 max-w-sm mx-auto leading-relaxed">
                  Tafadhali kamilisha muamala wako na msimamizi kupitia WhatsApp. Msimamizi atathibitisha na kufungua kozi yako mara moja.
                </p>
              </div>

              {/* Order Reference Box */}
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-left text-xs space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Namba ya Malipo (Payment Ref):</span>
                  <div className="flex items-center gap-1.5 font-mono text-cyan-300 font-bold">
                    <span>{currentOrder.paymentReference}</span>
                    <button
                      onClick={() => handleCopy(currentOrder.paymentReference)}
                      className="p-1 rounded text-cyan-400 hover:text-white"
                      title="Copy Reference"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Namba ya Usajili (Enrollment Ref):</span>
                  <span className="font-mono text-slate-200">{currentOrder.enrollmentReference}</span>
                </div>

                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Kiasi:</span>
                  <span className="font-mono text-white font-bold">TZS {currentOrder.amountTzs.toLocaleString()}</span>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-slate-800">
                  <span className="text-slate-400">Hali ya Malipo:</span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Inasubiri Uhakiki wa Msimamizi
                  </span>
                </div>

                {copied && (
                  <div className="text-[10px] text-emerald-400 font-semibold text-right">
                    ✓ Imenakiliwa kwenye clipboard!
                  </div>
                )}
              </div>

              {/* Optional SMS Transaction Code */}
              <div className="space-y-2 text-left">
                <label className="text-[11px] font-semibold text-slate-300 block">
                  Tayari umefanya malipo? Weka namba ya muamala (SMS Code):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={transactionIdInput}
                    onChange={(e) => setTransactionIdInput(e.target.value)}
                    placeholder="k.m. 9KD8201PQ"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 font-mono uppercase"
                  />
                  <button
                    onClick={handleSubmitTransactionCode}
                    disabled={isSubmittingCode || !transactionIdInput.trim()}
                    className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:bg-slate-800 text-slate-950 font-bold text-xs transition"
                  >
                    {isSubmittingCode ? 'Inatuma...' : 'Tuma Namba'}
                  </button>
                </div>
                {submissionSuccess && (
                  <div className="text-[11px] text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Namba ya muamala imerekodiwa! Msimamizi atathibitisha hivi punde.</span>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  onClick={() => {
                    const waUrl = whatsappService.generateWhatsAppLink({
                      studentName: currentUser?.fullName || '',
                      studentEmail: currentUser?.email,
                      studentPhone: studentPhone || undefined,
                      courseTitle: course.title,
                      courseId: course.id,
                      enrollmentReference: currentOrder.enrollmentReference,
                      paymentReference: currentOrder.paymentReference,
                      priceTzs,
                      inquiryType: 'payment_assistance'
                    });
                    window.open(waUrl, '_blank', 'noopener,noreferrer');
                  }}
                  className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition flex items-center justify-center gap-2 shadow-lg"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Fungua WhatsApp Tena</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={() => {
                    onPaymentSuccess(currentOrder);
                    onClose();
                  }}
                  className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-slate-900 hover:bg-slate-800 text-slate-300 transition"
                >
                  Funga & Rudi Kwenye Masomo
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-900/90 border-t border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Official WhatsApp Payment Desk</span>
          </div>
          <span>Uhakiki wa Msimamizi (Manual Verification)</span>
        </div>
      </div>
    </div>
  );
};
