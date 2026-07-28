import * as admin from 'firebase-admin';

// Initialize Firebase Admin SDK Singleton
if (!admin.apps.length) {
  const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "gurupadukam-f0b17";
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY
    ? process.env.FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, '\n')
    : undefined;

  if (clientEmail && privateKey) {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId,
        clientEmail,
        privateKey,
      }),
    });
  } else {
    // Fallback to Application Default Credentials or Project ID initialization
    admin.initializeApp({
      projectId,
    });
  }
}

export const adminAuth = admin.auth();

/**
 * Verifies a Firebase ID Token using Firebase Admin SDK
 * Returns decoded token metadata (uid, phone_number, email, picture, etc.)
 */
export async function verifyFirebaseIdToken(idToken: string): Promise<admin.auth.DecodedIdToken> {
  try {
    const decodedToken = await adminAuth.verifyIdToken(idToken, true);
    return decodedToken;
  } catch (error: any) {
    console.error('Firebase Admin ID Token Verification Error:', error.message || error);
    throw new Error(`Unauthorized: Invalid or expired Firebase ID token. ${error.message || ''}`);
  }
}

export default admin;
