'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { phoneSchema, PhoneInput } from '../../utils/validators';
import { usePhoneAuth } from '../../hooks/usePhoneAuth';
import { useAuth } from '../../context/AuthContext';
import GoogleLoginButton from './GoogleLoginButton';
import OtpVerification from './OtpVerification';
import RecaptchaContainer from './RecaptchaContainer';

export const LoginForm: React.FC = () => {
  const { error } = useAuth();
  const {
    step,
    phoneNumber,
    isSubmitting,
    resendTimer,
    requestOtp,
    verifyOtp,
    resetState,
  } = usePhoneAuth('recaptcha-container');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<PhoneInput>({
    resolver: zodResolver(phoneSchema),
    defaultValues: { phone: '9876543200' },
  });

  const onPhoneSubmit = async (data: PhoneInput) => {
    await requestOtp(data.phone);
  };

  return (
    <div className="w-full max-w-md p-6 sm:p-8 rounded-2xl bg-black/60 backdrop-blur-xl border border-amber-500/30 shadow-2xl space-y-6 text-gold-pale">
      {/* Invisible reCAPTCHA Container */}
      <RecaptchaContainer containerId="recaptcha-container" />

      {/* Header */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-black text-amber-400 font-cinzel tracking-wide">
          Guru Padukam
        </h2>
        <p className="text-xs text-amber-200/80">
          Sacred Vedic Services & Authentic Devotional Platform
        </p>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-xs text-red-200 font-medium flex items-center gap-2">
          <span>⚠️ {error}</span>
        </div>
      )}

      {/* STEP 1: PHONE INPUT FORM */}
      {step === 'PHONE_INPUT' && (
        <div className="space-y-6">
          <form onSubmit={handleSubmit(onPhoneSubmit)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-amber-200/90 mb-1">
                Indian Mobile Number (+91)
              </label>
              <div className="relative flex items-center">
                <span className="absolute left-3 text-xs font-bold text-amber-400/90">+91</span>
                <input
                  {...register('phone')}
                  type="tel"
                  placeholder="9876543200"
                  className="w-full pl-12 pr-4 py-3 rounded-xl border border-amber-500/30 bg-white/5 text-amber-100 text-sm focus:outline-none focus:border-amber-400 placeholder-amber-400/30"
                />
              </div>
              {errors.phone && (
                <p className="text-red-400 text-xs mt-1 font-medium">{errors.phone.message}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 bg-gradient-to-r from-maroon via-red-950 to-maroon hover:from-red-900 hover:to-maroon text-amber-300 font-bold text-xs uppercase tracking-wider rounded-xl border border-amber-500/30 shadow-lg transition-all duration-200 active:scale-[0.98] disabled:opacity-50"
            >
              {isSubmitting ? 'Sending OTP...' : 'Send SMS OTP ✦'}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-amber-500/20"></div>
            <span className="flex-shrink mx-3 text-amber-400/60 text-xs font-bold font-cinzel">
              OR
            </span>
            <div className="flex-grow border-t border-amber-500/20"></div>
          </div>

          {/* Google Sign-In */}
          <GoogleLoginButton label="Continue with Google" />
        </div>
      )}

      {/* STEP 2: OTP VERIFICATION FORM */}
      {step === 'OTP_INPUT' && (
        <OtpVerification
          phoneNumber={phoneNumber}
          onVerify={verifyOtp}
          onResend={() => requestOtp(phoneNumber)}
          resendTimer={resendTimer}
          isLoading={isSubmitting}
          onBack={resetState}
        />
      )}
    </div>
  );
};

export default LoginForm;
