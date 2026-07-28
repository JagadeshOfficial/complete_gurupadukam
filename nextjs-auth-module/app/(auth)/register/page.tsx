import React from 'react';
import RegisterForm from '../../../components/auth/RegisterForm';
import Link from 'next/link';

export const metadata = {
  title: 'Create Account | Guru Padukam',
  description: 'Create a new account on Guru Padukam for sacred Vedic services.',
};

export default function RegisterPage() {
  return (
    <div className="min-h-screen bg-radial-gradient flex items-center justify-center p-4 bg-[#140306] text-amber-100 font-sans">
      <div className="w-full max-w-md space-y-4">
        <RegisterForm />
        <div className="text-center text-xs text-amber-200/70">
          Already have an account?{' '}
          <Link href="/login" className="text-amber-400 font-bold hover:underline">
            Sign In Now
          </Link>
        </div>
      </div>
    </div>
  );
}
