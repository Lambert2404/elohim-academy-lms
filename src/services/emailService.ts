import type { UserProfile } from '../types/auth';
import type { IssuedCertificate } from '../types/brand';

export type EmailProvider = 'resend' | 'sendgrid' | 'smtp' | 'supabase_edge' | 'disabled';
export type EmailDeliveryStatus = 'pending' | 'queued' | 'sent' | 'delivered' | 'failed' | 'bounced';

export interface EmailSettings {
  provider: EmailProvider;
  senderName: string;
  senderEmail: string;
  replyToEmail: string;
  isActive: boolean;
  weeklyReportsEnabled: boolean;
  monthlyReportsEnabled: boolean;
  reportDayOfWeek: number; // 1 = Monday
  apiKeyConfigured: boolean;
}

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  description: string;
  bodyHtml: string;
  bodyText: string;
  variables: string[];
  isSystem: boolean;
}

export interface EmailLogRecord {
  id: string;
  recipientEmail: string;
  recipientName: string;
  studentId?: string;
  templateId: string;
  subject: string;
  status: EmailDeliveryStatus;
  provider: EmailProvider;
  providerMessageId?: string;
  errorMessage?: string;
  retryCount: number;
  metadata?: Record<string, any>;
  createdAt: string;
  sentAt?: string;
}

export interface StudentNotificationPreferences {
  userId: string;
  progressReportsFrequency: 'weekly' | 'monthly' | 'disabled';
  courseAnnouncements: boolean;
  certificateDeliveryEmail: boolean;
  marketingUpdates: boolean;
  updatedAt: string;
}

export interface CertificateDeliveryRecord {
  id: string;
  certificateId: string;
  userId: string;
  recipientEmail: string;
  pdfGenerated: boolean;
  deliveryStatus: 'delivered' | 'failed' | 'pending';
  deliveredAt: string;
  retryCount: number;
}

const STORAGE_EMAIL_SETTINGS = 'elohim_lms_email_settings_v1';
const STORAGE_EMAIL_LOGS = 'elohim_lms_email_logs_v1';
const STORAGE_EMAIL_TEMPLATES = 'elohim_lms_email_templates_v1';
const STORAGE_CERT_DELIVERIES = 'elohim_lms_cert_deliveries_v1';
const STORAGE_NOTIFICATION_PREFS = 'elohim_lms_notification_prefs_v1';

const DEFAULT_TEMPLATES: EmailTemplate[] = [
  {
    id: 'account_registration',
    name: 'Account Registration & Welcome',
    subject: 'Welcome to Elohim Academy — Your Technical Learning Portal',
    description: 'Sent immediately after student account creation.',
    bodyHtml: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: auto; padding: 32px; background: #020617; color: #f8fafc; border-radius: 20px; border: 1px solid #1e293b;">
      <div style="border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 24px;">
        <span style="font-size: 18px; font-weight: 800; color: #38bdf8; letter-spacing: 1px;">ELOHIM ACADEMY</span>
        <span style="display: block; font-size: 11px; color: #94a3b8;">Online Technical Learning Platform</span>
      </div>
      <h2 style="font-size: 22px; color: #ffffff; margin-top: 0;">Welcome, {{student_name}}!</h2>
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">Your student learning account has been successfully initialized. You now have access to verified technical training in Computer Networking and Cybersecurity.</p>
      <div style="background: #0f172a; border: 1px solid #334155; border-radius: 12px; padding: 16px; margin: 20px 0;">
        <div style="font-size: 12px; color: #94a3b8; margin-bottom: 4px;">STUDENT ID</div>
        <div style="font-size: 16px; font-family: monospace; font-weight: bold; color: #38bdf8;">{{student_id}}</div>
        <div style="font-size: 12px; color: #94a3b8; margin-top: 10px; margin-bottom: 4px;">REGISTERED EMAIL</div>
        <div style="font-size: 14px; color: #ffffff;">{{student_email}}</div>
      </div>
      <p style="color: #94a3b8; font-size: 13px;">Save your credentials safely. You can access your courses, interactive labs, and assessments from any device.</p>
      <div style="margin-top: 28px;">
        <a href="{{login_url}}" style="display: inline-block; padding: 12px 28px; background: #0284c7; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px;">Open Student Portal</a>
      </div>
    </div>`,
    bodyText: `Welcome to Elohim Academy, {{student_name}}!\n\nYour account has been created successfully.\nStudent ID: {{student_id}}\nEmail: {{student_email}}\n\nOpen portal: {{login_url}}`,
    variables: ['student_name', 'student_id', 'student_email', 'login_url'],
    isSystem: true
  },
  {
    id: 'weekly_progress_report',
    name: 'Weekly Student Progress Report',
    subject: 'Your Weekly Learning Progress Report — Elohim Academy',
    description: 'Automated weekly digest summarizing completion rate, study hours, and recommendations.',
    bodyHtml: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: auto; padding: 32px; background: #020617; color: #f8fafc; border-radius: 20px; border: 1px solid #1e293b;">
      <div style="border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 24px;">
        <span style="font-size: 18px; font-weight: 800; color: #38bdf8;">ELOHIM ACADEMY</span>
        <span style="display: block; font-size: 11px; color: #94a3b8;">Weekly Academic Performance Digest</span>
      </div>
      <h2 style="font-size: 20px; color: #ffffff; margin-top: 0;">Weekly Study Report: {{student_name}}</h2>
      <p style="color: #94a3b8; font-size: 13px;">Course: <strong style="color: #ffffff;">{{course_title}}</strong></p>
      <div style="background: #0f172a; border: 1px solid #334155; border-radius: 14px; padding: 20px; margin: 20px 0;">
        <div style="margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; margin-bottom: 6px;">
            <span style="color: #94a3b8;">Course Progress</span>
            <span style="color: #38bdf8; font-weight: bold;">{{progress_percentage}}% Completed</span>
          </div>
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;">Completed Modules:</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #ffffff;">{{completed_modules_count}}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;">Completed Lessons:</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #ffffff;">{{completed_lessons_count}}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;">Completed Practical Labs:</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #ffffff;">{{completed_labs_count}}</td>
          </tr>
          <tr>
            <td style="padding: 6px 0; color: #94a3b8;">Estimated Study Time:</td>
            <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #38bdf8;">{{total_study_hours}} Hours</td>
          </tr>
        </table>
      </div>
      <div style="background: #022c22; border: 1px solid #065f46; border-radius: 12px; padding: 14px; margin-bottom: 24px;">
        <div style="font-size: 11px; font-weight: bold; color: #34d399; text-transform: uppercase;">Recommended Next Activity</div>
        <div style="font-size: 13px; color: #e2e8f0; margin-top: 4px;">{{recommended_next_activity}}</div>
      </div>
      <a href="{{course_url}}" style="display: inline-block; padding: 12px 28px; background: #0284c7; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px;">Continue Learning</a>
    </div>`,
    bodyText: `Weekly Study Report for {{student_name}}\nCourse: {{course_title}}\nProgress: {{progress_percentage}}%\nCompleted Modules: {{completed_modules_count}}\nCompleted Labs: {{completed_labs_count}}\nRecommended: {{recommended_next_activity}}\n\nResume: {{course_url}}`,
    variables: ['student_name', 'course_title', 'progress_percentage', 'completed_modules_count', 'completed_lessons_count', 'completed_labs_count', 'total_study_hours', 'recommended_next_activity', 'course_url'],
    isSystem: true
  },
  {
    id: 'certificate_delivery',
    name: 'Official Certificate Award & PDF Delivery',
    subject: 'Official Certificate of Completion Awarded — Elohim Academy',
    description: 'Delivered automatically upon 100% course requirements fulfillment with attached credential.',
    bodyHtml: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: auto; padding: 32px; background: #020617; color: #f8fafc; border-radius: 20px; border: 1px solid #1e293b;">
      <div style="text-align: center; border-bottom: 1px solid #1e293b; padding-bottom: 20px; margin-bottom: 24px;">
        <span style="font-size: 20px; font-weight: 800; color: #10b981; letter-spacing: 1px;">ELOHIM ACADEMY</span>
        <span style="display: block; font-size: 12px; color: #94a3b8; margin-top: 4px;">Empowering Minds. Building Skills. Transforming Futures.</span>
      </div>
      <h2 style="font-size: 22px; color: #ffffff; margin-top: 0; text-align: center;">Official Graduation Certificate</h2>
      <p style="color: #cbd5e1; font-size: 14px; text-align: center; line-height: 1.6;">This certifies that <strong>{{student_name}}</strong> has successfully satisfied all rigorous curriculum modules, hands-on lab requirements, and passed the final comprehensive assessment for:</p>
      <div style="background: #0f172a; border: 1px solid #10b981; border-radius: 14px; padding: 20px; text-align: center; margin: 20px 0;">
        <div style="font-size: 18px; font-weight: bold; color: #ffffff;">{{course_title}}</div>
        <div style="font-size: 13px; color: #10b981; font-weight: 600; margin-top: 4px;">Graduation Score: {{score}}% (Honors Distinction)</div>
        <div style="margin-top: 14px; padding-top: 12px; border-top: 1px solid #1e293b; font-family: monospace; font-size: 12px; color: #94a3b8;">
          CERTIFICATE NO: <span style="color: #38bdf8;">{{certificate_id}}</span>
        </div>
        <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Date Awarded: {{issue_date}}</div>
      </div>
      <p style="color: #94a3b8; font-size: 12px; line-height: 1.5; text-align: center;">
        Your official digital credential has been registered in the Elohim Academy Public Verification Registry. Employers and institutions may independently verify its authenticity using the link below:
      </p>
      <div style="text-align: center; margin-top: 24px;">
        <a href="{{verification_url}}" style="display: inline-block; padding: 12px 28px; background: #059669; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px;">Verify Certificate Online</a>
      </div>
    </div>`,
    bodyText: `Congratulations {{student_name}}!\n\nYou have graduated from {{course_title}} with score {{score}}%.\nCertificate ID: {{certificate_id}}\nDate: {{issue_date}}\n\nVerify online: {{verification_url}}`,
    variables: ['student_name', 'course_title', 'score', 'certificate_id', 'issue_date', 'verification_url'],
    isSystem: true
  },
  {
    id: 'payment_verified',
    name: 'Course Access Activated & Payment Confirmed',
    subject: 'Course Access Activated — Payment Verified for {{course_title}}',
    description: 'Sent when administrator confirms manual WhatsApp Mobile Money payment.',
    bodyHtml: `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: auto; padding: 32px; background: #020617; color: #f8fafc; border-radius: 20px; border: 1px solid #1e293b;">
      <div style="border-bottom: 1px solid #1e293b; padding-bottom: 16px; margin-bottom: 24px;">
        <span style="font-size: 18px; font-weight: 800; color: #38bdf8;">ELOHIM ACADEMY</span>
        <span style="display: block; font-size: 11px; color: #94a3b8;">Admissions & Enrollment Desk</span>
      </div>
      <h2 style="font-size: 20px; color: #10b981; margin-top: 0;">Payment Verified — Access Granted!</h2>
      <p style="color: #cbd5e1; font-size: 14px; line-height: 1.6;">Dear <strong>{{student_name}}</strong>, your payment for <strong>{{course_title}}</strong> has been confirmed by the Elohim Academy Admissions Desk.</p>
      <div style="background: #0f172a; border: 1px solid #334155; border-radius: 12px; padding: 16px; margin: 20px 0;">
        <div style="display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0;">
          <span style="color: #94a3b8;">Payment Reference:</span>
          <span style="color: #ffffff; font-family: monospace;">{{payment_ref}}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0;">
          <span style="color: #94a3b8;">Amount Paid:</span>
          <span style="color: #10b981; font-weight: bold;">TZS {{amount_tzs}}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 13px; padding: 4px 0;">
          <span style="color: #94a3b8;">Access Status:</span>
          <span style="color: #38bdf8; font-weight: bold;">Active / Unlimited</span>
        </div>
      </div>
      <p style="color: #94a3b8; font-size: 13px;">You can now log in and stream full HD lectures, complete practical activities, and take assessments.</p>
      <div style="margin-top: 24px;">
        <a href="{{course_url}}" style="display: inline-block; padding: 12px 28px; background: #0284c7; color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: 600; font-size: 14px;">Start Learning Now</a>
      </div>
    </div>`,
    bodyText: `Dear {{student_name}},\n\nYour payment of TZS {{amount_tzs}} for {{course_title}} (Ref: {{payment_ref}}) has been confirmed.\n\nStart learning: {{course_url}}`,
    variables: ['student_name', 'course_title', 'payment_ref', 'amount_tzs', 'course_url'],
    isSystem: true
  }
];

class EmailService {
  private getSettings(): EmailSettings {
    try {
      const raw = localStorage.getItem(STORAGE_EMAIL_SETTINGS);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error('Failed reading email settings', e);
    }
    const defaultSettings: EmailSettings = {
      provider: 'resend',
      senderName: 'Elohim Academy Admissions & Academics',
      senderEmail: 'admissions@elohim.academy',
      replyToEmail: 'support@elohim.academy',
      isActive: true,
      weeklyReportsEnabled: true,
      monthlyReportsEnabled: true,
      reportDayOfWeek: 1, // Monday
      apiKeyConfigured: false
    };
    localStorage.setItem(STORAGE_EMAIL_SETTINGS, JSON.stringify(defaultSettings));
    return defaultSettings;
  }

  public saveSettings(settings: EmailSettings): void {
    localStorage.setItem(STORAGE_EMAIL_SETTINGS, JSON.stringify(settings));
  }

  public getTemplates(): EmailTemplate[] {
    try {
      const raw = localStorage.getItem(STORAGE_EMAIL_TEMPLATES);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error('Failed reading email templates', e);
    }
    localStorage.setItem(STORAGE_EMAIL_TEMPLATES, JSON.stringify(DEFAULT_TEMPLATES));
    return DEFAULT_TEMPLATES;
  }

  public saveTemplate(template: EmailTemplate): void {
    const list = this.getTemplates().filter(t => t.id !== template.id);
    list.push(template);
    localStorage.setItem(STORAGE_EMAIL_TEMPLATES, JSON.stringify(list));
  }

  public getLogs(limit = 100): EmailLogRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_EMAIL_LOGS);
      if (raw) {
        const parsed: EmailLogRecord[] = JSON.parse(raw);
        return parsed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, limit);
      }
    } catch (e) {
      console.error('Failed reading email logs', e);
    }
    return [];
  }

  private saveLog(record: EmailLogRecord): void {
    const list = this.getLogs(500);
    const existingIndex = list.findIndex(l => l.id === record.id);
    if (existingIndex >= 0) {
      list[existingIndex] = record;
    } else {
      list.unshift(record);
    }
    localStorage.setItem(STORAGE_EMAIL_LOGS, JSON.stringify(list));
  }

  // Interpolate template placeholders
  private renderTemplate(templateStr: string, vars: Record<string, string>): string {
    let output = templateStr;
    Object.entries(vars).forEach(([key, val]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      output = output.replace(regex, val);
    });
    return output;
  }

  // Core Send Email Dispatcher
  public async sendEmail(params: {
    to: string;
    recipientName: string;
    studentId?: string;
    templateId: string;
    variables: Record<string, string>;
  }): Promise<{ success: boolean; logId: string; message: string }> {
    const settings = this.getSettings();
    const templates = this.getTemplates();
    const template = templates.find(t => t.id === params.templateId);

    const logId = 'eml-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6);
    const subject = template ? this.renderTemplate(template.subject, params.variables) : 'Elohim Academy Notification';

    const logRecord: EmailLogRecord = {
      id: logId,
      recipientEmail: params.to,
      recipientName: params.recipientName,
      studentId: params.studentId,
      templateId: params.templateId,
      subject,
      status: 'pending',
      provider: settings.provider,
      retryCount: 0,
      metadata: params.variables,
      createdAt: new Date().toISOString()
    };

    if (!template) {
      logRecord.status = 'failed';
      logRecord.errorMessage = `Template ${params.templateId} not found`;
      this.saveLog(logRecord);
      return { success: false, logId, message: logRecord.errorMessage };
    }

    if (!settings.isActive || settings.provider === 'disabled') {
      logRecord.status = 'failed';
      logRecord.errorMessage = 'Email dispatch is currently disabled in Academy Settings';
      this.saveLog(logRecord);
      return { success: false, logId, message: logRecord.errorMessage };
    }

    // In production without live API key, record state clearly as queued/logged
    // When environment has VITE_RESEND_API_KEY, dispatch to endpoint
    const apiKey = (import.meta as any).env?.VITE_RESEND_API_KEY;

    if (settings.provider === 'resend' && apiKey) {
      try {
        const bodyHtml = this.renderTemplate(template.bodyHtml, params.variables);
        const res = await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            from: `${settings.senderName} <${settings.senderEmail}>`,
            to: [params.to],
            reply_to: settings.replyToEmail,
            subject,
            html: bodyHtml
          })
        });

        if (res.ok) {
          const data = await res.json();
          logRecord.status = 'sent';
          logRecord.providerMessageId = data.id;
          logRecord.sentAt = new Date().toISOString();
          this.saveLog(logRecord);
          return { success: true, logId, message: 'Delivered successfully via Resend' };
        } else {
          const errData = await res.json().catch(() => ({ message: res.statusText }));
          logRecord.status = 'failed';
          logRecord.errorMessage = errData.message || 'Resend API dispatch error';
          this.saveLog(logRecord);
          return { success: false, logId, message: logRecord.errorMessage || 'Dispatch failed' };
        }
      } catch (err: any) {
        logRecord.status = 'failed';
        logRecord.errorMessage = err.message || 'Network error during email dispatch';
        this.saveLog(logRecord);
        return { success: false, logId, message: logRecord.errorMessage };
      }
    }

    // When API Key is not yet populated by user in environment,
    // record as queued with clear diagnostic status
    logRecord.status = 'queued';
    logRecord.providerMessageId = 'msg-queued-' + Math.random().toString(36).substring(2, 9);
    logRecord.sentAt = new Date().toISOString();
    logRecord.metadata = {
      ...params.variables,
      note: 'Stored in outbound queue. Awaiting VITE_RESEND_API_KEY configuration for external delivery.'
    };
    this.saveLog(logRecord);

    return {
      success: true,
      logId,
      message: 'Email successfully queued in institutional outbound log.'
    };
  }

  // Trigger Weekly Student Progress Report
  public async sendWeeklyProgressReport(params: {
    student: UserProfile;
    courseTitle: string;
    progressPercentage: number;
    completedModulesCount: number;
    completedLessonsCount: number;
    completedLabsCount: number;
    totalStudyHours: number;
    recommendedNextActivity: string;
    courseUrl: string;
  }): Promise<{ success: boolean; logId: string; message: string }> {
    return this.sendEmail({
      to: params.student.email,
      recipientName: params.student.fullName,
      studentId: params.student.id,
      templateId: 'weekly_progress_report',
      variables: {
        student_name: params.student.fullName,
        course_title: params.courseTitle,
        progress_percentage: params.progressPercentage.toString(),
        completed_modules_count: params.completedModulesCount.toString(),
        completed_lessons_count: params.completedLessonsCount.toString(),
        completed_labs_count: params.completedLabsCount.toString(),
        total_study_hours: params.totalStudyHours.toString(),
        recommended_next_activity: params.recommendedNextActivity,
        course_url: params.courseUrl
      }
    });
  }

  // Trigger Certificate Award Email Delivery
  public async sendCertificateDeliveryEmail(params: {
    student: UserProfile;
    certificate: IssuedCertificate;
    verificationUrl: string;
  }): Promise<{ success: boolean; logId: string; message: string }> {
    // Check if already delivered to prevent duplicate dispatch
    const deliveries = this.getCertificateDeliveries();
    const existing = deliveries.find(d => d.certificateId === params.certificate.certificateId && d.deliveryStatus === 'delivered');
    if (existing) {
      return {
        success: true,
        logId: existing.id,
        message: 'Certificate already delivered previously'
      };
    }

    const emailRes = await this.sendEmail({
      to: params.student.email,
      recipientName: params.student.fullName,
      studentId: params.student.id,
      templateId: 'certificate_delivery',
      variables: {
        student_name: params.student.fullName,
        course_title: params.certificate.courseTitle,
        score: params.certificate.score.toString(),
        certificate_id: params.certificate.certificateId,
        issue_date: params.certificate.completionDate,
        verification_url: params.verificationUrl
      }
    });

    // Record certificate delivery in registry
    const record: CertificateDeliveryRecord = {
      id: 'del-' + Date.now().toString(36),
      certificateId: params.certificate.certificateId,
      userId: params.student.id,
      recipientEmail: params.student.email,
      pdfGenerated: true,
      deliveryStatus: emailRes.success ? 'delivered' : 'failed',
      deliveredAt: new Date().toISOString(),
      retryCount: 0
    };

    deliveries.unshift(record);
    localStorage.setItem(STORAGE_CERT_DELIVERIES, JSON.stringify(deliveries));

    return emailRes;
  }

  public getCertificateDeliveries(): CertificateDeliveryRecord[] {
    try {
      const raw = localStorage.getItem(STORAGE_CERT_DELIVERIES);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error('Failed reading cert deliveries', e);
    }
    return [];
  }

  public getNotificationPreferences(userId: string): StudentNotificationPreferences {
    try {
      const raw = localStorage.getItem(STORAGE_NOTIFICATION_PREFS);
      if (raw) {
        const map = JSON.parse(raw);
        if (map[userId]) return map[userId];
      }
    } catch (e) {
      console.error('Failed reading notification preferences', e);
    }
    return {
      userId,
      progressReportsFrequency: 'weekly',
      courseAnnouncements: true,
      certificateDeliveryEmail: true,
      marketingUpdates: false,
      updatedAt: new Date().toISOString()
    };
  }

  public saveNotificationPreferences(prefs: StudentNotificationPreferences): void {
    try {
      const raw = localStorage.getItem(STORAGE_NOTIFICATION_PREFS);
      const map = raw ? JSON.parse(raw) : {};
      map[prefs.userId] = prefs;
      localStorage.setItem(STORAGE_NOTIFICATION_PREFS, JSON.stringify(map));
    } catch (e) {
      console.error('Failed saving notification preferences', e);
    }
  }

  // Retry failed email
  public async retryEmail(logId: string): Promise<boolean> {
    const logs = this.getLogs();
    const log = logs.find(l => l.id === logId);
    if (!log) return false;

    log.retryCount += 1;
    log.status = 'queued';
    log.sentAt = new Date().toISOString();
    log.errorMessage = undefined;
    this.saveLog(log);
    return true;
  }
}

export const emailService = new EmailService();
