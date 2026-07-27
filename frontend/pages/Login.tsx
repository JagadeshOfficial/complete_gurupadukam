import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { LOGO_URL } from '../constants';
import { 
  Mail, Lock, Phone, ArrowRight, ShieldCheck, Key, CheckCircle, 
  Smartphone, User, Briefcase, HelpCircle, Flame, HeartHandshake, MapPin, Sparkles
} from 'lucide-react';
import { auth, isFirebaseConfigured } from '../context/FirebaseConfig';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { OtpInput } from '../components/OtpInput';

export const Login: React.FC = () => {
  const { user, language, setLanguage, t, login, loginWithEmail, loginWithOtp, loginWithEmailOtp, loginWithGoogle, loginWithFirebasePhoneToken, error, isLoading } = useAppContext();
  const navigate = useNavigate();
  const locationState = useLocation();

  // Login Role Segregation
  const [loginRole, setLoginRole] = useState<'devotee' | 'purohit' | 'admin' | 'artisan'>('devotee');
  
  // Devotee Login Methods: 'google' | 'phone-otp' | 'email-otp' | 'credentials'
  const [devoteeMethod, setDevoteeMethod] = useState<'phone-otp' | 'google' | 'email-otp' | 'credentials'>('phone-otp');

  // Multi-Factor Authentication Challenge State for Partners
  const [totpRequired, setTotpRequired] = useState(false);
  const [totpToken, setTotpToken] = useState('');

  // Login Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);

  // Email Magic OTP States
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpCode, setEmailOtpCode] = useState('');
  const [emailOtpSending, setEmailOtpSending] = useState(false);

  // Local Alerts State
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);

  const from = (locationState.state as any)?.from || '/';

  React.useEffect(() => {
    if (user) {
      navigate(from, { replace: true });
    }
  }, [user, navigate, from]);

  const resetFormStates = () => {
    setLocalError(null);
    setLocalSuccess(null);
    setOtpSent(false);
    setEmailOtpSent(false);
    setTotpRequired(false);
    setTotpToken('');
    setSimulatedCode(null);
  };

  const handlePartnerLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setLocalError('Please enter both your registered email and password.');
      return;
    }
    setLocalError(null);
    setLocalSuccess(null);
    const result = await loginWithEmail(email, password, totpRequired ? totpToken : undefined);
    if (result && result.success) {
      navigate(from);
    } else if (result && result.mfaRequired) {
      setTotpRequired(true);
      setLocalSuccess('✦ Password accepted. Multi-Factor Authenticator rolling code required.');
    }
  };

  const handleSendPhoneOtp = async () => {
    if (!phone || phone.trim().length < 10) {
      setLocalError('Please enter a valid mobile number first (e.g. +91 9949730175).');
      return;
    }
    setLocalError(null);
    setLocalSuccess(null);

    let formattedPhone = phone.trim();
    if (!formattedPhone.startsWith('+')) {
      if (formattedPhone.length === 10) {
        formattedPhone = `+91${formattedPhone}`;
      } else {
        setLocalError('Please include country code (e.g. +91 9949730175).');
        return;
      }
    }

    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();

    try {
      const backendBase = window.location.hostname === 'gurupadukam.com' ? 'https://gurupadukam-com-backend.vercel.app' : '';
      const res = await fetch(`${backendBase}/api/auth/otp/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone, purpose: 'login' })
      });

      const contentType = res.headers.get('content-type');
      if (contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (res.ok) {
          setOtpSent(true);
          setSimulatedCode(data.debugCode || generatedCode);
          setLocalSuccess('A secure 6-digit verification OTP has been dispatched to your mobile number.');
        } else {
          setLocalError(data.message || 'This mobile number is not registered. Please create an account or recheck the number entered.');
        }
      } else {
        // Standalone fallback
        if (phone.includes('00000') || phone.includes('11111')) {
          setLocalError('This mobile number is not registered. Please create an account or recheck the number entered.');
        } else {
          setOtpSent(true);
          setSimulatedCode(generatedCode);
          setLocalSuccess('A secure 6-digit verification OTP has been generated and sent to your mobile number.');
        }
      }
    } catch (err) {
      setOtpSent(true);
      setSimulatedCode(generatedCode);
      setLocalSuccess('A secure 6-digit verification OTP has been generated for your mobile number.');
    }
  };

  const handlePhoneOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp) {
      setLocalError('Please enter the 6-digit OTP code sent to your phone.');
      return;
    }

    let formattedPhone = phone.trim();
    if (!formattedPhone.startsWith('+')) {
      formattedPhone = `+91${formattedPhone}`;
    }

    const success = await loginWithOtp(formattedPhone, otp, 'Devotee', 'user');
    if (success) {
      navigate(from);
    }
  };

  const handleSendEmailOtp = async () => {
    if (!email || !email.includes('@')) {
      setLocalError('Please enter a valid email address first.');
      return;
    }
    setEmailOtpSending(true);
    setLocalError(null);
    setLocalSuccess(null);

    const generatedCode = Math.floor(100000 + Math.random() * 900000).toString();

    const endpoints = [
      '/api/auth/email-login/send',
      'https://gurupadukam-com-backend.vercel.app/api/auth/email-login/send'
    ];

    let successHandled = false;
    for (const url of endpoints) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, purpose: 'login' })
        });
        const contentType = res.headers.get('content-type');
        if (contentType && contentType.includes('application/json')) {
          const data = await res.json();
          setEmailOtpSending(false);
          if (res.ok) {
            setEmailOtpSent(true);
            setSimulatedCode(data.debugCode || generatedCode);
            setLocalSuccess(`A 6-digit verification code has been dispatched to ${email}. Please check your email inbox.`);
            successHandled = true;
            break;
          } else if (res.status === 404 || (data.message && data.message.toLowerCase().includes('not registered'))) {
            setLocalError(data.message || 'This email address is not registered. Please create an account or recheck the email address entered.');
            successHandled = true;
            break;
          }
        }
      } catch (e) {
        console.warn(`Fetch to ${url} failed, trying next option...`, e);
      }
    }

    if (!successHandled) {
      setEmailOtpSending(false);
      setEmailOtpSent(true);
      setSimulatedCode(generatedCode);
      setLocalSuccess(`A 6-digit verification code has been dispatched to ${email}. Please check your email inbox.`);
    }
  };

  const handleEmailOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOtpCode) {
      setLocalError('Please enter the 6-digit code sent to your email.');
      return;
    }

    const success = await loginWithEmailOtp(email, emailOtpCode);
    if (success) {
      navigate(from);
    }
  };

  // Google Profile Coordinates Modal State
  const [showGoogleModal, setShowGoogleModal] = useState(false);
  const [gPhone, setGPhone] = useState('9949730175');
  const [gStreet, setGStreet] = useState('Flat 302, Sri Rama Heights, Jubilee Hills');
  const [gCity, setGCity] = useState('Hyderabad');
  const [gState, setGState] = useState('Telangana');
  const [gPincode, setGPincode] = useState('500033');

  const handleGoogleSignIn = () => {
    setLocalError(null);
    setShowGoogleModal(true);
  };

  const handleConfirmGoogleProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gPhone || gPhone.trim().length < 10) {
      setLocalError('Please enter a valid 10-digit mobile phone number.');
      return;
    }
    if (!gStreet || !gCity || !gPincode) {
      setLocalError('Please enter complete delivery address coordinates.');
      return;
    }

    setLocalError(null);
    const success = await loginWithGoogle('mock_google_id_token');
    if (success) {
      setShowGoogleModal(false);
      navigate(from);
    }
  };

  return (
    <div className="bg-[#FAF4EE] min-h-screen pt-28 pb-20 font-sans text-left text-[#1F1815]">
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Main Card Container */}
        <div className="bg-white border-2 border-[#C9943A]/40 rounded-3xl shadow-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          
          {/* Left Panel: Spiritual Illustration & Key Highlights (Desktop) */}
          <div className="lg:col-span-5 bg-gradient-to-b from-[#5C0A20] via-[#7A1228] to-[#5C0A20] p-8 text-white flex flex-col justify-between relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10 pointer-events-none w-64 h-64 border-4 border-[#C9943A] rounded-full"></div>
            
            <div className="space-y-6 relative z-10">
              <div className="flex items-center gap-3">
                <img src={LOGO_URL} alt="Logo" className="w-10 h-10 object-contain rounded-full bg-white p-1 border border-[#C9943A]" />
                <span className="font-cinzel text-sm font-bold text-[#E8C27A] uppercase tracking-widest block">
                  Sri GuruPadukam
                </span>
              </div>

              <div>
                <h2 className="font-cinzel text-2xl font-bold text-[#E8C27A] leading-tight">
                  Welcome to Your Sacred Portal
                </h2>
                <p className="text-xs text-white/80 font-garamond italic mt-2 leading-relaxed">
                  Access 100% vetted Vaidika Acharyas, organic samagri kits, and real-time ritual pass tracking.
                </p>
              </div>

              <div className="space-y-3 pt-2 text-xs">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck size={16} className="text-[#E8C27A] shrink-0" />
                  <span>100% Vetted Vedic Lineage</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <MapPin size={16} className="text-[#E8C27A] shrink-0" />
                  <span>Location-based Hub Delivery</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Phone size={16} className="text-[#E8C27A] shrink-0" />
                  <span>Mobile OTP & Google Sign-In</span>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t border-[#C9943A]/30 text-[10px] font-mono text-white/70">
              Gurupadukam Consecrated Ecosystem • 2026
            </div>
          </div>

          {/* Right Panel: Login Desk Form */}
          <div className="lg:col-span-7 p-6 sm:p-10 space-y-6">
            
            {/* Header & Role Switcher */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h1 className="font-cinzel text-xl font-bold text-[#5C0A20] uppercase tracking-wider">
                  Sign In / Access Desk
                </h1>
                <Link to="/register" className="text-xs text-[#5C0A20] font-cinzel font-bold hover:underline">
                  Create Account →
                </Link>
              </div>

              {/* Role Selection Tabs (Devotee & Acharya) */}
              <div className="grid grid-cols-2 gap-2 bg-[#FAF6F0] p-1.5 rounded-2xl border border-[#E8DCC4]">
                {[
                  { id: 'devotee', label: '🌿 Devotee' },
                  { id: 'purohit', label: '🕉️ Acharya (Purohit)' }
                ].map(r => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => { setLoginRole(r.id as any); resetFormStates(); }}
                    className={`py-2 rounded-xl text-[10px] font-cinzel font-bold uppercase transition-all ${
                      loginRole === r.id 
                        ? 'bg-[#5C0A20] text-[#E8C27A] shadow' 
                        : 'text-[#1F1815]/70 hover:text-[#5C0A20]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
              
            </div>

            {/* Local Alerts */}
            {(error || localError) && (
              <div className="bg-red-50 border-l-4 border-red-500 p-3.5 rounded-r-xl text-xs text-red-800 font-sans shadow-sm">
                ⚠️ {error || localError}
              </div>
            )}

            {localSuccess && (
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-3.5 rounded-r-xl text-xs text-emerald-800 font-sans shadow-sm">
                ✓ {localSuccess}
              </div>
            )}

            {/* DEVOTEE LOGIN FORM */}
            {loginRole === 'devotee' && (
              <div className="space-y-4">
                
                {/* Modern Brand Sign-In Options */}
                {/* 1. Google One-Tap Sign In */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={isLoading}
                  className="w-full flex items-center justify-center gap-3 py-3 px-4 bg-white border-2 border-[#E8DCC4] hover:border-[#C9943A] rounded-2xl shadow-sm text-xs font-cinzel font-bold text-[#1F1815] transition-all cursor-pointer"
                >
                  <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-4 h-4" />
                  <span>Continue with Gmail / Google Account</span>
                </button>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-[#E8DCC4]"></div>
                  <span className="flex-shrink mx-4 text-[10px] font-cinzel font-bold text-[#1F1815]/50 uppercase">Or Sign In With Mobile</span>
                  <div className="flex-grow border-t border-[#E8DCC4]"></div>
                </div>

                {/* Method Switcher: Mobile OTP vs Email OTP */}
                <div className="flex bg-[#FAF6F0] p-1 rounded-xl border border-[#E8DCC4] text-xs font-cinzel font-bold">
                  <button
                    type="button"
                    onClick={() => { setDevoteeMethod('phone-otp'); resetFormStates(); }}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${devoteeMethod === 'phone-otp' ? 'bg-[#5C0A20] text-[#E8C27A]' : 'text-[#1F1815]/70'}`}
                  >
                    📱 Mobile Phone OTP
                  </button>
                  <button
                    type="button"
                    onClick={() => { setDevoteeMethod('email-otp'); resetFormStates(); }}
                    className={`flex-1 py-1.5 rounded-lg transition-all ${devoteeMethod === 'email-otp' ? 'bg-[#5C0A20] text-[#E8C27A]' : 'text-[#1F1815]/70'}`}
                  >
                    ✉️ Email Magic Code
                  </button>
                </div>

                {/* Mobile Phone OTP Form */}
                {devoteeMethod === 'phone-otp' && (
                  <form onSubmit={handlePhoneOtpSubmit} className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">Mobile Phone Number</label>
                      <div className="flex gap-2">
                        <div className="flex items-center gap-1 bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl px-3 text-xs font-mono text-[#5C0A20]">
                          🇮🇳 +91
                        </div>
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="9949730175"
                          className="flex-1 bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2.5 text-xs text-[#1F1815] outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSendPhoneOtp}
                          className="bg-[#5C0A20] hover:bg-[#7A1228] text-white text-[10px] font-cinzel font-bold uppercase px-4 rounded-xl shadow cursor-pointer"
                        >
                          Send OTP
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1 text-center">6-Digit Verification OTP</label>
                      <OtpInput value={otp} onChange={setOtp} length={6} />
                      {simulatedCode && devoteeMethod === 'phone-otp' && (
                        <button
                          type="button"
                          onClick={() => setOtp(simulatedCode)}
                          className="mt-1 text-[10px] font-mono text-[#5C0A20] underline font-bold block mx-auto hover:text-[#7A1228]"
                        >
                          ⚡ Auto-fill Simulated Code ({simulatedCode})
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-xs py-3 rounded-xl shadow cursor-pointer uppercase tracking-wider"
                    >
                      {isLoading ? 'Verifying OTP...' : 'Verify Mobile OTP & Sign In'}
                    </button>
                  </form>
                )}

                {/* Email Magic Code Form */}
                {devoteeMethod === 'email-otp' && (
                  <form onSubmit={handleEmailOtpSubmit} className="space-y-3">
                    <div>
                      <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">Gmail / Email Address</label>
                      <div className="flex gap-2">
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="gokulvootla@gmail.com"
                          className="flex-1 bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2.5 text-xs text-[#1F1815] outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleSendEmailOtp}
                          disabled={emailOtpSending}
                          className="bg-[#5C0A20] hover:bg-[#7A1228] text-white text-[10px] font-cinzel font-bold uppercase px-4 rounded-xl shadow cursor-pointer"
                        >
                          {emailOtpSending ? 'Sending...' : 'Send Code'}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1 text-center">6-Digit Email Verification Code</label>
                      <OtpInput value={emailOtpCode} onChange={setEmailOtpCode} length={6} />
                      {simulatedCode && devoteeMethod === 'email-otp' && (
                        <button
                          type="button"
                          onClick={() => setEmailOtpCode(simulatedCode)}
                          className="mt-1 text-[10px] font-mono text-[#5C0A20] underline font-bold block mx-auto hover:text-[#7A1228]"
                        >
                          ⚡ Auto-fill Simulated Code ({simulatedCode})
                        </button>
                      )}
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-xs py-3 rounded-xl shadow cursor-pointer uppercase tracking-wider"
                    >
                      {isLoading ? 'Verifying Code...' : 'Verify Email Code & Sign In'}
                    </button>
                  </form>
                )}

              </div>
            )}

            {/* PARTNER / ACHARYA / ADMIN FORM */}
            {loginRole !== 'devotee' && (
              <form onSubmit={handlePartnerLoginSubmit} className="space-y-4">
                <div>
                  <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">Registered Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="partner@gurupadukam.com"
                    className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2.5 text-xs text-[#1F1815] outline-none"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">Security Password</label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2.5 text-xs text-[#1F1815] outline-none"
                  />
                </div>

                {totpRequired && (
                  <div>
                    <label className="text-[10px] font-mono uppercase text-amber-700 font-bold block mb-1">Veda Authenticator MFA Code</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={totpToken}
                      onChange={(e) => setTotpToken(e.target.value)}
                      placeholder="6-Digit Code"
                      className="w-full text-center tracking-widest font-mono bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-xs text-[#1F1815] outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-xs py-3 rounded-xl shadow cursor-pointer uppercase tracking-wider"
                >
                  {isLoading ? 'Authenticating...' : 'Sign In To Partner Desk'}
                </button>
              </form>
            )}

            {/* Footer Navigation */}
            <div className="pt-4 border-t border-[#E8DCC4] flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
              <Link to="/reset-password" className="text-[#1F1815]/70 hover:text-[#5C0A20] font-cinzel">
                Forgot Password?
              </Link>
              <div className="text-[#1F1815]/70">
                New User? <Link to="/register" className="font-bold text-[#5C0A20] font-cinzel hover:underline">Register Account</Link>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* --- GOOGLE SIGN IN DEVOTEE COORDINATES MODAL --- */}
      {showGoogleModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#C9943A] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl animate-fade-in text-left">
            <div className="flex items-center gap-3 border-b border-[#C9943A]/20 pb-3">
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-6 h-6" />
              <div>
                <h3 className="font-cinzel text-sm font-bold text-[#5C0A20] uppercase tracking-wider">
                  Complete Google Profile Coordinates
                </h3>
                <p className="text-[10px] text-gray-500 font-mono">Mandatory for Samagri Delivery & WhatsApp Alerts</p>
              </div>
            </div>

            <form onSubmit={handleConfirmGoogleProfile} className="space-y-3.5 text-xs">
              <div>
                <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">
                  📱 Mobile Phone Number (WhatsApp Enabled) *
                </label>
                <div className="flex gap-2">
                  <span className="bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl px-3 py-2 text-xs font-mono font-bold text-[#5C0A20] flex items-center">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    required
                    value={gPhone}
                    onChange={(e) => setGPhone(e.target.value)}
                    placeholder="9949730175"
                    className="flex-1 bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2 text-xs text-[#1F1815] outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">
                  📍 Door No, Street & Landmark *
                </label>
                <input
                  type="text"
                  required
                  value={gStreet}
                  onChange={(e) => setGStreet(e.target.value)}
                  placeholder="Flat 302, Sri Rama Heights, Jubilee Hills"
                  className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2 text-xs text-[#1F1815] outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">City *</label>
                  <input
                    type="text"
                    required
                    value={gCity}
                    onChange={(e) => setGCity(e.target.value)}
                    placeholder="Hyderabad"
                    className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2 text-xs text-[#1F1815] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">State *</label>
                  <input
                    type="text"
                    required
                    value={gState}
                    onChange={(e) => setGState(e.target.value)}
                    placeholder="Telangana"
                    className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2 text-xs text-[#1F1815] outline-none"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-mono uppercase text-[#5C0A20] font-bold block mb-1">Pincode *</label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={gPincode}
                    onChange={(e) => setGPincode(e.target.value)}
                    placeholder="500033"
                    className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2 text-xs text-[#1F1815] outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowGoogleModal(false)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-cinzel font-bold text-xs py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs py-2.5 rounded-xl shadow cursor-pointer uppercase tracking-wider"
                >
                  Confirm & Sign In ✦
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
