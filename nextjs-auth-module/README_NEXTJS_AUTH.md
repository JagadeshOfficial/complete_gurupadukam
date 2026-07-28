# 🚀 Next.js 15 Production-Ready Authentication Module

Complete, scalable, enterprise-grade authentication module for **Next.js 15 (App Router)** and **React 19** featuring:
- **Phone SMS OTP Authentication** via Firebase Client SDK & Invisible reCAPTCHA (+91 Indian mobile format support).
- **Google Sign-In** via Firebase Google Auth (Popup & One-Tap).
- **Server Token Verification** via **Firebase Admin SDK**.
- **Intelligent Account Deduplication & Linking** in MySQL via Prisma ORM.
- **Secure Session Management** via signed **JWT Access Tokens (15m)** and **Refresh Tokens (7d)** in `HttpOnly`, `Secure`, `SameSite=Lax` cookies.
- **App Router Route Protection** via `middleware.ts`.
- **Form Validation & UI** powered by **Tailwind CSS**, **React Hook Form**, and **Zod**.

---

## 🛠️ Required Dependencies

In your Next.js 15 project, install the required packages:

```bash
npm install firebase firebase-admin @prisma/client jose zod react-hook-form @hookform/resolvers
npm install -D prisma typescript @types/node
```

---

## 📂 Architecture Overview

```text
nextjs-auth-module/
├── app/
│   ├── (auth)/
│   │   ├── login/page.tsx           # Responsive Login Page
│   │   └── register/page.tsx        # Registration Page
│   ├── (protected)/
│   │   └── dashboard/page.tsx       # Protected Dashboard Page
│   ├── api/
│   │   └── auth/
│   │       ├── session/route.ts     # Validates current HttpOnly session
│   │       ├── verify-token/route.ts# Verifies ID Tokens & issues JWT cookies
│   │       ├── refresh/route.ts     # Rotates JWT refresh tokens
│   │       └── logout/route.ts      # Clears session cookies
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── auth/
│       ├── LoginForm.tsx            # Phone SMS OTP & Google Login Form
│       ├── RegisterForm.tsx         # User Registration Form
│       ├── OtpVerification.tsx      # 6-Digit OTP Form & Resend Countdown
│       ├── GoogleLoginButton.tsx    # Google Popup/One-Tap Button
│       └── RecaptchaContainer.tsx   # Invisible reCAPTCHA Container
├── context/
│   └── AuthContext.tsx              # React 19 Client Auth Provider
├── firebase/
│   ├── client.ts                    # Firebase Client SDK Initializer
│   └── admin.ts                     # Firebase Admin SDK Initializer
├── hooks/
│   ├── useAuth.ts                   # Auth Context Hook
│   └── usePhoneAuth.ts              # Phone SMS OTP Custom Hook
├── lib/
│   ├── auth/
│   │   ├── cookies.ts               # Secure HttpOnly Cookie Helper
│   │   └── jwt.ts                   # JOSE JWT Token Signer/Verifier
│   ├── db/
│   │   ├── prisma.ts                # Prisma Client Singleton
│   │   └── userService.ts           # Account linking & MySQL queries
│   └── security/
│       └── rate-limit.ts            # Sliding Window Rate Limiter
├── middleware.ts                    # Next.js 15 App Router Protection Middleware
├── prisma/
│   └── schema.prisma                # Prisma MySQL User Schema
├── types/
│   └── auth.ts                      # Complete TypeScript Interfaces
└── utils/
    └── validators.ts                # Zod Schemas
```

---

## ⚡ Step-by-Step Setup Guide

### 1. Database Setup (Prisma & MySQL)
1. Configure your `DATABASE_URL` in `.env.local`:
   ```env
   DATABASE_URL="mysql://username:password@localhost:3306/gurupadukam_db"
   ```
2. Push the Prisma schema to your MySQL database:
   ```bash
   npx prisma db push
   ```
3. Generate the Prisma Client:
   ```bash
   npx prisma generate
   ```

### 2. Firebase Configuration
Ensure Phone Authentication and Google Sign-In are enabled in your [Firebase Console](https://console.firebase.google.com/):
1. **Authentication** > **Sign-in method**:
   - Enable **Phone** provider.
   - Enable **Google** provider.
2. **Authorized Domains**: Add `localhost` and your production domain name.

### 3. Wrap Your Root Layout in `AuthProvider`
In `app/layout.tsx`:
```tsx
import { AuthProvider } from '@/context/AuthContext';

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
```

---

## 🔒 Security Features Checklist
- ✅ **HttpOnly Cookies**: Prevents client JavaScript from accessing JWT session tokens (Mitigates XSS).
- ✅ **Firebase Admin SDK Verification**: Never trusts unverified client assertions; verifies ID Token authenticity directly with Google's public keys.
- ✅ **Intelligent Account Linking**: Deduplicates accounts across email and phone number into a single profile.
- ✅ **Sliding-Window Rate Limiting**: Protects authentication API routes against brute-force attacks.
- ✅ **SQL Injection & XSS Protection**: All database queries executed through parameterized Prisma statements.
