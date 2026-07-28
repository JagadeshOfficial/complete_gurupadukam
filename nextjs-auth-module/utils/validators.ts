import { z } from 'zod';

// Indian Mobile Number Validator (+91 prefix optional, 10 digits starting with 6-9)
export const phoneSchema = z.object({
  phone: z
    .string()
    .min(10, 'Mobile number must be at least 10 digits')
    .refine((val) => {
      const clean = val.replace(/\D/g, '');
      const tenDigit = clean.length >= 10 ? clean.slice(-10) : clean;
      return /^[6-9]\d{9}$/.test(tenDigit);
    }, 'Please enter a valid 10-digit Indian mobile number (starts with 6-9)'),
});

export const otpSchema = z.object({
  otp: z
    .string()
    .length(6, 'OTP must be exactly 6 digits')
    .regex(/^\d+$/, 'OTP must contain only numbers'),
});

export const registrationSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name cannot exceed 100 characters'),
  email: z.string().email('Please enter a valid email address').optional().or(z.literal('')),
  phone: z
    .string()
    .min(10, 'Mobile number must be at least 10 digits')
    .refine((val) => {
      const clean = val.replace(/\D/g, '');
      const tenDigit = clean.length >= 10 ? clean.slice(-10) : clean;
      return /^[6-9]\d{9}$/.test(tenDigit);
    }, 'Please enter a valid 10-digit Indian mobile number'),
});

export const emailSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

export type PhoneInput = z.infer<typeof phoneSchema>;
export type OtpInput = z.infer<typeof otpSchema>;
export type RegistrationInput = z.infer<typeof registrationSchema>;
export type EmailInput = z.infer<typeof emailSchema>;
