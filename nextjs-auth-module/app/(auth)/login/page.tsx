import React from 'react';
import LoginForm from '../../../components/auth/LoginForm';
import Link from 'next/link';

export const metadata = {
  title: 'Sign In | Guru Padukam',
  description: 'Sign in to your Guru Padukam account using Mobile OTP or Google Sign-In.',
};

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-radial-gradient flex items-center justify-center p-4 bg-[#140306] text-amber-100 font-sans">
      <div className="w-full max-w-md space-y-4">
        <LoginForm />
        <div className="text-center text-xs text-amber-200/70">
          New to Guru Padukam?{' '}
          <Link href="/register" className="text-amber-400 font-bold hover:underline">
            Create an Account
          </Link>
        </div>
      </div>
    </div>
  );
}
