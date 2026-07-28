import { SignJWT, jwtVerify } from 'jose';
import { JWTPayload } from '../../types/auth';

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'guru_padukam_production_access_secret_key_2026'
);

const JWT_REFRESH_SECRET = new TextEncoder().encode(
  process.env.JWT_REFRESH_SECRET || 'guru_padukam_production_refresh_secret_key_2026'
);

// Access Token Expiry: 15 minutes
export const ACCESS_TOKEN_EXPIRY = '15m';
// Refresh Token Expiry: 7 days
export const REFRESH_TOKEN_EXPIRY = '7d';

/**
 * Signs a short-lived JWT Access Token (15m)
 */
export async function signAccessToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(ACCESS_TOKEN_EXPIRY)
    .sign(JWT_SECRET);
}

/**
 * Signs a long-lived JWT Refresh Token (7d)
 */
export async function signRefreshToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(REFRESH_TOKEN_EXPIRY)
    .sign(JWT_REFRESH_SECRET);
}

/**
 * Verifies a JWT Access Token
 */
export async function verifyAccessToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as JWTPayload;
  } catch (error) {
    return null;
  }
}

/**
 * Verifies a JWT Refresh Token
 */
export async function verifyRefreshToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_REFRESH_SECRET);
    return payload as unknown as JWTPayload;
  } catch (error) {
    return null;
  }
}
