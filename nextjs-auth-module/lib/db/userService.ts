import prisma from './prisma';
import { UserProfile } from '../../types/auth';

export interface SyncUserData {
  firebaseUid: string;
  authProvider: 'phone' | 'google';
  email?: string | null;
  phoneNumber?: string | null;
  fullName?: string | null;
  profileImage?: string | null;
  emailVerified?: boolean;
  phoneVerified?: boolean;
}

/**
 * Normalizes phone numbers to standard format (e.g. +91XXXXXXXXXX)
 */
export function normalizePhoneNumber(phone?: string | null): string | null {
  if (!phone) return null;
  let clean = phone.trim().replace(/\D/g, '');
  if (clean.length === 10) return `+91${clean}`;
  if (clean.length > 10 && !phone.startsWith('+')) return `+${clean}`;
  return phone.startsWith('+') ? phone : `+${clean}`;
}

/**
 * Intelligently syncs and links user profiles in MySQL.
 * 
 * Rules:
 * 1. If Google user exists with the same email, link phone/firebaseUid without duplicate accounts.
 * 2. If Phone user exists with the same number, link email/Google auth details into the same profile.
 * 3. Mark provider as 'hybrid' when both Google and Phone auth are linked.
 */
export async function syncFirebaseUser(data: SyncUserData): Promise<UserProfile> {
  const { firebaseUid, authProvider, email, fullName, profileImage, emailVerified, phoneVerified } = data;
  const phoneNumber = normalizePhoneNumber(data.phoneNumber);

  const now = new Date();

  // 1. Search existing user by Firebase UID
  let existingUser = await prisma.user.findUnique({
    where: { firebaseUid },
  });

  // 2. Search existing user by Email if provided
  if (!existingUser && email) {
    existingUser = await prisma.user.findUnique({
      where: { email },
    });
  }

  // 3. Search existing user by Phone Number if provided
  if (!existingUser && phoneNumber) {
    existingUser = await prisma.user.findUnique({
      where: { phoneNumber },
    });
  }

  if (existingUser) {
    // Determine updated provider state (e.g., phone + google = hybrid)
    let updatedProvider: 'phone' | 'google' | 'hybrid' = existingUser.authProvider as any;
    if (existingUser.authProvider !== authProvider && existingUser.authProvider !== 'hybrid') {
      updatedProvider = 'hybrid';
    }

    const updatedUser = await prisma.user.update({
      where: { id: existingUser.id },
      data: {
        firebaseUid, // Always update to current verified firebaseUid
        authProvider: updatedProvider,
        fullName: fullName || existingUser.fullName,
        email: email || existingUser.email,
        phoneNumber: phoneNumber || existingUser.phoneNumber,
        profileImage: profileImage || existingUser.profileImage,
        emailVerified: emailVerified ?? existingUser.emailVerified,
        phoneVerified: phoneVerified ?? existingUser.phoneVerified,
        lastLogin: now,
      },
    });

    return updatedUser as UserProfile;
  }

  // 4. Create new user if no match found
  const newUser = await prisma.user.create({
    data: {
      firebaseUid,
      authProvider,
      fullName: fullName || (authProvider === 'phone' ? 'Vaidika Devotee' : 'Devotee'),
      email: email || null,
      phoneNumber: phoneNumber || null,
      profileImage: profileImage || null,
      emailVerified: emailVerified || false,
      phoneVerified: phoneVerified || (authProvider === 'phone'),
      createdAt: now,
      lastLogin: now,
    },
  });

  return newUser as UserProfile;
}

/**
 * Retrieves user profile by user ID
 */
export async function getUserById(userId: string): Promise<UserProfile | null> {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });
  return user as UserProfile | null;
}
