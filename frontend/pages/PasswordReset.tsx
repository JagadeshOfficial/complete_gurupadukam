import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { LOGO_URL } from '../constants';
import { Mail, Lock, Phone, ArrowRight, ShieldCheck, Key, RefreshCw, Send, Check } from 'lucide-react';

export const PasswordReset: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [roleGroup, setRoleGroup] = useState<'devotee' | 'privileged'>('devotee');
  
  // Input fields state
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [emailCode, setEmailCode] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);

  // Senders state
  const [emailSent, setEmailSent] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [linkSent, setLinkSent] = useState(false);
  const [urlToken, setUrlToken] = useState<string | null>(null);

  // Devotee preferred factor (link, email, or phone)
  const [devoteeFactor, setDevoteeFactor] = useState<'link' | 'email' | 'phone'>('link');

  // ✦ URL-Based Auto-fill for Clickable Reset Links ✦
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const emailParam = params.get('email');
    const phoneParam = params.get('phone');
    const codeParam = params.get('code');
    const otpParam = params.get('otp');
    const roleParam = params.get('role');
    const tokenParam = params.get('token');

    if (roleParam === 'privileged' || roleParam === 'admin' || roleParam === 'purohit') {
      setRoleGroup('privileged');
    }

    if (tokenParam) {
      setUrlToken(tokenParam);
      setDevoteeFactor('link');
    }

    if (emailParam) {
      setEmail(emailParam);
      if (codeParam) {
        setEmailCode(codeParam);
        setEmailSent(true);
        setDevoteeFactor('email');
      }
    }

    if (phoneParam) {
      setPhone(phoneParam);
      if (otpParam) {
        setOtp(otpParam);
        setOtpSent(true);
        setDevoteeFactor('phone');
      }
    }
  }, [location]);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSendResetLink = async () => {
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address first.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (res.ok) {
        setLinkSent(true);
        if (data.debugLink) {
          console.log(`[Developer Simulation Active] Secure Reset Link generated: ${data.debugLink}`);
          setSimulatedCode(data.debugLink);
        }
        setSuccessMsg(data.message || 'A secure password recovery link has been successfully dispatched to your email.');
      } else {
        setErrorMsg(data.message || 'Failed to dispatch password recovery link.');
      }
    } catch (err) {
      setErrorMsg('Server connection failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmailCode = async () => {
    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address first.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/auth/email-code/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose: 'reset' })
      });
      const data = await res.json();
      if (res.ok) {
        setEmailSent(true);
        if (data.debugCode) {
          console.log(`[Developer Simulation Active] Email Verification Code: ${data.debugCode}`);
          setSimulatedCode(data.debugCode);
        }
        setSuccessMsg('A secure 6-digit verification code has been successfully dispatched to your email.');
      } else {
        setErrorMsg(data.message || 'Failed to dispatch email code.');
      }
    } catch (err) {
      setErrorMsg('Server connection failed.');
    }
  };

  const handleSendOtpCode = async () => {
    if (!phone || phone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number first.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, purpose: 'reset' })
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        if (data.debugCode) {
          console.log(`[Developer Simulation Active] SMS OTP Code: ${data.debugCode}`);
          setSimulatedCode(data.debugCode);
        }
        setSuccessMsg('A secure 6-digit verification OTP has been successfully dispatched to your mobile coordinates.');
      } else {
        setErrorMsg(data.message || 'Failed to dispatch SMS OTP.');
      }
    } catch (err) {
      setErrorMsg('Server connection failed.');
    }
  };

  const handleSubmitReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirm password do not match.');
      return;
    }

    if (newPassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }

    const complexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
    if (!complexityRegex.test(newPassword)) {
      setErrorMsg('Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).');
      return;
    }

    setLoading(true);

    try {
      if (urlToken) {
        // Secure token reset confirm flow
        const res = await fetch('/api/auth/reset-password-confirm', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, token: urlToken, newPassword })
        });
        const data = await res.json();
        if (res.ok) {
          setSuccessMsg(data.message || 'Password reset successfully! ✦');
          setTimeout(() => {
            navigate('/login');
          }, 3000);
        } else {
          setErrorMsg(data.message || 'Failed to reset password.');
        }
        return;
      }

      // Traditional OTP/Code reset flow
      const payload: any = { newPassword };

      if (roleGroup === 'privileged') {
        payload.email = email;
        payload.phone = phone;
        payload.emailCode = emailCode;
        payload.otp = otp;
      } else {
        if (devoteeFactor === 'email') {
          payload.email = email;
          payload.emailCode = emailCode;
        } else {
          payload.phone = phone;
          payload.otp = otp;
        }
      }

      const res = await fetch('/api/auth/password-reset', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();

      if (res.ok) {
        setSuccessMsg(data.message || 'Password reset successfully! ✦');
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } else {
        setErrorMsg(data.message || 'Failed to reset password.');
      }
    } catch (err) {
      setErrorMsg('Network error updating password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-cream py-12 px-4 sm:px-6 lg:px-8 animate-fade-in relative overflow-hidden font-sans">
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gold/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-maroon/15 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-lg w-full space-y-8 bg-white/95 backdrop-blur-md p-8 sm:p-10 border-2 border-gold/45 shadow-[0_20px_50px_rgba(92,10,32,0.15)] relative z-10 rounded-2xl overflow-hidden">
        {/* Top velvet-gold decorative line */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-maroon via-gold to-maroon"></div>

        {/* Filigree decorative corners */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-gold/30"></div>
        <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-gold/30"></div>
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-gold/30"></div>
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-gold/30"></div>

        <div className="flex flex-col items-center">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-gold to-maroon rounded-full blur opacity-60 group-hover:opacity-100 transition duration-1000"></div>
            <img src={LOGO_URL} alt="Guru Padukam" className="relative w-20 h-20 rounded-full border-2 border-gold/50 p-1 mb-4 bg-white shadow-md" />
          </div>
          <h2 className="text-center font-cinzel text-2xl font-extrabold text-maroon uppercase tracking-wider">
            Vaidik Credential Recovery
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 font-garamond italic">
            Restore secure access to your sacred profile.
          </p>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border-l-4 border-red-500 p-3 text-xs text-red-700 font-sans rounded-r-md text-left font-semibold animate-shake">
            ⚠️ Onboarding Alert: {errorMsg}
          </div>
        )}

        {successMsg && (
          <div className="bg-gradient-to-r from-cream via-[#FFFDF9] to-cream border-2 border-gold/45 p-4 rounded-xl text-left font-sans animate-fade-in shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-xl pointer-events-none"></div>
            <div className="flex items-center gap-3">
              <img src={LOGO_URL} alt="Gurupadukam" className="w-10 h-10 rounded-full border border-gold/45 p-0.5 bg-white shrink-0 animate-bounce" style={{ animationDuration: '3s' }} />
              <div className="flex-1">
                <span className="text-[10px] font-cinzel font-bold text-maroon tracking-wider block uppercase mb-0.5">✦ Consecrated Channel Active</span>
                <p className="text-[10px] text-gray-700 leading-relaxed font-garamond italic font-semibold">{successMsg}</p>
                {simulatedCode && (
                  <div className="mt-2.5 pt-2 border-t border-gold/20 flex flex-col items-start">
                    <span className="text-[9px] font-mono font-bold text-yellow-800 bg-yellow-50 px-2 py-0.5 border border-yellow-200 rounded">
                      [Simulation Mode Active]
                    </span>
                    {simulatedCode.startsWith('http') ? (
                      <a 
                        href={simulatedCode} 
                        className="text-xs font-mono font-bold text-maroon hover:underline mt-1.5 break-all block bg-cream border border-gold/30 px-2 py-1 rounded"
                      >
                        🔗 Click here to Reset Password
                      </a>
                    ) : (
                      <span className="text-xs font-mono font-bold text-maroon mt-1.5 select-all">
                        🔑 Verification Code: <span className="bg-white border border-gold/30 px-2 py-0.5 rounded text-sm text-emerald-700 font-bold">{simulatedCode}</span>
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {urlToken ? (
          /* A. Secure Token Link Recovery Block */
          <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl text-left mb-6 text-emerald-800 animate-slide-up flex gap-3 items-start">
            <ShieldCheck className="text-emerald-600 shrink-0 w-6 h-6" />
            <div>
              <h4 className="font-cinzel text-xs font-bold uppercase tracking-wider">Secure Reset Link Active</h4>
              <p className="text-[10px] text-gray-700 font-sans mt-0.5 leading-relaxed">
                Your secure cryptographic token is active for <strong>{email}</strong>. Enter your new security password below to complete recovery.
              </p>
            </div>
          </div>
        ) : (
          /* B. Standard Tab Role Selector */
          <div className="grid grid-cols-2 gap-2 p-1 bg-cream/50 rounded-xl border border-gold/20 shadow-inner font-cinzel font-bold text-[10px] uppercase tracking-wider">
            <button
              type="button"
              className={`py-2.5 text-center rounded-lg transition-all ${roleGroup === 'devotee' ? 'bg-maroon text-gold-pale shadow-md' : 'text-gray-500 hover:text-maroon'}`}
              onClick={() => {
                setRoleGroup('devotee');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
            >
              Devotee Recovery
            </button>
            <button
              type="button"
              className={`py-2.5 text-center rounded-lg transition-all ${roleGroup === 'privileged' ? 'bg-maroon text-gold-pale shadow-md' : 'text-gray-500 hover:text-maroon'}`}
              onClick={() => {
                setRoleGroup('privileged');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
            >
              Acharya / Admin MFA
            </button>
          </div>
        )}

        <form onSubmit={handleSubmitReset} className="space-y-6 text-left">
          {!urlToken && roleGroup === 'devotee' && (
            /* Devotee Flow */
            <div className="space-y-4 animate-fade-in">
              <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block border-b border-gold/10 pb-1">
                ✦ Choose Verification Factor
              </span>
              
              <div className="flex bg-cream/35 border border-gold/15 p-1 rounded-lg text-[9px] font-bold font-cinzel uppercase tracking-wider">
                <button
                  type="button"
                  onClick={() => { setDevoteeFactor('link'); setErrorMsg(null); setSuccessMsg(null); }}
                  className={`flex-1 py-1.5 rounded-md transition-all ${devoteeFactor === 'link' ? 'bg-gold/15 text-maroon font-extrabold border border-gold/30' : 'text-gray-500 hover:text-maroon'}`}
                >
                  Email Reset Link (Free)
                </button>
                <button
                  type="button"
                  onClick={() => { setDevoteeFactor('email'); setErrorMsg(null); setSuccessMsg(null); }}
                  className={`flex-1 py-1.5 rounded-md transition-all ${devoteeFactor === 'email' ? 'bg-gold/15 text-maroon font-extrabold border border-gold/30' : 'text-gray-500 hover:text-maroon'}`}
                >
                  Email OTP Code
                </button>
                <button
                  type="button"
                  onClick={() => { setDevoteeFactor('phone'); setErrorMsg(null); setSuccessMsg(null); }}
                  className={`flex-1 py-1.5 rounded-md transition-all ${devoteeFactor === 'phone' ? 'bg-gold/15 text-maroon font-extrabold border border-gold/30' : 'text-gray-500 hover:text-maroon'}`}
                >
                  Phone SMS OTP
                </button>
              </div>

              {devoteeFactor === 'link' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Email Address</label>
                    <div className="flex gap-2">
                      <div className="relative flex-grow">
                        <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                        <input
                          type="email"
                          required={devoteeFactor === 'link'}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="devotee@email.com"
                          className="block w-full pl-10 pr-3 py-3 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-cream/15 rounded-lg"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSendResetLink}
                        disabled={loading}
                        className="bg-maroon hover:bg-maroon-md text-gold-pale px-4 py-2 font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center gap-1 shrink-0 active:scale-98 disabled:opacity-50 transition-all"
                      >
                        {loading ? 'Sending...' : 'Send Reset Link'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {devoteeFactor === 'email' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Email Address</label>
                    <div className="flex gap-2">
                      <div className="relative flex-grow">
                        <Mail className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                        <input
                          type="email"
                          required={devoteeFactor === 'email'}
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="devotee@email.com"
                          className="block w-full pl-10 pr-3 py-3 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-cream/15 rounded-lg"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSendEmailCode}
                        className="bg-maroon hover:bg-maroon-md text-gold-pale px-4 py-2 font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center gap-1 shrink-0"
                      >
                        <Send size={12} /> Send Code
                      </button>
                    </div>
                  </div>

                  {emailSent && (
                    <div className="animate-slide-up">
                      <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Verification Code</label>
                      <input
                        type="text"
                        required={devoteeFactor === 'email'}
                        value={emailCode}
                        onChange={(e) => setEmailCode(e.target.value)}
                        placeholder="6-digit verification code"
                        maxLength={6}
                        className="block w-full px-3 py-3 border border-gold/30 text-center text-sm font-mono tracking-widest text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon bg-cream/15 rounded-lg"
                      />
                    </div>
                  )}
                </div>
              )}

              {devoteeFactor === 'phone' && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Mobile Number</label>
                    <div className="flex gap-2">
                      <div className="relative flex-grow">
                        <Phone className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                        <input
                          type="tel"
                          required={devoteeFactor === 'phone'}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="e.g. +91 99999 99999"
                          className="block w-full pl-10 pr-3 py-3 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-cream/15 rounded-lg"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSendOtpCode}
                        className="bg-maroon hover:bg-maroon-md text-gold-pale px-4 py-2 font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center gap-1 shrink-0"
                      >
                        <Send size={12} /> Send OTP
                      </button>
                    </div>
                  </div>

                  {otpSent && (
                    <div className="animate-slide-up">
                      <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">6-Digit Phone OTP</label>
                      <input
                        type="text"
                        required={devoteeFactor === 'phone'}
                        value={otp}
                        onChange={(e) => setOtp(e.target.value)}
                        placeholder="Enter mobile OTP"
                        maxLength={6}
                        className="block w-full px-3 py-3 border border-gold/30 text-center text-sm font-mono tracking-widest text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon bg-cream/15 rounded-lg"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {!urlToken && roleGroup === 'privileged' && (
            /* Privileged Flow (Admins & Priests MFA - BOTH Email & OTP needed) */
            <div className="space-y-4 animate-fade-in bg-maroon-dk/5 border border-gold/25 rounded-2xl p-5">
              <div className="bg-amber-50 border border-amber-200 text-amber-950 text-[10px] font-sans p-3 rounded-lg flex gap-2 items-start mb-2 leading-relaxed">
                <ShieldCheck className="text-amber-600 shrink-0 w-4.5 h-4.5" />
                <div>
                  <strong className="font-cinzel tracking-wider uppercase block mb-0.5">⚠️ Multi-Factor Authentication Active</strong>
                  As a vetted Priest or administrator, security policies strictly require verification of BOTH email and phone coordinates to modify passwords.
                </div>
              </div>

              {/* Email Block */}
              <div className="space-y-2">
                <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Step 1: Verify Registered Email</label>
                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-gold" />
                    <input
                      type="email"
                      required={roleGroup === 'privileged'}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter registered email"
                      className="block w-full pl-10 pr-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-white rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendEmailCode}
                    className="bg-maroon hover:bg-maroon-md text-gold-pale px-3.5 py-1.5 font-cinzel text-[9px] font-bold uppercase rounded-lg flex items-center gap-1 shrink-0"
                  >
                    Send Code
                  </button>
                </div>
                {emailSent && (
                  <div className="animate-slide-up">
                    <input
                      type="text"
                      required={roleGroup === 'privileged'}
                      value={emailCode}
                      onChange={(e) => setEmailCode(e.target.value)}
                      placeholder="6-Digit Email Code"
                      maxLength={6}
                      className="block w-full px-3 py-2 border border-gold/30 text-center text-xs font-mono tracking-widest text-gray-900 bg-white rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Phone Block */}
              <div className="space-y-2 pt-2 border-t border-gold/15">
                <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Step 2: Verify Registered Phone OTP</label>
                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <Phone className="absolute left-3 top-3 h-4.5 w-4.5 text-gold" />
                    <input
                      type="tel"
                      required={roleGroup === 'privileged'}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter mobile number"
                      className="block w-full pl-10 pr-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-white rounded-lg"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleSendOtpCode}
                    className="bg-maroon hover:bg-maroon-md text-gold-pale px-3.5 py-1.5 font-cinzel text-[9px] font-bold uppercase rounded-lg flex items-center gap-1 shrink-0"
                  >
                    Send OTP
                  </button>
                </div>
                {otpSent && (
                  <div className="animate-slide-up">
                    <input
                      type="text"
                      required={roleGroup === 'privileged'}
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="6-Digit Phone OTP"
                      maxLength={6}
                      className="block w-full px-3 py-2 border border-gold/30 text-center text-xs font-mono tracking-widest text-gray-900 bg-white rounded-lg"
                    />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* New Passwords Fields Block */}
          {(urlToken || (devoteeFactor !== 'link' && roleGroup === 'devotee' && (emailSent || otpSent)) || (roleGroup === 'privileged' && emailSent && otpSent)) && (
            <div className="space-y-4 pt-4 border-t border-gold/20 animate-fade-in">
              <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block border-b border-gold/10 pb-1">
                ✦ Allocate New Credentials
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                    <input
                      type="password"
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 characters"
                      className="block w-full pl-10 pr-3 py-3 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-cream/15 rounded-lg font-sans"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Verify password"
                      className="block w-full pl-10 pr-3 py-3 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-cream/15 rounded-lg font-sans"
                    />
                  </div>
                </div>
              </div>

              <p className="text-[9px] text-gray-400 font-garamond leading-relaxed">
                *Secure requirements: Password must contain at least 8 characters, with at least one uppercase, one lowercase letter, one number, and one special character (e.g. @, $, !, %).
              </p>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent text-xs font-bold font-cinzel uppercase tracking-widest text-gold-pale bg-maroon hover:bg-maroon-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-maroon transition-all shadow-lg rounded-lg disabled:opacity-50 active:scale-98"
              >
                {loading ? 'Committing Reset...' : 'Reset Secure Password'} <Key size={14} />
              </button>
            </div>
          )}
        </form>

        <div className="text-center text-xs mt-4">
          <Link to="/login" className="font-bold text-maroon hover:text-gold transition-colors font-cinzel">
            ← Back to Login
          </Link>
        </div>

      </div>
    </div>
  );
};

export default PasswordReset;
