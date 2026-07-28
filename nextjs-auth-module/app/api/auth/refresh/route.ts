import { NextRequest, NextResponse } from 'next/server';
import { getRefreshTokenFromCookies, setAuthCookies } from '../../../../lib/auth/cookies';
import { verifyRefreshToken, signAccessToken, signRefreshToken } from '../../../../lib/auth/jwt';
import { getUserById } from '../../../../lib/db/userService';

export async function POST(request: NextRequest) {
  try {
    const refreshToken = await getRefreshTokenFromCookies();

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'No refresh token provided.', statusCode: 401 },
        { status: 401 }
      );
    }

    const payload = await verifyRefreshToken(refreshToken);
    if (!payload || !payload.sub) {
      return NextResponse.json(
        { error: 'Unauthorized', message: 'Invalid or expired refresh token.', statusCode: 401 },
        { status: 401 }
      );
    }

    const user = await getUserById(payload.sub);
    if (!user) {
      return NextResponse.json(
        { error: 'Not Found', message: 'User profile no longer exists.', statusCode: 404 },
        { status: 404 }
      );
    }

    const newPayload = {
      sub: user.id,
      firebaseUid: user.firebaseUid,
      email: user.email,
      phoneNumber: user.phoneNumber,
    };

    const newAccessToken = await signAccessToken(newPayload);
    const newRefreshToken = await signRefreshToken(newPayload);

    await setAuthCookies(newAccessToken, newRefreshToken);

    return NextResponse.json({ success: true, user });
  } catch (error: any) {
    console.error('[API Auth Refresh Error]:', error.message || error);
    return NextResponse.json(
      { error: 'Internal Error', message: 'Failed to refresh token.', statusCode: 500 },
      { status: 500 }
    );
  }
}
