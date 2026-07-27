// pages/Home.tsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { JiraBookingCard } from '../components/JiraBookingCard';
import { DevoteeBookingTracker } from '../components/DevoteeBookingTracker';
import { PurohitCalendarModal } from '../components/PurohitCalendarModal';
import { DetailedBookingModal } from '../components/DetailedBookingModal';
import { AdminFestivalTemplateModal } from '../components/AdminFestivalTemplateModal';
import { DYNAMIC_FESTIVAL_TEMPLATES, FestivalTemplate, INITIAL_STORE_BANNER_PROPOSALS, LOGO_URL } from '../constants';
import { getTodayPanchangam, PanchangamData } from '../utils/panchangam';
import { 
  MapPin, Search, Star, ShieldCheck, CheckCircle2, 
  ChevronRight, ChevronLeft, Globe, Award, BookOpen, Clock, HeartHandshake,
  Sparkles, Calendar, ArrowRight, UserCheck, ShoppingBag, Music, Flower2, Heart, Users,
  Check, AlertTriangle, DollarSign, ListChecks, Phone, FileText, Lock, BellRing, UserCheck as UserCheckIcon, Compass, Plus, PackageCheck, Flame, Sun, Truck, Tag, Store, Megaphone
} from 'lucide-react';

export const Home: React.FC = () => {
  const { user, language, t } = useAppContext();
  const navigate = useNavigate();
  const isPurohit = user?.role === 'purohit';
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  // Devotee State
  const [locationName, setLocationName] = useState<string>('Jubilee Hills, Hyderabad');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [estimatorRitual, setEstimatorRitual] = useState<string>('Satyanarayana Swamy Vratam');

  // Dynamic Approved Store Banners State
  const [approvedStoreBanners, setApprovedStoreBanners] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('gp_home_banner_proposals');
      if (saved) {
        const parsed = JSON.parse(saved);
        const approved = parsed.filter((b: any) => b.status === 'approved');
        if (approved.length > 0) return approved;
      }
    } catch (e) {
      console.error(e);
    }
    return INITIAL_STORE_BANNER_PROPOSALS.filter((b: any) => b.status === 'approved');
  });

  // Dynamic Panchangam State (Calculated for Today)
  const [livePanchangam, setLivePanchangam] = useState<PanchangamData>(() => getTodayPanchangam('Hyderabad'));

  useEffect(() => {
    const city = locationName.includes('Bengaluru') ? 'Bengaluru' : locationName.includes('Chennai') ? 'Chennai' : 'Hyderabad';
    setLivePanchangam(getTodayPanchangam(city));

    const intervalId = setInterval(() => {
      setLivePanchangam(getTodayPanchangam(city));
    }, 15000);
    return () => clearInterval(intervalId);
  }, [locationName]);

  // Modals & Dynamic State
  const [showCalendarModal, setShowCalendarModal] = useState<boolean>(false);
  const [showAdminTemplateModal, setShowAdminTemplateModal] = useState<boolean>(false);
  const [selectedBookingModal, setSelectedBookingModal] = useState<any | null>(null);
  const [festivalTemplates, setFestivalTemplates] = useState<FestivalTemplate[]>(DYNAMIC_FESTIVAL_TEMPLATES);

  // Highlights Carousel State
  const [activeHighlightIndex, setActiveHighlightIndex] = useState<number>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveHighlightIndex((prev) => (prev + 1) % DYNAMIC_FESTIVAL_TEMPLATES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  // Express 30-60 Mins Doorstep Acharya State on Homepage
  const [showExpressModalHome, setShowExpressModalHome] = useState(false);
  const [bookedExpressAcharyaHome, setBookedExpressAcharyaHome] = useState<any | null>(null);

  const homeExpressAcharyas = [
    {
      id: 'GPD-EXP-PANDIT-01',
      name: 'Certified Veda Acharya (Rig Veda Scholar)',
      phone: '+91 9949730175',
      role: 'Rig Veda Specialist • 18+ Yrs Exp • 100% Vetted',
      eta: '25 Mins Doorstep ETA',
      rating: 4.9,
      distance: '1.8 km away (Local Express Hub)',
      dakshina: '₹2,500',
      passId: 'GPD-EXP-PASS-8941'
    },
    {
      id: 'GPD-EXP-PANDIT-02',
      name: 'Smartagamas & Business Vastu Expert',
      phone: '+91 9876543210',
      role: 'Agama Specialist • Shop & Office Opening Vastu',
      eta: '40 Mins Doorstep ETA',
      rating: 4.8,
      distance: '3.2 km away (Metropolitan Express Hub)',
      dakshina: '₹2,100',
      passId: 'GPD-EXP-PASS-9021'
    },
    {
      id: 'GPD-EXP-PANDIT-03',
      name: 'Yajur Veda Express Homam Scholar',
      phone: '+91 9440123456',
      role: 'Yajur Veda Priest • Urgent Homam & Puja Specialist',
      eta: '50 Mins Doorstep ETA',
      rating: 4.9,
      distance: '4.5 km away (Regional Express Hub)',
      dakshina: '₹2,800',
      passId: 'GPD-EXP-PASS-1455'
    }
  ];

  // Purohit State
  const [customDakshina, setCustomDakshina] = useState<number>(3500);
  const [samagriIncluded, setSamagriIncluded] = useState<boolean>(true);

  // Policybazaar-Style Hero Slideshow State
  const [activeSlide, setActiveSlide] = useState<number>(0);
  const slides = [
    {
      title: language === 'te' ? "మీ శ్రేయస్సు - మా బాధ్యత" : "VERIFIED ACHARYAS & ORGANIC RITUAL KITS",
      badge: language === 'te' ? "పూర్తి దైవిక సేవలు ఒకే చోట" : "100% VETTED VEDIC PEETHAM",
      text: language === 'te'
        ? "మీరు నిశ్చింతగా ఉండండి! వేద పండితులు, ఆర్గానిక్ పూజా సామాగ్రి, తాజా పూల మాలలు మరియు మంగళ వాయిద్యాలను గురుపాదుకం మీ చేతివేళ్ల వద్దకు అందిస్తుంది."
        : "Stay tension-free! GuruPadukam arranges certified Acharyas, organic samagri kits, fresh garlands, and live Nadaswaram right at your doorstep.",
      image: "https://images.unsplash.com/photo-1609137144813-98285514f08e?q=80&w=1200",
      ctaText: language === 'te' ? "అర్చకులను ఎంచుకోండి 🕉️" : "Book Verified Acharya 🕉️",
      link: "/vaidika-purohita-peetham"
    },
    {
      title: language === 'te' ? "నిత్య పూజా సామాగ్రి & మంగళ వాయిద్యాలు" : "DAILY POOJA SAMAGRI & ORGANIC FLOWERS",
      badge: language === 'te' ? "నేరుగా స్టోర్ నుండి సరఫరా" : "NITYA ARCHANA SUBSCRIPTIONS",
      text: language === 'te'
        ? "మా అప్లికేషన్ ద్వారా నేరుగా రోజువారీ పూజా సామాగ్రి మరియు తాజా తులసి పూల మాలలను ఆర్డర్ చేయండి."
        : "Subscribe to fresh daily Tulasi & Lotus garlands, hand-ground Pasupu-Kumkum kits, and authentic puja samagri with instant delivery.",
      image: "https://images.unsplash.com/photo-1596436889106-be35e843f974?q=80&w=1200",
      ctaText: language === 'te' ? "సామాగ్రి ఆర్డర్ చేయండి" : "Order Daily Samagri & Flowers",
      link: "/marketplace"
    },
    {
      title: language === 'te' ? "అత్యవసర అర్చక సేవ & 24/7 సాయం" : "5-HOUR EMERGENCY ACHARYA HANDOVER",
      badge: language === 'te' ? "ప్రాంతీయ నెట్‌వర్క్ హామీ" : "ZERO-CANCEL RITUAL GUARANTEE",
      text: language === 'te'
        ? "అర్చకులకు అత్యవసర పని పడినా, 5 గంటల ముందు స్థానిక పండితులు లేదా అడ్మిన్లు పూజను ఏ లోటు లేకుండా పూర్తి చేస్తారు."
        : "If an assigned priest encounters an emergency, nearby regional Acharyas step in automatically so your ritual proceeds without fail.",
      image: "https://images.unsplash.com/photo-1608976478546-d8f99e3a6a9d?q=80&w=1200",
      ctaText: language === 'te' ? "పాదుకా AI ని అడగండి" : "Ask Paduka AI Assistant",
      link: "/paduka-ai"
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  // Dynamic Active Booking Detection
  const [activeBooking, setActiveBooking] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('gp_active_booking');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return { bookingId: 'GP-2026-8941', otpCode: '8941' };
  });

  // Sacred Services Quick Action Cards (User Uploaded Exact Assets)
  const quickServices = [
    { 
      id: 'need-purohit', 
      title: language === 'te' ? 'అర్చకులు కావాలా?' : 'Need a Purohit?', 
      subtitle: language === 'te' ? 'ఉత్తమ పండితుల ఎంపిక' : '100% Vetted Vedic Acharyas', 
      badge: 'VERIFIED ACHARYAS',
      icon: BookOpen, 
      image: '/images/card_purohit.svg',
      link: '/vaidika-purohita-peetham'
    },
    { 
      id: 'track-samagri', 
      title: activeBooking ? `Track Order #${activeBooking.bookingId || 'GP-2026-8941'}` : (language === 'te' ? 'సామాగ్రి ట్రాకింగ్' : 'Track Booking & OTP'), 
      subtitle: activeBooking ? `Live OTP: ${activeBooking.samagriOrder?.otpCode || activeBooking.otpCode || '8941'} • Delivery Pass` : (language === 'te' ? 'ఆర్డర్లు లేవు • పూజను బుక్ చేయండి' : 'No Active Orders Currently • Book Puja / Samagri'), 
      badge: activeBooking ? 'LIVE ORDER ACTIVE' : 'NO ACTIVE ORDERS',
      icon: Compass, 
      image: '/images/card_roadmap.svg',
      link: '/track-order'
    },
    { 
      id: 'pooja-samagri', 
      title: language === 'te' ? 'పూజా సామాగ్రి' : 'Daily Pooja Samagri', 
      subtitle: language === 'te' ? 'ఆర్గానిక్ భండార్' : 'Fresh Flowers & Pure Kits', 
      badge: '100% PURE KITS',
      icon: Flower2, 
      image: '/images/card_poojathali.svg',
      link: '/marketplace'
    },
    { 
      id: 'nadaswaram', 
      title: language === 'te' ? 'మంగళ వాయిద్యాలు' : 'Nadaswaram Troupe', 
      subtitle: language === 'te' ? 'వేద సంగీతం' : 'Traditional Vedic Musicians', 
      badge: 'VEDIC MUSIC',
      icon: Music, 
      image: '/images/card_nadaswaram.svg',
      link: '/marketplace?cat=music'
    },
  ];

  // Daily Pooja Samagri Subscription Items
  const dailySamagriKits = [
    {
      id: 'kit-1',
      title: 'Fresh Daily Tulasi & Marigold Garland Pack',
      price: 199,
      unit: 'Daily Morning Delivery',
      image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80',
      badge: 'FRESH DAILY',
      desc: 'Organic fresh Lotus, Marigold garlands & Tulasi leaves harvested daily at 5:30 AM.'
    },
    {
      id: 'kit-2',
      title: 'Hand-Ground Pasupu-Kumkum & Vibhuti Pack',
      price: 149,
      unit: '250g Pure Herbal Box',
      image: 'https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?auto=format&fit=crop&w=800&q=80',
      badge: '100% ORGANIC',
      desc: 'Authentic Kasturi Pasupu, Kashi Sindoor, Sandalwood Gandham & Sacred Vibhuti.'
    },
    {
      id: 'kit-3',
      title: 'Nitya Archana Complete Pooja Samagri Kit',
      price: 499,
      unit: 'Complete 7-Item Pack',
      image: 'https://images.unsplash.com/photo-1545652985-5edd365b12eb?auto=format&fit=crop&w=800&q=80',
      badge: 'MUST HAVE',
      desc: 'Pure Cow Ghee, Camphor (Karpuram), Handspun Janeu, Agarbatti & Coconuts.'
    }
  ];

  /* ---------------- PUROHIT HOME VIEW ---------------- */
  if (isPurohit) {
    return (
      <div className="bg-[#FAF4EE] min-h-screen text-[#1F1815] font-sans pt-28 pb-20 selection:bg-[#5C0A20] selection:text-white text-left">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          
          {/* Welcome Banner */}
          <div className="bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-8 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#5C0A20] text-[#E8C27A] text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full">
                  ACHARYA COMMAND DESK
                </span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono font-bold uppercase px-3 py-1 rounded-full border border-emerald-300">
                  ✦ Active Location: Hyderabad Hub
                </span>
              </div>
              <h1 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-[#5C0A20]">
                Hari Om, {user?.name || 'Acharya Pt. Veda Narayana'}!
              </h1>
              <p className="text-xs text-[#1F1815]/70 max-w-xl font-garamond italic text-base">
                "Stay focused on sacred mantra recitation, GuruPadukam brings verified consecration bookings directly to your Peetham desk!"
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCalendarModal(true)}
                className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs px-5 py-3 rounded-2xl shadow border border-[#C9943A]/40 flex items-center gap-2 cursor-pointer"
              >
                <Calendar size={16} /> Open Acharya Ritual Calendar ✦
              </button>
              <div className="hidden sm:flex items-center gap-4 bg-[#FAF6F0] border border-[#C9943A]/30 p-4 rounded-2xl">
                <div>
                  <span className="text-[10px] text-[#5C0A20] uppercase font-mono block">Direct Dakshina Payout</span>
                  <span className="text-xl font-bold text-[#5C0A20]">On-Site Cash / UPI</span>
                </div>
                <div className="h-8 w-px bg-[#C9943A]/30"></div>
                <div>
                  <span className="text-[10px] text-[#5C0A20] uppercase font-mono block">Acharya Rating</span>
                  <span className="text-base font-bold text-amber-600 flex items-center gap-1">4.9 ⭐</span>
                </div>
              </div>
            </div>
          </div>

          {/* Assigned Ritual Cards (Jira Style for Acharya) */}
          <div className="space-y-4">
            <h2 className="font-cinzel text-lg font-bold text-[#5C0A20]">Today's Assigned Ritual Consecration Passes</h2>
            <JiraBookingCard />
          </div>

          {/* Fee & Samagri Configuration Desk */}
          <div className="bg-white border border-[#E8DCC4] rounded-3xl p-6 sm:p-8 space-y-6 shadow-sm">
            <h2 className="font-cinzel text-lg font-bold text-[#5C0A20]">Configure Standard Dakshina & Samagri Requirements</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
              <div>
                <label className="text-[10px] font-mono text-[#5C0A20] uppercase block mb-1.5">Standard Dakshina Fee (₹)</label>
                <input
                  type="number"
                  value={customDakshina}
                  onChange={(e) => setCustomDakshina(Number(e.target.value))}
                  className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-3 text-[#1F1815] font-bold outline-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-[#5C0A20] uppercase block mb-1.5">Samagri Kit Handling</label>
                <button
                  onClick={() => setSamagriIncluded(!samagriIncluded)}
                  className={`w-full p-3 rounded-xl border text-left font-bold transition-all ${
                    samagriIncluded 
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-900' 
                      : 'bg-[#FAF6F0] border-[#E8DCC4] text-[#1F1815]'
                  }`}
                >
                  {samagriIncluded ? '✓ Platform Pre-packed Samagri Kit' : 'Devotee Brings Samagri'}
                </button>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => alert('Acharya Dakshina preferences updated successfully!')}
                  className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold py-3 rounded-xl shadow cursor-pointer uppercase tracking-wider"
                >
                  Save Acharya Profile Desk
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    );
  }

  /* ---------------- DEVOTEE / GUEST HOME VIEW ---------------- */
  return (
    <div className="bg-[#FAF4EE] min-h-screen text-[#1F1815] font-sans pt-28 pb-20 selection:bg-[#5C0A20] selection:text-white text-left">
      
      {/* 1. Today's Live Panchangam Ticker (Dynamic Real-Time Astronomical Data) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-8">
        <div className="bg-gradient-to-r from-[#380311] via-[#5C0A20] to-[#380311] rounded-2xl p-4 sm:p-5 text-white border border-[#C9943A]/40 shadow-xl flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#C9943A]/20 border border-[#C9943A]/40 flex items-center justify-center text-[#E8C27A] shrink-0 shadow-inner">
              <Sun size={20} className="animate-spin-slow text-[#E8C27A]" />
            </div>
            <div className="text-left">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-[10px] font-mono font-bold text-[#E8C27A] uppercase tracking-widest flex items-center gap-1">
                  <Sparkles size={11} className="text-[#E8C27A]" /> LIVE VEDIC PANCHANGAM
                </span>
                <span className="bg-[#C9943A]/20 text-[#E8C27A] text-[9px] font-mono px-2 py-0.5 rounded border border-[#C9943A]/40 font-bold uppercase tracking-wider">
                  {livePanchangam.formattedDateStr} • {livePanchangam.masam.en.toUpperCase()}
                </span>
                <span className="bg-white/10 text-amber-200 text-[9px] font-mono px-2 py-0.5 rounded border border-white/20 font-semibold flex items-center gap-1">
                  <MapPin size={10} className="text-[#E8C27A]" /> {locationName}
                </span>
              </div>
              <h2 className="font-cinzel text-sm sm:text-base font-bold text-[#E8C27A] mt-0.5">
                Tithi: {livePanchangam.tithi.en} • Nakshatram: {livePanchangam.nakshatram.en}
              </h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs font-mono">
            <div className="bg-black/40 border border-[#C9943A]/30 px-3 py-1.5 rounded-xl shadow-inner">
              <span className="text-emerald-400 font-bold">Abhijit Muhurtham:</span> {livePanchangam.abhijitMuhurtham}
            </div>
            <div className="bg-black/40 border border-[#C9943A]/30 px-3 py-1.5 rounded-xl shadow-inner">
              <span className="text-rose-300 font-bold">Rahu Kalam:</span> {livePanchangam.rahukalam}
            </div>
            <Link
              to="/vaidika-purohita-peetham"
              className="bg-[#C9943A] hover:bg-[#E8C27A] text-[#380311] font-cinzel font-bold text-[10px] uppercase tracking-wider px-4 py-2 rounded-xl shadow-md cursor-pointer transition-all hover:scale-105"
            >
              Book Muhurtham Purohit ✦
            </Link>
            {isAdmin && (
              <button
                onClick={() => setShowAdminTemplateModal(true)}
                className="bg-black/40 hover:bg-black/60 text-[#E8C27A] font-cinzel font-bold text-[10px] uppercase px-3 py-2 rounded-xl border border-[#C9943A]/40 flex items-center gap-1 cursor-pointer"
              >
                <Plus size={12} /> Banners
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 3. Sacred Portal Command Hub (5 Key Action Pillars) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8DCC4] pb-3 mb-6 text-left">
          <div>
            <span className="font-cinzel text-xs text-[#5C0A20] uppercase tracking-[0.25em] font-bold block">
              ✦ SACRED PORTALS & QUICK SERVICES HUB ✦
            </span>
            <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#5C0A20] mt-0.5">
              Explore All Vaidika Services, Instant Bookings & Pure Sourcing
            </h2>
          </div>
          <span className="text-xs text-[#5C0A20]/80 font-mono font-bold bg-[#C9943A]/10 border border-[#C9943A]/30 px-3 py-1.5 rounded-full">
            ● 100% Certified Lineage & Doorstep Delivery
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {quickServices.map((srv) => {
            const Icon = srv.icon;
            const isExternal = srv.link.startsWith('http');
            
            const Content = (
              <div className="group bg-white border-2 border-[#C9943A]/30 hover:border-[#C9943A] rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between h-full text-left">
                {/* High-Resolution Visual Header */}
                <div className={`relative h-28 overflow-hidden ${srv.image === LOGO_URL ? 'bg-gradient-to-br from-[#380311] via-[#5C0A20] to-[#380311] flex items-center justify-center' : 'bg-black'}`}>
                  <img
                    src={srv.image}
                    alt={srv.title}
                    className={srv.image === LOGO_URL ? "w-16 h-16 object-contain rounded-full border-2 border-[#C9943A] bg-[#FAF4EE] p-1 shadow-md group-hover:scale-110 transition-transform duration-500 z-10" : "w-full h-full object-cover opacity-85 group-hover:scale-110 transition-transform duration-500"}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                  
                  {/* Floating Gold Emblem Icon Overlay */}
                  <div className="absolute bottom-2.5 left-3 w-10 h-10 rounded-xl bg-gradient-to-br from-[#5C0A20] via-[#7A1228] to-[#380311] text-[#E8C27A] flex items-center justify-center border border-[#C9943A] shadow-md group-hover:scale-110 transition-transform">
                    <Icon size={20} />
                  </div>

                  <span className="absolute top-2.5 right-2.5 bg-[#5C0A20] text-[#E8C27A] border border-[#C9943A] text-[8px] font-mono font-extrabold px-2.5 py-0.5 rounded-full uppercase shadow">
                    {srv.badge}
                  </span>
                </div>

                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-cinzel text-sm font-bold text-[#5C0A20] group-hover:text-[#C9943A] transition-colors leading-tight">
                      {srv.title}
                    </h3>
                    <p className="text-[11px] text-gray-600 font-garamond font-medium mt-1 leading-normal">
                      {srv.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-cinzel font-bold tracking-wider uppercase text-[#5C0A20] group-hover:text-[#C9943A] pt-2 border-t border-[#E8DCC4]">
                    <span>Explore Now</span>
                    <ChevronRight size={13} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </div>
            );

            return isExternal ? (
              <a key={srv.id} href={srv.link} target="_blank" rel="noopener noreferrer">
                {Content}
              </a>
            ) : (
              <Link key={srv.id} to={srv.link}>
                {Content}
              </Link>
            );
          })}
        </div>
      </div>

      {/* MODERN BENTO GRID SHOWCASE (HOSTINGER/VERCEL/FRAMER STYLE ADAPTED FOR GURUPADUKAM) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-16 font-sans">
        
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E8DCC4] pb-3 mb-8 text-left">
          <div>
            <span className="font-cinzel text-xs text-[#5C0A20] uppercase tracking-[0.25em] font-bold block">
              ✦ DIGITAL VEDIC PLATFORM SPOTLIGHT ✦
            </span>
            <h2 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-[#5C0A20] mt-0.5">
              Next-Gen AI & Tension-Free Dharmik Ecosystem
            </h2>
          </div>
          <span className="text-xs text-[#5C0A20] font-mono font-bold bg-[#C9943A]/15 border border-[#C9943A]/40 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 self-start sm:self-auto">
            <Sparkles size={14} className="text-[#C9943A] animate-spin-slow" /> 100% Tension-Free Guaranteed
          </span>
        </div>

        {/* Bento Grid Layout (Row 1: Full-Width Spotlight Card, Row 2: Dual Grid Cards, Row 3: Dual Grid Cards) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">

          {/* BENTO CARD 1: TOP WIDE FEATURE BANNER (PADUKA AI GURU) */}
          <div className="md:col-span-12 bg-gradient-to-r from-[#FAF4EE] via-[#FFF8EE] to-[#F7EEDC] border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 group hover:border-[#C9943A] transition-all duration-500 text-left">
            <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#C9943A]/15 to-transparent rounded-full blur-3xl pointer-events-none"></div>
            
            {/* Left Content Column */}
            <div className="space-y-4 max-w-xl z-10">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="bg-[#5C0A20] text-[#E8C27A] border border-[#C9943A] font-mono text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider shadow-sm flex items-center gap-1">
                  <Sparkles size={12} className="text-[#E8C27A]" /> PADUKA AI SHASTRA ENGINE
                </span>
                <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                  ● Live 24/7 Voice & Chat
                </span>
              </div>

              <h3 className="font-cinzel text-2xl sm:text-3xl font-extrabold text-[#5C0A20] leading-tight">
                Get your ritual guidance & Muhurtham live – in seconds
              </h3>

              <p className="font-garamond text-sm sm:text-base text-gray-700 leading-relaxed font-medium">
                Simply speak or type your ritual requirements in Telugu, Hindi, or English. Paduka AI cross-references sacred shastras, generates your consecration pass, syncs directly with Google Calendar / Gmail, and dispatches instant WhatsApp notifications.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-3">
                <Link
                  to="/paduka-ai"
                  className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs uppercase tracking-widest px-6 py-3.5 rounded-2xl shadow-lg hover:shadow-xl transition-all border border-[#C9943A] flex items-center gap-2 group/btn cursor-pointer"
                >
                  <span>Try Paduka AI Guru ✦</span>
                  <ArrowRight size={15} className="group-hover/btn:translate-x-1 transition-transform" />
                </Link>
                <span className="text-xs font-mono text-gray-500">
                  🎙️ Voice Search & WhatsApp Sync Supported
                </span>
              </div>
            </div>

            {/* Right Mockup Graphic Column (Floating Glassmorphism UI Card) */}
            <div className="w-full md:w-auto shrink-0 z-10">
              <div className="bg-white/95 backdrop-blur-md border-2 border-[#C9943A]/40 rounded-2xl p-5 shadow-2xl space-y-3 max-w-sm transform group-hover:scale-102 transition-transform duration-500">
                <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-2.5">
                  <div className="flex items-center gap-2">
                    <img src={LOGO_URL} alt="Logo" className="w-7 h-7 rounded-full border border-[#C9943A]" />
                    <span className="font-cinzel text-xs font-bold text-[#5C0A20]">Paduka AI Guru</span>
                  </div>
                  <span className="bg-emerald-500 text-white text-[9px] font-mono font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping"></span> ONLINE
                  </span>
                </div>

                <div className="bg-[#FAF4EE] border border-[#C9943A]/20 p-3 rounded-xl space-y-1.5 text-xs text-left">
                  <div className="text-[10px] text-gray-500 font-mono flex items-center justify-between">
                    <span>📜 Active Pass: GPD-HYD-88492</span>
                    <span className="text-emerald-700 font-bold">✓ CONFIRMED</span>
                  </div>
                  <p className="font-bold text-[#5C0A20]">Shravana Purnima Satyanarayana Vratam</p>
                  <div className="flex items-center justify-between text-[11px] font-mono text-gray-700 border-t border-[#C9943A]/20 pt-1.5">
                    <span>Platform Fee: ₹29 + GST</span>
                    <span className="text-blue-700 font-bold">📅 Google Sync</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[10px] font-mono text-gray-600 flex-wrap">
                  <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-1 rounded-lg">📲 WhatsApp Sent</span>
                  <span className="bg-amber-50 text-amber-800 border border-amber-200 px-2 py-1 rounded-lg">🎙️ Telugu / English</span>
                </div>
              </div>
            </div>
          </div>

          {/* BENTO CARD 2: MIDDLE LEFT (VAIDIKA PUROHITA PEETHAM & JIRA TRACKING) */}
          <div className="md:col-span-6 bg-gradient-to-b from-[#FAF4EE] to-[#F5EAD8] border-2 border-[#C9943A]/30 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col justify-between group hover:border-[#C9943A] transition-all duration-500 text-left space-y-6">
            <div className="space-y-3 z-10">
              <span className="bg-[#C9943A]/20 text-[#5C0A20] border border-[#C9943A]/40 font-mono text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
                🕉️ VAIDIKA PUROHITA PEETHAM
              </span>

              <h3 className="font-cinzel text-xl sm:text-2xl font-extrabold text-[#5C0A20]">
                Book vetted Acharyas with step-by-step milestone tracking
              </h3>

              <p className="font-garamond text-xs sm:text-sm text-gray-700 leading-relaxed font-medium">
                Devotees lock bookings with a flat ₹29 + GST platform fee. Acharyas verify details, finalize Muhurtham & Dakshina, and track every ritual step transparently.
              </p>
            </div>

            {/* Floating Card Mockup */}
            <div className="z-10 space-y-4">
              <div className="bg-white border border-[#C9943A]/30 rounded-2xl p-4 shadow-lg space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#5C0A20]">🎫 Pass ID: GPD-HYD-88492</span>
                  <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded-full">₹29 Fee Paid</span>
                </div>
                <div className="text-gray-800 font-bold">Acharya: Pt. Veda Narayana Sastri (4.9 ★)</div>
                <div className="text-[#5C0A20] text-[11px] font-mono">Muhurtham: Shravana Purnima • 07:30 AM</div>
              </div>

              <Link
                to="/vaidika-purohita-peetham"
                className="bg-white hover:bg-[#FAF4EE] text-[#5C0A20] font-cinzel font-bold text-xs uppercase tracking-widest px-5 py-3 rounded-2xl border border-[#C9943A] shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2 group/b2 cursor-pointer"
              >
                <span>Book Verified Acharya</span>
                <ArrowRight size={14} className="group-hover/b2:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* BENTO CARD 3: MIDDLE RIGHT (MULTI-STORE SOURCED MARKETPLACE) */}
          <div className="md:col-span-6 bg-gradient-to-b from-[#FFFDF9] to-[#FAF4EE] border-2 border-[#C9943A]/30 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col justify-between group hover:border-[#C9943A] transition-all duration-500 text-left space-y-6">
            <div className="space-y-3 z-10">
              <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
                🏬 MULTI-STORE SOURCED MARKETPLACE
              </span>

              <h3 className="font-cinzel text-xl sm:text-2xl font-extrabold text-[#5C0A20]">
                Consolidate samagri, fresh flowers & Nadaswaram in one cart
              </h3>

              <p className="font-garamond text-xs sm:text-sm text-gray-700 leading-relaxed font-medium">
                Order from multiple local stores simultaneously (Puja Bhandar, Flower Mart, Fruit Depot). Our smart logistics engine routes distance collection cleanly with 5% platform fee transparency.
              </p>
            </div>

            {/* Multi-Store Chips Mockup */}
            <div className="z-10 space-y-4">
              <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                <div className="bg-white border border-[#C9943A]/30 p-2 rounded-xl shadow-xs">
                  <span className="block font-bold text-[#5C0A20]">📦 Puja Bhandar</span>
                  <span className="text-gray-500 text-[9px]">Samagri Kits</span>
                </div>
                <div className="bg-white border border-[#C9943A]/30 p-2 rounded-xl shadow-xs">
                  <span className="block font-bold text-[#5C0A20]">🌸 Flower Mart</span>
                  <span className="text-gray-500 text-[9px]">Fresh Garlands</span>
                </div>
                <div className="bg-white border border-[#C9943A]/30 p-2 rounded-xl shadow-xs">
                  <span className="block font-bold text-[#5C0A20]">🍎 Fruit Depot</span>
                  <span className="text-gray-500 text-[9px]">Prasadam Fruits</span>
                </div>
              </div>

              <Link
                to="/marketplace"
                className="bg-white hover:bg-[#FAF4EE] text-[#5C0A20] font-cinzel font-bold text-xs uppercase tracking-widest px-5 py-3 rounded-2xl border border-[#C9943A] shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2 group/b3 cursor-pointer"
              >
                <span>Explore Sourced Stores</span>
                <ArrowRight size={14} className="group-hover/b3:translate-x-1 transition-transform" />
              </Link>
            </div>
          </div>

          {/* BENTO CARD 5: BOTTOM RIGHT (SATSANG & COMMUNITY) - STRETCHED TO FULL-WIDTH */}
          <div className="md:col-span-12 bg-gradient-to-r from-white via-[#FFFDF9] to-[#FAF4EE] border-2 border-[#C9943A]/30 rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 group hover:border-[#C9943A] transition-all duration-500 text-left">
            <div className="space-y-3 z-10 max-w-3xl">
              <span className="bg-green-100 text-green-900 border border-green-300 font-mono text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider inline-block">
                📲 SATSANG & DEVOTEE PEETHAM
              </span>

              <h3 className="font-cinzel text-xl sm:text-2xl font-extrabold text-[#5C0A20]">
                Join our 12,500+ Devotee WhatsApp Peetham Community
              </h3>

              <p className="font-garamond text-xs sm:text-sm text-gray-700 leading-relaxed font-medium">
                Receive daily morning Panchangam alerts, festival muhurthams, direct Q&A with revered Vedic scholars, and spiritual updates delivered straight to your WhatsApp.
              </p>
            </div>

            <div className="z-10 space-y-4 shrink-0 flex flex-col items-start md:items-end">
              <div className="flex items-center gap-3 text-xs font-mono text-gray-700">
                <span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl font-bold flex items-center gap-1">
                  <CheckCircle2 size={13} /> 12,500+ Devotees Connected
                </span>
              </div>

              <a
                href="https://wa.me/919949730175?text=Namaskaram%20GuruPadukam!%20I%20want%20to%20join%20the%20Devotee%20Satsang%20WhatsApp%20Peetham."
                target="_blank"
                rel="noopener noreferrer"
                className="bg-green-700 hover:bg-green-800 text-white font-cinzel font-bold text-xs uppercase tracking-widest px-5 py-3 rounded-2xl shadow-md hover:shadow-lg transition-all inline-flex items-center gap-2 group/b5 cursor-pointer"
              >
                <span>Join WhatsApp Peetham 📲</span>
                <ArrowRight size={14} className="group-hover/b5:translate-x-1 transition-transform" />
              </a>
            </div>
          </div>

        </div>
      </div>

      {/* HOMEPAGE REDESIGNED DUAL POWERFUL TOOL WIDGETS (IMAGE 2 STYLE) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* TOOL 1: ⚡ FIND PUROHITS IN MINUTES (HIGH CONTRAST CREAM & GOLD REDESIGN - IMAGE 3 FIX) */}
          <div className="lg:col-span-7 bg-[#FAF4EE] border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-7 shadow-xl space-y-5 text-left flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8DCC4] pb-3">
                <div className="flex items-center gap-2">
                  <span className="bg-[#5C0A20] text-[#E8C27A] font-cinzel text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full flex items-center gap-1 shadow-xs">
                    ⚡ EXPRESS DOORSTEP DISPATCH
                  </span>
                  <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                    ● LIVE NEARBY ACHARYAS
                  </span>
                </div>
                <button
                  onClick={() => setShowExpressModalHome(true)}
                  className="text-[11px] font-cinzel font-bold text-[#5C0A20] hover:text-[#C9943A] underline cursor-pointer"
                >
                  View All Live Acharyas ➔
                </button>
              </div>

              <div>
                <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#5C0A20]">
                  Find & Book Verified Purohits in Minutes (30–60 Mins Arrival)
                </h2>
                <p className="font-garamond text-gray-700 text-xs sm:text-sm mt-0.5">
                  Urgent Shop Pooja, Office Opening, or Sudden Ceremony? Book verified Acharyas on-demand right here from the homepage!
                </p>
              </div>

              {/* High-Contrast Live Acharya Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                {homeExpressAcharyas.map(ach => (
                  <div key={ach.id} className="bg-white border-2 border-[#C9943A]/30 rounded-2xl p-3.5 space-y-2 hover:border-[#5C0A20] transition-all shadow-xs flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[9px] font-bold text-[#5C0A20] bg-[#FAF6F0] px-1.5 py-0.5 rounded border border-[#C9943A]/20">{ach.id}</span>
                        <span className="bg-emerald-100 text-emerald-900 text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5">
                          ⚡ {ach.eta.split(' ')[0]} {ach.eta.split(' ')[1]}
                        </span>
                      </div>
                      <h4 className="font-cinzel text-xs font-bold text-[#5C0A20] leading-tight">{ach.name}</h4>
                      <p className="text-[10px] text-gray-600 font-garamond leading-tight">{ach.role.split('•')[0]}</p>
                      <p className="text-[10px] text-emerald-800 font-mono font-bold">{ach.dakshina} Dakshina</p>
                    </div>

                    <button
                      onClick={() => {
                        setBookedExpressAcharyaHome(ach);
                        alert(`⚡ EXPRESS ACHARYA BOOKED FROM HOMEPAGE!\n\nPass ID: ${ach.passId}\n${ach.name} is arriving at your doorstep!\nETA: ${ach.eta}\nDirect Call: ${ach.phone}`);
                      }}
                      className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-[10px] uppercase py-2 rounded-xl shadow cursor-pointer transition-all mt-2"
                    >
                      ⚡ Book Express Acharya
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {bookedExpressAcharyaHome && (
              <div className="mt-3 bg-emerald-50 border border-emerald-300 p-2.5 rounded-xl text-emerald-900 text-xs font-bold font-cinzel flex items-center justify-between">
                <span>✓ Active Pass: {bookedExpressAcharyaHome.passId} ({bookedExpressAcharyaHome.name})</span>
                <a href={`tel:${bookedExpressAcharyaHome.phone}`} className="text-emerald-800 underline font-mono text-[10px]">Call Now</a>
              </div>
            )}
          </div>

          {/* TOOL 2: 🏛️ SACRED EVENT COMMAND CENTER (ENGAGING TEASER WIDGET ON HOMEPAGE) */}
          <div className="lg:col-span-5 bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-7 shadow-xl space-y-5 text-left flex flex-col justify-between">
            <div className="space-y-4">
              {/* Header Gradient Banner Card */}
              <div className="bg-gradient-to-r from-[#5C0A20] to-[#7A1228] text-[#E8C27A] p-4 rounded-2xl border border-[#C9943A]/40 flex items-center justify-between gap-3 shadow-md">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-xl bg-white/10 border border-[#C9943A]/40 flex items-center justify-center text-xl shrink-0">
                    🏛️
                  </div>
                  <div>
                    <span className="text-[9px] font-mono text-[#E8C27A] font-bold block uppercase tracking-wider">SPECIAL GURUPADUKAM FEATURE</span>
                    <h3 className="font-cinzel text-sm font-bold text-white uppercase">Sacred Event & Marriage Tracker</h3>
                  </div>
                </div>
                <span className="bg-[#C9943A] text-white text-[9px] font-mono font-bold px-2 py-1 rounded-md uppercase">
                  GPD- TRACKER
                </span>
              </div>

              <p className="font-garamond text-xs text-gray-700 leading-relaxed font-medium">
                Plan Muhurtham, Vaidika Acharyas, Fresh Garlands, Catering & Funeral Hearse Transport with 100% Tension-Free Transparency!
              </p>

              {/* Engaging Highlight Tags */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-[#FAF6F0] border border-[#C9943A]/30 p-2.5 rounded-xl text-center">
                  <span className="font-bold text-[#5C0A20] font-cinzel block text-[11px]">💍 GPD- Tracking Pass</span>
                </div>
                <div className="bg-[#FAF6F0] border border-[#C9943A]/30 p-2.5 rounded-xl text-center">
                  <span className="font-bold text-[#5C0A20] font-cinzel block text-[11px]">🔒 ₹149 Vendor Rate Lock</span>
                </div>
                <div className="bg-[#FAF6F0] border border-[#C9943A]/30 p-2.5 rounded-xl text-center">
                  <span className="font-bold text-[#5C0A20] font-cinzel block text-[11px]">🚗 Hearse & Cow Transport</span>
                </div>
                <div className="bg-[#FAF6F0] border border-[#C9943A]/30 p-2.5 rounded-xl text-center">
                  <span className="font-bold text-[#5C0A20] font-cinzel block text-[11px]">⭐ Sub-Task OTP Ratings</span>
                </div>
              </div>
            </div>

            <Link
              to="/track-order"
              className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-2xl shadow-lg border border-[#C9943A] transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
            >
              Event Tracker - Explore More... ➔
            </Link>
          </div>

        </div>
      </div>

      {/* 4. Full-Width Auspicious Festivals & Specialist Acharya Hero Carousel */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-12 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8DCC4] pb-3 text-left">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-cinzel text-xs text-[#5C0A20] uppercase tracking-[0.25em] font-bold">
                FEAST & FESTIVAL SPOTLIGHT CAROUSEL
              </span>
              <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-mono px-2.5 py-0.5 rounded-full font-bold animate-pulse">
                ● Live Updates
              </span>
            </div>
            <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#5C0A20] mt-0.5">
              Upcoming Sacred Festivals, Specialist Purohits & Exclusive Samagri Offers
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 bg-white border border-[#E8DCC4] p-1.5 rounded-2xl shadow-xs">
              <button
                type="button"
                onClick={() => setActiveHighlightIndex((prev) => (prev === 0 ? festivalTemplates.length - 1 : prev - 1))}
                className="p-2 hover:bg-[#FAF6F0] rounded-xl text-[#5C0A20] transition-colors cursor-pointer"
                title="Previous Highlight"
              >
                <ChevronLeft size={20} />
              </button>
              <span className="text-xs font-mono font-bold text-[#5C0A20] px-3">
                {activeHighlightIndex + 1} / {festivalTemplates.length}
              </span>
              <button
                type="button"
                onClick={() => setActiveHighlightIndex((prev) => (prev + 1) % festivalTemplates.length)}
                className="p-2 hover:bg-[#FAF6F0] rounded-xl text-[#5C0A20] transition-colors cursor-pointer"
                title="Next Highlight"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* FULL-WIDTH HERO SPOTLIGHT CAROUSEL BANNER */}
        {(() => {
          const currentSlide = festivalTemplates[activeHighlightIndex] || festivalTemplates[0];
          if (!currentSlide) return null;

          return (
            <div className="relative rounded-3xl overflow-hidden shadow-2xl border-2 border-[#C9943A]/50 bg-black min-h-[440px] md:min-h-[460px] flex flex-col justify-between transition-all duration-700 group">
              {/* Background Image */}
              <img
                src={currentSlide.image}
                alt={currentSlide.name}
                className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-1000"
              />

              {/* Gradient Backdrop Layer */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#22020B] via-[#420616]/95 to-black/70"></div>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-[#C9943A]/20 via-transparent to-transparent"></div>

              {/* Banner Header Badges */}
              <div className="relative z-10 p-6 md:p-8 flex flex-wrap items-center justify-between gap-3 text-left">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="bg-[#5C0A20] text-[#E8C27A] border border-[#C9943A] text-xs font-mono font-extrabold px-3.5 py-1 rounded-full uppercase tracking-wider shadow-lg">
                    {currentSlide.badge}
                  </span>
                  <span className="bg-amber-400/20 text-amber-200 border border-amber-400/40 text-xs font-mono font-bold px-3 py-1 rounded-full">
                    {currentSlide.dateRange}
                  </span>
                </div>

                {currentSlide.specialKshetras && (
                  <div className="flex items-center gap-1.5 text-xs font-mono text-amber-200/90 bg-black/40 backdrop-blur-md border border-white/10 px-3 py-1 rounded-full">
                    <span className="font-bold text-[#E8C27A]">Available Hubs:</span>
                    {currentSlide.specialKshetras.map((kshetra, kIdx) => (
                      <span key={kIdx} className="bg-white/10 text-white px-2 py-0.5 rounded text-[11px] font-semibold">📍 {kshetra}</span>
                    ))}
                  </div>
                )}
              </div>

              {/* Main Content & Dual CTA Grid */}
              <div className="relative z-10 p-6 md:p-8 space-y-6 text-left max-w-5xl">
                <div>
                  <h2 className="font-cinzel text-2xl md:text-4xl font-extrabold text-white leading-tight drop-shadow-md">
                    {currentSlide.name}
                  </h2>
                  <p className="font-cinzel text-sm md:text-lg font-bold text-[#E8C27A] mt-1.5 flex items-center gap-2">
                    {currentSlide.tagline}
                  </p>
                  <p className="text-xs md:text-sm text-gray-200 font-garamond leading-relaxed mt-3 max-w-3xl">
                    {currentSlide.description}
                  </p>
                </div>

                {/* DUAL ACTION CARDS (SPECIALIST PUROHITS + FESTIVAL SAMAGRI DISCOUNTS) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {/* Action 1: Book Specialist Purohit Profiles */}
                  <div className="bg-white/10 backdrop-blur-md border border-[#E8C27A]/40 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:bg-white/15 transition-all group/card">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#E8C27A] bg-[#5C0A20] px-2.5 py-0.5 rounded-full">
                          ✦ Specialist Purohit Profiles
                        </span>
                        <span className="text-[10px] font-mono text-gray-300 font-semibold">
                          {currentSlide.purohitHighlightCount || 'Verified Acharyas'}
                        </span>
                      </div>
                      <h4 className="font-cinzel text-sm font-bold text-white mt-2 group-hover/card:text-[#E8C27A] transition-colors">
                        Book Location-Based Specialist Purohits
                      </h4>
                      <p className="text-[11px] text-gray-300 font-garamond mt-0.5">
                        Direct profile access to verified Acharyas in your city with 100% Sankalpam guarantee.
                      </p>
                    </div>

                    <Link
                      to={currentSlide.purohitCtaLink || currentSlide.ctaLink}
                      className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] border border-[#C9943A] font-cinzel font-bold text-xs py-2.5 rounded-xl transition-all text-center flex items-center justify-center gap-2 shadow-md group-hover/card:scale-[1.02] cursor-pointer"
                    >
                      <span>{currentSlide.purohitCtaText || 'View Specialist Purohit Profiles 🎓'}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>

                  {/* Action 2: Shop Festival Samagri & Get Flat Discounts */}
                  <div className="bg-amber-950/40 backdrop-blur-md border border-amber-400/50 rounded-2xl p-4 flex flex-col justify-between gap-3 hover:bg-amber-900/50 transition-all group/card2">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-950 bg-amber-400 px-2.5 py-0.5 rounded-full">
                          🛍️ Festival Samagri Offer
                        </span>
                        <span className="text-[10px] font-mono text-amber-300 font-bold animate-pulse">
                          {currentSlide.samagriDiscountOffer || 'FLAT DISCOUNTS ACTIVE'}
                        </span>
                      </div>
                      <h4 className="font-cinzel text-sm font-bold text-white mt-2 group-hover/card2:text-amber-300 transition-colors">
                        Shop Sacred Samagri & Flat Discounts — Hurry Up!
                      </h4>
                      <p className="text-[11px] text-gray-300 font-garamond mt-0.5">
                        Get doorstep delivery of consecrated Puja Kits, organic garlands, and brass items.
                      </p>
                    </div>

                    <Link
                      to={currentSlide.samagriCtaLink || '/marketplace'}
                      className="w-full bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white font-cinzel font-bold text-xs py-2.5 rounded-xl transition-all text-center flex items-center justify-center gap-2 shadow-md group-hover/card2:scale-[1.02] cursor-pointer"
                    >
                      <span>{currentSlide.samagriCtaText || 'Shop Festival Samagri - Flat Discount! 🛍️'}</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Slider Bottom Dot Indicators */}
              <div className="relative z-10 p-4 flex items-center justify-center gap-2 bg-black/40 backdrop-blur-xs">
                {festivalTemplates.map((_, dotIdx) => (
                  <button
                    key={dotIdx}
                    type="button"
                    onClick={() => setActiveHighlightIndex(dotIdx)}
                    className={`h-2.5 rounded-full transition-all cursor-pointer ${
                      activeHighlightIndex === dotIdx ? 'w-10 bg-[#E8C27A] shadow-md' : 'w-2.5 bg-white/40 hover:bg-white/70'
                    }`}
                    title={`Go to slide ${dotIdx + 1}`}
                  />
                ))}
              </div>
            </div>
          );
        })()}
      </div>

      {/* 4. Devotee Active Booking & Live OTP Delivery Tracker Widget */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-10">
        <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3 mb-4">
          <div className="flex items-center gap-2">
          </div>
          <Link to="/track-order" className="text-xs text-[#5C0A20] font-cinzel font-bold hover:underline flex items-center gap-1">
            <span>View Full Tracker Pass</span> <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      {/* 6. Daily Pooja Samagri & Organic Nitya Archana Subscriptions */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-14">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8DCC4] pb-3 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-cinzel text-xs text-[#5C0A20] uppercase tracking-[0.25em] font-bold">NITYA ARCHANA KITS</span>
              <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono px-2 py-0.5 rounded font-bold border border-emerald-300">
                🌱 100% Organic Sourced
              </span>
            </div>
            <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#5C0A20] mt-0.5">
              Daily Pooja Samagri & Organic Garlands
            </h2>
          </div>
          <Link
            to="/marketplace"
            className="text-xs font-cinzel font-bold text-[#5C0A20] hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            View All Store Products <ChevronRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          {dailySamagriKits.map((item) => (
            <div key={item.id} className="bg-white border-2 border-[#C9943A]/30 rounded-3xl overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col justify-between">
              <div className="relative h-44 bg-black overflow-hidden">
                <img src={item.image} alt={item.title} className="w-full h-full object-cover opacity-90 hover:scale-105 transition-transform duration-500" />
                <span className="absolute top-3 left-3 bg-[#5C0A20] text-[#E8C27A] text-[9px] font-mono font-bold px-3 py-1 rounded-full uppercase border border-[#C9943A]">
                  {item.badge}
                </span>
                <span className="absolute bottom-3 right-3 bg-black/80 text-[#E8C27A] font-mono text-sm font-bold px-3 py-1 rounded-xl border border-[#C9943A]/40">
                  ₹{item.price} <span className="text-[10px] font-normal text-white/70">/ {item.unit}</span>
                </span>
              </div>

              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-cinzel font-bold text-base text-[#5C0A20]">{item.title}</h3>
                  <p className="text-xs text-gray-600 font-garamond leading-relaxed mt-1">{item.desc}</p>
                </div>

                <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#E8DCC4]">
                  <span className="text-[10px] font-mono text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
                    ✓ Same-Day Dispatch
                  </span>
                  <Link
                    to="/marketplace"
                    className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] border border-[#C9943A]/40 text-xs font-cinzel font-bold px-4 py-2 rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <ShoppingBag size={14} /> Add / Book Now
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6.5 Featured Local Store Offers & Advertisements (Super Admin Approved) */}
      {approvedStoreBanners.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8DCC4] pb-3 mb-6 text-left">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-cinzel text-xs text-[#5C0A20] uppercase tracking-[0.25em] font-bold flex items-center gap-1.5">
                  <Megaphone size={14} className="text-[#C9943A]" /> FEATURED STORE OFFERS & ADVERTISEMENTS
                </span>
                <span className="bg-emerald-100 text-emerald-800 text-[10px] font-mono px-2 py-0.5 rounded font-bold border border-emerald-300">
                  ✓ Super Admin Verified
                </span>
              </div>
              <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#5C0A20] mt-0.5">
                Special Store Discounts & Launch Offers
              </h2>
            </div>
            <Link
              to="/marketplace"
              className="text-xs font-cinzel font-bold text-[#5C0A20] hover:underline flex items-center gap-1 self-start sm:self-auto"
            >
              Explore Local Stores <ChevronRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
            {approvedStoreBanners.map((ad: any) => (
              <div
                key={ad.id}
                className="bg-gradient-to-br from-white via-[#FAF6F0] to-white border-2 border-[#C9943A]/40 rounded-3xl overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
              >
                <div className="relative h-44 overflow-hidden bg-black">
                  <img
                    src={ad.imageUrl}
                    alt={ad.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                  <span className="absolute top-3 left-3 bg-[#5C0A20] text-[#E8C27A] border border-[#C9943A] text-[9px] font-mono font-extrabold px-3 py-1 rounded-full uppercase shadow">
                    {ad.badge || '🔥 STORE OFFER'}
                  </span>
                  <span className="absolute top-3 right-3 bg-[#C9943A] text-[#380311] text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full shadow">
                    📍 {ad.storeLocation}
                  </span>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="text-[10px] font-mono text-[#E8C27A] font-bold block uppercase tracking-wider">{ad.storeName}</span>
                    <h3 className="font-cinzel font-bold text-base text-white tracking-wide line-clamp-1">{ad.title}</h3>
                  </div>
                </div>

                <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded">
                        {ad.discountOffer}
                      </span>
                    </div>
                    <p className="text-xs text-gray-700 font-garamond leading-relaxed">
                      {ad.tagline}
                    </p>
                  </div>

                  <Link
                    to={ad.targetLink || '/marketplace'}
                    className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] border border-[#C9943A]/40 font-cinzel font-bold text-xs py-3 rounded-xl transition-all text-center block shadow-md hover:scale-[1.02] cursor-pointer"
                  >
                    Claim Store Offer ✦
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. Samagri List Upload & Instant 5% Platform Quotation Engine */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 mb-14">
        <div className="bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-10 shadow-sm space-y-6 text-left">
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8DCC4] pb-5">
            <div>
              <span className="bg-[#FAF6F0] text-[#5C0A20] text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-[#C9943A]/30 inline-block mb-1">
                INSTANT SOURCED SAMAGRI QUOTATION
              </span>
              <h3 className="font-cinzel text-xl font-bold text-[#5C0A20]">Upload / Paste Samagri List for Store Quotation</h3>
              <p className="text-xs text-[#1F1815]/70">Paste your Acharya's samagri checklist, select your preferred local store, and calculate store prices with a 5% platform fee.</p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="bg-emerald-50 border border-emerald-300 px-3.5 py-1.5 rounded-xl text-[11px] text-emerald-900 font-bold flex items-center gap-1.5">
                <ShieldCheck size={16} className="text-emerald-600 shrink-0" />
                <span>Purohit Fee: ₹29 + 18% GST (₹34.22)</span>
              </div>
              <div className="bg-[#FAF6F0] border border-[#C9943A]/40 px-3.5 py-1.5 rounded-xl text-[11px] text-[#5C0A20] font-bold flex items-center gap-1.5">
                <span>Store Checkout: 5% Convenience Fee</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="md:col-span-2 space-y-3">
              <div>
                <label className="text-[10px] text-[#5C0A20] uppercase font-mono font-bold block mb-1">
                  🏬 Select Preferred Local Sourced Puja Store / Hub:
                </label>
                <select className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-xl p-2.5 text-xs text-[#1F1815] font-semibold outline-none cursor-pointer">
                  <option value="store-2">Sri Srinivasa Samagri Stores (Hyderabad - 4.9 ★)</option>
                  <option value="store-1">Shri Krishna Samagri Hub (Bengaluru - 4.8 ★)</option>
                  <option value="store-3">Kanchi Divine Idols & Vigrahas (Chennai - 5.0 ★)</option>
                  <option value="store-4">Khammam Vedic Oils Depot (Khammam - 4.6 ★)</option>
                  <option value="store-5">Tirupati Copper Copperware (Bengaluru - 4.7 ★)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-[#5C0A20] uppercase font-mono font-bold block mb-1">
                  📄 Type or Paste Ritual Samagri Items List (One per line)
                </label>
                <textarea
                  rows={3}
                  placeholder="e.g. Turmeric (Pasupu) - 250g&#10;Kumkum (Sindoor) - 100g&#10;Fresh Tulasi & Lotus Flowers&#10;Coconuts (Kobbari Kaayalu) - 5 Nos&#10;Pure Cow Ghee - 500ml"
                  className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-2xl p-3 text-xs text-[#1F1815] outline-none font-mono placeholder-[#1F1815]/40"
                />
              </div>
            </div>

            <div className="bg-[#FAF6F0] border border-[#C9943A]/30 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] text-[#5C0A20] uppercase font-mono font-bold block">Transparent Platform Rules</span>
                <ul className="text-[11px] text-[#1F1815]/80 space-y-1.5 mt-2">
                  <li>• Acharya Direct Dakshina: Paid on-site</li>
                  <li>• Purohit Booking Fee: <strong>₹29 + ₹5.22 GST</strong></li>
                  <li>• Samagri Store Checkout: <strong>Strictly 5% Fee</strong></li>
                  <li>• Instant Store Itemization & Dispatch</li>
                </ul>
              </div>

              <button
                onClick={() => navigate('/marketplace')}
                className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-xs py-3.5 rounded-xl shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
              >
                <span>Calculate 5% Quotation</span> <ChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL RENDERERS */}
      {showCalendarModal && (
        <PurohitCalendarModal onClose={() => setShowCalendarModal(false)} />
      )}

      {showAdminTemplateModal && (
        <AdminFestivalTemplateModal
          templates={festivalTemplates}
          onSave={(newTemplate) => setFestivalTemplates(prev => [newTemplate, ...prev])}
          onClose={() => setShowAdminTemplateModal(false)}
        />
      )}

      {selectedBookingModal && (
        <DetailedBookingModal
          booking={selectedBookingModal}
          onClose={() => setSelectedBookingModal(null)}
          onConfirm={(id) => alert(`Booking ${id} accepted successfully by Acharya!`)}
          onReject={(id) => alert(`Booking ${id} declined.`)}
        />
      )}

    </div>
  );
};
