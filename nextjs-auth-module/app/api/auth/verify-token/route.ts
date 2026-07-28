import { NextRequest, NextResponse } from 'next/server';
import { verifyFirebaseIdToken } from '../../../../firebase/admin';
import { syncFirebaseUser } from '../../../../lib/db/userService';
import { signAccessToken, signRefreshToken } from '../../../../lib/auth/jwt';
import { setAuthCookies } from '../../../../lib/auth/cookies';
import { checkRateLimit } from '../../../../lib/security/rate-limit';

export async function POST(request: NextRequest) {
  try {
    // Rate Limiting (10 token verifications per IP per minute)
    const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
    const rateLimit = checkRateLimit(ip, 10, 60 * 1000);
    if (!rateLimit.success) {
      return NextResponse.json(
        { error: 'Too Many Requests', message: 'Too many authentication attempts. Please try again in 1 minute.', statusCode: 429 },
        { status: 429 }
      );
    }

    const body = await request.json();
    const { idToken, fullName, authProvider } = body;

    if (!idToken) {
      return NextResponse.json(
        { error: 'Bad Request', message: 'Missing required Firebase idToken parameter.', statusCode: 400 },
        { status: 400 }
      );
    }

    // 1. Verify Firebase ID Token using Firebase Admin SDK
    const decodedToken = await verifyFirebaseIdToken(idToken);
    const { uid, email, phone_number, picture, email_verified } = decodedToken;

    const provider: 'phone' | 'google' = authProvider || (email ? 'google' : 'phone');

    // 2. Intelligently sync & link account in MySQL
    const userProfile = await syncFirebaseUser({
      firebaseUid: uid,
      authProvider: provider,
      email: email || null,
      phoneNumber: phone_number || null,
      fullName: fullName || decodedToken.name || (email ? email.split('@')[0] : 'Vaidika Devotee'),
      profileImage: picture || null,
      emailVerified: email_verified || false,
      phoneVerified: Boolean(phone_number),
    });

    // 3. Generate Access Token (15m) & Refresh Token (7d)
    const jwtPayload = {
      sub: userProfile.id,
      firebaseUid: userProfile.firebaseUid,
      email: userProfile.email,
      phoneNumber: userProfile.phoneNumber,
    };

    const accessToken = await signAccessToken(jwtPayload);
    const refreshToken = await signRefreshToken(jwtPayload);

    // 4. Store tokens in secure HttpOnly cookies
    await setAuthCookies(accessToken, refreshToken);

    return NextResponse.json(
      {
        success: true,
        user: userProfile,
        message: 'Authentication successful.',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('[API Auth Verify Token Error]:', error.message || error);
    return NextResponse.json(
      { error: 'Unauthorized', message: error.message || 'Firebase token verification failed.', statusCode: 401 },
      { status: 401 }
    );
  }
}
