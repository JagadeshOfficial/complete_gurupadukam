import { NextResponse } from 'next/server';
import { clearAuthCookies } from '../../../../lib/auth/cookies';

export async function POST() {
  try {
    await clearAuthCookies();
    return NextResponse.json({ success: true, message: 'Logged out successfully.' });
  } catch (error: any) {
    console.error('[API Auth Logout Error]:', error.message || error);
    return NextResponse.json(
      { error: 'Internal Error', message: 'Failed to complete logout.', statusCode: 500 },
      { status: 500 }
    );
  }
}
