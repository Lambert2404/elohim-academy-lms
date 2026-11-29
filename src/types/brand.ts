export interface AcademyContact {
  email: string;
  phone: string;
  address: string;
  website: string;
  socials?: {
    twitter?: string;
    linkedin?: string;
    youtube?: string;
  };
}

export interface BrandConfig {
  academyName: string;
  tagline: string;
  logoUrl: string; // SVG or image URL, replaceable via admin
  logoPlaceholderText: string;
  faviconUrl: string;
  founderName: string;
  founderDesignation: string; // "Founder, Elohim Academy"
  signatureImageUrl: string; // Authorized founder signature image or placeholder
  isAuthenticSignatureSupplied: boolean;
  sealImageUrl: string;
  contact: AcademyContact;
  officialColors: {
    primaryNavy: string;
    softBlue: string;
    mutedTeal: string;
    warmWhite: string;
    charcoal: string;
  };
}

export interface IssuedCertificate {
  certificateId: string;
  studentId: string;
  studentName: string;
  courseTitle: string;
  completionDate: string;
  score: number;
  status: 'valid' | 'revoked' | 'pending';
  verificationUrl: string;
  founderName: string;
  founderDesignation: string;
}
