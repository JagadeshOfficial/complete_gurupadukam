export type AuthProvider = 'phone' | 'google' | 'hybrid';

export interface UserProfile {
  id: string;
  firebaseUid: string;
  authProvider: AuthProvider;
  fullName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  profileImage?: string | null;
  emailVerified: boolean;
  phoneVerified: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
  lastLogin: string | Date;
}

export interface JWTPayload {
  sub: string; // User ID
  firebaseUid: string;
  email?: string | null;
  phoneNumber?: string | null;
  role?: string;
  iat?: number;
  exp?: number;
}

export interface AuthSessionResponse {
  authenticated: boolean;
  user: UserProfile | null;
}

export interface VerifyTokenRequest {
  idToken: string;
  fullName?: string;
  authProvider: 'phone' | 'google';
}

export interface VerifyTokenResponse {
  success: boolean;
  user: UserProfile;
  message?: string;
}

export interface APIErrorResponse {
  error: string;
  message: string;
  statusCode: number;
}
