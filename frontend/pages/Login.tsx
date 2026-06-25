import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { LOGO_URL } from '../constants';
import { Mail, Lock, Phone, ArrowRight, ShieldCheck, Key, CheckCircle, Smartphone, User, Briefcase, HelpCircle, Flame, HeartHandshake } from 'lucide-react';

export const Login: React.FC = () => {
  const { user, language, setLanguage, t, loginWithEmail, loginWithOtp, loginWithEmailOtp, loginWithGoogle, loginWithFirebasePhoneToken, error, isLoading } = useAppContext();
  const navigate = useNavigate();
  const locationState = useLocation();

  // Login Role Segregation
  const [loginRole, setLoginRole] = useState<'devotee' | 'purohit' | 'admin' | 'artisan'>('devotee');
  
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';

  // Devotee Login Methods: 'email-otp' | 'phone-otp'
  const [devoteeMethod, setDevoteeMethod] = useState<'email-otp' | 'phone-otp'>('email-otp');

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
    if (!phone || phone.length < 10) {
      setLocalError('Please enter a valid 10-digit mobile number first.');
      return;
    }
    setLocalError(null);
    setLocalSuccess(null);

    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, purpose: 'login' })
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        if (data.debugCode) {
          console.log(`[Developer Simulation Active] SMS OTP Code: ${data.debugCode}`);
          setSimulatedCode(data.debugCode);
        }
        setLocalSuccess('A secure 6-digit verification code has been dispatched to your mobile coordinates.');
      } else {
        setLocalError(data.message || 'Failed to send OTP.');
      }
    } catch (err) {
      setLocalError('Server connection failed.');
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
    try {
      const res = await fetch('/api/auth/email-login/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose: 'login' })
      });
      const data = await res.json();
      if (res.ok) {
        setEmailOtpSent(true);
        if (data.debugCode) {
          console.log(`[Developer Simulation Active] Email Login Code: ${data.debugCode}`);
          setSimulatedCode(data.debugCode);
        }
        setLocalSuccess('A secure 6-digit magic code has been successfully dispatched to your registered email.');
      } else {
        setLocalError(data.message || 'Failed to send login code.');
      }
    } catch (err) {
      setLocalError('Server connection failed.');
    } finally {
      setEmailOtpSending(false);
    }
  };

  const handlePhoneOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      setLocalError('You must click the "Send OTP" button first to receive your code.');
      return;
    }
    if (!otp) {
      setLocalError('Please enter the 6-digit verification code.');
      return;
    }
    setLocalError(null);

    const success = await loginWithOtp(phone, otp, 'Devotee', 'user');
    if (success) navigate(from);
  };

  const handleEmailOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailOtpSent) {
      setLocalError('You must click the "Send OTP" button first to receive your code.');
      return;
    }
    if (!emailOtpCode) {
      setLocalError('Please enter the 6-digit magic code.');
      return;
    }
    setLocalError(null);
    const success = await loginWithEmailOtp(email, emailOtpCode);
    if (success) navigate(from);
  };



  return (
    <div className="min-h-[90vh] flex items-center justify-center bg-gradient-to-br from-[#2D0B14] via-[#1A0308] to-[#3D0311] py-12 px-4 sm:px-6 lg:px-8 animate-fade-in relative overflow-hidden font-sans">
      
      {/* Premium Glassmorphism glowing background spots */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#D4AF37]/30 via-[#D4AF37]/10 to-transparent blur-3xl pointer-events-none opacity-80"></div>
        <div className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-[#C9943A]/40 via-[#8A1A31]/20 to-transparent blur-3xl pointer-events-none opacity-80"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-[#D4AF37]/[0.05] blur-3xl pointer-events-none"></div>
      </div>

      <div className="max-w-md w-full space-y-8 bg-white/5 backdrop-blur-3xl p-8 sm:p-10 border border-white/10 shadow-[0_30px_70px_rgba(0,0,0,0.5)] relative z-10 rounded-3xl overflow-hidden transition-all duration-500 hover:border-white/20">
        
        {/* Top velvet-gold decorative line */}
        <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-maroon via-gold to-maroon"></div>

        {/* Filigree decorative corners */}
        <div className="absolute top-0 left-0 w-8 h-8 border-t border-l border-gold/30"></div>
        <div className="absolute top-0 right-0 w-8 h-8 border-t border-r border-gold/30"></div>
        <div className="absolute bottom-0 left-0 w-8 h-8 border-b border-l border-gold/30"></div>
        <div className="absolute bottom-0 right-0 w-8 h-8 border-b border-r border-gold/30"></div>
        
        {/* Dynamic Telugu Localization Prompter */}
        <div className="bg-white/[0.02] backdrop-blur-md border border-gold/20 rounded-2xl p-4 text-center space-y-2 shadow-inner">
          <p className="text-xs font-semibold text-gold-pale font-sans">
            మీకు వెబ్‌సైట్ పూర్తిగా తెలుగులో కావాలా? / Would you like the website in Telugu?
          </p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider font-cinzel uppercase transition-all border ${language === 'te' ? 'bg-gold text-maroon border-gold shadow-md scale-105 font-black' : 'bg-transparent text-gold-pale/80 border-gold/20 hover:bg-[#3D0A17]/40'}`}
            >
              అవును / Yes
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider font-cinzel uppercase transition-all border ${language === 'en' ? 'bg-gold text-maroon border-gold shadow-md scale-105 font-black' : 'bg-transparent text-gold-pale/80 border-gold/20 hover:bg-[#3D0A17]/40'}`}
            >
              English
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-gold to-maroon rounded-full blur opacity-60 group-hover:opacity-100 transition duration-1000"></div>
            <img src={LOGO_URL} alt="Guru Padukam Logo" title="✦ Consecrated to the Holy Feet of All Satgurus ✦&#10;Supporting authentic Acharyas, preserving Vedic heritage, and serving devotees globally." className="relative w-20 h-20 rounded-full border-2 border-gold/50 p-1 mb-4 bg-white shadow-md cursor-help" />
          </div>
          <h2 className="text-center font-cinzel text-3xl font-extrabold bg-gradient-to-r from-gold-pale via-gold to-gold-pale bg-clip-text text-transparent uppercase tracking-widest">
            {t('welcomeBack')}
          </h2>
          <p className="mt-2 text-center text-sm text-gold-pale/70 font-garamond italic">
            Enter your coordinates to access the sacred fold at gurupadukam.com
          </p>
        </div>

        {/* --- DUAL PORTAL SWAPPER: 4-Role Segregation --- */}
        <div>
          <label className="block text-[10px] font-cinzel uppercase tracking-widest text-gold-pale font-bold mb-2.5 text-center">
            ✦ Select Portal Desk / Access Role ✦
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              type="button"
              id="login-role-devotee"
              onClick={() => { setLoginRole('devotee'); resetFormStates(); }}
              className={`p-2 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md ${
                loginRole === 'devotee'
                  ? 'bg-gradient-to-r from-maroon to-[#4a0817] text-gold border-gold shadow-lg shadow-gold/20 scale-105 font-black'
                  : 'bg-white/[0.02] text-gold-pale/75 border-gold/15 hover:border-gold/40 hover:bg-white/[0.05]'
              }`}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border border-gold/30 shadow-inner flex items-center justify-center bg-[#1D030A]">
                <img src="https://thumbs.dreamstime.com/b/indian-boy-young-devotee-young-boy-praying-indian-boy-young-devotee-345438815.jpg" alt="Devotee" className="w-full h-full object-cover" />
              </div>
              <span className="text-[8px] uppercase tracking-wider font-cinzel text-center font-bold">Devotee</span>
            </button>
            <button
              type="button"
              id="login-role-acharya"
              onClick={() => { setLoginRole('purohit'); resetFormStates(); }}
              className={`p-2 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md ${
                loginRole === 'purohit'
                  ? 'bg-gradient-to-r from-maroon to-[#4a0817] text-gold border-gold shadow-lg shadow-gold/20 scale-105 font-black'
                  : 'bg-white/[0.02] text-gold-pale/75 border-gold/15 hover:border-gold/40 hover:bg-white/[0.05]'
              }`}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border border-gold/30 shadow-inner flex items-center justify-center bg-[#1D030A]">
                <img src="https://cdn.99pandit.com/homepagemobile/hero-icons/join-pandit-illustration.png" alt="Acharya" className="w-full h-full object-cover" />
              </div>
              <span className="text-[8px] uppercase tracking-wider font-cinzel text-center font-bold">Acharya</span>
            </button>
            <button
              type="button"
              id="login-role-admin"
              onClick={() => { setLoginRole('admin'); resetFormStates(); }}
              className={`p-2 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md ${
                loginRole === 'admin'
                  ? 'bg-gradient-to-r from-maroon to-[#4a0817] text-gold border-gold shadow-lg shadow-gold/20 scale-105 font-black'
                  : 'bg-white/[0.02] text-gold-pale/75 border-gold/15 hover:border-gold/40 hover:bg-white/[0.05]'
              }`}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border border-gold/30 shadow-inner flex items-center justify-center bg-[#1D030A]">
                <img src="https://cdn-icons-png.flaticon.com/512/2942/2942813.png" alt="Admin" className="w-full h-full object-cover" />
              </div>
              <span className="text-[8px] uppercase tracking-wider font-cinzel text-center font-bold">Admin</span>
            </button>
            <button
              type="button"
              id="login-role-artisan"
              onClick={() => { setLoginRole('artisan'); resetFormStates(); }}
              className={`p-2 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md ${
                loginRole === 'artisan'
                  ? 'bg-gradient-to-r from-maroon to-[#4a0817] text-gold border-gold shadow-lg shadow-gold/20 scale-105 font-black'
                  : 'bg-white/[0.02] text-gold-pale/75 border-gold/15 hover:border-gold/40 hover:bg-white/[0.05]'
              }`}
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border border-gold/30 shadow-inner flex items-center justify-center bg-[#1D030A]">
                <img src="https://cdn-icons-png.flaticon.com/512/8653/8653013.png" alt="Artisan" className="w-full h-full object-cover" />
              </div>
              <span className="text-[8px] uppercase tracking-wider font-cinzel text-center font-bold">Artisan</span>
            </button>
          </div>
        </div>

        {/* Dynamic Alerts */}
        {(error || localError) && (
          <div className="bg-red-950/60 border border-red-500/50 p-4 text-xs text-red-200 font-sans rounded-2xl text-left font-semibold animate-shake">
            ⚠️ Onboarding Alert: {error || localError}
          </div>
        )}

        {localSuccess && (
          <div className="bg-[#3D0A17]/50 border border-gold/30 p-5 rounded-2xl text-left font-sans animate-fade-in shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold/10 rounded-full blur-xl pointer-events-none"></div>
            <div className="flex items-start gap-3.5">
              <div className="relative shrink-0">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-gold to-maroon rounded-full blur opacity-50 animate-pulse"></div>
                <img src={LOGO_URL} alt="Gurupadukam" className="relative w-12 h-12 rounded-full border border-gold p-0.5 bg-white shrink-0 animate-bounce" style={{ animationDuration: '3s' }} />
              </div>
              <div className="flex-1 space-y-1.5">
                <span className="text-[10px] font-cinzel font-black text-gold tracking-widest block uppercase">✦ Consecrated Channel Active</span>
                <p className="text-[11px] text-gold-pale/90 leading-relaxed font-garamond italic font-semibold">{localSuccess}</p>
              </div>
            </div>
          </div>
        )}

        {/* ================= DEVOTEE PORTAL (Email & Phone OTP Desk) ================= */}
        {loginRole === 'devotee' && (
          <div className="space-y-5 animate-fade-in text-left font-sans">
            <div className="flex bg-[#3D0A17]/35 border border-gold/25 p-1 rounded-xl text-xs font-bold font-cinzel">
              <button
                type="button"
                onClick={() => { setDevoteeMethod('email-otp'); resetFormStates(); }}
                className={`flex-1 py-2 rounded-lg transition-all ${devoteeMethod === 'email-otp' ? 'bg-maroon text-gold-pale shadow-sm' : 'text-gold-pale/60 hover:text-gold'}`}
              >
                ✉️ Email Magic Link
              </button>
              <button
                type="button"
                onClick={() => { setDevoteeMethod('phone-otp'); resetFormStates(); }}
                className={`flex-1 py-2 rounded-lg transition-all ${devoteeMethod === 'phone-otp' ? 'bg-maroon text-gold-pale shadow-sm' : 'text-gold-pale/60 hover:text-gold'}`}
              >
                📱 Phone SMS OTP
              </button>
            </div>

            {devoteeMethod === 'email-otp' ? (
              <form onSubmit={handleEmailOtpSubmit} className="space-y-4">
                <p className="text-[10px] text-gold-pale/65 font-garamond italic leading-relaxed text-center">
                  🌿 Fast, password-less authentication. Receive a 6-digit magic code in your email inbox to sign in instantly.
                </p>
                <div className="relative flex items-center">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gold" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-[90px] py-3 border border-gold/20 text-gold-pale focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold/40 sm:text-sm bg-white/[0.03] backdrop-blur-md rounded-xl focus:bg-white/[0.06] transition-all placeholder-gold-pale/35"
                    placeholder="Enter your Email address"
                  />
                  <button
                    type="button"
                    onClick={handleSendEmailOtp}
                    disabled={emailOtpSending || isLoading}
                    className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-maroon hover:bg-maroon-md text-gold-pale text-[9px] font-cinzel font-bold uppercase rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center shrink-0"
                  >
                    {emailOtpSending ? 'Sending...' : 'Send OTP'}
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gold" />
                    </div>
                    <input
                      type="text"
                      required
                      value={emailOtpCode}
                      onChange={(e) => setEmailOtpCode(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gold/20 text-gold-pale focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold/40 sm:text-sm bg-white/[0.03] backdrop-blur-md text-center tracking-[0.5em] font-bold rounded-xl focus:bg-white/[0.06] transition-all placeholder-gold-pale/35"
                      placeholder="Enter 6-Digit Email Code"
                      maxLength={6}
                    />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className={`text-[9px] font-bold uppercase ${emailOtpSent ? 'text-green-450 font-extrabold' : 'text-amber-500 animate-pulse font-extrabold'}`}>
                      {emailOtpSent ? '✓ OTP Sent! Check your Inbox/Spam' : '⚠️ OTP Pending (Click Send OTP above)'}
                    </span>
                  </div>
                  {simulatedCode && (
                    <p className="text-xs text-amber-500 font-mono text-center mt-1 bg-[#3D0A17]/60 p-2 rounded border border-gold/30 animate-bounce">
                      🔑 [Simulation Active] Enter code: <strong>{simulatedCode}</strong>
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-gold/30 hover:border-gold/60 text-xs font-bold font-cinzel uppercase tracking-widest text-gold bg-gradient-to-r from-maroon to-[#6b0f24] hover:from-[#5c0b1e] hover:to-maroon shadow-md rounded-xl transition-all duration-300 hover:shadow-gold/10 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {isLoading ? 'Verifying OTP...' : 'Verify & Sign In ✦'}
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handlePhoneOtpSubmit} className="space-y-4">
                <p className="text-[10px] text-gold-pale/65 font-garamond italic leading-relaxed text-center">
                  📱 Sign in instantly with a 6-digit SMS OTP dispatched to your mobile number.
                </p>
                <div className="relative flex items-center">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-5 w-5 text-gold" />
                  </div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="block w-full pl-10 pr-[90px] py-3 border border-gold/20 text-gold-pale focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold/40 sm:text-sm bg-white/[0.03] backdrop-blur-md rounded-xl focus:bg-white/[0.06] transition-all placeholder-gold-pale/35"
                    placeholder="Mobile Number"
                  />
                  <button
                    type="button"
                    onClick={handleSendPhoneOtp}
                    disabled={isLoading}
                    className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-maroon hover:bg-maroon-md text-gold-pale text-[9px] font-cinzel font-bold uppercase rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center shrink-0"
                  >
                    Send OTP
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gold" />
                    </div>
                    <input
                      type="text"
                      required
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gold/20 text-gold-pale focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold/40 sm:text-sm bg-white/[0.03] backdrop-blur-md text-center tracking-[0.5em] font-bold rounded-xl focus:bg-white/[0.06] transition-all placeholder-gold-pale/35"
                      placeholder="Enter 6-Digit OTP"
                      maxLength={6}
                    />
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className={`text-[9px] font-bold uppercase ${otpSent ? 'text-green-450 font-extrabold' : 'text-amber-500 animate-pulse font-extrabold'}`}>
                      {otpSent ? '✓ OTP Sent! Check your SMS Inbox' : '⚠️ OTP Pending (Click Send OTP above)'}
                    </span>
                  </div>
                  {simulatedCode && (
                    <p className="text-xs text-amber-500 font-mono text-center mt-1 bg-[#3D0A17]/60 p-2 rounded border border-gold/30 animate-bounce">
                      🔑 [Simulation Active] Enter code: <strong>{simulatedCode}</strong>
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-gold/30 hover:border-gold/60 text-xs font-bold font-cinzel uppercase tracking-widest text-gold bg-gradient-to-r from-maroon to-[#6b0f24] hover:from-[#5c0b1e] hover:to-maroon shadow-md rounded-xl transition-all duration-300 hover:shadow-gold/10 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {isLoading ? 'Verifying OTP...' : 'Verify & Sign In ✦'}
                  </button>
                </div>
              </form>
            )}

            {/* Visual Divider */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gold/15"></div>
              <span className="flex-shrink mx-4 text-gold-pale/60 text-[10px] font-cinzel tracking-widest font-black uppercase">Or</span>
              <div className="flex-grow border-t border-gold/15"></div>
            </div>

            {/* Google Sign In Button */}
            <button
              type="button"
              onClick={loginWithGoogle}
              disabled={isLoading}
              className="w-full flex justify-center items-center gap-2.5 py-3.5 px-4 border border-gold/20 rounded-xl shadow-sm bg-white/[0.03] backdrop-blur-md hover:bg-white/[0.06] text-xs font-bold text-gold-pale active:scale-[0.98] transition-all font-cinzel uppercase tracking-wider hover:border-gold/50"
            >
              <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" className="w-4 h-4 shrink-0 bg-white rounded-full p-0.5" />
              <span>Continue with Google</span>
            </button>
          </div>
        )}

        {/* ================= PARTNER DESK (Secure Credentials & Veda MFA) ================= */}
        {loginRole !== 'devotee' && (
          <form className="space-y-5 animate-fade-in text-left font-sans" onSubmit={handlePartnerLoginSubmit}>
            {totpRequired ? (
              <div className="space-y-4 animate-slide-up text-center">
                <div className="bg-[#3D0A17]/50 border border-gold/30 rounded-xl p-4 text-xs text-gold-pale text-left leading-relaxed">
                  🔐 <strong className="font-cinzel text-gold">Veda Authenticator Challenge</strong>
                  <p className="text-[10px] text-gold-pale/70 font-sans mt-1">
                    Multi-factor operational security check active. Please enter the 6-digit rolling code from your Authenticator app.
                  </p>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gold" />
                  </div>
                  <input
                    type="text"
                    required
                    value={totpToken}
                    onChange={(e) => setTotpToken(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gold/20 text-gold-pale focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold/40 sm:text-sm bg-white/[0.03] backdrop-blur-md text-center tracking-[0.5em] font-bold rounded-xl focus:bg-white/[0.06] transition-all placeholder-gold-pale/35 animate-pulse"
                    placeholder="------"
                    maxLength={6}
                  />
                </div>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-gold/30 hover:border-gold/60 text-xs font-bold font-cinzel uppercase tracking-widest text-gold bg-gradient-to-r from-maroon to-[#6b0f24] hover:from-[#5c0b1e] hover:to-maroon shadow-md rounded-xl transition-all duration-300 hover:shadow-gold/10 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isLoading ? 'Verifying MFA...' : 'Verify & Sign In ✦'}
                </button>
                <button
                  type="button"
                  onClick={() => { setTotpRequired(false); setTotpToken(''); }}
                  className="text-xs text-gold font-cinzel font-bold hover:underline"
                >
                  ← Back to Credentials Desk
                </button>
              </div>
            ) : (
              <>
                <p className="text-[10px] text-gold-pale/65 font-garamond italic leading-relaxed text-center border-b border-gold/10 pb-2 mb-2">
                  {loginRole === 'purohit' && "🕉️ Secure workspace for Vaidik Priests (Acharyas) to manage bookings, rituals, and items checklists."}
                  {loginRole === 'admin' && "🏢 Secure portal for Location Admins and Super Admins. (Super-Admin email is reach@gurupadukam.com)."}
                  {loginRole === 'artisan' && "🎨 Secure desk for Cottage Artisans and weavers to manage inventory and craft listings."}
                </p>
                <div className="space-y-4">
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gold" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gold/20 text-gold-pale focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold/40 sm:text-sm bg-white/[0.03] backdrop-blur-md rounded-xl focus:bg-white/[0.06] transition-all placeholder-gold-pale/35"
                      placeholder="Partner Registered Email"
                    />
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gold" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gold/20 text-gold-pale focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold/40 sm:text-sm bg-white/[0.03] backdrop-blur-md rounded-xl focus:bg-white/[0.06] transition-all placeholder-gold-pale/35"
                      placeholder="Security Password"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-gold/30 hover:border-gold/60 text-xs font-bold font-cinzel uppercase tracking-widest text-gold bg-gradient-to-r from-maroon to-[#6b0f24] hover:from-[#5c0b1e] hover:to-maroon shadow-md rounded-xl transition-all duration-300 hover:shadow-gold/10 hover:scale-[1.02] active:scale-[0.98]"
                >
                  {isLoading ? 'Verifying Desk...' : 'Sign In To Workspace ✦'}
                </button>
              </>
            )}
          </form>
        )}

        {/* Footer options */}
        <div className="mt-6 text-center text-xs space-y-3">
          <div>
            <Link 
              to="/reset-password" 
              className="font-bold text-gold-pale hover:text-gold transition-colors font-cinzel tracking-wider uppercase text-[10px]"
            >
              🔑 Forgot Password? / Recover Credentials
            </Link>
          </div>
          <div className="text-sm">
            <span className="text-gold-pale/75">Don't have an account? </span>
            <Link 
              to="/register" 
              state={{ from }}
              className="font-bold text-gold hover:text-gold-pale transition-colors font-cinzel"
            >
              Sign Up
            </Link>
          </div>
        </div>

      </div>
    </div>
  );
};
