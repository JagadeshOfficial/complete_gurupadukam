/// <reference types="vite/client" />

/**
 * Environment variables exposed by Vite. All variables must be prefixed with `VITE_`.
 */
interface ImportMetaEnv {
  VITE_FIREBASE_API_KEY: string;
  VITE_FIREBASE_AUTH_DOMAIN: string;
  VITE_FIREBASE_PROJECT_ID: string;
  VITE_FIREBASE_STORAGE_BUCKET: string;
  VITE_FIREBASE_MESSAGING_SENDER_ID: string;
  VITE_FIREBASE_APP_ID: string;
  VITE_FIREBASE_MEASUREMENT_ID: string;
  VITE_API_URL: string;
  VITE_RAZORPAY_KEY?: string;
  DEV?: boolean;
}

/** Extend the global ImportMeta interface so TypeScript recognises import.meta.env */
interface ImportMeta {
  readonly env: ImportMetaEnv;
}
