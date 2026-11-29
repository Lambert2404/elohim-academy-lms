export type UserRole = 'student' | 'instructor' | 'admin';

export interface UserProfile {
  id: string; // UUID or unique student ID (e.g. EA-STD-1001)
  studentId: string;
  fullName: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  enrolledAt: string;
  lastLoginAt: string;
  isEmailVerified: boolean;
  verificationToken?: string;
  bio?: string;
  organization?: string;
}

export interface AuthSession {
  user: UserProfile;
  token: string;
  expiresAt: number;
}

export interface StoredUserAccount extends UserProfile {
  passwordHash: string;
  salt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  fullName: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface ResetPasswordRequest {
  email: string;
  token?: string;
  newPassword?: string;
}
