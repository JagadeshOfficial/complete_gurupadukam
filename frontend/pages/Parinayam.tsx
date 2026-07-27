import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart, Search, CheckCircle, ShieldAlert, Sparkles, Award, BookOpen, User, Lock, Mail, Phone, Check, X, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../context/AppContext';
import { ImageUploadField } from '../components/ImageUploadField';

interface MatrimonyProfile {
  id: string;
  user_id?: string;
  name: string;
  gender: string;
  dob: string;
  tob?: string;
  pob?: string;
  gothram: string;
  nakshatram: string;
  rasi: string;
  padam?: number;
  education?: string;
  profession?: string;
  income: number;
  loans?: string;
  about?: string;
  photo?: string;
  contact_phone?: string;
  contact_email?: string;
  isOwner?: boolean;
  isPhotoMasked?: boolean;
  connectionStatus?: 'none' | 'pending' | 'approved' | 'declined';
  connectionRequest?: any;
  gunaScore?: number;
  matchPercentage?: number;
  compatibilityLevel?: string;
  compatibilityNotes?: string[];
  is_closed?: boolean;
}

export const Parinayam: React.FC = () => {
  const { user, language } = useAppContext();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<'find' | 'profile' | 'requests'>('find');
  const [profiles, setProfiles] = useState<MatrimonyProfile[]>([]);
  const [matches, setMatches] = useState<MatrimonyProfile[]>([]);
  const [myProfile, setMyProfile] = useState<MatrimonyProfile | null>(null);
  const [requests, setRequests] = useState<{ sent: any[]; received: any[] }>({ sent: [], received: [] });
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Search/Match Form State
  const [searchForm, setSearchForm] = useState({
    gender: 'bride', // searcher gender
    gothram: 'Kashyapa',
    rasi: 'Mesha',
    nakshatram: 'Aswini',
    minIncome: '',
    maxLoans: 'all' // 'all' or 'noLoans'
  });

  // Register Form State
  const [regForm, setRegForm] = useState({
    name: '',
    gender: 'bride',
    dob: '',
    tob: '',
    pob: '',
    gothram: 'Bharadwaja',
    nakshatram: 'Rohini',
    rasi: 'Vrishabha',
    padam: 1,
    education: '',
    profession: '',
    income: '',
    loans: 'None',
    about: '',
    photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
    contact_phone: '',
    contact_email: ''
  });

  const [hasSearched, setHasSearched] = useState(false);

  const rasis = [
    'Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya',
    'Tula', 'Vrishchika', 'Dhanus', 'Makara', 'Kumbha', 'Meena'
  ];

  const nakshatras = [
    'Aswini', 'Bharani', 'Krittika', 'Rohini', 'Mrigasira', 'Ardra',
    'Punarvasu', 'Pushya', 'Aslesha', 'Makha', 'Poorva Phalguni', 'Uttara Phalguni',
    'Hasta', 'Chitra', 'Swati', 'Visakha', 'Anuradha', 'Jyeshta',
    'Moola', 'Poorvashadha', 'Uttarashadha', 'Sravanam', 'Dhanishta', 'Satabhisha',
    'Poorvabhadra', 'Uttarabhadra', 'Revati'
  ];

  const gothrams = [
    'Bharadwaja', 'Kashyapa', 'Srivatsa', 'Harithasa', 'Kaundinya',
    'Atreya', 'Gautama', 'Vashishta', 'Sandilya', 'Viswamitra', 'Kaushika'
  ];

  // Native SEO Tags Update
  useEffect(() => {
    document.title = language === 'te'
      ? "పరిణయం వైదిక వివాహ వేదిక | గురుపాదుకం"
      : "Parinayam Vedic Matrimony | Gurupadukam";

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', language === 'te'
      ? "గురుపాదుకం పరిణయం - సురక్షితమైన, గుప్తీకరించిన ఫోటోలతో కూడిన వైదిక వివాహ అనుబంధ వేదిక. జాతక పొంతన, నక్షత్ర రాశి గోత్రాల ఆధారంగా సంబంధాలను వెతుక్కోండి."
      : "Parinayam Vedic Matrimony: A secure, anonymous, and Guna-compatible matrimony portal. Connect based on Nakshatra, Rasi, Gothram matching, and transparent professional criteria with request-approved safety."
    );
  }, [language]);

  const loadData = async () => {
    setLoading(true);
    try {
      const headers: any = {};
      const token = localStorage.getItem('gp_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      // 1. Fetch public/masked profiles
      const resProfiles = await fetch('/api/parinayam/profiles', { headers });
      if (resProfiles.ok) {
        const data = await resProfiles.ok ? await resProfiles.json() : [];
        setProfiles(data);
      }

      if (token) {
        // 2. Fetch current user profile
        const resMyProfile = await fetch('/api/parinayam/my-profile', { headers });
        if (resMyProfile.ok) {
          const myProf = await resMyProfile.json();
          setMyProfile(myProf);
        }

        // 3. Fetch connections/requests
        const resRequests = await fetch('/api/parinayam/requests', { headers });
        if (resRequests.ok) {
          const reqs = await resRequests.json();
          setRequests(reqs);
        }
      }
    } catch (e) {
      console.error('Error loading Parinayam dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleMatchSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMsg(null);
    try {
      const headers: any = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('gp_token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch('/api/parinayam/match', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          gender: searchForm.gender,
          gothram: searchForm.gothram,
          rasi: searchForm.rasi,
          nakshatram: searchForm.nakshatram,
          minIncome: searchForm.minIncome ? Number(searchForm.minIncome) : undefined,
          maxLoans: searchForm.maxLoans
        })
      });

      if (res.ok) {
        const data = await res.json();
        setMatches(data);
        setHasSearched(true);
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.message || 'Matchmaking calculation failed.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Server connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleProfileRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setMsg({ type: 'error', text: 'You must be logged in to register a matrimonial profile.' });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/parinayam/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        },
        body: JSON.stringify({
          ...regForm,
          income: regForm.income ? Number(regForm.income) : 0
        })
      });

      if (res.ok) {
        setMsg({ type: 'success', text: '✦ Matrimonial profile registered and published successfully! ✦' });
        // Reset form
        setRegForm({
          name: '',
          gender: 'bride',
          dob: '',
          tob: '',
          pob: '',
          gothram: 'Bharadwaja',
          nakshatram: 'Rohini',
          rasi: 'Vrishabha',
          padam: 1,
          education: '',
          profession: '',
          income: '',
          loans: 'None',
          about: '',
          photo: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400',
          contact_phone: '',
          contact_email: ''
        });
        await loadData();
        // Switch tab
        setTimeout(() => setActiveTab('find'), 1500);
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.message || 'Profile registration failed.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Server connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCloseProfile = async () => {
    if (!window.confirm('Are you sure you want to mark your matrimony profile as fulfilled and close it? This will hide your profile from search directories and cancel further calls.')) {
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/parinayam/profiles/close', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        }
      });
      if (res.ok) {
        setMsg({ type: 'success', text: '✦ Your Parinayam matrimony profile has been marked as fulfilled & closed! 💍 ✦' });
        await loadData();
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.message || 'Failed to close profile.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Server connection error.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (toProfileId: string) => {
    if (!user) {
      setMsg({ type: 'error', text: 'You must log in to request connection coordinates.' });
      return;
    }
    if (!myProfile) {
      setMsg({ type: 'error', text: 'You must first create your own matrimonial profile in the "My Profile" tab to send connection requests.' });
      return;
    }
    if (myProfile.is_closed) {
      setMsg({ type: 'error', text: 'Your profile is currently closed. Reopen or create a new profile to request connections.' });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/parinayam/requests', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        },
        body: JSON.stringify({ toProfileId })
      });
      if (res.ok) {
        setMsg({ type: 'success', text: '✦ Connection request sent successfully! ✦' });
        await loadData();
        if (hasSearched) {
          // Refresh matches too
          const mockEvent = { preventDefault: () => {} };
          await handleMatchSearch(mockEvent as any);
        }
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.message || 'Failed to send connection request.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Server connection error.' });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRequest = async (requestId: string, status: 'approved' | 'declined') => {
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/parinayam/requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        setMsg({ type: 'success', text: `✦ Connection request has been successfully ${status}! ✦` });
        await loadData();
      } else {
        const err = await res.json();
        setMsg({ type: 'error', text: err.message || 'Failed to update request.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Server connection error.' });
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(val);
  };

  const pendingReceivedCount = requests.received.filter(r => r.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in bg-[#FCFBF8] font-sans">
      
      {/* Page Header */}
      <div className="text-center mb-10">
        <Heart className="mx-auto text-maroon w-16 h-16 mb-2 fill-maroon animate-pulse" />
        <h1 className="font-cinzel text-4xl md:text-5xl text-maroon font-bold tracking-wide uppercase">
          Parinayam Matrimony
        </h1>
        <p className="font-telugu text-gold text-lg mt-1 font-bold">
          శ్రీ గురుపాదుకం వైదిక వివాహ అనుబంధ వేదిక
        </p>
        <p className="font-garamond text-md text-gray-600 max-w-2xl mx-auto italic mt-2 leading-relaxed">
          Welcome to Parinayam, the secure Vedic matchmaking hub. Align souls based on deep Guna Porutham and horoscope compatibilities. Real names and photos are completely masked until connection approval to ensure total safety and privacy.
        </p>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-gold/30 mb-10 max-w-lg mx-auto uppercase tracking-wider text-[10px] sm:text-xs font-bold font-cinzel">
        <button
          onClick={() => { setActiveTab('find'); setMsg(null); }}
          id="tab-btn-find-matches"
          className={`flex-1 py-3.5 text-center transition-all flex items-center justify-center gap-2 ${activeTab === 'find' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
        >
          <Search size={14} /> Find Matches
        </button>
        <button
          onClick={() => { setActiveTab('profile'); setMsg(null); }}
          id="tab-btn-my-profile"
          className={`flex-1 py-3.5 text-center transition-all flex items-center justify-center gap-2 ${activeTab === 'profile' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
        >
          <User size={14} /> My Profile
        </button>
        {user && (
          <button
            onClick={() => { setActiveTab('requests'); setMsg(null); }}
            id="tab-btn-connections"
            className={`flex-1 py-3.5 text-center transition-all flex items-center justify-center gap-2 relative ${activeTab === 'requests' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
          >
            <Heart size={14} /> Requests
            {pendingReceivedCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-maroon text-gold font-sans text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center shadow-sm">
                {pendingReceivedCount}
              </span>
            )}
          </button>
        )}
      </div>

      {msg && (
        <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-md max-w-3xl mx-auto mb-8 ${
          msg.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {msg.type === 'success' ? <CheckCircle size={20} className="text-emerald-600" /> : <ShieldAlert size={20} className="text-red-600" />}
          <span className="font-cinzel text-xs font-semibold tracking-wide">{msg.text}</span>
        </div>
      )}

      {/* Main Tab Panels */}
      <AnimatePresence mode="wait">
        {activeTab === 'find' ? (
          <motion.div
            key="find"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
          >
            {/* Match Calculator Form (4 Cols) */}
            <div className="lg:col-span-4 bg-[#FAF8F5] border border-gold/30 rounded-2xl p-6 shadow-md text-left space-y-6">
              <div className="border-b border-gold/20 pb-3 flex items-center gap-2">
                <Sparkles size={16} className="text-gold" />
                <h3 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-wider">Horoscope Match Calculator</h3>
              </div>

              <form onSubmit={handleMatchSearch} className="space-y-4 font-sans text-xs">
                <div className="flex flex-col">
                  <label htmlFor="search-gender" className="text-[10px] text-gold font-cinzel uppercase tracking-wider mb-1">Your Identity</label>
                  <select
                    id="search-gender"
                    value={searchForm.gender}
                    onChange={(e) => setSearchForm({ ...searchForm, gender: e.target.value })}
                    className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                  >
                    <option value="bride">I am a Bride seeking Bridegroom</option>
                    <option value="bridegroom">I am a Bridegroom seeking Bride</option>
                  </select>
                </div>

                <div className="flex flex-col">
                  <label htmlFor="search-gothram" className="text-[10px] text-gold font-cinzel uppercase tracking-wider mb-1">Your Gothram</label>
                  <select
                    id="search-gothram"
                    value={searchForm.gothram}
                    onChange={(e) => setSearchForm({ ...searchForm, gothram: e.target.value })}
                    className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                  >
                    {gothrams.map(g => <option key={g} value={g}>{g} Gothram</option>)}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <label htmlFor="search-rasi" className="text-[10px] text-gold font-cinzel uppercase tracking-wider mb-1">Your Rasi</label>
                    <select
                      id="search-rasi"
                      value={searchForm.rasi}
                      onChange={(e) => setSearchForm({ ...searchForm, rasi: e.target.value })}
                      className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                    >
                      {rasis.map(r => <option key={r} value={r}>{r}</option>)}
                    </select>
                  </div>
                  <div className="flex flex-col">
                    <label htmlFor="search-nakshatram" className="text-[10px] text-gold font-cinzel uppercase tracking-wider mb-1">Your Nakshatram</label>
                    <select
                      id="search-nakshatram"
                      value={searchForm.nakshatram}
                      onChange={(e) => setSearchForm({ ...searchForm, nakshatram: e.target.value })}
                      className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                    >
                      {nakshatras.map(n => <option key={n} value={n}>{n}</option>)}
                    </select>
                  </div>
                </div>

                <div className="border-t border-gold/15 pt-4 space-y-4">
                  <div className="border-b border-gold/10 pb-1">
                    <span className="font-cinzel text-[10px] font-bold text-maroon uppercase tracking-widest">Financial Filters</span>
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="search-min-income" className="text-[10px] text-gray-500 mb-1">Minimum Income / Salary (INR / Annum)</label>
                    <input
                      type="number"
                      id="search-min-income"
                      placeholder="e.g. 600000"
                      value={searchForm.minIncome}
                      onChange={(e) => setSearchForm({ ...searchForm, minIncome: e.target.value })}
                      className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label htmlFor="search-loans" className="text-[10px] text-gray-500 mb-1">Existing Loans Filter</label>
                    <select
                      id="search-loans"
                      value={searchForm.maxLoans}
                      onChange={(e) => setSearchForm({ ...searchForm, maxLoans: e.target.value })}
                      className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                    >
                      <option value="all">Show All Profiles (Regardless of Loans)</option>
                      <option value="noLoans">Show Only Debt-Free Profiles (No Active Loans)</option>
                    </select>
                  </div>
                </div>

                <button
                  type="submit"
                  id="btn-find-matches"
                  disabled={loading}
                  className="w-full bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest py-3 rounded-xl shadow-md transition-colors pt-2 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {loading ? 'Analyzing...' : 'Find Compatible Matches ✦'}
                </button>
              </form>
            </div>

            {/* Match Results list (8 Cols) */}
            <div className="lg:col-span-8 space-y-6 text-left">
              <div className="border-b border-gold/20 pb-2 flex items-center justify-between">
                <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest">
                  {hasSearched ? `Compatibility Results (${matches.length})` : 'All Active Matrimony Profiles'}
                </h4>
                <span className="text-[10px] text-gray-500 font-mono">Total Directory: {profiles.length} profiles</span>
              </div>

              {loading ? (
                <div className="text-center py-20">
                  <div className="w-12 h-12 border-4 border-gold border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="mt-4 text-xs font-cinzel text-maroon uppercase tracking-widest animate-pulse">Running Guna Porutham Matcher...</p>
                </div>
              ) : (
                (() => {
                  const displayList = hasSearched ? matches : profiles.filter(p => p.gender === (searchForm.gender === 'bride' ? 'bridegroom' : 'bride'));
                  
                  if (displayList.length === 0) {
                    return (
                      <div className="text-center py-20 bg-[#FAF8F5] border border-dashed border-gold/35 rounded-2xl p-6 italic text-gray-500 font-garamond">
                        No matches found matching your filters. Try widening your salary range or removing the debt-free filter.
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-6">
                      {displayList.map(p => (
                        <div key={p.id} className="bg-[#FAF8F5] border border-gold/30 rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 flex flex-col md:flex-row gap-6 relative overflow-hidden">
                          
                          {/* Left Avatar Column */}
                          <div className="flex flex-col items-center flex-shrink-0 md:w-36 text-center">
                            <div className="w-24 h-24 rounded-full border-2 border-gold/40 shadow-inner bg-cream flex items-center justify-center text-gold relative overflow-hidden mb-3">
                              {p.isPhotoMasked ? (
                                <div className="w-full h-full flex flex-col items-center justify-center bg-maroon/5 backdrop-blur-md">
                                  <Lock size={20} className="text-gold" />
                                  <span className="text-[7px] uppercase tracking-widest font-black mt-1 text-gold">Photo Locked</span>
                                </div>
                              ) : p.photo ? (
                                <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
                              ) : (
                                <User size={36} />
                              )}
                            </div>
                            <span className="text-[10px] font-cinzel font-bold text-gold bg-maroon-dk/10 px-2.5 py-0.5 rounded border border-gold/25 uppercase inline-block">
                              {p.gender === 'bride' ? 'Bride (వధువు)' : 'Groom (వరుడు)'}
                            </span>
                            <span className="text-[9px] text-gray-400 font-mono mt-1 block">Alias ID: {p.id}</span>
                          </div>

                          {/* Center Details Column */}
                          <div className="flex-grow space-y-4 min-w-0">
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-gold/10 pb-2">
                              <div>
                                <h3 className="font-cinzel text-md text-maroon-dk font-bold tracking-wide flex items-center gap-2">
                                  {p.name}
                                  {p.isOwner && (
                                    <span className="text-[9px] bg-emerald-100 text-emerald-800 border border-emerald-300 font-sans font-bold px-2 py-0.5 rounded-full uppercase">Your Profile</span>
                                  )}
                                </h3>
                                <p className="text-[10px] text-gray-500 font-cinzel mt-0.5">
                                  Gothram: <span className="font-bold text-maroon">{p.gothram}</span> | Rasi: <span className="font-bold text-maroon">{p.rasi}</span> | Nakshatram: <span className="font-bold text-maroon">{p.nakshatram}</span> {p.padam && `(Pada ${p.padam})`}
                                </p>
                              </div>
                              
                              {/* Compatibility indicator */}
                              {p.matchPercentage !== undefined && (
                                <div className="flex flex-col items-end shrink-0">
                                  <div className="flex items-center gap-1.5 bg-maroon text-gold px-2.5 py-1 rounded-lg border border-gold/30 shadow-sm">
                                    <Sparkles size={11} className="text-gold fill-gold" />
                                    <span className="font-cinzel text-xs font-bold tracking-wider">{p.gunaScore} / 36 Gunas ({p.matchPercentage}%)</span>
                                  </div>
                                  <span className="text-[8px] font-bold text-gray-500 font-cinzel uppercase mt-0.5">{p.compatibilityLevel}</span>
                                </div>
                              )}
                            </div>

                            {/* Bio & Details Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-[11px] text-gray-700">
                              <p className="sm:col-span-2 text-xs italic font-garamond text-gray-800 leading-relaxed bg-white/60 p-3 rounded-lg border border-gold/10">
                                "{p.about || 'Traditional family values seeker.'}"
                              </p>
                              <div className="flex items-center gap-2 pt-1">
                                <BookOpen size={13} className="text-gold" />
                                <span><strong>Education:</strong> {p.education || 'Graduate'}</span>
                              </div>
                              <div className="flex items-center gap-2 pt-1">
                                <Award size={13} className="text-gold" />
                                <span><strong>Profession:</strong> {p.profession || 'Business/Service'}</span>
                              </div>
                              <div className="flex items-center gap-2 pt-1">
                                <span>💵 <strong>Income:</strong> <span className="font-bold text-green-700">{formatCurrency(p.income)} / annum</span></span>
                              </div>
                              <div className="flex items-center gap-2 pt-1">
                                <span>🚫 <strong>Loans/Liabilities:</strong> <span className={`font-semibold ${p.loans && p.loans.toLowerCase() !== 'none' ? 'text-amber-700' : 'text-emerald-700'}`}>{p.loans || 'None'}</span></span>
                              </div>
                            </div>

                            {/* Compatibility Notes */}
                            {p.compatibilityNotes && p.compatibilityNotes.length > 0 && (
                              <div className="bg-white/60 p-2.5 rounded-lg border border-gold/10 text-[9px] text-gray-600 font-sans space-y-1">
                                <div className="font-cinzel text-[8px] font-bold text-gold uppercase tracking-wider">Porutham Astrology Remarks:</div>
                                <div className="flex flex-wrap gap-2">
                                  {p.compatibilityNotes.map((note, nIdx) => (
                                    <span key={nIdx} className="bg-maroon/5 text-maroon px-2 py-0.5 rounded border border-maroon/10">{note}</span>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Contact Coordinates / Connection Request Box */}
                            <div className="pt-3 border-t border-gold/10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                              <div className="flex items-center gap-3 text-[10px] text-gray-500 font-mono">
                                <span>📅 Born: {p.dob}</span>
                                {p.tob && <span>⏰ Time: {p.tob}</span>}
                              </div>

                              {p.isOwner ? (
                                <span className="text-[10px] font-cinzel font-bold text-maroon italic">This is your own profile listing.</span>
                              ) : p.connectionStatus === 'approved' ? (
                                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-2 flex flex-col sm:flex-row gap-3 text-[10px] text-emerald-800 font-mono items-start sm:items-center w-full sm:w-auto">
                                  <div className="flex items-center gap-1">
                                    <ShieldCheck size={14} className="text-emerald-600" />
                                    <span className="font-cinzel font-bold">Connected Coordinates:</span>
                                  </div>
                                  <div className="flex flex-wrap gap-2">
                                    <span className="flex items-center gap-1"><Phone size={10} /> {p.contact_phone}</span>
                                    <span className="flex items-center gap-1"><Mail size={10} /> {p.contact_email}</span>
                                  </div>
                                </div>
                              ) : p.connectionStatus === 'pending' ? (
                                <button
                                  disabled
                                  className="bg-amber-50 border border-amber-200 text-amber-800 font-cinzel font-bold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-lg flex items-center gap-1.5"
                                >
                                  <span>Pending Approval ⏳</span>
                                </button>
                              ) : p.connectionStatus === 'declined' ? (
                                <button
                                  disabled
                                  className="bg-red-50 border border-red-200 text-red-800 font-cinzel font-bold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-lg"
                                >
                                  <span>Request Declined ❄️</span>
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleSendRequest(p.id)}
                                  id={`btn-request-connect-${p.id}`}
                                  className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk hover:shadow-md font-cinzel font-bold text-[10px] uppercase tracking-wider px-4 py-2 rounded-lg transition-all border border-gold/40 cursor-pointer"
                                >
                                  Request Connection ✉️
                                </button>
                              )}
                            </div>

                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()
              )}
            </div>
          </motion.div>
        ) : activeTab === 'profile' ? (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-4xl mx-auto bg-[#FAF8F5] border border-gold/30 rounded-2xl p-8 shadow-lg text-left"
          >
            {myProfile ? (
              <div className="space-y-6">
                <div className="border-b border-gold/25 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-2">
                    <Heart size={20} className="text-maroon fill-maroon" />
                    <h3 className="font-cinzel text-lg font-black text-maroon uppercase tracking-wider">My Matrimonial Profile</h3>
                  </div>
                  
                  {myProfile.is_closed ? (
                    <span className="text-[10px] bg-gray-200 text-gray-700 font-cinzel font-bold border border-gray-400 px-3 py-1 rounded-full uppercase">Fulfilled & Closed 💍</span>
                  ) : (
                    <button
                      onClick={handleCloseProfile}
                      id="btn-close-profile"
                      className="bg-maroon hover:bg-maroon-md text-gold font-cinzel font-bold text-[10px] uppercase tracking-widest px-4 py-2 rounded-lg shadow-sm border border-gold/30 cursor-pointer"
                    >
                      Fulfill & Close Match 💍
                    </button>
                  )}
                </div>

                <div className="bg-white/60 border border-gold/20 rounded-xl p-6 flex flex-col sm:flex-row gap-6">
                  <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gold/40 bg-maroon flex items-center justify-center text-gold-pale shrink-0 mx-auto sm:mx-0">
                    {myProfile.photo ? <img src={myProfile.photo} alt={myProfile.name} className="w-full h-full object-cover" /> : <User size={36} />}
                  </div>
                  
                  <div className="space-y-3 flex-grow text-center sm:text-left">
                    <div>
                      <h4 className="font-cinzel text-md text-maroon font-bold uppercase">{myProfile.name}</h4>
                      <p className="text-[11px] text-gray-500 font-mono mt-0.5">Profile ID: {myProfile.id} | Gender: {myProfile.gender}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[10px] text-gray-600 bg-white/40 p-3 rounded-lg border border-gold/10 font-sans">
                      <span><strong>Gothram:</strong> {myProfile.gothram}</span>
                      <span><strong>Rasi:</strong> {myProfile.rasi}</span>
                      <span><strong>Nakshatram:</strong> {myProfile.nakshatram}</span>
                      <span><strong>Education:</strong> {myProfile.education}</span>
                      <span><strong>Profession:</strong> {myProfile.profession}</span>
                      <span><strong>Income:</strong> {formatCurrency(myProfile.income)}</span>
                      <span><strong>Loans:</strong> {myProfile.loans}</span>
                      <span><strong>Phone:</strong> {myProfile.contact_phone}</span>
                      <span><strong>Email:</strong> {myProfile.contact_email}</span>
                    </div>

                    <p className="text-xs italic font-garamond text-gray-700 bg-white/30 p-2.5 rounded border border-gold/5">
                      "{myProfile.about || 'Practicing traditional values.'}"
                    </p>
                  </div>
                </div>

                {myProfile.is_closed && (
                  <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-4 rounded-xl text-center text-xs font-cinzel font-semibold">
                    🎉 congratulations on finding your soulmate alignment! Your profile is closed and completely hidden from public searches.
                  </div>
                )}
              </div>
            ) : (
              <div>
                <div className="border-b border-gold/25 pb-4 mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Heart size={20} className="text-maroon fill-maroon" />
                    <h3 className="font-cinzel text-lg font-black text-maroon uppercase tracking-wider">Publish Matrimonial Alliance Profile</h3>
                  </div>
                  <span className="text-[10px] bg-gold/10 text-gold font-cinzel font-bold border border-gold/30 px-3 py-1 rounded-full uppercase">₹11 Registration Fee Waiver</span>
                </div>

                {!user ? (
                  <div className="text-center py-12 bg-white/70 border border-gold/20 rounded-xl p-6 space-y-4">
                    <ShieldAlert size={48} className="mx-auto text-amber-600" />
                    <h4 className="font-cinzel text-md font-bold text-maroon uppercase tracking-wider">Authentication Required</h4>
                    <p className="text-xs text-gray-600 font-sans max-w-sm mx-auto">
                      Please log in to your account to verify your coordinates and post your profile securely on the Gurupadukam Parinayam database.
                    </p>
                    <button
                      onClick={() => navigate('/login')}
                      id="btn-login-redirect"
                      className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-lg shadow-sm transition-colors cursor-pointer"
                    >
                      Log In to Account
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleProfileRegister} className="space-y-6 font-sans text-xs">
                    {/* 1. Personal Credentials */}
                    <div className="space-y-4">
                      <h4 className="font-cinzel text-[10px] font-bold text-gold uppercase tracking-widest border-b border-gold/10 pb-1">1. Personal Identity</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="flex flex-col">
                          <label htmlFor="reg-name" className="text-[10px] text-gray-600 mb-1">Full Name *</label>
                          <input
                            type="text"
                            id="reg-name"
                            required
                            placeholder="e.g. Lakshmi Pranathi Sastry"
                            value={regForm.name}
                            onChange={(e) => setRegForm({ ...regForm, name: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>
                        
                        <div className="flex flex-col">
                          <label htmlFor="reg-gender" className="text-[10px] text-gray-600 mb-1">Gender / Role *</label>
                          <select
                            id="reg-gender"
                            value={regForm.gender}
                            onChange={(e) => setRegForm({ ...regForm, gender: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                          >
                            <option value="bride">Bride (వధువు)</option>
                            <option value="bridegroom">Bridegroom (వరుడు)</option>
                          </select>
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-dob" className="text-[10px] text-gray-600 mb-1">Date of Birth *</label>
                          <input
                            type="date"
                            id="reg-dob"
                            required
                            value={regForm.dob}
                            onChange={(e) => setRegForm({ ...regForm, dob: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col">
                          <label htmlFor="reg-tob" className="text-[10px] text-gray-600 mb-1">Time of Birth (TOB)</label>
                          <input
                            type="text"
                            id="reg-tob"
                            placeholder="e.g. 08:45 AM"
                            value={regForm.tob}
                            onChange={(e) => setRegForm({ ...regForm, tob: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-pob" className="text-[10px] text-gray-600 mb-1">Place of Birth (POB)</label>
                          <input
                            type="text"
                            id="reg-pob"
                            placeholder="e.g. Hyderabad, TS"
                            value={regForm.pob}
                            onChange={(e) => setRegForm({ ...regForm, pob: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 2. Astrological Coordinates */}
                    <div className="space-y-4">
                      <h4 className="font-cinzel text-[10px] font-bold text-gold uppercase tracking-widest border-b border-gold/10 pb-1">2. Vedic Horoscope Coordinates</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                        <div className="flex flex-col">
                          <label htmlFor="reg-gothram" className="text-[10px] text-gray-600 mb-1">Gothram *</label>
                          <select
                            id="reg-gothram"
                            value={regForm.gothram}
                            onChange={(e) => setRegForm({ ...regForm, gothram: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                          >
                            {gothrams.map(g => <option key={g} value={g}>{g}</option>)}
                          </select>
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-rasi" className="text-[10px] text-gray-600 mb-1">Rasi *</label>
                          <select
                            id="reg-rasi"
                            value={regForm.rasi}
                            onChange={(e) => setRegForm({ ...regForm, rasi: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                          >
                            {rasis.map(r => <option key={r} value={r}>{r}</option>)}
                          </select>
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-nakshatram" className="text-[10px] text-gray-600 mb-1">Nakshatram *</label>
                          <select
                            id="reg-nakshatram"
                            value={regForm.nakshatram}
                            onChange={(e) => setRegForm({ ...regForm, nakshatram: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                          >
                            {nakshatras.map(n => <option key={n} value={n}>{n}</option>)}
                          </select>
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-padam" className="text-[10px] text-gray-600 mb-1">Pada</label>
                          <select
                            id="reg-padam"
                            value={regForm.padam}
                            onChange={(e) => setRegForm({ ...regForm, padam: Number(e.target.value) })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold cursor-pointer"
                          >
                            {[1, 2, 3, 4].map(p => <option key={p} value={p}>Pada {p}</option>)}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* 3. Professional & Financial Profiles */}
                    <div className="space-y-4">
                      <h4 className="font-cinzel text-[10px] font-bold text-gold uppercase tracking-widest border-b border-gold/10 pb-1">3. Professional & Financial Status</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col">
                          <label htmlFor="reg-education" className="text-[10px] text-gray-600 mb-1">Education Background</label>
                          <input
                            type="text"
                            id="reg-education"
                            placeholder="e.g. M.Tech in CS"
                            value={regForm.education}
                            onChange={(e) => setRegForm({ ...regForm, education: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-profession" className="text-[10px] text-gray-600 mb-1">Occupation / Profession</label>
                          <input
                            type="text"
                            id="reg-profession"
                            placeholder="e.g. Software Engineer"
                            value={regForm.profession}
                            onChange={(e) => setRegForm({ ...regForm, profession: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col">
                          <label htmlFor="reg-income" className="text-[10px] text-gray-600 mb-1">Annual Income (INR / Annum) *</label>
                          <input
                            type="number"
                            id="reg-income"
                            required
                            placeholder="e.g. 750000"
                            value={regForm.income}
                            onChange={(e) => setRegForm({ ...regForm, income: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-loans" className="text-[10px] text-gray-600 mb-1">Loans, Debts or Financial Liabilities *</label>
                          <input
                            type="text"
                            id="reg-loans"
                            required
                            placeholder="Specify amount/details or enter 'None'"
                            value={regForm.loans}
                            onChange={(e) => setRegForm({ ...regForm, loans: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>
                      </div>
                    </div>

                    {/* 4. Descriptions & Communications */}
                    <div className="space-y-4">
                      <h4 className="font-cinzel text-[10px] font-bold text-gold uppercase tracking-widest border-b border-gold/10 pb-1">4. Contact Information & Photo</h4>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="flex flex-col">
                          <label htmlFor="reg-phone" className="text-[10px] text-gray-600 mb-1">Contact Phone Number * (Only shared upon connection)</label>
                          <input
                            type="text"
                            id="reg-phone"
                            required
                            placeholder="e.g. +91 9988776655"
                            value={regForm.contact_phone}
                            onChange={(e) => setRegForm({ ...regForm, contact_phone: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-email" className="text-[10px] text-gray-600 mb-1">Contact Email Address * (Only shared upon connection)</label>
                          <input
                            type="email"
                            id="reg-email"
                            required
                            placeholder="e.g. pranathi@gmail.com"
                            value={regForm.contact_email}
                            onChange={(e) => setRegForm({ ...regForm, contact_email: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <ImageUploadField
                            label="Profile Photo *"
                            value={regForm.photo || ''}
                            onChange={(val) => setRegForm({ ...regForm, photo: val })}
                            placeholder="Profile image URL / Upload"
                          />
                        </div>

                        <div className="flex flex-col">
                          <label htmlFor="reg-about" className="text-[10px] text-gray-600 mb-1">About Me & Partner Expectations *</label>
                          <textarea
                            id="reg-about"
                            required
                            rows={3}
                            placeholder="Write a brief overview of yourself and what you are looking for..."
                            value={regForm.about}
                            onChange={(e) => setRegForm({ ...regForm, about: e.target.value })}
                            className="bg-white border border-gold/30 rounded-lg px-3 py-2 text-gray-900 focus:outline-none focus:border-gold font-garamond"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t border-gold/10">
                      <button
                        type="submit"
                        id="btn-submit-profile"
                        disabled={loading}
                        className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase px-8 py-3 rounded-xl shadow-md hover:shadow-[0_0_15px_rgba(201,148,58,0.4)] transition-all flex items-center gap-1.5 cursor-pointer"
                      >
                        {loading ? 'Publishing...' : 'Publish Matrimonial Profile ✦'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="requests"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left"
          >
            {/* Incoming Connection Requests */}
            <div className="bg-[#FAF8F5] border border-gold/30 rounded-2xl p-6 shadow-md space-y-6">
              <div className="border-b border-gold/20 pb-3 flex items-center gap-2">
                <Heart size={16} className="text-maroon fill-maroon" />
                <h3 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-wider">Incoming Requests ({requests.received.length})</h3>
              </div>

              {requests.received.length === 0 ? (
                <p className="text-xs italic text-gray-500 font-garamond py-8 text-center">No incoming connection requests received yet.</p>
              ) : (
                <div className="space-y-4">
                  {requests.received.map((req) => (
                    <div key={req.id} className="bg-white border border-gold/20 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-gold/50 transition-all">
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-cinzel font-bold text-maroon text-xs">{req.profile.name}</span>
                          <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            req.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                            req.status === 'declined' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                          }`}>{req.status}</span>
                        </div>
                        <p className="text-[10px] text-gray-500 font-cinzel">
                          Gothram: {req.profile.gothram} | Rasi: {req.profile.rasi} | Nakshatram: {req.profile.nakshatram}
                        </p>
                      </div>

                      {req.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleUpdateRequest(req.id, 'approved')}
                            id={`btn-approve-req-${req.id}`}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-cinzel font-bold text-[9px] uppercase py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Check size={10} /> Approve
                          </button>
                          <button
                            onClick={() => handleUpdateRequest(req.id, 'declined')}
                            id={`btn-decline-req-${req.id}`}
                            className="flex-1 bg-red-600 hover:bg-red-700 text-white font-cinzel font-bold text-[9px] uppercase py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <X size={10} /> Decline
                          </button>
                        </div>
                      )}

                      {req.status === 'approved' && (
                        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2 text-[9px] text-emerald-800 font-mono space-y-1">
                          <div className="font-cinzel font-bold">Approved Coordinates:</div>
                          <div>📞 Phone: {req.profile.contact_phone}</div>
                          <div>✉️ Email: {req.profile.contact_email}</div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Sent Connection Requests */}
            <div className="bg-[#FAF8F5] border border-gold/30 rounded-2xl p-6 shadow-md space-y-6">
              <div className="border-b border-gold/20 pb-3 flex items-center gap-2">
                <Heart size={16} className="text-gold fill-gold" />
                <h3 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-wider">Sent Requests ({requests.sent.length})</h3>
              </div>

              {requests.sent.length === 0 ? (
                <p className="text-xs italic text-gray-500 font-garamond py-8 text-center">No connection requests sent yet.</p>
              ) : (
                <div className="space-y-4">
                  {requests.sent.map((req) => (
                    <div key={req.id} className="bg-white border border-gold/20 rounded-xl p-4 flex flex-col justify-between gap-3 hover:border-gold/50 transition-all">
                      <div className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="font-cinzel font-bold text-maroon text-xs">{req.profile.name}</span>
                          <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            req.status === 'approved' ? 'bg-emerald-100 text-emerald-800' :
                            req.status === 'declined' ? 'bg-red-100 text-red-800' : 'bg-amber-100 text-amber-800'
                          }`}>{req.status === 'approved' ? 'connected' : req.status}</span>
                        </div>
                        <p className="text-[10px] text-gray-500 font-cinzel">
                          Gothram: {req.profile.gothram} | Rasi: {req.profile.rasi} | Nakshatram: {req.profile.nakshatram}
                        </p>
                      </div>

                      {req.status === 'approved' && (
                        <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2 text-[9px] text-emerald-800 font-mono space-y-1">
                          <div className="font-cinzel font-bold">Connected Coordinates:</div>
                          <div>📞 Phone: {req.profile.contact_phone}</div>
                          <div>✉️ Email: {req.profile.contact_email}</div>
                        </div>
                      )}

                      {req.status === 'pending' && (
                        <p className="text-[9px] text-gray-400 italic">Waiting for candidate's approval to unlock coordinates.</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
