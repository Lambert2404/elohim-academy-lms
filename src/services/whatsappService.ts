import type { WhatsAppConfig, WhatsAppNotification } from '../types/course';

const STORAGE_WHATSAPP_CONFIG_KEY = 'elohim_lms_whatsapp_config_v1';
const STORAGE_WHATSAPP_LOGS_KEY = 'elohim_lms_whatsapp_logs_v1';

export const OFFICIAL_WHATSAPP_PHONE = '+255789418753';
export const OFFICIAL_WHATSAPP_LINK = 'https://wa.me/255789418753';

export const whatsappService = {
  // Get WhatsApp platform configuration
  getConfig(): WhatsAppConfig {
    try {
      const saved = localStorage.getItem(STORAGE_WHATSAPP_CONFIG_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to parse WhatsApp config', e);
    }

    const defaultConfig: WhatsAppConfig = {
      officialPhone: OFFICIAL_WHATSAPP_PHONE,
      internationalLink: OFFICIAL_WHATSAPP_LINK,
      businessPhoneId: '',
      wabaId: '',
      accessToken: '',
      webhookVerifyToken: '',
      isApiEnabled: false,
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_WHATSAPP_CONFIG_KEY, JSON.stringify(defaultConfig));
    return defaultConfig;
  },

  // Save WhatsApp Business settings
  saveConfig(updates: Partial<WhatsAppConfig>): WhatsAppConfig {
    const current = this.getConfig();
    const merged: WhatsAppConfig = {
      ...current,
      ...updates,
      officialPhone: OFFICIAL_WHATSAPP_PHONE, // Keep institution official phone invariant
      internationalLink: OFFICIAL_WHATSAPP_LINK,
      updatedAt: new Date().toISOString()
    };

    localStorage.setItem(STORAGE_WHATSAPP_CONFIG_KEY, JSON.stringify(merged));
    return merged;
  },

  // Dynamic Contextual WhatsApp Click-to-Chat Link Generator
  generateWhatsAppLink(params: {
    studentName?: string;
    studentEmail?: string;
    studentPhone?: string;
    courseTitle?: string;
    courseId?: string;
    enrollmentReference?: string;
    paymentReference?: string;
    priceTzs?: number;
    inquiryType?: 'enrollment' | 'payment_assistance' | 'support' | 'access_issue' | 'general';
    customMessage?: string;
  }): string {
    const {
      studentName = 'Prospective Student',
      studentEmail,
      courseTitle,
      courseId,
      enrollmentReference,
      paymentReference,
      priceTzs,
      inquiryType = 'general',
      customMessage
    } = params;

    let text = '';

    if (inquiryType === 'payment_assistance' || inquiryType === 'enrollment') {
      text = `Hello Elohim Academy,\n\nI would like to enroll in:\n\nCourse: ${courseTitle || 'Computer Networking'}\nCourse ID: ${courseId || 'course-net-01'}\nStudent Name: ${studentName}${studentEmail ? `\nStudent Email: ${studentEmail}` : ''}\nEnrollment Reference: ${enrollmentReference || 'EA-ENR-' + Date.now().toString().slice(-6)}${paymentReference ? `\nPayment Reference: ${paymentReference}` : ''}${priceTzs ? `\nCourse Price: TZS ${priceTzs.toLocaleString()}` : ''}\n\nPlease guide me through the payment process.`;
    } else if (inquiryType === 'access_issue') {
      text = `Hello Elohim Academy Support,\n\nI am experiencing a course access issue:\nStudent Name: ${studentName}${studentEmail ? `\nStudent Email: ${studentEmail}` : ''}\nCourse: ${courseTitle || 'N/A'}\nReference: ${enrollmentReference || paymentReference || 'N/A'}\n\nPlease help me restore/verify my course access.`;
    } else if (inquiryType === 'support') {
      text = `Hello Elohim Academy Student Support,\n\nI have an inquiry regarding:\nStudent Name: ${studentName}${studentEmail ? `\nStudent Email: ${studentEmail}` : ''}\n${courseTitle ? `Course: ${courseTitle}\n` : ''}${customMessage ? `Details: ${customMessage}` : 'Could you please assist me with my learning portal?'}`;
    } else {
      text = customMessage || `Hello Elohim Academy, I would like to inquire about your courses and technical certifications. (Student: ${studentName})`;
    }

    const encoded = encodeURIComponent(text);
    return `https://wa.me/255789418753?text=${encoded}`;
  },

  // Log and manage WhatsApp notification events
  getNotifications(): WhatsAppNotification[] {
    try {
      const raw = localStorage.getItem(STORAGE_WHATSAPP_LOGS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {
      console.error('Failed to parse WhatsApp logs', e);
    }
    return [];
  },

  logNotification(notification: Omit<WhatsAppNotification, 'id' | 'timestamp'>): WhatsAppNotification {
    const list = this.getNotifications();
    const entry: WhatsAppNotification = {
      ...notification,
      id: `wa-notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString()
    };

    list.unshift(entry);
    // Keep last 100 entries
    if (list.length > 100) list.length = 100;
    localStorage.setItem(STORAGE_WHATSAPP_LOGS_KEY, JSON.stringify(list));
    return entry;
  },

  // Dispatch notification via Meta WhatsApp Cloud API (if configured) or free direct link fallback
  async dispatchNotification(
    recipientPhone: string,
    recipientName: string,
    eventType: WhatsAppNotification['eventType'],
    messageBody: string
  ): Promise<{ success: boolean; channel: 'cloud_api' | 'direct_chat_link'; messageId?: string; error?: string }> {
    const config = this.getConfig();

    // If official Meta Cloud API credentials are configured & enabled
    if (config.isApiEnabled && config.accessToken && config.businessPhoneId) {
      try {
        const response = await fetch(
          `https://graph.facebook.com/v19.0/${config.businessPhoneId}/messages`,
          {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${config.accessToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              messaging_product: 'whatsapp',
              to: recipientPhone.replace(/\D/g, ''),
              type: 'text',
              text: { body: messageBody }
            })
          }
        );

        const data = await response.json();
        if (response.ok && data.messages?.[0]?.id) {
          this.logNotification({
            recipientPhone,
            recipientName,
            eventType,
            messageBody,
            channel: 'cloud_api',
            status: 'delivered'
          });
          return { success: true, channel: 'cloud_api', messageId: data.messages[0].id };
        } else {
          const errMsg = data.error?.message || 'Meta API error';
          this.logNotification({
            recipientPhone,
            recipientName,
            eventType,
            messageBody,
            channel: 'cloud_api',
            status: 'failed',
            error: errMsg
          });
          return { success: false, channel: 'cloud_api', error: errMsg };
        }
      } catch (err: any) {
        this.logNotification({
          recipientPhone,
          recipientName,
          eventType,
          messageBody,
          channel: 'cloud_api',
          status: 'failed',
          error: err.message || 'Network error'
        });
        return { success: false, channel: 'cloud_api', error: err.message };
      }
    }

    // Default FREE mode: wa.me student-initiated chat link
    this.logNotification({
      recipientPhone,
      recipientName,
      eventType,
      messageBody,
      channel: 'direct_chat_link',
      status: 'sent'
    });

    return {
      success: true,
      channel: 'direct_chat_link'
    };
  }
};
