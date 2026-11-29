import type {
  UserProfile,
  AuthSession,
  StoredUserAccount,
  LoginCredentials,
  RegisterData
} from '../types/auth';

const STORAGE_USERS = 'elohim_lms_accounts_v1';
const STORAGE_CURRENT_SESSION = 'elohim_lms_active_session_v1';
const RATE_LIMIT_PREFIX = 'elohim_lms_ratelimit_';

// Cryptographic hash helper using native browser Web Crypto API
async function hashPassword(password: string, salt: string): Promise<string> {
  const enc = new TextEncoder();
  const data = enc.encode(password + salt);
  const hashBuf = await crypto.subtle.digest('SHA-256', data);
  const hashArr = Array.from(new Uint8Array(hashBuf));
  return hashArr.map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateRandomToken(len = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < len; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

// Retrieve stored accounts or seed institutional administrators
async function getStoredAccounts(): Promise<StoredUserAccount[]> {
  const seedSalt = 'elohim_salt_2026';
  const defaultStaffAccounts: StoredUserAccount[] = [
    {
      id: 'usr-admin-001',
      studentId: 'EA-ADM-9001',
      fullName: 'Dr. S. K. Elohim',
      email: 'admin@elohim.academy',
      role: 'admin',
      avatarUrl: '',
      enrolledAt: '2026-01-01',
      lastLoginAt: '2026-11-29',
      isEmailVerified: true,
      organization: 'Elohim Academy Administration',
      salt: seedSalt,
      passwordHash: await hashPassword('Admin2026!', seedSalt)
    },
    {
      id: 'usr-instructor-001',
      studentId: 'EA-INST-2001',
      fullName: 'Prof. David K. Mensah',
      email: 'instructor@elohim.academy',
      role: 'instructor',
      avatarUrl: '',
      enrolledAt: '2026-09-01',
      lastLoginAt: '2026-11-29',
      isEmailVerified: true,
      organization: 'Elohim Academy Faculty',
      salt: seedSalt,
      passwordHash: await hashPassword('Instructor2026!', seedSalt)
    }
  ];

  try {
    const raw = localStorage.getItem(STORAGE_USERS);
    if (raw) {
      let accounts: StoredUserAccount[] = JSON.parse(raw);
      // Remove any legacy mock/demo students
      accounts = accounts.filter(a => a.id !== 'usr-student-001' && a.fullName !== 'Alex Vance');
      // Ensure admin and instructor are present
      defaultStaffAccounts.forEach(staff => {
        if (!accounts.some(a => a.email.toLowerCase() === staff.email.toLowerCase())) {
          accounts.push(staff);
        }
      });
      saveAccounts(accounts);
      return accounts;
    }
  } catch (e) {
    console.error('Failed to read accounts', e);
  }

  localStorage.setItem(STORAGE_USERS, JSON.stringify(defaultStaffAccounts));
  return defaultStaffAccounts;
}

function saveAccounts(accounts: StoredUserAccount[]): void {
  localStorage.setItem(STORAGE_USERS, JSON.stringify(accounts));
}

// Rate Limiting Check
function checkRateLimit(email: string): { allowed: boolean; waitSeconds?: number } {
  try {
    const key = RATE_LIMIT_PREFIX + email.toLowerCase();
    const raw = localStorage.getItem(key);
    if (!raw) return { allowed: true };
    const { lockoutUntil } = JSON.parse(raw);
    const now = Date.now();
    if (lockoutUntil && now < lockoutUntil) {
      return { allowed: false, waitSeconds: Math.ceil((lockoutUntil - now) / 1000) };
    }
    return { allowed: true };
  } catch {
    return { allowed: true };
  }
}

function recordFailedLogin(email: string): void {
  try {
    const key = RATE_LIMIT_PREFIX + email.toLowerCase();
    const raw = localStorage.getItem(key);
    const current = raw ? JSON.parse(raw) : { attempts: 0, lockoutUntil: 0 };
    current.attempts += 1;
    if (current.attempts >= 5) {
      current.lockoutUntil = Date.now() + 60 * 1000; // 60s lockout
    }
    localStorage.setItem(key, JSON.stringify(current));
  } catch {}
}

function clearRateLimit(email: string): void {
  try {
    localStorage.removeItem(RATE_LIMIT_PREFIX + email.toLowerCase());
  } catch {}
}

export const authService = {
  async register(data: RegisterData): Promise<{ user?: UserProfile; error?: string }> {
    const accounts = await getStoredAccounts();
    const emailNorm = data.email.trim().toLowerCase();

    if (accounts.some(a => a.email.toLowerCase() === emailNorm)) {
      return { error: 'An account with this email address already exists.' };
    }

    const salt = generateRandomToken(16);
    const passwordHash = await hashPassword(data.password, salt);
    const verificationToken = generateRandomToken(32);
    const newStudentId = `EA-STD-${Math.floor(1000 + Math.random() * 9000)}`;

    const newAccount: StoredUserAccount = {
      id: `usr-${Date.now()}`,
      studentId: newStudentId,
      fullName: data.fullName.trim(),
      email: emailNorm,
      role: data.role || 'student',
      enrolledAt: new Date().toISOString().split('T')[0],
      lastLoginAt: new Date().toISOString().split('T')[0],
      isEmailVerified: false,
      verificationToken,
      salt,
      passwordHash
    };

    accounts.push(newAccount);
    saveAccounts(accounts);

    // Auto-create initial session
    const session: AuthSession = {
      user: newAccount,
      token: generateRandomToken(48),
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
    };
    localStorage.setItem(STORAGE_CURRENT_SESSION, JSON.stringify(session));

    return { user: newAccount };
  },

  async login(credentials: LoginCredentials): Promise<{ user?: UserProfile; token?: string; error?: string }> {
    const emailNorm = credentials.email.trim().toLowerCase();

    // Check rate limit
    const rateCheck = checkRateLimit(emailNorm);
    if (!rateCheck.allowed) {
      return { error: `Too many failed login attempts. Please wait ${rateCheck.waitSeconds} seconds before retrying.` };
    }

    const accounts = await getStoredAccounts();
    const user = accounts.find(a => a.email.toLowerCase() === emailNorm);

    if (!user) {
      recordFailedLogin(emailNorm);
      return { error: 'Invalid email address or password.' };
    }

    const computedHash = await hashPassword(credentials.password, user.salt);
    if (computedHash !== user.passwordHash) {
      recordFailedLogin(emailNorm);
      return { error: 'Invalid email address or password.' };
    }

    // Success: clear rate limits
    clearRateLimit(emailNorm);

    // Update last login
    user.lastLoginAt = new Date().toISOString().split('T')[0];
    saveAccounts(accounts);

    const token = generateRandomToken(48);
    const session: AuthSession = {
      user,
      token,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000
    };
    localStorage.setItem(STORAGE_CURRENT_SESSION, JSON.stringify(session));

    return { user, token };
  },

  getCurrentSession(): AuthSession | null {
    try {
      const raw = localStorage.getItem(STORAGE_CURRENT_SESSION);
      if (!raw) return null;
      const session: AuthSession = JSON.parse(raw);
      if (Date.now() > session.expiresAt) {
        localStorage.removeItem(STORAGE_CURRENT_SESSION);
        return null;
      }
      return session;
    } catch {
      return null;
    }
  },

  logout(): void {
    localStorage.removeItem(STORAGE_CURRENT_SESSION);
  },

  async verifyEmail(email: string, token: string): Promise<{ success: boolean; message: string }> {
    const accounts = await getStoredAccounts();
    const user = accounts.find(a => a.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) return { success: false, message: 'User not found.' };

    if (user.isEmailVerified) return { success: true, message: 'Email is already verified.' };

    // Verify token
    if (user.verificationToken && user.verificationToken === token) {
      user.isEmailVerified = true;
      user.verificationToken = undefined;
      saveAccounts(accounts);

      // Update current session if matching
      const current = this.getCurrentSession();
      if (current && current.user.id === user.id) {
        current.user.isEmailVerified = true;
        localStorage.setItem(STORAGE_CURRENT_SESSION, JSON.stringify(current));
      }

      return { success: true, message: 'Email address verified successfully!' };
    }

    return { success: false, message: 'Invalid or expired verification token.' };
  },

  async requestPasswordReset(email: string): Promise<{ success: boolean; token?: string; message: string }> {
    const accounts = await getStoredAccounts();
    const user = accounts.find(a => a.email.toLowerCase() === email.trim().toLowerCase());
    if (!user) {
      return { success: false, message: 'No registered student account was found with that email address.' };
    }

    const resetToken = generateRandomToken(16);
    user.verificationToken = resetToken;
    saveAccounts(accounts);

    return {
      success: true,
      token: resetToken,
      message: `Password reset instructions sent. Token: ${resetToken}`
    };
  },

  async resetPassword(email: string, token: string, newPass: string): Promise<{ success: boolean; message: string }> {
    const accounts = await getStoredAccounts();
    const user = accounts.find(a => a.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.verificationToken !== token) {
      return { success: false, message: 'Invalid or expired reset token.' };
    }

    user.salt = generateRandomToken(16);
    user.passwordHash = await hashPassword(newPass, user.salt);
    user.verificationToken = undefined;
    saveAccounts(accounts);

    return { success: true, message: 'Password has been reset successfully. You may now log in.' };
  },

  async updateProfile(userId: string, updates: Partial<UserProfile>): Promise<UserProfile> {
    const accounts = await getStoredAccounts();
    const idx = accounts.findIndex(a => a.id === userId);
    if (idx === -1) throw new Error('User not found');

    const updated = { ...accounts[idx], ...updates };
    accounts[idx] = updated;
    saveAccounts(accounts);

    const current = this.getCurrentSession();
    if (current && current.user.id === userId) {
      current.user = updated;
      localStorage.setItem(STORAGE_CURRENT_SESSION, JSON.stringify(current));
    }

    return updated;
  },

  async getAllUsers(): Promise<UserProfile[]> {
    const accounts = await getStoredAccounts();
    return accounts.map(({ passwordHash, salt, ...rest }) => rest);
  }
};
