'use client';

import { useState, useEffect, useRef } from 'react';
import { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import { setupRecaptcha, sendSmsOtp } from '../firebase/client';
import { useAuth } from '../context/AuthContext';

export function usePhoneAuth(containerId: string = 'recaptcha-container') {
  const { verifyIdTokenWithBackend, setError } = useAuth();
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [step, setStep] = useState<'PHONE_INPUT' | 'OTP_INPUT'>('PHONE_INPUT');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [resendTimer, setResendTimer] = useState<number>(0);

  const verifierRef = useRef<RecaptchaVerifier | null>(null);

  // Initialize Invisible reCAPTCHA on client mount
  useEffect(() => {
    try {
      verifierRef.current = setupRecaptcha(containerId);
    } catch (e) {
      console.error('reCAPTCHA init error:', e);
    }
  }, [containerId]);

  // Countdown timer for resend OTP
  useEffect(() => {
    let timer: any = null;
    if (resendTimer > 0) {
      timer = setInterval(() => setResendTimer((prev) => prev - 1), 1000);
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [resendTimer]);

  // 1. Request SMS OTP via Firebase
  const requestOtp = async (phone: string): Promise<boolean> => {
    setIsSubmitting(true);
    setError(null);
    try {
      if (!verifierRef.current) {
        verifierRef.current = setupRecaptcha(containerId);
      }

      const result = await sendSmsOtp(phone, verifierRef.current);
      setConfirmationResult(result);
      setPhoneNumber(phone);
      setStep('OTP_INPUT');
      setResendTimer(30); // 30s countdown
      return true;
    } catch (error: any) {
      console.error('Firebase SMS Error:', error);
      setError(error.message || 'Failed to send SMS OTP. Please check your phone number and try again.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Verify 6-digit OTP code & send ID token to backend
  const verifyOtp = async (otp: string, fullName?: string): Promise<boolean> => {
    if (!confirmationResult) {
      setError('No OTP request active. Please request a new OTP code.');
      return false;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const userCredential = await confirmationResult.confirm(otp);
      const idToken = await userCredential.user.getIdToken();

      // Send Firebase ID Token to backend to set HttpOnly cookies
      const success = await verifyIdTokenWithBackend(idToken, fullName, 'phone');
      return success;
    } catch (error: any) {
      console.error('OTP Verification Error:', error);
      setError(error.message || 'Invalid 6-digit OTP code. Please enter the correct code.');
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetState = () => {
    setStep('PHONE_INPUT');
    setConfirmationResult(null);
    setPhoneNumber('');
    setResendTimer(0);
    setError(null);
  };

  return {
    step,
    phoneNumber,
    isSubmitting,
    resendTimer,
    requestOtp,
    verifyOtp,
    resetState,
  };
}
