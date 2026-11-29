/**
 * Elohim Academy LMS — Unified Supabase Client & Offline State Sync Manager
 * Supports PostgreSQL cloud storage with automatic offline resilience.
 */

export interface SupabaseStatus {
  configured: boolean;
  url: string | null;
  mode: 'cloud_postgres' | 'local_resilient';
  lastSyncAt: string | null;
}

const SUPABASE_URL = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

class SupabaseService {
  private isConfigured: boolean = false;
  private url: string | null = null;
  private lastSync: string | null = null;

  constructor() {
    this.isConfigured = Boolean(
      SUPABASE_URL && 
      SUPABASE_URL.startsWith('https://') && 
      SUPABASE_ANON_KEY && 
      SUPABASE_ANON_KEY.length > 20
    );
    this.url = this.isConfigured ? SUPABASE_URL : null;
  }

  public getStatus(): SupabaseStatus {
    return {
      configured: this.isConfigured,
      url: this.url,
      mode: this.isConfigured ? 'cloud_postgres' : 'local_resilient',
      lastSyncAt: this.lastSync
    };
  }

  public async testConnection(): Promise<{ ok: boolean; message: string }> {
    if (!this.isConfigured) {
      return {
        ok: false,
        message: 'Supabase credentials not configured in environment. Running in high-reliability local offline mode.'
      };
    }

    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/courses?select=id&limit=1`, {
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      });
      if (res.ok) {
        this.lastSync = new Date().toISOString();
        return { ok: true, message: 'Connected to Elohim Academy Supabase PostgreSQL cluster.' };
      }
      return { ok: false, message: `Supabase returned HTTP ${res.status}: ${res.statusText}` };
    } catch (e: any) {
      return { ok: false, message: e.message || 'Network error reaching Supabase endpoint.' };
    }
  }

  public async fetchTableData<T>(table: string): Promise<T[] | null> {
    if (!this.isConfigured) return null;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?select=*`, {
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`
        }
      });
      if (res.ok) {
        return await res.json();
      }
    } catch (e) {
      console.warn(`Supabase query failed for ${table}, falling back to local replica:`, e);
    }
    return null;
  }

  public async upsertRecord<T extends Record<string, any>>(table: string, record: T): Promise<boolean> {
    if (!this.isConfigured) return false;
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}`, {
        method: 'POST',
        headers: {
          'apikey': SUPABASE_ANON_KEY,
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'resolution=merge-duplicates'
        },
        body: JSON.stringify(record)
      });
      return res.ok;
    } catch (e) {
      console.warn(`Supabase upsert failed for ${table}:`, e);
      return false;
    }
  }
}

export const supabaseClient = new SupabaseService();
