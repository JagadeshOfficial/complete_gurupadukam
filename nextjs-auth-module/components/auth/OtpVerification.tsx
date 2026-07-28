'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { otpSchema, OtpInput } from '../../utils/validators';

interface OtpVerificationProps {
  phoneNumber: string;
  onVerify: (otp: string) => Promise<any>;
  onResend: () => Promise<any>;
  resendTimer: number;
  isLoading: boolean;
  onBack: () => void;
}

export const OtpVerification: React.FC<OtpVerificationProps> = ({
  phoneNumber,
  onVerify,
  onResend,
  resendTimer,
  isLoading,
  onBack,
}) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<OtpInput>({
    resolver: zodResolver(otpSchema),
  });

  const onSubmit = async (data: OtpInput) => {
    await onVerify(data.otp);
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      <div className="text-center space-y-1">
        <h3 className="text-lg font-bold text-amber-300 font-cinzel">Verify 6-Digit OTP</h3>
        <p className="text-xs text-amber-100/80">
          We sent a verification code to <span className="font-semibold text-amber-200">{phoneNumber}</span>
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-amber-200/90 mb-1 text-center">
            Enter 6-Digit OTP Code
          </label>
          <input
            {...register('otp')}
            type="text"
            maxLength={6}
            autoFocus
            placeholder="------"
            className="w-full py-3 text-center tracking-[0.5em] text-xl font-bold rounded-xl border border-amber-500/40 bg-black/40 text-amber-200 placeholder-amber-400/30 focus:outline-none focus:border-amber-400 font-mono shadow-inner"
          />
          {errors.otp && (
            <p className="text-red-400 text-xs mt-1 text-center font-medium">{errors.otp.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3 bg-gradient-to-r from-maroon via-red-950 to-maroon hover:from-red-900 hover:to-maroon text-amber-300 font-bold text-xs uppercase tracking-wider rounded-xl border border-amber-500/30 shadow-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-50"
        >
          {isLoading ? 'Verifying Code...' : 'Verify OTP & Sign In ✦'}
        </button>
      </form>

      <div className="flex items-center justify-between text-xs pt-2 border-t border-amber-500/15">
        <button
          type="button"
          onClick={onBack}
          className="text-amber-200/70 hover:text-amber-300 transition-colors font-medium"
        >
          ← Change Number
        </button>

        <button
          type="button"
          onClick={onResend}
          disabled={resendTimer > 0 || isLoading}
          className="text-amber-300 font-semibold hover:underline disabled:opacity-50 disabled:no-underline"
        >
          {resendTimer > 0 ? `Resend OTP (${resendTimer}s)` : 'Resend OTP'}
        </button>
      </div>
    </div>
  );
};

export default OtpVerification;
