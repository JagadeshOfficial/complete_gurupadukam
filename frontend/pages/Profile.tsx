import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { LOGO_URL } from '../constants';
import { User, Phone, MapPin, Lock, ShieldCheck, Camera, Send, RefreshCw, Key, Image, X } from 'lucide-react';

export const Profile: React.FC = () => {
  const { user, token, loadProducts, isLoading } = useAppContext();
  const navigate = useNavigate();

  // Redirect if not logged in
  useEffect(() => {
    if (!isLoading && !user) {
      navigate('/login');
    }
  }, [user, isLoading, navigate]);

  // Parse location JSON if structured, otherwise fallback to plain text
  const initialDetails = () => {
    try {
      if (user?.location && (user.location.startsWith('{') || user.location.startsWith('['))) {
        const parsed = JSON.parse(user.location);
        return {
          address: parsed.address || '',
          avatar: parsed.avatar || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150'
        };
      }
    } catch (e) {}
    return {
      address: user?.location || '',
      avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150'
    };
  };

  const details = initialDetails();

  // Generate Name-Based Avatar
  const nameAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || 'Devotee')}&background=5C0A20&color=FDE68A&size=200&font-size=0.4&bold=true`;

  // Component Form States
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(details.address);

  // Address Book Manager state
  const [addressBook, setAddressBook] = useState<any[]>([]);

  useEffect(() => {
    if (user?.location) {
      try {
        const parsed = JSON.parse(user.location);
        if (parsed.addresses && Array.isArray(parsed.addresses)) {
          setAddressBook(parsed.addresses);
        } else if (parsed.address) {
          setAddressBook([{ id: 'addr-default', street: parsed.address, city: '', state: '', pincode: '', isDefault: true }]);
        }
      } catch (e) {
        setAddressBook([{ id: 'addr-default', street: user.location, city: '', state: '', pincode: '', isDefault: true }]);
      }
    }
  }, [user]);

  // Address Book CRUD actions
  const [newStreet, setNewStreet] = useState('');
  const [newCity, setNewCity] = useState('');
  const [newState, setNewState] = useState('');
  const [newPincode, setNewPincode] = useState('');
  const [showAddAddrForm, setShowAddAddrForm] = useState(false);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStreet || !newCity || !newState || !newPincode) {
      alert("Please fill in complete address fields.");
      return;
    }
    const newAddr = {
      id: 'addr-' + Math.random().toString(36).substr(2, 9),
      street: newStreet,
      city: newCity,
      state: newState,
      pincode: newPincode,
      isDefault: addressBook.length === 0
    };
    const updated = [...addressBook, newAddr];
    setAddressBook(updated);
    setNewStreet('');
    setNewCity('');
    setNewState('');
    setNewPincode('');
    setShowAddAddrForm(false);
  };

  const handleDeleteAddress = (id: string) => {
    if (window.confirm("Are you sure you wish to delete this address?")) {
      const updated = addressBook.filter(a => a.id !== id);
      if (updated.length > 0 && !updated.some(a => a.isDefault)) {
        updated[0].isDefault = true;
      }
      setAddressBook(updated);
    }
  };

  const handleSetDefaultAddress = (id: string) => {
    const updated = addressBook.map(a => ({
      ...a,
      isDefault: a.id === id
    }));
    setAddressBook(updated);
  };
  
  const initialPrefs = (user as any)?.communication_preferences 
    ? (typeof (user as any).communication_preferences === 'string' ? JSON.parse((user as any).communication_preferences) : (user as any).communication_preferences)
    : { sms: true, whatsapp: true, email: true };
  const [commPrefs, setCommPrefs] = useState<{sms: boolean, whatsapp: boolean, email: boolean}>(initialPrefs);

  // OTP Verification States
  const [phoneOtp, setPhoneOtp] = useState('');
  const [phoneOtpSent, setPhoneOtpSent] = useState(false);
  const [phoneVerified, setPhoneVerified] = useState(false);
  const [sendingPhoneOtp, setSendingPhoneOtp] = useState(false);

  const [emailOtp, setEmailOtp] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);

  // Password Update States
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);

  const [detectingLocation, setDetectingLocation] = useState(false);

  // Tab State & Bookings
  const [activeTab, setActiveTab] = useState<'profile' | 'mybooks'>('profile');
  const [priestBookings, setPriestBookings] = useState<any[]>([]);
  const [registeredCohorts, setRegisteredCohorts] = useState<any[]>([]);
  const [fetchingBookings, setFetchingBookings] = useState(false);

  // Devotee Purohit Upgrade States
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [specialization, setSpecialization] = useState('');
  const [fee, setFee] = useState(3500);
  const [bio, setBio] = useState('');
  const [credentials, setCredentials] = useState('');
  const [govIdType, setGovIdType] = useState('Aadhaar Card');
  const [govIdNumber, setGovIdNumber] = useState('');
  const [govIdImage, setGovIdImage] = useState('/images/auth/aadhaar_mock.png');
  const [paymentStep, setPaymentStep] = useState(false);
  const [transactionId, setTransactionId] = useState('');
  const [submittingApp, setSubmittingApp] = useState(false);

  useEffect(() => {
    if (activeTab === 'mybooks' && token) {
      const fetchMyBooks = async () => {
        setFetchingBookings(true);
        try {
          const res1 = await fetch('/api/purohits/bookings/my', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res1.ok) {
            const data1 = await res1.json();
            setPriestBookings(data1);
          }

          const res2 = await fetch('/api/classes/my', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res2.ok) {
            const data2 = await res2.json();
            setRegisteredCohorts(data2);
          }
        } catch (e) {
          console.error("Error fetching bookings/trainings", e);
        } finally {
          setFetchingBookings(false);
        }
      };
      fetchMyBooks();
    }
  }, [activeTab, token]);

  const handleAgreeAndPayAdvance = async (bookingId: string, amount: number) => {
    if (!token) return;
    const confirmPay = window.confirm(`Agree to Acharya's proposed Dakshina and authorize secure checkout for the ₹${amount} advance payment?`);
    if (!confirmPay) return;

    try {
      const res = await fetch(`/api/bookings/${bookingId}/agree-and-pay-advance`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        alert("✨ Payment successful! Your Vedic booking has been fully confirmed. Invite credentials and item checklists have been dispatched.");
        // Trigger a reload of the mybooks tab
        if (activeTab === 'mybooks') {
          // Temporarily toggle or trigger refetch
          const res1 = await fetch('/api/purohits/bookings/my', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (res1.ok) {
            const data1 = await res1.json();
            setPriestBookings(data1);
          }
        }
      } else {
        const data = await res.json();
        alert(`Error: ${data.message || 'Payment failed.'}`);
      }
    } catch (e) {
      alert("Network connection error.");
    }
  };


  const handleApplyPurohit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paymentStep) {
      if (govIdType === 'Aadhaar Card') {
        const cleanedAadhaar = govIdNumber.replace(/\s+/g, '');
        if (cleanedAadhaar.length !== 12 || !/^\d{12}$/.test(cleanedAadhaar)) {
          alert("Aadhaar Card number must be exactly 12 numeric digits. 🙏");
          return;
        }
      }
      setPaymentStep(true);
      return;
    }

    if (!transactionId.trim()) {
      alert("Please provide the transaction reference ID after scanning the QR.");
      return;
    }

    setSubmittingApp(true);
    try {
      const res = await fetch('/api/auth/profile/apply-purohit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          specialization,
          fee,
          bio,
          credentials,
          gov_id_type: govIdType,
          gov_id_number: govIdNumber,
          gov_id_image: govIdImage,
          phone,
          email: user?.email || '',
          transactionId
        })
      });

      if (res.ok) {
        const data = await res.json();
        alert(data.message || 'Application submitted successfully!');
        setShowApplyModal(false);
        setSpecialization('');
        setFee(3500);
        setBio('');
        setCredentials('');
        setGovIdNumber('');
        setTransactionId('');
        setPaymentStep(false);
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to submit application.');
      }
    } catch (e) {
      console.error(e);
      alert('Network error.');
    } finally {
      setSubmittingApp(false);
    }
  };

  // Capture GPS coordinates & auto-generate Google Maps pinpoint URL
  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
        setAddress((prev: any) => prev 
          ? `${prev}\n[📍 Shared GPS Location: ${mapsLink}]`
          : `[📍 Shared GPS Location: ${mapsLink}]`
        );
        setDetectingLocation(false);
        setSuccessMsg("✨ GPS coordinates successfully captured and added to your address!");
      },
      (error) => {
        console.error(error);
        alert("Unable to fetch location. Please ensure location permissions are enabled.");
        setDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Dispatch Phone SMS OTP (cost-free local testing simulation falls back on empty Twilio credentials)
  const handleSendPhoneOtp = async () => {
    if (!phone || phone.length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number first.');
      return;
    }
    setErrorMsg(null);
    setSuccessMsg(null);
    setSendingPhoneOtp(true);
    try {
      const res = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, purpose: 'reset' })
      });
      const data = await res.json();
      if (res.ok) {
        setPhoneOtpSent(true);
        if (data.debugCode) {
          console.log(`[Developer Simulation Active] SMS OTP Code: ${data.debugCode}`);
          setSimulatedCode(data.debugCode);
        }
        setSuccessMsg('A secure 6-digit verification code has been dispatched to your mobile number.');
      } else {
        setErrorMsg(data.message || 'Failed to dispatch phone SMS OTP.');
      }
    } catch (err) {
      setErrorMsg('Server connection failed.');
    } finally {
      setSendingPhoneOtp(false);
    }
  };

  // Dispatch Email OTP (cost-free local testing simulation falls back on empty SMTP credentials)
  const handleSendEmailOtp = async () => {
    if (!user?.email) return;
    setErrorMsg(null);
    setSuccessMsg(null);
    setSendingEmailOtp(true);
    try {
      const res = await fetch('/api/auth/email-code/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: user.email, purpose: 'reset' })
      });
      const data = await res.json();
      if (res.ok) {
        setEmailOtpSent(true);
        if (data.debugCode) {
          console.log(`[Developer Simulation Active] Email Verification Code: ${data.debugCode}`);
          setSimulatedCode(data.debugCode);
        }
        setSuccessMsg('A secure 6-digit verification code has been successfully dispatched to your registered email.');
      } else {
        setErrorMsg(data.message || 'Failed to dispatch email code.');
      }
    } catch (err) {
      setErrorMsg('Server connection failed.');
    } finally {
      setSendingEmailOtp(false);
    }
  };

  // Submit Profile Modifications Form
  const handleSubmitUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    // Dynamic passwords matching validation
    if (newPassword || confirmPassword) {
      if (newPassword !== confirmPassword) {
        setErrorMsg('New password and confirm password fields do not match.');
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
      if (!emailOtp) {
        setErrorMsg('🔑 Email Verification Code is strictly required to change your secure password.');
        return;
      }
    }

    const cleanPhone = phone ? phone.trim() : '';
    const cleanUserPhone = user?.phone ? user.phone.trim() : '';
    if (cleanPhone !== cleanUserPhone && cleanPhone !== '' && !phoneOtp) {
      setErrorMsg('📱 SMS OTP verification is required to update your registered phone number.');
      return;
    }

    setLoading(true);

    try {
      const defaultAddrObj = addressBook.find(a => a.isDefault) || addressBook[0];
      const legacyAddressText = defaultAddrObj 
        ? `${defaultAddrObj.street}, ${defaultAddrObj.city}, ${defaultAddrObj.state} - ${defaultAddrObj.pincode}`
        : address;

      // Serialize address inside location field to avoid database schema migrations
      const serializedLocation = JSON.stringify({ 
        address: legacyAddressText, 
        addresses: addressBook, 
        avatar: nameAvatar 
      });

      const payload: any = {
        name,
        phone: cleanPhone !== '' ? cleanPhone : cleanUserPhone,
        location: serializedLocation,
        communication_preferences: commPrefs
      };

      if (newPassword) {
        payload.password = newPassword;
        payload.emailCode = emailOtp;
      }

      if (cleanPhone !== cleanUserPhone && cleanPhone !== '') {
        payload.otp = phoneOtp;
      }

      const res = await fetch('/api/auth/profile/update', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token || localStorage.getItem('gp_token')}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        setSuccessMsg(data.message || '✨ Your Vaidik Profile has been successfully updated!');
        setNewPassword('');
        setConfirmPassword('');
        setEmailOtp('');
        setEmailOtpSent(false);
        setPhoneOtp('');
        setPhoneOtpSent(false);
        
        // Refresh local session storage
        if (data.user) {
          localStorage.setItem('gp_token', token || localStorage.getItem('gp_token') || '');
          window.location.reload(); // Force page refresh to update context state
        }
      } else {
        setErrorMsg(data.message || 'Failed to update user profile details.');
      }
    } catch (err) {
      setErrorMsg('Network error updating credentials. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="text-center space-y-4">
          <p className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest animate-pulse">Loading Sacred Profile...</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-cream py-12 px-4 sm:px-6 lg:px-8 animate-fade-in relative overflow-hidden font-sans">
      {/* Translucent premium spiritual watermark backgrounds */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-gold/15 rounded-full blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-maroon/15 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-2xl w-full space-y-8 bg-white/95 backdrop-blur-md p-8 sm:p-10 border-2 border-gold/45 shadow-[0_20px_50px_rgba(92,10,32,0.15)] relative z-10 rounded-2xl overflow-hidden">
        {/* Top velvet-gold decorative line */}
        <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-maroon via-gold to-maroon"></div>

        {/* Filigree decorative corners */}
        <div className="absolute top-0 left-0 w-6 h-6 border-t border-l border-gold/30"></div>
        <div className="absolute top-0 right-0 w-6 h-6 border-t border-r border-gold/30"></div>
        <div className="absolute bottom-0 left-0 w-6 h-6 border-b border-l border-gold/30"></div>
        <div className="absolute bottom-0 right-0 w-6 h-6 border-b border-r border-gold/30"></div>

        <div className="flex flex-col items-center">
          {/* Main profile avatar presentation */}
          <div className="relative group mb-4">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-gold to-maroon rounded-full blur opacity-60 group-hover:opacity-100 transition duration-1000"></div>
            <img src={nameAvatar} alt="Profile Avatar" className="relative w-24 h-24 rounded-full border-2 border-gold/50 p-1 bg-white shadow-md object-cover" />
          </div>
          <h2 className="text-center font-cinzel text-2xl font-extrabold text-maroon uppercase tracking-wider">
            Vaidik Profile Coordinate Desk
          </h2>
          <p className="mt-1 text-center text-xs text-gray-500 font-garamond italic">
            Hari Om, {user.name}! Access role: <strong className="text-maroon font-cinzel uppercase tracking-wider">{user.role}</strong>
          </p>
        </div>

        {/* --- PROFILE TABS: Settings vs My Books --- */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-cream/45 border border-gold/25 rounded-xl text-xs font-bold font-cinzel shadow-inner mb-6">
          <button
            type="button"
            onClick={() => setActiveTab('profile')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${activeTab === 'profile' ? 'bg-maroon text-gold-pale shadow-md' : 'text-gray-500 hover:text-maroon'}`}
          >
            🌿 Profile Settings
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('mybooks')}
            className={`flex items-center justify-center gap-1.5 py-2.5 rounded-lg transition-all ${activeTab === 'mybooks' ? 'bg-maroon text-gold-pale shadow-md' : 'text-gray-500 hover:text-maroon'}`}
          >
            🕉️ My Books & Trainings
          </button>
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
                    <span className="text-xs font-mono font-bold text-maroon mt-1.5 select-all">
                      🔑 Verification Code: <span className="bg-white border border-gold/30 px-2 py-0.5 rounded text-sm text-emerald-700 font-bold">{simulatedCode}</span>
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'profile' && (
          <>

            <form onSubmit={handleSubmitUpdate} className="space-y-6 text-left border-t border-gold/15 pt-5">
              {/* Main User Coordinates Block */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Devotee Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-cream/15 rounded-lg"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Registered Email (Cannot be changed)</label>
                  <div className="relative">
                    <ShieldCheck className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                    <input
                      type="email"
                      disabled
                      value={user.email}
                      className="block w-full pl-10 pr-3 py-3 border border-gold/15 text-gray-400 bg-gray-50 cursor-not-allowed sm:text-xs rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Phone coordinate block with OTP send integration */}
              <div className="space-y-3">
                <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Registered Mobile Number (Change requires Phone SMS OTP)</label>
                <div className="flex gap-2">
                  <div className="relative flex-grow">
                    <Phone className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        if (e.target.value !== user?.phone) {
                          setPhoneVerified(false);
                        }
                      }}
                      className="block w-full pl-10 pr-3 py-3 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-cream/15 rounded-lg font-sans"
                    />
                  </div>
                  {phone !== user?.phone && (
                    <button
                      type="button"
                      onClick={handleSendPhoneOtp}
                      disabled={sendingPhoneOtp}
                      className="bg-maroon hover:bg-maroon-md text-gold-pale px-4 py-2 font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-lg flex items-center gap-1 shrink-0 active:scale-98 disabled:opacity-50"
                    >
                      {sendingPhoneOtp ? 'Sending...' : 'Send SMS OTP'} <Send size={10} />
                    </button>
                  )}
                </div>

                {phone !== user?.phone && phoneOtpSent && (
                  <div className="animate-slide-up bg-maroon-dk/5 p-4 rounded-xl border border-gold/20">
                    <label className="block text-[9px] font-cinzel uppercase tracking-wider text-maroon mb-1 block">Verify 6-Digit Phone OTP *</label>
                    <input
                      type="text"
                      required
                      value={phoneOtp}
                      onChange={(e) => setPhoneOtp(e.target.value)}
                      placeholder="Enter SMS OTP Code"
                      maxLength={6}
                      className="block w-full px-3 py-2 border border-gold/30 text-center text-sm font-mono tracking-widest text-gray-900 bg-white rounded-lg"
                    />
                  </div>
                )}
              </div>

              {/* Devotee Address Coordinate Block with GPS coordinates capture */}
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500">Shipping & Muhurtham Address</label>
                  <button
                    type="button"
                    onClick={handleDetectLocation}
                    disabled={detectingLocation}
                    className="text-[9px] font-cinzel font-bold text-maroon hover:text-gold uppercase tracking-wider flex items-center gap-1 active:scale-98"
                  >
                    <MapPin size={12} className="text-gold" /> {detectingLocation ? 'Pinpointing GPS...' : 'Capture GPS Coordinates'}
                  </button>
                </div>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 h-4 w-4 text-gold" />
                  <textarea
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter complete shipping address"
                    className="block w-full pl-10 pr-3 py-3 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon sm:text-xs bg-cream/15 rounded-lg font-sans resize-none"
                  />
                </div>
              </div>

              {/* Address Book Manager UI */}
              <div className="space-y-3 pt-4 border-t border-gold/10 text-left">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-cinzel font-bold text-maroon tracking-wider block uppercase">
                    ✦ Address Book Manager
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddAddrForm(!showAddAddrForm)}
                    className="text-[9px] font-cinzel font-bold text-maroon hover:text-gold uppercase tracking-wider flex items-center gap-1 active:scale-98"
                  >
                    + Add New Address
                  </button>
                </div>

                {/* Add New Address Form */}
                {showAddAddrForm && (
                  <div className="bg-cream/45 border border-gold/25 p-4 rounded-xl space-y-3 animate-slide-down">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-0.5">Street Address *</label>
                        <input
                          type="text"
                          required
                          value={newStreet}
                          onChange={(e) => setNewStreet(e.target.value)}
                          placeholder="e.g. 101, Veda Vihar"
                          className="w-full px-2.5 py-1.5 border border-gold/30 bg-white rounded font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-0.5">City *</label>
                        <input
                          type="text"
                          required
                          value={newCity}
                          onChange={(e) => setNewCity(e.target.value)}
                          placeholder="e.g. Hyderabad"
                          className="w-full px-2.5 py-1.5 border border-gold/30 bg-white rounded font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-0.5">State *</label>
                        <input
                          type="text"
                          required
                          value={newState}
                          onChange={(e) => setNewState(e.target.value)}
                          placeholder="e.g. Telangana"
                          className="w-full px-2.5 py-1.5 border border-gold/30 bg-white rounded font-sans"
                        />
                      </div>
                      <div>
                        <label className="block text-[8px] uppercase tracking-wider text-gray-500 mb-0.5">Pincode *</label>
                        <input
                          type="text"
                          required
                          value={newPincode}
                          onChange={(e) => setNewPincode(e.target.value)}
                          placeholder="e.g. 500001"
                          className="w-full px-2.5 py-1.5 border border-gold/30 bg-white rounded font-sans"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end gap-2 pt-1.5">
                      <button
                        type="button"
                        onClick={() => setShowAddAddrForm(false)}
                        className="px-3 py-1.5 border border-gold/30 rounded text-[9px] font-cinzel font-bold text-gray-600 hover:bg-gray-50 uppercase tracking-wider"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleAddAddress}
                        className="px-3 py-1.5 bg-maroon text-gold-pale rounded text-[9px] font-cinzel font-bold hover:bg-maroon-md uppercase tracking-wider"
                      >
                        Save Address
                      </button>
                    </div>
                  </div>
                )}

                {/* Saved Address List Cards */}
                <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                  {addressBook.length === 0 ? (
                    <p className="text-[10px] text-gray-500 font-garamond italic">No saved addresses. Capture location above or click + Add New Address.</p>
                  ) : (
                    addressBook.map((addr: any) => (
                      <div key={addr.id} className="border border-gold/15 bg-cream/10 p-3 rounded-lg flex items-center justify-between gap-4 text-xs">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-semibold text-gray-800 font-sans">{addr.street}</span>
                            {addr.isDefault && (
                              <span className="bg-gold/20 text-maroon font-cinzel text-[8px] font-bold px-1.5 py-0.2 rounded border border-gold/30 uppercase tracking-wider">
                                Default Shipping
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-gray-500 block leading-tight font-sans">
                            {addr.city}, {addr.state} - {addr.pincode}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0 select-none">
                          {!addr.isDefault && (
                            <button
                              type="button"
                              onClick={() => handleSetDefaultAddress(addr.id)}
                              className="text-[9px] font-cinzel font-bold text-maroon hover:text-gold uppercase tracking-wider active:scale-95"
                            >
                              Set Default
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteAddress(addr.id)}
                            className="text-red-500 hover:text-red-700 p-1"
                            title="Delete address"
                          >
                            <X size={13} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Communication Preferences */}
              <div className="space-y-3 pt-4 border-t border-gold/15">
                <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Communication Preferences</label>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-700">
                    <input type="checkbox" checked={commPrefs.sms} onChange={(e) => setCommPrefs({...commPrefs, sms: e.target.checked})} className="accent-maroon h-4 w-4 rounded border-gold/30" /> SMS
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-700">
                    <input type="checkbox" checked={commPrefs.whatsapp} onChange={(e) => setCommPrefs({...commPrefs, whatsapp: e.target.checked})} className="accent-maroon h-4 w-4 rounded border-gold/30" /> WhatsApp
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-xs text-gray-700">
                    <input type="checkbox" checked={commPrefs.email} onChange={(e) => setCommPrefs({...commPrefs, email: e.target.checked})} className="accent-maroon h-4 w-4 rounded border-gold/30" /> Email
                  </label>
                </div>
              </div>

              {/* Secure Password Update panel (requires secure Email OTP Verification) */}
              <div className="space-y-4 pt-4 border-t border-gold/15 bg-maroon-dk/5 p-5 rounded-2xl border border-gold/25">
                <span className="text-[10px] font-cinzel font-bold text-maroon tracking-widest uppercase block border-b border-gold/15 pb-1">
                  ✦ Modify Security Passwords (Requires Email Verification)
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">New Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-gold" />
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Min 8 characters"
                        className="block w-full pl-10 pr-3 py-2 border border-gold/30 text-gray-900 bg-white sm:text-xs rounded-lg font-sans"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Confirm Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-4.5 w-4.5 text-gold" />
                      <input
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Verify password"
                        className="block w-full pl-10 pr-3 py-2 border border-gold/30 text-gray-900 bg-white sm:text-xs rounded-lg font-sans"
                      />
                    </div>
                  </div>
                </div>

                {(newPassword || confirmPassword) && (
                  <div className="space-y-3 pt-3 border-t border-gold/10 animate-slide-up">
                    <label className="block text-[10px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Verify Registered Email OTP *</label>
                    <div className="flex gap-2">
                      <div className="relative flex-grow">
                        <ShieldCheck className="absolute left-3 top-3 h-4.5 w-4.5 text-gold" />
                        <input
                          type="text"
                          value={emailOtp}
                          onChange={(e) => setEmailOtp(e.target.value)}
                          placeholder="6-Digit Email Code"
                          maxLength={6}
                          className="block w-full pl-10 pr-3 py-2 border border-gold/30 text-center text-xs font-mono tracking-widest text-gray-900 bg-white rounded-lg"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleSendEmailOtp}
                        disabled={sendingEmailOtp}
                        className="bg-maroon hover:bg-maroon-md text-gold-pale px-3.5 py-1.5 font-cinzel text-[9px] font-bold uppercase rounded-lg flex items-center gap-1 shrink-0"
                      >
                        {sendingEmailOtp ? 'Sending...' : 'Send Email OTP'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Save Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 py-3.5 px-4 border border-transparent text-xs font-bold font-cinzel uppercase tracking-widest text-gold-pale bg-maroon hover:bg-maroon-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-maroon transition-all shadow-lg rounded-lg disabled:opacity-50 active:scale-98"
              >
                {loading ? 'Saving Profile Coordinates...' : 'Save Profile Changes'} <Key size={14} />
              </button>
            </form>

            {user.role === 'user' && (
              <div className="mt-8 pt-6 border-t-2 border-gold/25 text-left">
                <div className="bg-[#FAF7F2] border border-gold/45 p-6 rounded-2xl shadow-md text-left relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-xl pointer-events-none"></div>
                  <h4 className="font-cinzel text-md font-bold text-maroon uppercase tracking-wider mb-2">
                    🕉️ Apply to become a Registered Acharya (Priest)
                  </h4>
                  <p className="text-xs text-gray-655 font-garamond leading-relaxed mb-4 italic">
                    Are you a Vedic Priest or Acharya? Gurupadukam connects qualified priests directly with devotees for Vedic rituals, pujas, and Gurukulam courses. Submit your specialized certifications, qualifications, and secure your vetted profile in the Acharya Peetam directory.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowApplyModal(true)}
                    className="bg-maroon hover:bg-maroon-md text-gold-pale px-6 py-3 font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-lg shadow-sm transition-all active:scale-98 animate-pulse"
                    style={{ animationDuration: '3s' }}
                  >
                    ✦ Submit Acharya Credentials (Dakshina ₹11)
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === 'mybooks' && (
          <div className="space-y-6 animate-fade-in text-left">
            <div className="border-b border-gold/25 pb-2 flex justify-between items-center">
              <h3 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-wider">
                🕉️ My Bookings & Cohorts
              </h3>
              {fetchingBookings && <span className="text-[10px] text-gold animate-pulse font-mono">Loading sacred logs...</span>}
            </div>

            {/* A. Purohit Priest Bookings */}
            <div className="space-y-4">
              <h4 className="font-cinzel text-[11px] font-bold text-gold uppercase tracking-widest flex items-center gap-1.5 border-b border-gold/15 pb-1">
                ✦ Ceremony Bookings with Purohits
              </h4>
              
              {priestBookings.length === 0 ? (
                <div className="bg-cream/35 border border-gold/15 p-6 rounded-xl text-center text-xs text-gray-500 font-garamond italic">
                  No purohit bookings scheduled yet. Go to <span className="text-maroon font-bold cursor-pointer underline font-sans" onClick={() => navigate('/book-priest')}>Book a Priest</span> to schedule your first puja!
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {priestBookings.map((b) => (
                    <div key={b.id} className="bg-gradient-to-r from-cream via-white to-cream border border-gold/25 p-3.5 rounded-xl shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md hover:border-gold/45">
                      <div className="absolute top-0 right-0 flex items-center gap-1.5 bg-maroon/10 border-b border-l border-gold/20 px-2.5 py-0.5 text-[8px] font-cinzel font-bold uppercase tracking-wider text-maroon">
                        <span>{b.ritual_mode}</span>
                        <span className="w-1 h-1 rounded-full bg-gold"></span>
                        <span className={b.status === 'Pending_Devotee_Agreement' ? 'text-amber-600 animate-pulse font-extrabold' : ''}>
                          {b.status === 'Pending_Devotee_Agreement' ? 'Awaiting Price' :
                           b.status === 'Pending_Acharya_Confirmation' ? 'Pending Confirm' : b.status}
                        </span>
                      </div>
                      <div className="flex gap-3">
                        <img 
                          src={b.purohit_image || 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=80'} 
                          alt={b.purohit_name} 
                          className="w-12 h-12 rounded-full border border-gold/30 object-cover bg-white"
                        />
                        <div className="flex-grow space-y-1">
                          <span className="font-cinzel text-xs font-bold text-maroon-dk block">{b.pooja_type}</span>
                          <span className="text-[10px] text-gray-600 block font-cinzel">Acharya: <strong className="text-maroon">{b.purohit_name}</strong></span>
                          <span className="text-[10px] text-gray-500 block font-sans">Date: {b.booking_date} • Time Slot: {b.time_slot}</span>
                        </div>
                      </div>
                      <div className="mt-3 pt-2.5 border-t border-gold/10 flex flex-col gap-2">
                        {b.status === 'Pending_Devotee_Agreement' ? (
                          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-left w-full bg-gold/5 p-2.5 rounded-lg border border-gold/20">
                            <div className="space-y-0.5 flex-grow">
                              <span className="text-[9px] text-gray-500 font-cinzel uppercase tracking-wider block">Dakshina: ₹{b.fixed_price}</span>
                              <span className="text-[10px] text-gray-700 block font-sans">Pay 25% Advance: <strong className="text-maroon">₹{b.advance_amount}</strong></span>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleAgreeAndPayAdvance(b.id, b.advance_amount)}
                              className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk hover:shadow-[0_0_15px_rgba(201,148,58,0.35)] px-4 py-2 font-cinzel text-[9px] font-bold uppercase tracking-widest rounded-lg shadow active:scale-98 transition-all shrink-0 cursor-pointer"
                            >
                              🪔 Agree & Pay Advance
                            </button>
                          </div>
                        ) : b.status === 'Pending_Acharya_Confirmation' ? (
                          <div className="text-[10px] text-gray-500 font-sans italic w-full text-center py-1 bg-gray-50/50 rounded border border-gray-100">
                            Awaiting Acharya confirmation & price fixing...
                          </div>
                        ) : (
                          <div className="flex justify-between items-center w-full gap-2">
                            {b.fixed_price && (
                              <span className="text-[9px] text-gray-500 font-cinzel">Total Dakshina: ₹{b.fixed_price} (Advance Settled)</span>
                            )}
                            <button
                              type="button"
                              onClick={() => navigate(`/track-order`, { state: { activeTab: 'bookings' } })}
                              className="bg-maroon hover:bg-maroon-md text-gold-pale px-3.5 py-1.5 font-cinzel text-[9px] font-bold uppercase tracking-widest rounded shadow active:scale-98 transition-all flex items-center gap-1 cursor-pointer"
                            >
                              Enter Virtual Mandir Room ✦
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* B. Gurukulam Live Cohorts */}
            <div className="space-y-4 pt-2">
              <h4 className="font-cinzel text-[11px] font-bold text-gold uppercase tracking-widest flex items-center gap-1.5 border-b border-gold/15 pb-1">
                ✦ Gurukulam Cohort Pre-Registrations
              </h4>
              
              {registeredCohorts.length === 0 ? (
                <div className="bg-cream/35 border border-gold/15 p-6 rounded-xl text-center text-xs text-gray-500 font-garamond italic">
                  No Gurukulam classes registered yet. Go to <span className="text-maroon font-bold cursor-pointer underline font-sans" onClick={() => navigate('/gurukulam')}>Gurukulam</span> to pre-register your interest!
                </div>
              ) : (
                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {registeredCohorts.map((c) => (
                    <div key={c.id} className="bg-gradient-to-r from-cream via-white to-cream border border-gold/25 p-3.5 rounded-xl shadow-sm relative overflow-hidden transition-all duration-300 hover:shadow-md hover:border-gold/45 flex items-center gap-3">
                      <img 
                        src={c.image || 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=80'} 
                        alt={c.title} 
                        className="w-12 h-12 rounded-lg border border-gold/30 object-cover bg-white"
                      />
                      <div className="flex-grow space-y-1">
                        <div className="flex justify-between items-start">
                          <span className="font-cinzel text-xs font-bold text-maroon-dk block leading-tight">{c.title}</span>
                          <span className="bg-green-50 text-green-700 border border-green-200 font-cinzel text-[7px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded">
                            Enrolled 🌿
                          </span>
                        </div>
                        <span className="text-[10px] text-gray-600 block font-cinzel">Acharya: <strong className="text-maroon">{c.instructor_name}</strong></span>
                        <span className="text-[9px] text-gray-500 block font-sans">Time: {c.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

      </div>

      {showApplyModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border-2 border-gold/45 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl relative animate-scale-in">
            {/* Top velvet band */}
            <div className="h-1.5 bg-gradient-to-r from-maroon via-gold to-maroon"></div>
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-gray-150 flex justify-between items-center bg-[#FAF8F5]">
              <h3 className="font-cinzel font-bold text-maroon text-sm tracking-wider uppercase">
                {paymentStep ? 'Step 2: Consecrate Dakshina & Submit' : 'Step 1: Acharya Registration Coordinates'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowApplyModal(false);
                  setPaymentStep(false);
                }}
                className="text-gray-450 hover:text-maroon font-sans text-lg font-bold"
              >
                ✕
              </button>
            </div>
            
            <form onSubmit={handleApplyPurohit} className="p-6 space-y-4 text-left">
              {!paymentStep ? (
                <>
                  <p className="text-[11px] text-gray-500 font-garamond italic leading-relaxed">
                    Provide your Vedic ritual specializations, bio coordinates, experience certifications, and government identity metrics to apply for a verified listing in the Acharya Peetam.
                  </p>
                  
                  <div>
                    <label className="block text-[9px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Ritual Specializations *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vedic Homams, Grihapravesham, Vivaha, Astrology"
                      value={specialization}
                      onChange={(e) => setSpecialization(e.target.value)}
                      className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-900 bg-cream/5 rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Standard Dakshina Fee (₹) *</label>
                      <input
                        type="number"
                        required
                        value={fee}
                        onChange={(e) => setFee(Number(e.target.value))}
                        className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-900 bg-cream/5 rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon font-sans"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Identity Verification Type *</label>
                      <select
                        value={govIdType}
                        onChange={(e) => setGovIdType(e.target.value)}
                        className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-900 bg-cream/5 rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                      >
                        <option value="Aadhaar Card">Aadhaar Card</option>
                        <option value="PAN Card">PAN Card</option>
                        <option value="Vedic Peetam License">Vedic Peetam License</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[9px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">ID Document Number *</label>
                      <input
                        type="text"
                        required
                        placeholder="Enter ID number"
                        value={govIdNumber}
                        onChange={(e) => setGovIdNumber(e.target.value)}
                        className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-900 bg-cream/5 rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Vedas Patasala / Credentials *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Tirupati Veda Pathashala certified"
                        value={credentials}
                        onChange={(e) => setCredentials(e.target.value)}
                        className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-900 bg-cream/5 rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-cinzel uppercase tracking-wider text-gray-500 mb-1">Acharya Biography Bio *</label>
                    <textarea
                      rows={3}
                      required
                      placeholder="Share a brief description of your Vedic lineage, training, and spiritual service expertise..."
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-900 bg-cream/5 rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon font-sans resize-none font-semibold"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all"
                  >
                    Proceed to Consecrate Dakshina & Scan UPI QR
                  </button>
                </>
              ) : (
                <>
                  <p className="text-[11px] text-gray-500 font-garamond italic leading-relaxed text-center">
                    To activate your listing request on the Gurupadukam platform, a platform-standard consecration fee (Dakshina) of <strong>₹11.00</strong> is required. Scan the dynamic UPI QR code below and provide the transaction reference ID.
                  </p>
                  
                  {/* Dynamic UPI QR Code Simulator Card */}
                  <div className="bg-[#FAF7F2] border border-gold/30 rounded-xl p-5 flex flex-col items-center justify-center space-y-4">
                    <div className="relative p-3 bg-white border border-gold/45 rounded-lg shadow-sm">
                      <div className="w-40 h-40 flex items-center justify-center bg-gray-50 border border-dashed border-maroon/20 rounded">
                        <div className="text-center space-y-2">
                          <div className="text-[32px]">📿</div>
                          <div className="text-[10px] font-mono font-bold text-gray-405">UPILINK_MOCKQR_11</div>
                          <div className="text-[8px] font-cinzel font-semibold text-gold uppercase tracking-wider">Gurupadukam Consecrate</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-center">
                      <span className="text-[10px] font-cinzel font-bold text-maroon block font-semibold">UPI Address: daks.gurupadukam@ybl</span>
                      <span className="text-[18px] font-mono font-extrabold text-emerald-800 block">₹11.00</span>
                      <span className="text-[8px] text-gray-400 font-sans block mt-1">Transaction description: Acharya Vetting Consecration</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-cinzel uppercase tracking-wider text-gray-500 mb-1 font-semibold">12-Digit UPI Transaction ID / Ref No. *</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 614092683921"
                      maxLength={12}
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      className="block w-full px-3 py-2 border border-gold/30 text-center text-xs font-mono font-bold tracking-widest text-gray-900 bg-cream/5 rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                    />
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setPaymentStep(false)}
                      className="flex-1 py-3 border border-gold/30 hover:border-gold text-maroon font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all"
                    >
                      Back to Coordinates
                    </button>
                    <button
                      type="submit"
                      disabled={submittingApp}
                      className="flex-1 py-3 bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all disabled:opacity-50"
                    >
                      {submittingApp ? 'Submitting Application...' : 'Confirm Payment & Submit ✦'}
                    </button>
                  </div>
                </>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
