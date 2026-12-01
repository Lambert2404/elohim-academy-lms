import type {
  PaymentRecord,
  AccessGrantRecord,
  AdminAuditLog,
  PaymentMethod
} from '../types/course';
import { whatsappService } from './whatsappService';

const STORAGE_PAYMENTS_KEY = 'elohim_lms_payments_v2';
const STORAGE_ACCESS_GRANTS_KEY = 'elohim_lms_access_grants_v2';
const STORAGE_AUDIT_LOGS_KEY = 'elohim_lms_audit_logs_v2';
const STORAGE_PROCESSED_WEBHOOKS_KEY = 'elohim_lms_processed_webhooks_v1';

// Tanzania Mobile Money Channel Details (100% WhatsApp Manual Payment)
export interface MobileMoneyChannelInfo {
  id: PaymentMethod;
  name: string;
  shortName: string;
  operator: string;
  iconBg: string;
  feePercentage: number;
  fixedFeeTzs: number;
  accountName: string;
  instructions: string;
}

export const TANZANIA_PAYMENT_CHANNELS: Record<string, MobileMoneyChannelInfo> = {
  mpesa: {
    id: 'mpesa',
    name: 'Vodacom M-Pesa (WhatsApp)',
    shortName: 'M-Pesa',
    operator: 'Vodacom Tanzania',
    iconBg: 'bg-red-600',
    feePercentage: 0,
    fixedFeeTzs: 0,
    accountName: 'ELOHIM ACADEMY (+255789418753)',
    instructions: 'Lipa kwa kutuma pesa moja kwa moja kwa msimamizi kupitia WhatsApp (+255789418753). Utathibitishiwa na kufunguliwa kozi mara moja.'
  },
  mixx: {
    id: 'mixx',
    name: 'Mixx by Yas / Tigo Pesa (WhatsApp)',
    shortName: 'Mixx / Tigo Pesa',
    operator: 'Yas / Tigo Tanzania',
    iconBg: 'bg-blue-600',
    feePercentage: 0,
    fixedFeeTzs: 0,
    accountName: 'ELOHIM ACADEMY (+255789418753)',
    instructions: 'Lipa kwa kutuma pesa moja kwa moja kwa msimamizi kupitia WhatsApp (+255789418753). Utathibitishiwa na kufunguliwa kozi mara moja.'
  },
  airtel: {
    id: 'airtel',
    name: 'Airtel Money (WhatsApp)',
    shortName: 'Airtel Money',
    operator: 'Airtel Tanzania',
    iconBg: 'bg-rose-600',
    feePercentage: 0,
    fixedFeeTzs: 0,
    accountName: 'ELOHIM ACADEMY (+255789418753)',
    instructions: 'Lipa kwa kutuma pesa moja kwa moja kwa msimamizi kupitia WhatsApp (+255789418753). Utathibitishiwa na kufunguliwa kozi mara moja.'
  },
  halopesa: {
    id: 'halopesa',
    name: 'HaloPesa (WhatsApp)',
    shortName: 'HaloPesa',
    operator: 'Halotel Tanzania',
    iconBg: 'bg-orange-600',
    feePercentage: 0,
    fixedFeeTzs: 0,
    accountName: 'ELOHIM ACADEMY (+255789418753)',
    instructions: 'Lipa kwa kutuma pesa moja kwa moja kwa msimamizi kupitia WhatsApp (+255789418753). Utathibitishiwa na kufunguliwa kozi mara moja.'
  },
  azampesa: {
    id: 'azampesa',
    name: 'AzamPay (Azam Pesa Checkout)',
    shortName: 'AzamPay',
    operator: 'AzamPesa / M-Pesa / Mixx / Airtel / HaloPesa',
    iconBg: 'bg-indigo-600',
    feePercentage: 0,
    fixedFeeTzs: 0,
    accountName: 'Elohim Academy Merchant Gateway',
    instructions: 'Automated AzamPay Mobile Checkout push prompt. Requires configured merchant server backend; access unlocks only after webhook verification.'
  },
  whatsapp_manual: {
    id: 'whatsapp_manual',
    name: 'WhatsApp Direct Payment Desk',
    shortName: 'WhatsApp Desk',
    operator: 'Elohim Academy Official Desk',
    iconBg: 'bg-emerald-600',
    feePercentage: 0,
    fixedFeeTzs: 0,
    accountName: 'Elohim Academy Admissions',
    instructions: 'Direct admissions coordination for enrollment payment verification and manual course unlocking.'
  }
};

export interface AzamPayMerchantConfig {
  enabled: boolean;
  environment: 'sandbox' | 'production';
  merchantAppName: string;
  checkoutProxyUrl: string;
  updatedAt?: string;
}

const STORAGE_AZAMPAY_CONFIG_KEY = 'elohim_azampay_merchant_config_v1';

function getStoredPayments(): PaymentRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_PAYMENTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse payments storage', e);
  }
  return [];
}

function savePayments(payments: PaymentRecord[]): void {
  try {
    localStorage.setItem(STORAGE_PAYMENTS_KEY, JSON.stringify(payments));
  } catch (e) {
    console.error('Failed to save payments storage', e);
  }
}

function getStoredAccessGrants(): AccessGrantRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_ACCESS_GRANTS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse access grants storage', e);
  }
  return [];
}

function saveAccessGrants(grants: AccessGrantRecord[]): void {
  try {
    localStorage.setItem(STORAGE_ACCESS_GRANTS_KEY, JSON.stringify(grants));
  } catch (e) {
    console.error('Failed to save access grants storage', e);
  }
}

function getStoredAuditLogs(): AdminAuditLog[] {
  try {
    const raw = localStorage.getItem(STORAGE_AUDIT_LOGS_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to parse audit logs', e);
  }
  return [];
}

function saveAuditLogs(logs: AdminAuditLog[]): void {
  try {
    localStorage.setItem(STORAGE_AUDIT_LOGS_KEY, JSON.stringify(logs));
  } catch (e) {
    console.error('Failed to save audit logs', e);
  }
}

function getProcessedWebhooks(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_PROCESSED_WEBHOOKS_KEY);
    if (raw) return new Set(JSON.parse(raw));
  } catch (e) {
    console.error('Failed to parse processed webhooks', e);
  }
  return new Set();
}

function markWebhookProcessed(eventId: string): void {
  try {
    const set = getProcessedWebhooks();
    set.add(eventId);
    localStorage.setItem(STORAGE_PROCESSED_WEBHOOKS_KEY, JSON.stringify(Array.from(set)));
  } catch (e) {
    console.error('Failed to mark webhook processed', e);
  }
}

export const paymentService = {
  // Generate unique references
  generateEnrollmentReference(): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rand = '';
    for (let i = 0; i < 6; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `EA-ENR-${rand}`;
  },

  generatePaymentReference(): string {
    const chars = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
    let rand = '';
    for (let i = 0; i < 8; i++) {
      rand += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `EA-PAY-${rand}`;
  },

  // 1. Create a Payment Order
  createPaymentOrder(params: {
    studentId: string;
    studentName: string;
    studentEmail: string;
    studentPhone?: string;
    courseId: string;
    courseTitle: string;
    amountTzs: number;
    paymentMethod: PaymentMethod;
    notes?: string;
  }): PaymentRecord {
    const payments = getStoredPayments();

    // Check if there is an existing pending payment for this student & course
    const existingPending = payments.find(
      p => p.studentId === params.studentId && p.courseId === params.courseId && (p.status === 'pending' || p.status === 'processing')
    );

    if (existingPending) {
      // Return existing pending record to prevent duplicate clutter
      existingPending.paymentMethod = params.paymentMethod;
      if (params.studentPhone) existingPending.studentPhone = params.studentPhone;
      savePayments(payments);
      return existingPending;
    }

    const enrRef = this.generateEnrollmentReference();
    const payRef = this.generatePaymentReference();

    const newPayment: PaymentRecord = {
      id: `pay-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      studentId: params.studentId,
      studentName: params.studentName,
      studentEmail: params.studentEmail,
      studentPhone: params.studentPhone || '',
      courseId: params.courseId,
      courseTitle: params.courseTitle,
      enrollmentReference: enrRef,
      paymentReference: payRef,
      amountTzs: params.amountTzs,
      currency: 'TZS',
      paymentMethod: params.paymentMethod,
      status: 'pending',
      createdAt: new Date().toISOString(),
      notes: params.notes || ''
    };

    payments.unshift(newPayment);
    savePayments(payments);

    // Trigger WhatsApp notification log
    if (params.studentPhone) {
      whatsappService.dispatchNotification(
        params.studentPhone,
        params.studentName,
        'payment_instructions',
        `Hello ${params.studentName}, your enrollment for ${params.courseTitle} has been created. Reference: ${payRef}. Total: TZS ${params.amountTzs.toLocaleString()}. Complete payment via ${TANZANIA_PAYMENT_CHANNELS[params.paymentMethod]?.name || params.paymentMethod} or WhatsApp assistance at +255789418753.`
      );
    }

    return newPayment;
  },

  // 2. Query Payment Records
  getAllPayments(): PaymentRecord[] {
    return getStoredPayments();
  },

  getPaymentByReference(reference: string): PaymentRecord | undefined {
    const payments = getStoredPayments();
    return payments.find(p => p.paymentReference === reference || p.enrollmentReference === reference);
  },

  getStudentPayments(studentId: string): PaymentRecord[] {
    const payments = getStoredPayments();
    return payments.filter(p => p.studentId === studentId);
  },

  // 3. Process Signed Webhook (Idempotent)
  processSignedWebhook(payload: {
    eventId: string;
    paymentReference: string;
    providerTransactionId: string;
    amount: number;
    currency: string;
    status: 'SUCCESS' | 'FAILED' | 'CANCELLED';
    timestamp: string;
  }): { success: boolean; message: string; payment?: PaymentRecord } {
    const { eventId, paymentReference, providerTransactionId, amount, status } = payload;

    // Idempotency check: has this event been processed already?
    const processed = getProcessedWebhooks();
    if (processed.has(eventId)) {
      return { success: true, message: 'Event already processed (idempotent)' };
    }

    const payments = getStoredPayments();
    const idx = payments.findIndex(p => p.paymentReference === paymentReference);
    if (idx === -1) {
      return { success: false, message: `Payment reference ${paymentReference} not found` };
    }

    const payment = payments[idx];

    // Verify amount matches
    if (payment.amountTzs !== amount) {
      payment.status = 'failed';
      payment.notes = `Webhook amount mismatch: expected ${payment.amountTzs}, received ${amount}`;
      savePayments(payments);
      markWebhookProcessed(eventId);
      return { success: false, message: 'Payment amount mismatch' };
    }

    if (status === 'SUCCESS') {
      payment.status = 'successful';
      payment.providerTransactionId = providerTransactionId;
      payment.verifiedAt = new Date().toISOString();
      payment.verifiedBy = 'Payment Gateway Webhook';
      savePayments(payments);

      // Automatically grant course access
      this.grantCourseAccess({
        studentId: payment.studentId,
        studentName: payment.studentName,
        studentEmail: payment.studentEmail,
        studentPhone: payment.studentPhone,
        courseId: payment.courseId,
        courseTitle: payment.courseTitle,
        grantType: 'payment',
        grantedBy: 'Gateway Webhook',
        paymentId: payment.id,
        notes: `Automated webhook fulfillment via ${providerTransactionId}`
      });

      markWebhookProcessed(eventId);
      return { success: true, message: 'Payment verified and access unlocked', payment };
    } else {
      payment.status = status === 'CANCELLED' ? 'cancelled' : 'failed';
      payment.notes = `Payment gateway returned status ${status}`;
      savePayments(payments);
      markWebhookProcessed(eventId);
      return { success: false, message: `Payment failed with status ${status}`, payment };
    }
  },

  // 4. Admin Manual Payment Verification
  manualVerifyPayment(
    paymentId: string,
    adminId: string,
    adminName: string,
    notes: string,
    transactionId?: string
  ): { success: boolean; payment: PaymentRecord; accessGrant: AccessGrantRecord } {
    const payments = getStoredPayments();
    const idx = payments.findIndex(p => p.id === paymentId);
    if (idx === -1) {
      throw new Error('Payment record not found');
    }

    const payment = payments[idx];
    payment.status = 'manually_verified';
    payment.verifiedAt = new Date().toISOString();
    payment.verifiedBy = `${adminName} (${adminId})`;
    if (transactionId) payment.providerTransactionId = transactionId;
    if (notes) payment.notes = (payment.notes ? payment.notes + ' | ' : '') + notes;
    savePayments(payments);

    // Grant access
    const grant = this.grantCourseAccess({
      studentId: payment.studentId,
      studentName: payment.studentName,
      studentEmail: payment.studentEmail,
      studentPhone: payment.studentPhone,
      courseId: payment.courseId,
      courseTitle: payment.courseTitle,
      grantType: 'payment',
      grantedBy: adminName,
      paymentId: payment.id,
      notes: `Manually verified by ${adminName}: ${notes}`
    });

    // Record audit log
    this.recordAuditLog({
      adminId,
      adminName,
      action: 'manual_payment_verify',
      targetStudentId: payment.studentId,
      targetStudentName: payment.studentName,
      targetCourseId: payment.courseId,
      targetCourseTitle: payment.courseTitle,
      details: `Verified payment ${payment.paymentReference} (TZS ${payment.amountTzs.toLocaleString()}). Notes: ${notes}`
    });

    return { success: true, payment, accessGrant: grant };
  },

  // 5. Course Access Grants Management
  grantCourseAccess(params: {
    studentId: string;
    studentName: string;
    studentEmail: string;
    studentPhone?: string;
    courseId: string;
    courseTitle: string;
    grantType: AccessGrantRecord['grantType'];
    grantedBy: string;
    paymentId?: string;
    notes?: string;
    durationDays?: number;
  }): AccessGrantRecord {
    const grants = getStoredAccessGrants();

    // Check if active grant already exists
    const existingIdx = grants.findIndex(
      g => g.studentId === params.studentId && g.courseId === params.courseId && g.status === 'active'
    );

    const now = new Date();
    let expiresAt: string | undefined = undefined;
    if (params.durationDays && params.durationDays > 0) {
      const expDate = new Date(now.getTime() + params.durationDays * 24 * 60 * 60 * 1000);
      expiresAt = expDate.toISOString();
    }

    if (existingIdx !== -1) {
      // Update existing grant
      const existing = grants[existingIdx];
      existing.notes = (existing.notes ? existing.notes + ' | ' : '') + (params.notes || 'Re-granted');
      if (expiresAt) existing.expiresAt = expiresAt;
      saveAccessGrants(grants);
      return existing;
    }

    const newGrant: AccessGrantRecord = {
      id: `grant-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      studentId: params.studentId,
      studentName: params.studentName,
      studentEmail: params.studentEmail,
      studentPhone: params.studentPhone || '',
      courseId: params.courseId,
      courseTitle: params.courseTitle,
      grantType: params.grantType,
      grantedBy: params.grantedBy,
      grantedAt: now.toISOString(),
      expiresAt,
      status: 'active',
      paymentId: params.paymentId,
      notes: params.notes || ''
    };

    grants.unshift(newGrant);
    saveAccessGrants(grants);

    // Send confirmation via WhatsApp if phone available
    if (params.studentPhone) {
      whatsappService.dispatchNotification(
        params.studentPhone,
        params.studentName,
        'access_granted',
        `Congratulations ${params.studentName}! Your course access for "${params.courseTitle}" at Elohim Academy has been unlocked. Log in now to continue your studies.`
      );
    }

    return newGrant;
  },

  // 6. Admin Manual Access Control (Complimentary, Scholarship, Special)
  grantManualAccess(params: {
    studentId: string;
    studentName: string;
    studentEmail: string;
    studentPhone?: string;
    courseId: string;
    courseTitle: string;
    grantType: 'manual_complimentary' | 'scholarship' | 'special_enrollment';
    adminId: string;
    adminName: string;
    notes: string;
    durationDays?: number;
  }): AccessGrantRecord {
    const grant = this.grantCourseAccess({
      studentId: params.studentId,
      studentName: params.studentName,
      studentEmail: params.studentEmail,
      studentPhone: params.studentPhone,
      courseId: params.courseId,
      courseTitle: params.courseTitle,
      grantType: params.grantType,
      grantedBy: `${params.adminName} (${params.adminId})`,
      notes: params.notes,
      durationDays: params.durationDays
    });

    this.recordAuditLog({
      adminId: params.adminId,
      adminName: params.adminName,
      action: 'grant_access',
      targetStudentId: params.studentId,
      targetStudentName: params.studentName,
      targetCourseId: params.courseId,
      targetCourseTitle: params.courseTitle,
      details: `Granted ${params.grantType} access. Reason/Notes: ${params.notes}`
    });

    return grant;
  },

  // 7. Revoke Access immediately (DO NOT DELETE STUDENT PROGRESS!)
  revokeAccess(
    grantId: string,
    adminId: string,
    adminName: string,
    reason: string
  ): boolean {
    const grants = getStoredAccessGrants();
    const idx = grants.findIndex(g => g.id === grantId);
    if (idx === -1) return false;

    const grant = grants[idx];
    grant.status = 'revoked';
    grant.revokedAt = new Date().toISOString();
    grant.revokedBy = `${adminName} (${adminId})`;
    grant.notes = (grant.notes ? grant.notes + ' | ' : '') + `Revocation reason: ${reason}`;
    saveAccessGrants(grants);

    this.recordAuditLog({
      adminId,
      adminName,
      action: 'revoke_access',
      targetStudentId: grant.studentId,
      targetStudentName: grant.studentName,
      targetCourseId: grant.courseId,
      targetCourseTitle: grant.courseTitle,
      details: `Revoked course access. Reason: ${reason}`
    });

    return true;
  },

  // 8. Extend Access Duration
  extendAccess(
    grantId: string,
    additionalDays: number,
    adminId: string,
    adminName: string
  ): AccessGrantRecord {
    const grants = getStoredAccessGrants();
    const idx = grants.findIndex(g => g.id === grantId);
    if (idx === -1) throw new Error('Grant not found');

    const grant = grants[idx];
    const currentExpiry = grant.expiresAt ? new Date(grant.expiresAt) : new Date();
    const newExpiry = new Date(currentExpiry.getTime() + additionalDays * 24 * 60 * 60 * 1000);
    grant.expiresAt = newExpiry.toISOString();
    grant.status = 'active'; // In case it was expired
    saveAccessGrants(grants);

    this.recordAuditLog({
      adminId,
      adminName,
      action: 'extend_access',
      targetStudentId: grant.studentId,
      targetStudentName: grant.studentName,
      targetCourseId: grant.courseId,
      targetCourseTitle: grant.courseTitle,
      details: `Extended course access by ${additionalDays} days. New expiry: ${newExpiry.toLocaleDateString()}`
    });

    return grant;
  },

  // 9. Server/Client Authorization Check
  hasCourseAccess(userId: string, courseId: string, courseAccessType?: string): boolean {
    // If course is officially free, access is unrestricted
    if (courseAccessType === 'free') return true;

    // Check if user has an active, non-expired grant
    const grants = getStoredAccessGrants();
    const activeGrant = grants.find(
      g => g.studentId === userId && g.courseId === courseId && g.status === 'active'
    );

    if (!activeGrant) return false;

    // Check expiration if set
    if (activeGrant.expiresAt) {
      const now = new Date();
      const exp = new Date(activeGrant.expiresAt);
      if (now > exp) {
        activeGrant.status = 'expired';
        saveAccessGrants(grants);
        return false;
      }
    }

    return true;
  },

  getUserAccessGrants(userId: string): AccessGrantRecord[] {
    const grants = getStoredAccessGrants();
    return grants.filter(g => g.studentId === userId);
  },

  getAllAccessGrants(): AccessGrantRecord[] {
    return getStoredAccessGrants();
  },

  // 10. Audit Trail
  getAuditLogs(): AdminAuditLog[] {
    return getStoredAuditLogs();
  },

  recordAuditLog(log: Omit<AdminAuditLog, 'id' | 'timestamp'>): AdminAuditLog {
    const logs = getStoredAuditLogs();
    const entry: AdminAuditLog = {
      ...log,
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString()
    };
    logs.unshift(entry);
    if (logs.length > 200) logs.length = 200;
    saveAuditLogs(logs);
    return entry;
  },

  // 11. AzamPay (Azam Pesa) Merchant Configuration & Checkout Initiation (Non-secret client metadata only)
  getAzamPayConfig(): AzamPayMerchantConfig {
    const envProxy = import.meta.env.VITE_AZAMPAY_PROXY_URL || '';
    try {
      const raw = localStorage.getItem(STORAGE_AZAMPAY_CONFIG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          enabled: Boolean(parsed.enabled),
          environment: parsed.environment === 'production' ? 'production' : 'sandbox',
          merchantAppName: String(parsed.merchantAppName || 'ElohimAcademyLMS'),
          checkoutProxyUrl: String(parsed.checkoutProxyUrl || envProxy),
          updatedAt: parsed.updatedAt
        };
      }
    } catch {
      // Ignore storage error
    }
    return {
      enabled: Boolean(envProxy),
      environment: 'sandbox',
      merchantAppName: 'ElohimAcademyLMS',
      checkoutProxyUrl: envProxy
    };
  },

  saveAzamPayConfig(config: AzamPayMerchantConfig): void {
    try {
      const sanitized: AzamPayMerchantConfig = {
        enabled: Boolean(config.enabled),
        environment: config.environment === 'production' ? 'production' : 'sandbox',
        merchantAppName: String(config.merchantAppName || 'ElohimAcademyLMS').trim(),
        checkoutProxyUrl: String(config.checkoutProxyUrl || '').trim(),
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(STORAGE_AZAMPAY_CONFIG_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore storage error
    }
  },

  isAzamPayConfigured(): boolean {
    const cfg = this.getAzamPayConfig();
    return Boolean(cfg.enabled && cfg.checkoutProxyUrl && cfg.checkoutProxyUrl.trim().length > 0);
  },

  normalizeAzamPayStatus(rawStatus?: string): 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'CANCELLED' | 'REFUNDED' {
    const norm = String(rawStatus || '').trim().toUpperCase();
    if (norm === 'SUCCESS' || norm === 'SUCCESSFUL' || norm === 'COMPLETED') return 'SUCCESSFUL';
    if (norm === 'CANCELLED' || norm === 'CANCELED') return 'CANCELLED';
    if (norm === 'REFUNDED') return 'REFUNDED';
    if (norm === 'PENDING' || norm === 'PROCESSING') return 'PENDING';
    return 'FAILED';
  },

  async initiateAzamPayCheckout(params: {
    studentId: string;
    studentName: string;
    studentEmail: string;
    accountNumber: string;
    courseId: string;
    courseTitle: string;
    amountTzs: number;
    provider: 'Mpesa' | 'Tigo' | 'Airtel' | 'Halopesa' | 'Azampesa';
  }): Promise<{
    ok: boolean;
    awaitingConfiguration?: boolean;
    status: 'PENDING' | 'SUCCESSFUL' | 'FAILED' | 'CANCELLED' | 'REFUNDED';
    payment: PaymentRecord;
    message: string;
  }> {
    const cfg = this.getAzamPayConfig();
    const order = this.createPaymentOrder({
      studentId: params.studentId,
      studentName: params.studentName,
      studentEmail: params.studentEmail,
      studentPhone: params.accountNumber,
      courseId: params.courseId,
      courseTitle: params.courseTitle,
      amountTzs: params.amountTzs,
      paymentMethod: 'azampesa',
      notes: `AzamPay (${params.provider}) initiated`
    });

    const payments = getStoredPayments();
    const target = payments.find((p) => p.id === order.id);
    if (target) {
      target.externalId = order.paymentReference;
      target.gatewayProvider = 'azampay';
      target.azampayProvider = params.provider;
      target.gatewayStatus = 'PENDING';
      savePayments(payments);
    }

    if (!cfg.enabled || !cfg.checkoutProxyUrl) {
      return {
        ok: false,
        awaitingConfiguration: true,
        status: 'PENDING',
        payment: target || order,
        message: 'Awaiting Merchant Configuration: Backend AzamPay checkout proxy and merchant credentials are not yet connected. Course access remains locked until verified.'
      };
    }

    try {
      const response = await fetch(cfg.checkoutProxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: params.studentId,
          courseId: params.courseId,
          accountNumber: params.accountNumber,
          amount: params.amountTzs,
          currency: 'TZS',
          externalId: order.paymentReference,
          provider: params.provider
        })
      });

      const body = await response.json().catch(() => ({}));
      const normStatus = body?.status === 'AWAITING_MERCHANT_CONFIGURATION'
        ? 'PENDING'
        : this.normalizeAzamPayStatus(body?.status || (response.ok ? 'PENDING' : 'FAILED'));

      if (body?.status === 'AWAITING_MERCHANT_CONFIGURATION') {
        return {
          ok: false,
          awaitingConfiguration: true,
          status: 'PENDING',
          payment: target || order,
          message: body?.error || 'Awaiting Merchant Configuration on server edge function.'
        };
      }

      if (target) {
        target.gatewayStatus = normStatus;
        if (body?.transactionId) target.providerTransactionId = body.transactionId;
        if (!response.ok) target.status = 'failed';
        savePayments(payments);
      }

      return {
        ok: response.ok,
        status: normStatus,
        payment: target || order,
        message: body?.message || (response.ok
          ? 'AzamPay Mobile Checkout prompt sent. Access will unlock automatically upon webhook verification.'
          : body?.error || 'AzamPay request failed.')
      };
    } catch (err: any) {
      return {
        ok: false,
        status: 'FAILED',
        payment: target || order,
        message: err?.message || 'Unable to reach AzamPay merchant checkout proxy.'
      };
    }
  }
};
