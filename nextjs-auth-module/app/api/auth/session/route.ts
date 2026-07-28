import { NextRequest, NextResponse } from 'next/server';
import { getAccessTokenFromCookies, getRefreshTokenFromCookies, setAuthCookies } from '../../../../lib/auth/cookies';
import { verifyAccessToken, verifyRefreshToken, signAccessToken, signRefreshToken } from '../../../../lib/auth/jwt';
import { getUserById } from '../../../../lib/db/userService';

export async function GET(request: NextRequest) {
  try {
    const accessToken = await getAccessTokenFromCookies();
    const refreshToken = await getRefreshTokenFromCookies();

    // 1. Validate Access Token
    if (accessToken) {
      const payload = await verifyAccessToken(accessToken);
      if (payload && payload.sub) {
        const user = await getUserById(payload.sub);
        if (user) {
          return NextResponse.json({ authenticated: true, user });
        }
      }
    }

    // 2. If Access Token expired, validate Refresh Token and auto-rotate
    if (refreshToken) {
      const refreshPayload = await verifyRefreshToken(refreshToken);
      if (refreshPayload && refreshPayload.sub) {
        const user = await getUserById(refreshPayload.sub);
        if (user) {
          const newPayload = {
            sub: user.id,
            firebaseUid: user.firebaseUid,
            email: user.email,
            phoneNumber: user.phoneNumber,
          };

          const newAccessToken = await signAccessToken(newPayload);
          const newRefreshToken = await signRefreshToken(newPayload);
          await setAuthCookies(newAccessToken, newRefreshToken);

          return NextResponse.json({ authenticated: true, user });
        }
      }
    }

    return NextResponse.json({ authenticated: false, user: null });
  } catch (error: any) {
    console.error('[API Auth Session Error]:', error.message || error);
    return NextResponse.json({ authenticated: false, user: null }, { status: 200 });
  }
}
