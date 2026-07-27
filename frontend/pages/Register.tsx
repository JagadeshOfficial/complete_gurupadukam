import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { LOGO_URL, handleFileToBase64 } from '../constants';
import { Mail, Lock, Phone, ArrowRight, User as UserIcon, ShieldCheck, Award, MapPin, IndianRupee, Image, CheckCircle2, Flame, HeartHandshake, X } from 'lucide-react';
import { ImageUploadField } from '../components/ImageUploadField';
import { auth as firebaseAuth, isFirebaseConfigured } from '../context/FirebaseConfig';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';

export const Register: React.FC = () => {
  const { language, setLanguage, t, registerUser, error, isLoading, setIsLoading, user } = useAppContext();
  const navigate = useNavigate();
  const locationState = useLocation();
  const from = (locationState.state as any)?.from?.pathname || '/';
  const [role, setRole] = useState<'user' | 'purohit' | 'admin' | 'cottage_partner'>('user');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpSending, setOtpSending] = useState(false);
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');

  // Cost-Free Email Verification & Authenticator Setup States
  const [devoteeAuthMethod, setDevoteeAuthMethod] = useState<'phone' | 'email'>('email');
  const [emailCode, setEmailCode] = useState('');
  const [emailSent, setEmailSent] = useState(false);
  const [emailSending, setEmailSending] = useState(false);
  const [totpSecret, setTotpSecret] = useState('');
  const [showMfaSetup, setShowMfaSetup] = useState(false);
  const [totpVerifyCode, setTotpVerifyCode] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);
  const [localSuccess, setLocalSuccess] = useState<string | null>(null);
  const [debugOtpCode, setDebugOtpCode] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [transactionId, setTransactionId] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);

  const [partnerApplied, setPartnerApplied] = useState(false);
  const [appliedRoleLabel, setAppliedRoleLabel] = useState('');
  const [appliedName, setAppliedName] = useState('');
  const [appliedHub, setAppliedHub] = useState('');

  // Added Core Areas & Custom Location states
  const [selectedCoreAreas, setSelectedCoreAreas] = useState<string[]>([]);
  const [primaryCoreArea, setPrimaryCoreArea] = useState('');
  const [customLocation, setCustomLocation] = useState('');

  // Priest / Admin specific fields
  const [location, setLocation] = useState('Hyderabad');
  const [specialization, setSpecialization] = useState('Satyanarayana Vratam, Griha Pravesham, Upanayanam');
  const [fee, setFee] = useState('3500');
  const [image, setImage] = useState('https://images.unsplash.com/photo-1545128485-c400e7702796?q=80&w=300');

  // New Acharya (Priest) Fields
  const [experience, setExperience] = useState('8 Years of Vedic Study');
  const [patasala, setPatasala] = useState('Sridevi Veda Vidyalayam, Hyderabad');
  const [certImage, setCertImage] = useState('https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=300');

  // LinkedIn profile extensions
  const [bio, setBio] = useState('Vaidika Purohitha specializing in Veda recitation, homas, and shastra guidelines. Committed to spreading spiritual and authentic Vedic traditions.');
  const [credentials, setCredentials] = useState('Certified Rigvedic Scholar, Tirupati Veda Pathashala');
  const [govIdType, setGovIdType] = useState('Aadhaar Card');
  const [govIdNumber, setGovIdNumber] = useState('');
  const [govIdImage, setGovIdImage] = useState('/images/auth/aadhaar_mock.png');
  const [portfolioImages, setPortfolioImages] = useState<string[]>([
    '/images/vedic_acharya.png',
    '/images/products/pasupu.png',
    '/images/products/vibhuti.png'
  ]);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);

  // New Hub Partner Fields
  const [hubHours, setHubHours] = useState('8:00 AM - 9:00 PM');
  const [hubCoverage, setHubCoverage] = useState('15 Kilometers');
  const [hubLicense, setHubLicense] = useState('https://images.unsplash.com/photo-1450133064473-71024230f91b?q=80&w=300');

  // Cottage Partner specific fields
  const [cottageCategory, setCottageCategory] = useState('Dhoop & Agarbatti');
  const [cottageAddress, setCottageAddress] = useState('');
  const [cottageCapacity, setCottageCapacity] = useState('500 packs / month');

  // New Artisan Fields
  const [artisanExpertise, setArtisanExpertise] = useState('Sandalwood Hand-rolling');
  const [artisanMaterials, setArtisanMaterials] = useState('100% Pure Charcoal-Free Sandalwood Powder and Wild Herbs');
  const [artisanProductImage, setArtisanProductImage] = useState('https://images.unsplash.com/photo-1606744824163-985d376605aa?q=80&w=300');

  // Stamp Success State & Sound generator
  const [showStampSuccess, setShowStampSuccess] = useState(false);
  const [stampActive, setStampActive] = useState(false);

  React.useEffect(() => {
    if (user && !showStampSuccess) {
      navigate('/', { replace: true });
    }
  }, [user, showStampSuccess, navigate]);
  
  React.useEffect(() => {
    const passedRole = (locationState.state as any)?.role;
    if (passedRole && ['user', 'purohit', 'admin', 'cottage_partner'].includes(passedRole)) {
      setRole(passedRole);
    }
  }, [locationState.state]);

  const playStampSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      
      osc.connect(gain);
      gain.connect(ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(120, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      gain.gain.setValueAtTime(0.7, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.4);
    } catch (e) {
      console.warn('Audio Context failed to play:', e);
    }
  };

  React.useEffect(() => {
    if (showStampSuccess) {
      // Trigger visual impact and thud sound after 350ms drop animation delay
      const timer = setTimeout(() => {
        setStampActive(true);
        playStampSound();
      }, 350);
      return () => clearTimeout(timer);
    } else {
      setStampActive(false);
    }
  }, [showStampSuccess]);

  const fallbackSendOtp = async (formattedPhone: string) => {
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: formattedPhone, purpose: 'register' })
      });
      const data = await res.json();
      if (res.ok) {
        setOtpSent(true);
        if (data.debugCode) {
          setDebugOtpCode(data.debugCode);
          setLocalSuccess(`OTP sent! (Simulation mode active)`);
        } else {
          setLocalSuccess('Verification OTP has been sent to your mobile number.');
        }
      } else {
        setLocalError(data.message || 'Failed to send OTP.');
      }
    } catch (err) {
      setLocalError('Server connection failed.');
    }
  };

  const handleSendOtp = async () => {
    if (!phone || phone.trim().length < 10) {
      setLocalError('Please enter a valid mobile number first.');
      return;
    }
    setOtpSending(true);
    setLocalError(null);
    setLocalSuccess(null);

    let formattedPhone = phone.trim();
    if (!formattedPhone.startsWith('+')) {
      if (formattedPhone.length === 10) {
        formattedPhone = `+91${formattedPhone}`;
      } else {
        setLocalError('Please include your country code (e.g. +91 9949730175).');
        setOtpSending(false);
        return;
      }
    }

    if (isFirebaseConfigured && firebaseAuth) {
      try {
        let container = document.getElementById('recaptcha-container-register');
        if (!container) {
          container = document.createElement('div');
          container.id = 'recaptcha-container-register';
          document.body.appendChild(container);
        }
        const verifier = new RecaptchaVerifier(firebaseAuth, 'recaptcha-container-register', {
          size: 'invisible'
        });
        const confirmation = await signInWithPhoneNumber(firebaseAuth, formattedPhone, verifier);
        setConfirmationResult(confirmation);
        setOtpSent(true);
        setLocalSuccess('Firebase SMS verification code sent. Please check your phone.');
      } catch (err: any) {
        console.error('Firebase Auth SMS send failed, falling back to simulator:', err);
        setLocalError(`Firebase SMS failed: ${err.message || 'Verification setup error'}. Trying local fallback...`);
        await fallbackSendOtp(formattedPhone);
      } finally {
        setOtpSending(false);
      }
    } else {
      await fallbackSendOtp(formattedPhone);
      setOtpSending(false);
    }
  };

  const handleSendEmailOtp = async () => {
    if (!email || !email.includes('@')) {
      setLocalError('Please enter a valid email address first.');
      return;
    }
    setEmailSending(true);
    setLocalError(null);
    setLocalSuccess(null);
    try {
      const backendBase = window.location.hostname === 'gurupadukam.com' ? 'https://gurupadukam-com-backend.vercel.app' : '';
      const res = await fetch(`${backendBase}/api/auth/email-login/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, purpose: 'register' })
      });
      const data = await res.json();
      if (res.ok) {
        setEmailSent(true);
        if (data.debugCode) {
          setDebugOtpCode(data.debugCode);
          setLocalSuccess(`Email code sent! (Simulation mode active)`);
        } else {
          setDebugOtpCode(null);
          setLocalSuccess('Verification code has been sent successfully to your email.');
        }
      } else {
        setLocalError(data.message || 'Failed to send verification code.');
      }
    } catch (err) {
      setLocalError('Server connection failed.');
    } finally {
      setEmailSending(false);
    }
  };

  const handleCompletePayment = async () => {
    setShowPaymentModal(false);
    setPaymentCompleted(true);
    setLocalError(null);
    setIsLoading(true);

    try {
      let firebaseToken: string | undefined = undefined;
      if (devoteeAuthMethod === 'phone' && confirmationResult) {
        try {
          const userCredential = await confirmationResult.confirm(otpCode);
          firebaseToken = await userCredential.user.getIdToken();
        } catch (err: any) {
          console.error('Firebase OTP verify failed during payment completion:', err);
          setLocalError(`Firebase OTP verification failed: ${err.message || err}`);
          setPaymentCompleted(false);
          setIsLoading(false);
          return;
        }
      }

      const coreAreasStr = selectedCoreAreas.join(', ');
      const specializationStr = [coreAreasStr, primaryCoreArea].filter(Boolean).join('; ');
      const finalSpecialization = role === 'purohit'
        ? `${specializationStr} | Exp: ${experience} | Patasala: ${patasala}`
        : `${specialization} | Exp: ${experience} | Patasala: ${patasala}`;
      const activePortfolio = portfolioImages.filter(url => url.trim().length > 0);
      const finalLocation = location === 'Other' ? customLocation : location;

      const result = await registerUser(
        name,
        email,
        password,
        phone,
        role,
        finalLocation,
        finalSpecialization,
        Number(fee),
        image,
        undefined,
        undefined,
        undefined,
        devoteeAuthMethod === 'phone' ? otpCode : undefined,
        devoteeAuthMethod === 'email' ? emailCode : undefined,
        firebaseToken,
        bio,
        credentials,
        activePortfolio,
        govIdType,
        govIdNumber,
        govIdImage,
        transactionId
      );
      
      if (result && result.success) {
        setShowStampSuccess(true);
      } else {
        setLocalError(result?.message || 'Purohitha registration failed.');
        setPaymentCompleted(false);
      }
    } catch (e: any) {
      setLocalError(e.message || 'Server communication error.');
      setPaymentCompleted(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalSuccess(null);
    setFieldErrors({});

    const errors: Record<string, string> = {};

    // 1. Basic validation
    const nameRegex = /^[A-Za-z\s.]+$/;
    if (!name || name.trim().length < 3) {
      errors.name = 'Please enter your full name (minimum 3 characters).';
    } else if (!nameRegex.test(name)) {
      errors.name = 'Name can only contain letters, spaces, and dots.';
    }

    if (!email || !email.includes('@')) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!password || password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
    } else {
      const complexityRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
      if (!complexityRegex.test(password)) {
        errors.password = 'Must contain at least one uppercase, one lowercase letter, one number, and one special character (@$!%*?&).';
      }
    }

    const cleanPhone = phone ? phone.replace(/\D/g, '') : '';
    if (!phone || cleanPhone.length < 10) {
      errors.phone = 'Please enter a valid 10-digit mobile number.';
    }

    if (devoteeAuthMethod === 'email') {
      if (!emailSent) {
        errors.emailCode = 'You must click "Send OTP" above and retrieve the verification code first.';
      } else if (!emailCode) {
        errors.emailCode = 'Please enter the 6-digit verification code sent to your email.';
      }
    }
    if (devoteeAuthMethod === 'phone') {
      if (!otpSent) {
        errors.otpCode = 'You must click "Send OTP" above and retrieve the verification code first.';
      } else if (!otpCode) {
        errors.otpCode = 'Please enter the 6-digit SMS verification OTP.';
      }
    }

    if (role === 'user') {
      if (!street) errors.street = 'Street address is required for sacred deliveries.';
      if (!city) errors.city = 'City name is required.';
      if (!state) errors.state = 'State name is required.';
      if (!pincode || pincode.length !== 6 || isNaN(Number(pincode))) {
        errors.pincode = 'Please enter a valid 6-digit postal code (pincode).';
      }
    }

    if (role === 'purohit') {
      if (!govIdNumber || govIdNumber.trim().length === 0) {
        errors.govIdNumber = 'Please enter your Government ID number.';
      } else {
        const cleanId = govIdNumber.replace(/[\s-]/g, '');
        if (govIdType === 'Aadhaar Card') {
          if (!/^\d{12}$/.test(cleanId)) {
            errors.govIdNumber = 'Aadhaar Card number must be exactly 12 numeric digits.';
          }
        } else if (govIdType === 'Driving License') {
          if (!/^[a-zA-Z0-9]{15}$/.test(cleanId)) {
            errors.govIdNumber = 'Driving License must be exactly 15 alphanumeric characters.';
          }
        } else if (govIdType === 'PAN Card') {
          if (!/^[a-zA-Z5-9a-zA-Z0-9]{10}$/.test(cleanId)) {
            errors.govIdNumber = 'PAN Card must be exactly 10 alphanumeric characters.';
          }
        } else if (govIdType === 'Passport') {
          if (!/^[a-zA-Z0-9]{8}$/.test(cleanId)) {
            errors.govIdNumber = 'Passport number must be exactly 8 alphanumeric characters.';
          }
        } else if (govIdType === 'Voter ID') {
          if (!/^[a-zA-Z0-9]{10}$/.test(cleanId)) {
            errors.govIdNumber = 'Voter ID must be exactly 10 alphanumeric characters.';
          }
        }
      }
      if (!govIdImage || govIdImage.trim().length === 0 || govIdImage === '/images/auth/aadhaar_mock.png') {
        errors.govIdImage = 'Please upload your actual Government ID card photo.';
      }
      if (!bio || bio.trim().length < 10) {
        errors.bio = 'Please enter a brief biography (minimum 10 characters).';
      }
      if (!credentials || credentials.trim().length < 10) {
        errors.credentials = 'Please enter your Veda pathashala credentials (minimum 10 characters).';
      }
      if (!image) {
        errors.image = 'Profile photo is required for devotee booking trust.';
      }
      if (!certImage) {
        errors.certImage = 'Veda study graduation certificate image upload is required.';
      }
      if (!fee || isNaN(Number(fee)) || Number(fee) <= 0) {
        errors.fee = 'Please specify a valid standard Dakshina fee.';
      }
    }

    if (role === 'cottage_partner') {
      if (!cottageAddress) errors.cottageAddress = 'Cottage unit physical address is required.';
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setLocalError('Please correct the highlighted errors in the form.');
      const firstErrorField = Object.keys(errors)[0];
      const el = document.getElementById(`reg-${firstErrorField}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }

    // Gate Vaidik Acharya (Purohit) behind ₹11 registration amount payment
    if (role === 'purohit' && !paymentCompleted) {
      setShowPaymentModal(true);
      return;
    }

    let firebaseToken: string | undefined = undefined;
    if (devoteeAuthMethod === 'phone' && confirmationResult) {
      try {
        const userCredential = await confirmationResult.confirm(otpCode);
        firebaseToken = await userCredential.user.getIdToken();
      } catch (err: any) {
        console.error('Firebase OTP verify failed:', err);
        setLocalError(`Firebase OTP verification failed: ${err.message || err}`);
        return;
      }
    }

    // Bundling extra parameters elegantly into strings for maximum DB compatibility
    const coreAreasStr = selectedCoreAreas.join(', ');
    const specializationStr = [coreAreasStr, primaryCoreArea].filter(Boolean).join('; ');
    const finalSpecialization = role === 'purohit'
      ? `${specializationStr} | Exp: ${experience} | Patasala: ${patasala} | Cert Doc: ${certImage}`
      : undefined;

    const finalCottageAddress = role === 'cottage_partner'
      ? `${cottageAddress} | Specialty: ${artisanExpertise} | Materials & Purity: ${artisanMaterials} | Product Pic: ${artisanProductImage}`
      : undefined;

    const finalLocation = role === 'user'
      ? JSON.stringify({ street, city, state, pincode })
      : (role === 'admin'
        ? `${location} | Hours: ${hubHours} | Delivery Capacity: ${hubCoverage} | Partner ID Doc: ${hubLicense}`
        : (location === 'Other' ? customLocation : location));

    const result = await registerUser(
      name,
      email,
      password,
      phone,
      role,
      finalLocation,
      finalSpecialization,
      role === 'purohit' ? Number(fee) : undefined,
      role === 'purohit' ? image : undefined,
      role === 'cottage_partner' ? cottageCategory : undefined,
      finalCottageAddress,
      role === 'cottage_partner' ? cottageCapacity : undefined,
      devoteeAuthMethod === 'phone' ? otpCode : undefined,
      devoteeAuthMethod === 'email' ? emailCode : undefined,
      firebaseToken,
      bio,
      credentials,
      portfolioImages,
      govIdType,
      govIdNumber,
      govIdImage,
      transactionId
    );
    
    if (result && result.success) {
      if (result.pendingApproval) {
        setAppliedName(name);
        setAppliedHub(location || 'Hyderabad');
        setAppliedRoleLabel(
          role === 'purohit' ? 'Vaidika Purohita' :
          role === 'admin' ? 'Hub Partner' : 'Cottage Artisan'
        );
        setPartnerApplied(true);
      } else {
        setShowStampSuccess(true);
      }
    }
  };

  const getGovIdPlaceholder = () => {
    switch (govIdType) {
      case 'Aadhaar Card': return 'e.g. 1234-5678-9012';
      case 'PAN Card': return 'e.g. ABCDE1234F';
      case 'Voter ID': return 'e.g. XYZ1234567';
      case 'Passport': return 'e.g. A1234567';
      case 'Driving License': return 'e.g. DL-1420110068769';
      default: return 'Enter ID Number';
    }
  };

  return (
    <div className="min-h-[90vh] flex items-center justify-center bg-cream py-12 px-4 sm:px-6 lg:px-8 animate-fade-in relative overflow-hidden font-sans">
      
      {/* Decorative background elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-gold/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-maroon/15 rounded-full blur-3xl"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gold/5 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-xl w-full space-y-8 bg-white/95 backdrop-blur-md p-8 sm:p-10 border-2 border-gold/45 shadow-[0_20px_50px_rgba(139,22,25,0.15)] relative z-10 rounded-2xl overflow-hidden transition-all duration-300 hover:shadow-[0_20px_60px_rgba(139,22,25,0.22)]">
        {/* Top velvet-gold decorative line */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-maroon via-gold to-maroon"></div>

        {/* Filigree decorative corners */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-gold/30"></div>
        <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-gold/30"></div>
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-gold/30"></div>
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-gold/30"></div>
        
        {/* Dynamic Telugu Localization Prompter */}
        <div className="bg-gradient-to-br from-cream via-white to-cream border border-gold/30 rounded-xl p-3.5 text-center space-y-2 shadow-sm animate-fade-in">
          <p className="text-xs font-semibold text-maroon font-sans">
            మీకు వెబ్‌సైట్ పూర్తిగా తెలుగులో కావాలా? / Would you like the website in Telugu?
          </p>
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() => setLanguage('te')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider font-cinzel uppercase transition-all border ${language === 'te' ? 'bg-maroon text-gold-pale border-maroon shadow-md scale-102 font-black' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
            >
              అవును / Yes
            </button>
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-4 py-1.5 rounded-full text-[10px] font-bold tracking-wider font-cinzel uppercase transition-all border ${language === 'en' ? 'bg-maroon text-gold-pale border-maroon shadow-md scale-102 font-black' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
            >
              English
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-gold to-maroon rounded-full blur opacity-60 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>
            <img src={LOGO_URL} alt="Guru Padukam" title="✦ Consecrated to the Holy Feet of All Satgurus ✦&#10;Supporting authentic Purohithas, preserving Vedic heritage, and serving devotees globally." className="relative w-24 h-24 rounded-full border-2 border-gold/60 p-1 bg-white shadow-md cursor-help" />
          </div>
          <h2 className="mt-4 text-center font-cinzel text-3xl font-extrabold text-maroon uppercase tracking-widest bg-gradient-to-r from-maroon via-gold-pale to-maroon bg-clip-text text-transparent">
            {t('joinSacred')}
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600 font-garamond italic">
            Create your account at gurupadukam.com to connect, serve, and secure lives.
          </p>
        </div>

        {(error || localError) && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 text-sm text-red-700 font-sans rounded-r-md animate-shake">
            <span className="font-bold">Registration Alert: </span> {error || localError}
          </div>
        )}

        {localSuccess && (
          <div className="bg-gradient-to-br from-cream via-white to-cream border-2 border-gold/50 p-5 rounded-2xl text-left font-sans animate-fade-in shadow-lg relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold/10 rounded-full blur-xl pointer-events-none"></div>
            <div className="flex items-start gap-3.5">
              <div className="relative shrink-0">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-gold to-maroon rounded-full blur opacity-50 animate-pulse"></div>
                <img src={LOGO_URL} alt="Gurupadukam" className="relative w-12 h-12 rounded-full border border-gold p-0.5 bg-white shrink-0 animate-bounce" style={{ animationDuration: '3s' }} />
              </div>
              <div className="flex-1 space-y-1.5">
                <span className="text-[10px] font-cinzel font-black text-maroon tracking-widest block uppercase">✦ Consecrated Channel Active</span>
                <p className="text-[11px] text-gray-700 leading-relaxed font-garamond italic font-semibold">
                  {localSuccess}
                  {debugOtpCode && (
                    <span className="block mt-2">
                      <span className="text-amber-700 font-mono font-black text-xl tracking-[0.4em] block bg-amber-50 px-3 py-2 rounded border border-amber-300 text-center">
                        {debugOtpCode}
                      </span>
                      <span className="text-[9px] text-gray-400 block mt-1 text-center">⚠️ Simulation mode — SMTP not configured. Enter the code above.</span>
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {partnerApplied ? (
          <div className="text-center py-8 space-y-6 animate-fade-in font-sans">
            <div className="w-20 h-20 bg-emerald-50 border-2 border-emerald-500 rounded-full flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 size={44} className="text-emerald-600 animate-bounce" />
            </div>
            <div className="space-y-2">
              <h3 className="font-cinzel text-xl font-extrabold text-maroon uppercase tracking-widest">
                Application Successfully Lodged ✦
              </h3>
              <p className="text-gold font-cinzel font-bold text-xs uppercase tracking-wider">
                Pending Super-Admin Verification
              </p>
            </div>
            <div className="bg-[#FCFBF8] border border-gold/30 rounded-xl p-5 text-left text-xs leading-relaxed text-gray-700 space-y-3">
              <p>
                Hari Om, <strong>{appliedName} ji</strong>!
              </p>
              {appliedRoleLabel.includes('Purohita') ? (
                <>
                  <p>
                    Your registration application for the <strong>Vaidika Purohitha Peetham directory listing</strong> has been successfully submitted.
                  </p>
                  <p>
                    <strong>Payment & Credentials Verification in Progress:</strong> We are currently processing and verifying your ₹11 UPI transaction along with your submitted Shastric certifications.
                  </p>
                  <p>
                    Your profile will remain on hold (pending verification) until validated by our administrative board. You will receive an SMS and Email notification immediately upon activation!
                  </p>
                </>
              ) : (
                <>
                  <p>
                    Your registration application for partner role <strong>{appliedRoleLabel}</strong> at the <strong>{appliedHub} Location Hub</strong> has been securely submitted.
                  </p>
                  <p>
                    To maintain the high spiritual and operational standards of the Gurupadukam platform, all partner registrations are held in a pending state until vetted and approved by our Super Administrator.
                  </p>
                  <p>
                    Our administrative board will review your credentials, profile details, and certificates shortly. You will be instantly notified via email/SMS once your account is activated and ready for login!
                  </p>
                </>
              )}
            </div>
            <button
              onClick={() => {
                setPartnerApplied(false);
                setRole('user');
                navigate('/login');
              }}
              className="w-full bg-maroon hover:bg-maroon-md text-gold-pale py-3.5 font-cinzel font-bold text-xs uppercase tracking-widest rounded-lg shadow-md transition-all active:scale-95 flex items-center justify-center gap-2"
            >
              ← Back to Login Desk
            </button>
          </div>
        ) : (
          <>
            <form className="space-y-5" onSubmit={handleRegisterSubmit}>
            {/* Account Type Selector Cards */}
            <div>
              <label className="block text-[10px] font-cinzel uppercase tracking-widest text-gold font-bold mb-3">
                ✦ Select Registration Role / Access Desk *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <button
                  type="button"
                  id="role-btn-devotee"
                  onClick={() => setRole('user')}
                  className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md ${
                    role === 'user'
                      ? 'bg-maroon text-gold border-gold shadow-md scale-102'
                      : 'bg-[#FCFBF8] text-gray-500 border-gold/20 hover:border-gold/50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-gold/30 shadow-inner flex items-center justify-center bg-cream">
                    <img src="https://thumbs.dreamstime.com/b/indian-boy-young-devotee-young-boy-praying-indian-boy-young-devotee-345438815.jpg" alt="Devotee" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-cinzel text-center font-bold">Devotee</span>
                </button>
                <button
                  type="button"
                  id="role-btn-purohit"
                  onClick={() => setRole('purohit')}
                  className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md ${
                    role === 'purohit'
                      ? 'bg-maroon text-gold border-gold shadow-md scale-102'
                      : 'bg-[#FCFBF8] text-gray-500 border-gold/20 hover:border-gold/50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-gold/30 shadow-inner flex items-center justify-center bg-cream">
                    <img src="https://cdn.99pandit.com/homepagemobile/hero-icons/join-pandit-illustration.png" alt="Purohit" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-cinzel text-center font-bold">Purohit</span>
                </button>
                <button
                  type="button"
                  id="role-btn-admin"
                  onClick={() => setRole('admin')}
                  className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md ${
                    role === 'admin'
                      ? 'bg-maroon text-gold border-gold shadow-md scale-102'
                      : 'bg-[#FCFBF8] text-gray-500 border-gold/20 hover:border-gold/50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-gold/30 shadow-inner flex items-center justify-center bg-cream">
                    <img src="https://cdn-icons-png.flaticon.com/512/2942/2942813.png" alt="Admin" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-cinzel text-center font-bold">Admin</span>
                </button>
                <button
                  type="button"
                  id="role-btn-artisan"
                  onClick={() => setRole('cottage_partner')}
                  className={`p-3 rounded-2xl border flex flex-col items-center justify-center gap-2 transition-all cursor-pointer hover:shadow-md ${
                    role === 'cottage_partner'
                      ? 'bg-maroon text-gold border-gold shadow-md scale-102'
                      : 'bg-[#FCFBF8] text-gray-500 border-gold/20 hover:border-gold/50'
                  }`}
                >
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-gold/30 shadow-inner flex items-center justify-center bg-cream">
                    <img src="https://cdn-icons-png.flaticon.com/512/8653/8653013.png" alt="Artisan" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-[9px] uppercase tracking-wider font-cinzel text-center font-bold">Artisan</span>
                </button>
              </div>
            </div>

            {/* General Fields Section */}
            <div className="space-y-4">
              <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block border-b border-gold/10 pb-1">
                ✦ Personal Coordinates
              </span>

              <div className="flex bg-cream/45 border border-gold/25 p-1 rounded-lg mb-4 text-xs font-bold font-cinzel">
                  <button
                    type="button"
                    onClick={() => setDevoteeAuthMethod('email')}
                    className={`flex-1 py-1.5 px-2 rounded-md transition-all ${devoteeAuthMethod === 'email' ? 'bg-maroon text-gold-pale shadow-sm' : 'text-gray-500 hover:text-maroon'}`}
                  >
                    ✉️ Email Verification
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevoteeAuthMethod('phone')}
                    className={`flex-1 py-1.5 px-2 rounded-md transition-all ${devoteeAuthMethod === 'phone' ? 'bg-maroon text-gold-pale shadow-sm' : 'text-gray-500 hover:text-maroon'}`}
                  >
                    📱 Phone SMS Verification
                  </button>
                </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative" id="reg-name">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <UserIcon className="h-5 w-5 text-gold" />
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`block w-full pl-10 pr-3 py-3 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20 rounded-lg transition-all duration-200 focus:bg-white ${fieldErrors.name ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                    placeholder="Full Name"
                  />
                  {fieldErrors.name && <p className="text-red-600 text-[10px] font-semibold mt-1 text-left">⚠️ {fieldErrors.name}</p>}
                </div>

                {devoteeAuthMethod === 'email' ? (
                  <div className="relative" id="reg-email">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gold" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`block w-full pl-10 pr-[90px] py-3 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20 rounded-lg transition-all duration-200 focus:bg-white ${fieldErrors.email ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                      placeholder="Email Address"
                    />
                    <button
                      type="button"
                      onClick={handleSendEmailOtp}
                      disabled={emailSending}
                      className="absolute right-1.5 top-1.5 bottom-1.5 px-2 bg-maroon text-gold-pale hover:bg-maroon-md text-[9px] font-cinzel font-bold uppercase rounded-md transition-colors disabled:opacity-50 flex items-center justify-center shrink-0"
                    >
                      {emailSending ? 'Sending...' : 'Send OTP'}
                    </button>
                    {fieldErrors.email && <p className="text-red-600 text-[10px] font-semibold mt-1 text-left">⚠️ {fieldErrors.email}</p>}
                  </div>
                ) : (
                  <div className="relative" id="reg-email">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gold" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className={`block w-full pl-10 pr-3 py-3 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20 rounded-lg transition-all duration-200 focus:bg-white ${fieldErrors.email ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                      placeholder="Email Address"
                    />
                    {fieldErrors.email && <p className="text-red-600 text-[10px] font-semibold mt-1 text-left">⚠️ {fieldErrors.email}</p>}
                  </div>
                )}
              </div>

              {devoteeAuthMethod === 'email' && (
                <div className="relative mt-2" id="reg-emailCode">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gold" />
                  </div>
                  <input
                    type="text"
                    required
                    value={emailCode}
                    onChange={(e) => setEmailCode(e.target.value)}
                    className={`block w-full pl-10 pr-3 py-3 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20 rounded-lg focus:bg-white text-center font-bold tracking-[0.25em] ${fieldErrors.emailCode ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                    placeholder="Enter 6-Digit Email Code"
                    maxLength={6}
                  />
                  <div className="flex justify-between items-center px-1 mt-1">
                    <span className={`text-[9px] font-bold uppercase ${emailSent ? 'text-green-600 font-extrabold' : 'text-amber-600 animate-pulse font-extrabold'}`}>
                      {emailSent ? '✓ OTP Code Sent! Check your Inbox/Spam' : '⚠️ Code Verification Pending (Click Send OTP above)'}
                    </span>
                  </div>
                  {fieldErrors.emailCode && <p className="text-red-600 text-[10px] font-semibold mt-1 text-left">⚠️ {fieldErrors.emailCode}</p>}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="relative" id="reg-password">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gold" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`block w-full pl-10 pr-3 py-3 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20 rounded-lg transition-all duration-200 focus:bg-white ${fieldErrors.password ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                    placeholder="Secret Password"
                  />
                  {fieldErrors.password && <p className="text-red-600 text-[10px] font-semibold mt-1 text-left">⚠️ {fieldErrors.password}</p>}
                </div>

                {devoteeAuthMethod === 'phone' ? (
                  <div className="space-y-3" id="reg-phone">
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Phone className="h-5 w-5 text-gold" />
                      </div>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className={`block w-full pl-10 pr-[90px] py-3 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20 rounded-lg transition-all duration-200 focus:bg-white ${fieldErrors.phone ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                        placeholder="Mobile Number"
                      />
                      <button
                        type="button"
                        onClick={handleSendOtp}
                        disabled={otpSending}
                        className="absolute right-1.5 top-1.5 bottom-1.5 px-2 bg-maroon text-gold-pale hover:bg-maroon-md text-[9px] font-cinzel font-bold uppercase rounded-md transition-colors disabled:opacity-50 flex items-center justify-center shrink-0"
                      >
                        {otpSending ? 'Sending...' : 'Send OTP'}
                      </button>
                    </div>
                    {/* Invisible anti-spam container for registration page */}
                    <div id="recaptcha-container-register" className="my-1"></div>
                    {fieldErrors.phone && <p className="text-red-600 text-[10px] font-semibold mt-1 text-left">⚠️ {fieldErrors.phone}</p>}
                    <div className="relative mt-2" id="reg-otpCode">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <Lock className="h-5 w-5 text-gold" />
                      </div>
                      <input
                        type="text"
                        required
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className={`block w-full pl-10 pr-3 py-3 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20 rounded-lg focus:bg-white text-center font-bold tracking-[0.25em] ${fieldErrors.otpCode ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                        placeholder="Enter 6-Digit OTP"
                        maxLength={6}
                      />
                      <div className="flex justify-between items-center px-1 mt-1">
                        <span className={`text-[9px] font-bold uppercase ${otpSent ? 'text-green-600 font-extrabold' : 'text-amber-600 animate-pulse font-extrabold'}`}>
                          {otpSent ? '✓ OTP Sent! Check your SMS Inbox' : '⚠️ OTP Verification Pending (Click Send OTP above)'}
                        </span>
                      </div>
                      {fieldErrors.otpCode && <p className="text-red-600 text-[10px] font-semibold mt-1 text-left">⚠️ {fieldErrors.otpCode}</p>}
                    </div>
                  </div>
                ) : (
                  <div className="relative" id="reg-phone">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gold" />
                    </div>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className={`block w-full pl-10 pr-3 py-3 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20 rounded-lg transition-all duration-200 focus:bg-white ${fieldErrors.phone ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                      placeholder="Mobile Number"
                    />
                    {fieldErrors.phone && <p className="text-red-600 text-[10px] font-semibold mt-1 text-left">⚠️ {fieldErrors.phone}</p>}
                  </div>
                )}
              </div>
            </div>

            {/* Devotee Address Fields */}
            {role === 'user' && (
              <div className="space-y-4 text-left animate-slide-up mt-4 border border-gold/25 p-4 rounded-xl bg-cream/5 font-sans">
                <label className="block text-[10px] font-cinzel uppercase tracking-widest text-gold font-bold mb-2 flex items-center gap-1">
                  <MapPin size={12} className="text-gold" /> Shipping Address Details
                </label>
                
                <div className="relative" id="reg-street">
                  <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Street Address / Landmark *</span>
                  <input 
                    type="text" 
                    required 
                    value={street} 
                    onChange={(e) => setStreet(e.target.value)} 
                    placeholder="Flat/House No, Building Name, Street Name" 
                    className={`block w-full px-3 py-2.5 border text-gray-900 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/15 rounded-lg focus:bg-white transition-all font-sans ${fieldErrors.street ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`} 
                  />
                  {fieldErrors.street && <p className="text-red-600 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.street}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div id="reg-city">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">City *</span>
                    <input 
                      type="text" 
                      required 
                      value={city} 
                      onChange={(e) => setCity(e.target.value)} 
                      placeholder="City Name" 
                      className={`block w-full px-3 py-2.5 border text-gray-900 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/15 rounded-lg focus:bg-white transition-all font-sans ${fieldErrors.city ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`} 
                    />
                    {fieldErrors.city && <p className="text-red-650 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.city}</p>}
                  </div>
                  <div id="reg-state">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">State *</span>
                    <input 
                      type="text" 
                      required 
                      value={state} 
                      onChange={(e) => setState(e.target.value)} 
                      placeholder="State Name" 
                      className={`block w-full px-3 py-2.5 border text-gray-900 focus:ring-maroon focus:ring-maroon sm:text-sm bg-cream/15 rounded-lg focus:bg-white transition-all font-sans ${fieldErrors.state ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`} 
                    />
                    {fieldErrors.state && <p className="text-red-655 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.state}</p>}
                  </div>
                  <div id="reg-pincode">
                    <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Pincode / Zip *</span>
                    <input 
                      type="text" 
                      required 
                      value={pincode} 
                      onChange={(e) => setPincode(e.target.value)} 
                      placeholder="6-digit Pincode" 
                      maxLength={6}
                      className={`block w-full px-3 py-2.5 border text-gray-900 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/15 rounded-lg focus:bg-white transition-all font-mono ${fieldErrors.pincode ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`} 
                    />
                    {fieldErrors.pincode && <p className="text-red-655 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.pincode}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Conditional Purohit (Priest) Fields */}
            {role === 'purohit' && (
              <div className="space-y-4 animate-slide-up bg-maroon/5 border border-gold/20 rounded-xl p-5 text-left">
                <span className="text-[10px] font-cinzel font-bold text-maroon tracking-widest uppercase block border-b border-gold/10 pb-1">
                  ✦ Vaidik Purohit credentials & Expertise
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Location Hub</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <MapPin className="h-4 w-4 text-maroon" />
                      </div>
                      <select
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2.5 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg"
                      >
                        <option value="Hyderabad">Hyderabad Hub</option>
                        <option value="Bengaluru">Bengaluru Hub</option>
                        <option value="Chennai">Chennai Hub</option>
                        <option value="Other">Other Location (Specify below)</option>
                      </select>
                    </div>
                    {location === 'Other' && (
                      <div className="mt-2 animate-fade-in">
                        <label className="block text-[10px] font-bold text-gray-500 mb-1 font-cinzel">Specify Location Name</label>
                        <input
                          type="text"
                          required
                          value={customLocation}
                          onChange={(e) => setCustomLocation(e.target.value)}
                          className="block w-full px-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg"
                          placeholder="e.g. Tirupati, Mumbai, etc."
                        />
                      </div>
                    )}
                  </div>

                  <div id="reg-fee">
                    <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Dakshina Standard Fee</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <IndianRupee className="h-4 w-4 text-maroon" />
                      </div>
                      <input
                        type="number"
                        required
                        value={fee}
                        onChange={(e) => setFee(e.target.value)}
                        className={`block w-full pl-10 pr-3 py-2.5 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg ${fieldErrors.fee ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                        placeholder="Dakshina (₹)"
                      />
                    </div>
                    {fieldErrors.fee && <p className="text-red-650 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.fee}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Select Specialized Rituals of Expertise</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-white border border-gold/20 rounded-lg p-3 max-h-48 overflow-y-auto">
                    {[
                      { key: 'ritual_ganapati_pooja', label: 'Ganapati Pooja' },
                      { key: 'ritual_punyahavachanam', label: 'Punyaha Vachanam' },
                      { key: 'ritual_gruhapravesham', label: 'Gruhapravesham' },
                      { key: 'ritual_gruha_satyanarayana', label: 'Gruhapravesham & Satyanarayana Swamy Vratham' },
                      { key: 'ritual_gruha_homam_vratham', label: 'Gruhapravesham, Homam & Vratham' },
                      { key: 'ritual_gruha_marriage_homam_vratham', label: 'Gruhapravesham, Inti Lagnam, Homam & Vratham' },
                      { key: 'ritual_shankusthapana_bhumi', label: 'Shankusthapana / Bhumi Pooja' },
                      { key: 'ritual_vyapara_prarambham', label: 'Vyapara Prarambham' },
                      { key: 'ritual_ganapati_homam', label: 'Ganapati Homam' },
                      { key: 'ritual_nakshatra_shanti', label: 'Nakshatra Shanti' },
                      { key: 'ritual_nischithartham', label: 'Nischithartham' },
                      { key: 'ritual_upanayanam', label: 'Upanayanam' },
                      { key: 'ritual_vivaham', label: 'Vivaham' },
                      { key: 'ritual_samagra_navagraha', label: 'Samagra Navagraha Pooja (Homam)' },
                      { key: 'ritual_chandi_homam', label: 'Chandi Homam' },
                      { key: 'ritual_poolu_pandlu', label: 'Poolu & Pandlu' },
                      { key: 'ritual_pelli_bride', label: 'Pelli (Bride Side)' },
                      { key: 'ritual_pelli_groom', label: 'Pelli (Groom Side)' },
                      { key: 'ritual_abhdikam', label: 'Abdhikam' },
                      { key: 'ritual_namakaranam', label: 'Namakaranam' },
                      { key: 'ritual_annaprasana', label: 'Annaprasana' },
                      { key: 'ritual_kesha_khandanam', label: 'Kesha Khandanam' },
                      { key: 'ritual_karnavedha', label: 'Karnavedha' },
                      { key: 'ritual_akshara_sweekaram', label: 'Akshara Sweekaram' },
                      { key: 'ritual_varalakshmi_vratham', label: 'Varalakshmi Vratham' },
                      { key: 'ritual_devata_kalyanam', label: 'Devata Kalyanam' },
                      { key: 'ritual_sudarshana_homam', label: 'Sudarshana Homam' },
                      { key: 'ritual_guru_pooja', label: 'Guru Pooja' },
                      { key: 'ritual_shata_rudrabhishekam', label: 'Shata Rudrabhishekam' },
                      { key: 'ritual_rudrabhishekam', label: 'Rudrabhishekam' },
                      { key: 'ritual_rudra_havanam', label: 'Rudra Havanam' },
                      { key: 'ritual_pooja_abhishekam_homam', label: 'Pooja, Abhishekam & Homam' },
                      { key: 'ritual_navagraha_abhishekam', label: 'Navagraha Abhishekam' },
                      { key: 'ritual_satyadeva_vratham', label: 'Sri Satyanarayana Swamy Vratham' },
                      { key: 'ritual_shani_tila_tailabhishekam', label: 'Shani Tila, Tailabhishekam' },
                      { key: 'ritual_anjaneya_abhishekam', label: 'Anjaneya Swamy Abhishekam' },
                      { key: 'ritual_sahasra_modaka', label: 'Sahasra Modaka Ganapati Homam' },
                      { key: 'ritual_custom', label: 'Other Custom Ritual Ceremony' }
                    ].map(item => {
                      const isChecked = selectedCoreAreas.includes(item.label);
                      return (
                        <label key={item.key} className="flex items-center gap-2 text-xs text-gray-700 cursor-pointer hover:text-maroon transition-colors py-0.5">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {
                              if (isChecked) {
                                setSelectedCoreAreas(selectedCoreAreas.filter(a => a !== item.label));
                              } else {
                                setSelectedCoreAreas([...selectedCoreAreas, item.label]);
                              }
                            }}
                            className="rounded border-gold/30 text-maroon focus:ring-maroon"
                          />
                          <span>{t(item.key)}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Primary Core Specialty Details</label>
                  <textarea
                    required
                    value={primaryCoreArea}
                    onChange={(e) => setPrimaryCoreArea(e.target.value)}
                    rows={2}
                    className="block w-full px-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg font-garamond"
                    placeholder="e.g. Specialist in Rigvedic Vivaha rituals and Shanti Graha Homams..."
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Years of Veda Study</label>
                    <input
                      type="text"
                      required
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg"
                      placeholder="e.g. 8 Years of study"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Veda Patasala Reference</label>
                    <input
                      type="text"
                      required
                      value={patasala}
                      onChange={(e) => setPatasala(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg"
                      placeholder="Patasala / Ashram Name"
                    />
                  </div>
                </div>

                <div id="reg-image">
                  <ImageUploadField
                    label="Profile Photo *"
                    value={image}
                    onChange={setImage}
                    placeholder="Profile Photo Link / Upload"
                    error={fieldErrors.image}
                  />
                </div>

                <div id="reg-certImage">
                  <ImageUploadField
                    label="Certification / ID Proof Link *"
                    value={certImage}
                    onChange={setCertImage}
                    placeholder="Graduation Certificate URL / Upload"
                    error={fieldErrors.certImage}
                  />
                </div>

                {/* Professional Bio */}
                <div id="reg-bio">
                  <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Professional Biography / About Yourself</label>
                  <textarea
                    required
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className={`block w-full px-3 py-2.5 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg font-garamond ${fieldErrors.bio ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                    placeholder="Write a detailed description about your experiences, style of conducting pujas, family background, etc..."
                  />
                  {fieldErrors.bio && <p className="text-red-650 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.bio}</p>}
                </div>

                {/* Academic Credentials */}
                <div id="reg-credentials">
                  <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Vedic Education & Credentials</label>
                  <textarea
                    required
                    rows={2}
                    value={credentials}
                    onChange={(e) => setCredentials(e.target.value)}
                    className={`block w-full px-3 py-2.5 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg font-garamond ${fieldErrors.credentials ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                    placeholder="List your certificates, awards, and the Veda pathashalas you have graduated from..."
                  />
                  {fieldErrors.credentials && <p className="text-red-650 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.credentials}</p>}
                </div>

                {/* Government ID Fields */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Government ID Type</label>
                    <select
                      value={govIdType}
                      onChange={(e) => setGovIdType(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg"
                    >
                      <option value="Aadhaar Card">Aadhaar Card (UIDAI)</option>
                      <option value="PAN Card">PAN Card (Income Tax)</option>
                      <option value="Voter ID">Voter ID</option>
                      <option value="Passport">Passport</option>
                      <option value="Driving License">Driving License</option>
                    </select>
                  </div>

                  <div id="reg-govIdNumber">
                    <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Govt ID Number (Validated)</label>
                    <input
                      type="text"
                      required
                      value={govIdNumber}
                      onChange={(e) => setGovIdNumber(e.target.value)}
                      className={`block w-full px-3 py-2.5 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg ${fieldErrors.govIdNumber ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                      placeholder={getGovIdPlaceholder()}
                    />
                    {fieldErrors.govIdNumber && <p className="text-red-650 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.govIdNumber}</p>}
                  </div>
                </div>

                <div id="reg-govIdImage">
                  <ImageUploadField
                    label="Govt ID Document Image *"
                    value={govIdImage}
                    onChange={setGovIdImage}
                    placeholder="Document URL link / Upload"
                    error={fieldErrors.govIdImage}
                  />
                </div>

                {/* Showcase Portfolio Images (Limit 3) */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-gray-600 font-cinzel">Showcase Portfolio Gallery (Max 3 Images)</label>
                  <span className="text-[10px] text-gray-500 font-sans block">Share pictures of your past rituals or Homa mandapams to show on your profile hub.</span>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {portfolioImages.map((pImg, idx) => (
                      <div key={idx} className="relative">
                        <ImageUploadField
                          label={`Showcase Image #${idx + 1}`}
                          value={pImg}
                          onChange={(val) => {
                            const updated = [...portfolioImages];
                            updated[idx] = val;
                            setPortfolioImages(updated);
                          }}
                          placeholder={`Showcase URL #${idx + 1}`}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <p className="text-[10px] text-gray-500 font-garamond italic">
                  🌿 By registering, your professional Purohita coordinates, professional hub profile page, and virtual ritual room channels will be activated immediately after payment of the ₹11 verification token.
                </p>
              </div>
            )}

            {/* Conditional Admin (Location Hub Partner) Fields */}
            {role === 'admin' && (
              <div className="space-y-4 animate-slide-up bg-maroon/5 border border-gold/20 rounded-xl p-5 text-left">
                <span className="text-[10px] font-cinzel font-bold text-maroon tracking-widest uppercase block border-b border-gold/10 pb-1">
                  ✦ Hub Partner Allocation
                </span>
                <div>
                  <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Assigned Location Hub</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <MapPin className="h-4 w-4 text-maroon" />
                    </div>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="block w-full pl-10 pr-3 py-2.5 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg"
                    >
                      <option value="Hyderabad">Hyderabad Hub</option>
                      <option value="Bengaluru">Bengaluru Hub</option>
                      <option value="Chennai">Chennai Hub</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Operating Hours</label>
                    <input
                      type="text"
                      required
                      value={hubHours}
                      onChange={(e) => setHubHours(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg"
                      placeholder="e.g. 8:00 AM - 9:00 PM"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Delivery Range</label>
                    <input
                      type="text"
                      required
                      value={hubCoverage}
                      onChange={(e) => setHubCoverage(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-sm bg-white rounded-lg"
                      placeholder="e.g. 15 km radius"
                    />
                  </div>
                </div>

                <div id="reg-hubLicense">
                  <ImageUploadField
                    label="Hub ID / Business License Proof *"
                    value={hubLicense}
                    onChange={setHubLicense}
                    placeholder="ID Proof Document URL / Upload"
                  />
                </div>

                <p className="text-[10px] text-gray-500 font-garamond italic">
                  ✦ Location Hub Partners oversee custom pooja kits allocation, coordinate home delivery services, and manage vetted guru slots for their local hub jurisdiction.
                </p>
              </div>
            )}

            {/* Conditional Cottage Partner (Remote Artisan) Fields */}
            {role === 'cottage_partner' && (
              <div className="space-y-4 animate-slide-up bg-maroon/5 border border-gold/20 rounded-xl p-5 text-left text-gray-800">
                <span className="text-[10px] font-cinzel font-bold text-maroon tracking-widest uppercase block border-b border-gold/10 pb-1">
                  ✦ Cottage Craft Coordinates & Artisan Quality
                </span>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1 font-cinzel">Craft Category</label>
                    <select
                      value={cottageCategory}
                      onChange={(e) => setCottageCategory(e.target.value)}
                      className="block w-full px-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon text-xs bg-white rounded-lg"
                    >
                      <option value="Dhoop & Agarbatti">Dhoop & Agarbatti</option>
                      <option value="Handwoven Cloths & Dhotis">Handwoven Cloths & Dhotis</option>
                      <option value="Clay & Terracotta Crafts">Clay & Terracotta Crafts</option>
                      <option value="Spiritual Crafts">Other Spiritual Crafts</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-gray-500 mb-1 font-cinzel">Proximity Location Hub</label>
                    <select
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="block w-full px-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon text-xs bg-white rounded-lg"
                    >
                      <option value="Hyderabad">Hyderabad Hub</option>
                      <option value="Bengaluru">Bengaluru Hub</option>
                      <option value="Chennai">Chennai Hub</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1 font-cinzel">Artistry Specialty / Core Expertise</label>
                  <input
                    type="text"
                    required
                    value={artisanExpertise}
                    onChange={(e) => setArtisanExpertise(e.target.value)}
                    className="block w-full px-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon text-xs bg-white rounded-lg"
                    placeholder="e.g. Bamboo Hand-Rolling, Natural Herbs Grinding"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1 font-cinzel">Materials Used & Purity Standard (Quality Metric)</label>
                  <input
                    type="text"
                    required
                    value={artisanMaterials}
                    onChange={(e) => setArtisanMaterials(e.target.value)}
                    className="block w-full px-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon text-xs bg-white rounded-lg"
                    placeholder="e.g. 100% Charcoal-Free Pure Sandalwood Powder"
                  />
                </div>

                <div id="reg-artisanProductImage">
                  <ImageUploadField
                    label="Product Sample Picture *"
                    value={artisanProductImage}
                    onChange={setArtisanProductImage}
                    placeholder="Product image URL link / Upload"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1 font-cinzel">Monthly Capacity / Production</label>
                  <input
                    type="text"
                    required
                    value={cottageCapacity}
                    onChange={(e) => setCottageCapacity(e.target.value)}
                    className="block w-full px-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon text-xs bg-white rounded-lg"
                    placeholder="e.g. 500 packs of Dhoop sticks, 50 Dhotis"
                  />
                </div>

                <div id="reg-cottageAddress">
                  <label className="block text-[10px] font-bold text-gray-500 mb-1 font-cinzel">Village Unit / Production Address</label>
                  <textarea
                    required
                    rows={2}
                    value={cottageAddress}
                    onChange={(e) => setCottageAddress(e.target.value)}
                    className={`block w-full px-3 py-2 border text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon text-xs bg-white rounded-lg font-sans ${fieldErrors.cottageAddress ? 'border-red-500 bg-red-50/10' : 'border-gold/30'}`}
                    placeholder="Enter full household production address..."
                  />
                  {fieldErrors.cottageAddress && <p className="text-red-600 text-[10px] font-semibold mt-1">⚠️ {fieldErrors.cottageAddress}</p>}
                </div>

                <p className="text-[9px] text-gray-500 font-garamond italic">
                  🌿 Remote household women and rural artisans gain secure direct access to cooperative fair-trade listings, logistics partners, and credit support coordinates upon activation.
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="relative w-full group overflow-hidden flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent text-sm font-bold font-cinzel uppercase tracking-widest text-gold-pale bg-maroon hover:bg-maroon-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-maroon transition-all duration-300 shadow-lg rounded-lg disabled:opacity-50"
            >
              <div className="absolute inset-0 w-0 bg-gold/20 transition-all duration-500 ease-out group-hover:w-full"></div>
              {isLoading ? 'Verifying Coordinates...' : role === 'user' ? 'Register As Devotee' : role === 'cottage_partner' ? 'Apply As Artisan Partner' : `Apply As ${role === 'purohit' ? 'Vaidik Priest' : 'Hub Partner'}`} 
              <ArrowRight size={16} className="relative z-10" />
            </button>
          </form>

          <div className="mt-4 text-center text-sm">
            <span className="text-gray-500">Already have an account? </span>
            <Link 
              to="/login" 
              className="font-bold text-maroon hover:text-gold transition-colors font-cinzel"
            >
              Sign In
            </Link>
          </div>
        </>)}

      </div>

      {/* Exquisite MFA Setup Onboarding Modal (100% Free & Secure) */}
      {showMfaSetup && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md animate-fade-in font-sans">
          <div className="max-w-md w-full bg-[#FAF7F2] border-4 border-double border-gold p-6 sm:p-8 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.6)] mx-4 text-center relative overflow-hidden">
            {/* Spiritual velvet header */}
            <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-maroon via-gold to-maroon"></div>
            
            <h3 className="font-cinzel text-xl font-extrabold text-maroon uppercase tracking-widest mb-1 pt-4">
              Secure Your Coordinates
            </h3>
            <span className="text-[10px] font-cinzel text-gold font-bold tracking-widest uppercase block mb-4">
              ✦ Veda Authenticator MFA Onboarding (Free) ✦
            </span>
            <div className="w-16 h-0.5 bg-gold/50 mx-auto mb-4"></div>
            
            <p className="text-gray-700 text-xs mb-4 leading-relaxed">
              To secure your devotee profile and temple ledger transactions, scan the QR code using Google Authenticator or Microsoft Authenticator, or manually key in the secure secret.
            </p>

            {/* QR Code Container */}
            <div className="bg-white p-3 border-2 border-gold/45 rounded-2xl w-48 h-48 mx-auto flex items-center justify-center shadow-md mb-4">
              <img 
                src={`https://chart.googleapis.com/chart?chs=180x180&cht=qr&chl=${encodeURIComponent(`otpauth://totp/Gurupadukam:${email}?secret=${totpSecret}&issuer=Gurupadukam`)}&choe=UTF-8`}
                alt="Authenticator QR Code"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Copyable Secret Key */}
            <div className="bg-cream border border-gold/30 rounded-xl p-2.5 mb-4 text-xs flex items-center justify-between gap-2 text-left">
              <div className="overflow-hidden">
                <span className="text-[9px] uppercase tracking-wider text-gray-500 font-bold block">Authenticator Secret Key</span>
                <span className="font-mono text-maroon font-bold break-all select-all tracking-wider text-[11px]">{totpSecret}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(totpSecret);
                  alert("Authenticator secret key copied to clipboard! ✦");
                }}
                className="px-2 py-1 bg-maroon text-gold-pale hover:bg-maroon-md text-[9px] font-cinzel font-bold uppercase rounded-md transition-colors shrink-0"
              >
                Copy
              </button>
            </div>

            {/* Token Verification Input */}
            <div className="space-y-3 mb-6 text-center">
              <label className="block text-[10px] font-cinzel font-bold text-gray-600 uppercase tracking-wider">
                Enter the 6-digit Authenticator verification code
              </label>
              <input
                type="text"
                required
                value={totpVerifyCode}
                onChange={(e) => setTotpVerifyCode(e.target.value)}
                className="block w-full py-2.5 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon text-sm bg-white text-center font-bold tracking-[0.4em] rounded-lg"
                placeholder="------"
                maxLength={6}
              />
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={async () => {
                  if (totpVerifyCode.length !== 6) {
                    alert("Please enter a valid 6-digit code.");
                    return;
                  }
                  try {
                    const res = await fetch('/api/auth/totp/verify', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ secret: totpSecret, token: totpVerifyCode })
                    });
                    const data = await res.json();
                    if (res.ok) {
                      setShowMfaSetup(false);
                      setShowStampSuccess(true);
                    } else {
                      alert(data.message || 'MFA validation failed.');
                    }
                  } catch (e) {
                    alert('Server connection failed.');
                  }
                }}
                className="flex-1 py-3 bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold uppercase tracking-widest rounded-lg shadow-md transition-all duration-300 text-xs"
              >
                Verify & Activate ✦
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowMfaSetup(false);
                  setShowStampSuccess(true);
                }}
                className="py-3 px-4 border border-gold text-maroon hover:bg-cream/50 font-cinzel font-bold uppercase tracking-wider rounded-lg transition-colors text-[10px]"
              >
                Configure Later
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exquisite Stamp Effect Success Modal */}
      {showStampSuccess && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md animate-fade-in">
          <style>{`
            @keyframes stamp-drop {
              0% {
                transform: scale(4.5) rotate(-35deg);
                opacity: 0;
                filter: blur(8px) brightness(1.5);
              }
              75% {
                transform: scale(0.95) rotate(5deg);
                opacity: 1;
                filter: none;
              }
              100% {
                transform: scale(1) rotate(0deg);
                opacity: 1;
                filter: none;
              }
            }
            @keyframes stamp-ripple {
              0% {
                transform: scale(0.6);
                opacity: 0.8;
                border-color: rgba(201,148,58,0.8);
                box-shadow: 0 0 10px rgba(201,148,58,0.5);
              }
              100% {
                transform: scale(2.4);
                opacity: 0;
                border-color: rgba(139,22,25,0);
                box-shadow: 0 0 40px rgba(139,22,25,0);
              }
            }
            .animate-stamp {
              animation: stamp-drop 0.45s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
            }
            .animate-ripple {
              animation: stamp-ripple 1s cubic-bezier(0.1, 0.8, 0.3, 1) forwards;
            }
            .shudder-effect {
              animation: shudder 0.2s ease-in-out;
            }
            @keyframes shudder {
              0%, 100% { transform: translate(0, 0); }
              20%, 60% { transform: translate(-3px, 2px) rotate(-0.5deg); }
              40%, 80% { transform: translate(3px, -2px) rotate(0.5deg); }
            }
          `}</style>
          
          <div className={`max-w-md w-full bg-[#FAF7F2] border-4 border-double border-gold p-8 rounded-3xl shadow-[0_25px_60px_rgba(0,0,0,0.6)] mx-4 text-center relative overflow-hidden transition-all duration-300 ${stampActive ? 'shudder-effect' : ''}`}>
            {/* Spiritual velvet header */}
            <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-maroon via-gold to-maroon"></div>
            
            {/* Stamp Section */}
            <div className="relative flex justify-center mb-8 pt-4">
              {/* Expanding Ripple Rings upon stamp impact */}
              {stampActive && (
                <div className="absolute w-24 h-24 rounded-full border-4 border-gold/60 animate-ripple z-0"></div>
              )}
              {stampActive && (
                <div className="absolute w-24 h-24 rounded-full border-4 border-maroon/40 animate-ripple z-0" style={{ animationDelay: '0.15s' }}></div>
              )}

              <div className="w-28 h-28 bg-white border-4 border-gold/75 rounded-full flex items-center justify-center shadow-[inset_0_4px_12px_rgba(0,0,0,0.15),0_15px_30px_rgba(139,22,25,0.2)] z-10 animate-stamp overflow-hidden">
                <img 
                  src={LOGO_URL} 
                  alt="Guru Padukam Circular Stamp" 
                  className="w-24 h-24 object-contain rounded-full transform hover:scale-105 transition-transform"
                />
              </div>
            </div>

            <h3 className="font-cinzel text-2xl font-extrabold text-maroon uppercase tracking-widest mb-1">
              Registration Successful!
            </h3>
            <span className="text-[10px] font-cinzel text-gold font-bold tracking-widest uppercase block mb-4">
              ✦ Stamp of Spiritual Purity ✦
            </span>
            <div className="w-16 h-0.5 bg-gold/50 mx-auto mb-6"></div>
            
            <p className="text-gray-700 text-sm font-sans mb-6 leading-relaxed">
              Respected <span className="font-bold text-maroon">{name}</span>, welcome to <span className="font-semibold text-maroon">gurupadukam.com</span>! Your secure coordinates have been dynamically generated.
            </p>

            {role !== 'user' ? (
              <div className="bg-cream/50 border border-gold/30 rounded-xl p-4 text-xs text-maroon text-left space-y-2 mb-6 font-sans">
                <div className="flex gap-2 items-start">
                  <div className="w-1.5 h-1.5 rounded-full bg-maroon mt-1.5"></div>
                  <p><strong>Status:</strong> {role === 'purohit' ? '100% Active & Published!' : `Pending Board Approval suitable for ${location.split('|')[0].trim()} hub`}</p>
                </div>
                <div className="flex gap-2 items-start">
                  <div className="w-1.5 h-1.5 rounded-full bg-maroon mt-1.5"></div>
                  <p><strong>Expertise Registered:</strong> {role === 'purohit' ? 'Vaidik Scholar slot' : role === 'cottage_partner' ? 'Cottage Cooperative Slot' : 'Hub Partner Slot'}.</p>
                </div>
                <div className="flex gap-2 items-start">
                  <div className="w-1.5 h-1.5 rounded-full bg-maroon mt-1.5"></div>
                  <p><strong>Directory:</strong> {role === 'purohit' ? 'Your professional Hub profile page is now live in the Vaidika Purohitha Peetham directory!' : 'The Vedic Sourcing board will review your license / credentials within 24 hours.'}</p>
                </div>
              </div>
            ) : (
              <div className="bg-cream/50 border border-gold/30 rounded-xl p-4 text-xs text-maroon text-left space-y-2 mb-6 font-sans">
                <div className="flex gap-2 items-start font-bold">
                  <CheckCircle2 size={14} className="text-gold mt-0.5" />
                  <p>Your devotee account is 100% active and verified!</p>
                </div>
                <p className="text-[10px] text-gray-500 font-garamond italic">
                  🌿 Enjoy standard bookings, direct cooperative purchases, kids hybrid Recitations, and direct secure session tracking now!
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setShowStampSuccess(false);
                if (user) {
                  navigate(from);
                } else {
                  navigate('/login');
                }
              }}
              className="relative w-full group overflow-hidden py-3 bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold uppercase tracking-widest rounded-lg shadow-md transition-all duration-300"
            >
              <div className="absolute inset-0 w-0 bg-gold/15 transition-all duration-500 ease-out group-hover:w-full"></div>
              {user ? 'Start Exploring ✦' : 'Proceed to Login ✦'}
            </button>
          </div>
        </div>
      )}

      {/* ₹1 Bank & UPI Verification Payment Modal */}
      {showPaymentModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-gold rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-up relative">
            <div className="bg-gradient-to-r from-maroon to-maroon-md p-6 text-white text-center relative">
              <h3 className="font-cinzel text-lg font-bold tracking-wider text-gold">🕉️ VAIDIKA PUROHITHA PEETHAM</h3>
              <p className="text-xs text-gold-pale uppercase tracking-widest mt-1">₹1 Bank & UPI Account Verification</p>
              <button 
                onClick={() => setShowPaymentModal(false)}
                className="absolute top-4 right-4 text-white/70 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <div className="p-6 space-y-4 text-center font-sans">
              <div className="space-y-1 text-left">
                <h4 className="font-cinzel text-xs font-bold text-[#5C0A20] uppercase">Admin Audit & UPI Account Verification</h4>
                <p className="font-garamond text-xs text-gray-600 leading-relaxed">
                  To prevent fraudulent profiles, pay a token **₹1** via UPI (GPay, PhonePe, Paytm, BHIM) to record your verified UPI VPA ID. Your Aadhaar ID and live profile photo will be submitted for Admin Audit before being published live on <strong>gurupaduka.com</strong>.
                </p>
              </div>

              {/* UPI QR Code */}
              <div className="bg-[#FAF8F5] border border-gold/20 p-3.5 rounded-xl inline-block mx-auto shadow-inner relative group">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(`upi://pay?pa=care.gurupadukam@okaxis&pn=GurupadukaCom&am=1&cu=INR&tn=Purohitha%20UPI%20Verification%20${name}`)}`}
                  alt="UPI Payment QR Code"
                  className="w-36 h-36 object-contain mx-auto"
                />
                <span className="text-[9px] font-bold font-sans text-maroon block mt-1.5 tracking-widest uppercase">SCAN TO PAY ₹1.00 (VERIFICATION)</span>
              </div>

              {/* UPI VPA ID Input */}
              <div className="space-y-1 text-left font-sans">
                <label className="block text-[10px] font-bold text-[#5C0A20] font-cinzel uppercase tracking-wider">Your Verified Payout UPI VPA ID *</label>
                <input
                  type="text"
                  placeholder="e.g. acharya.vedanarayana@ybl"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="block w-full px-3 py-2 border border-gold/30 rounded-lg text-xs font-mono focus:outline-none focus:ring-1 focus:ring-maroon bg-white text-gray-800"
                />
                <span className="text-[9px] text-gray-500 block leading-tight font-sans">Your UPI ID is registered in gurupaduka.com audit log to trace and prevent dispute issues.</span>
              </div>

              <div className="bg-amber-50 border border-amber-300 p-3 rounded-xl text-left space-y-1 font-sans text-[11px] text-amber-900">
                <span className="font-cinzel font-bold block uppercase text-[10px]">🔒 KYC Verification Workflow:</span>
                <p>1. Aadhaar ID scan & Live Photo submitted.</p>
                <p>2. Token ₹1 payment verifies bank account.</p>
                <p>3. Profile goes live on <strong>gurupaduka.com</strong> upon Location Admin approval.</p>
              </div>
              <div className="space-y-2 pt-2">
                <button
                  onClick={handleCompletePayment}
                  className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  🔒 Verify ₹1 UPI ID & Submit for Admin Audit
                </button>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 font-cinzel font-bold text-xs uppercase tracking-widest py-2.5 rounded-xl transition-all"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
