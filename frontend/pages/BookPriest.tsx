import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Star, ShieldAlert, CheckCircle, MapPin, Calendar, Clock, Compass, Award, HeartHandshake, Plus, Minus, Trash2, ShoppingBag, Share2, X, ShieldCheck, HelpCircle, ArrowRight, Video, Search } from 'lucide-react';

interface Purohit {
  id: string;
  name: string;
  specialization: string;
  rating: number;
  image: string;
  location: string;
  bookings_count: number;
  fee?: number;
  is_verified?: number;
}

interface ChecklistItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  isStoreProduct: boolean;
  storeProductId?: string;
}

export const BookPriest: React.FC = () => {
  const { user, token, products, addToCart, devoteeQuotes, submitQuoteRequest, acceptQuote, rejectQuote } = useAppContext();
  const navigate = useNavigate();
  const [purohits, setPurohits] = useState<Purohit[]>([]);
  const [locationFilter, setLocationFilter] = useState<string>('All');
  const [specializationFilter, setSpecializationFilter] = useState<string>('');
  const [visibleCount, setVisibleCount] = useState<number>(8);
  const [searchInput, setSearchInput] = useState<string>('');

  // What Are You Looking For Category popup state
  const [showCategoryPopup, setShowCategoryPopup] = useState<boolean>(true);
  const [selectedParentCategory, setSelectedParentCategory] = useState<string | null>(null);

  const PUJA_CATEGORIES = [
    {
      id: 'auspicious',
      name: 'Auspicious Rituals',
      description: 'Vrathams, House Warming, Bhoomi Pooja, Weddings, etc.',
      subcategories: [
        { name: 'All Vrathams', query: 'vratham' },
        { name: 'House Warming (Gruhapravesham)', query: 'housewarming' },
        { name: 'Bhoomi Pooja', query: 'bhoomi' },
        { name: 'Vivaham (Wedding)', query: 'marriage' }
      ]
    },
    {
      id: 'office',
      name: 'Office / Shops Pooja',
      description: 'Office Openings, Business Homams, Shop Pujas',
      subcategories: [
        { name: 'Office Pooja', query: 'office' },
        { name: 'Shop Pooja', query: 'shop' },
        { name: 'Business Openings', query: 'business' }
      ]
    },
    {
      id: 'navaratri',
      name: 'Navaratris',
      description: 'Durga Pooja, Chandi Homams, Devi Parayanam',
      subcategories: [
        { name: 'Durga Pooja', query: 'durga' },
        { name: 'Chandi Homam', query: 'chandi' },
        { name: 'Lalitha Sahasranamam', query: 'lalitha' }
      ]
    },
    {
      id: 'aparam',
      name: 'Aparam (Last Rites)',
      description: 'Last Rites, Pedda Karma, Monthly/Yearly ceremonies',
      subcategories: [
        { name: 'Last Rites (Funeral)', query: 'aparam' },
        { name: 'Pedda Karma', query: 'karma' },
        { name: 'Monthly Ceremonies', query: 'monthly' },
        { name: 'Yearly Ceremonies (Shraddham)', query: 'yearly' }
      ]
    },
    {
      id: 'shanthulu',
      name: 'Shanthulu (Remedial)',
      description: 'Navagraha Shanthi, Rahu Ketu, Dosha Nivarana',
      subcategories: [
        { name: 'Navagraha Shanthi', query: 'navagraha' },
        { name: 'Rahu Ketu Pooja', query: 'rahu' },
        { name: 'Dosha Nivarana', query: 'dosha' }
      ]
    },
    {
      id: 'vehicle',
      name: 'Car / Bike Pooja',
      description: 'Vahana Pooja for Cars, Bikes and heavy vehicles',
      subcategories: [
        { name: 'Vahana Pooja (Car)', query: 'car' },
        { name: 'Bike Pooja', query: 'bike' }
      ]
    },
    {
      id: 'vasthu',
      name: 'Vasthu Pujas',
      description: 'Vasthu Purusha Pooja and Gruha Dosha Nivarana',
      subcategories: [
        { name: 'Vasthu Purusha Pooja', query: 'vasthu' },
        { name: 'Vasthu Homam', query: 'homam' }
      ]
    }
  ];

  useEffect(() => {
    const handler = setTimeout(() => {
      setSpecializationFilter(searchInput);
      setVisibleCount(8);
    }, 200);
    return () => clearTimeout(handler);
  }, [searchInput]);

  useEffect(() => {
    setVisibleCount(8);
  }, [locationFilter]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const specialty = params.get('specialty') || params.get('search');
    if (specialty) {
      setSearchInput(specialty);
      setSpecializationFilter(specialty.toLowerCase());
    }
  }, [window.location.search]);

  const [selectedPurohit, setSelectedPurohit] = useState<Purohit | null>(null);
  const [selectedPriestIds, setSelectedPriestIds] = useState<string[]>([]);
  
  const [activeTab, setActiveTab] = useState<'directory' | 'calendar' | 'quotes'>('directory');
  const [activeCalMonth, setActiveCalMonth] = useState<string>(() => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[new Date().getMonth()];
  });
  
  // Custom Quote Form State
  const [quoteForm, setQuoteForm] = useState({
    purohitId: '',
    pujaType: '',
    preferredDate: '',
    requirements: ''
  });
  const [submittingQuote, setSubmittingQuote] = useState(false);

  // Paduka AI Chatbot State
  const [aiInput, setAiInput] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'bot'; text: string; action?: { type: string; payload: any } }>>([
    { sender: 'bot', text: 'Hari Om Devotee! I am Paduka AI, your spiritual guide. I can help answer ritual significance questions, recommend pujas based on your concerns, or help you book a verified Purohita. How can I assist you today?' }
  ]);
  const [aiTyping, setAiTyping] = useState(false);

  // Market comparison state
  const [marketTab, setMarketTab] = useState<'store' | 'flowers' | 'music'>('store');
  const [selectedMarketItemsForCompare, setSelectedMarketItemsForCompare] = useState<any[]>([]);
  const showToast = (text: string, type: 'success' | 'error' | 'info') => {
    setMsg({ type: type === 'info' ? 'success' : type, text });
    setTimeout(() => setMsg(null), 6000);
  };

  const handleSendAiMsg = (text: string) => {
    if (!text.trim()) return;
    const userMsg = { sender: 'user' as const, text };
    setChatMessages(prev => [...prev, userMsg]);
    setAiInput('');
    setAiTyping(true);

    setTimeout(() => {
      let botResponse = "Hari Om Devotee! I have compiled your query against the sacred Agamas. For specific queries regarding custom timings or shastras, we recommend consulting our Acharyas directly via the 'Quotes' tab.";
      let action: any = undefined;

      const lower = text.toLowerCase();
      if (lower.includes('health') || lower.includes('well')) {
        botResponse = "Vedic Recommendation:\\nFor physical and spiritual health, we recommend performing 'Sri Rudrabhishekam' or 'Maha Mrityunjaya Homam'. These rituals invoke the healing aspects of Lord Shiva to dissolve negative karmas and physical ailments.";
        action = { type: 'book_purohit', payload: { pujaType: 'Rudrabhishekam' } };
      } else if (lower.includes('business') || lower.includes('growth') || lower.includes('money') || lower.includes('success')) {
        botResponse = "Vedic Recommendation:\\nFor prosperity and overcoming professional hurdles, we recommend 'Maha Ganapathy Homam' or 'Sri Sudarsana Homam'. Invoking Ganesha and Vishnu brings clarity, protection, and steady business progress.";
        action = { type: 'book_purohit', payload: { pujaType: 'Maha Ganapathy Homam' } };
      } else if (lower.includes('satyanarayana')) {
        botResponse = "Significance:\\nSri Satyanarayana Swamy Vratam is performed to thank the Lord of Truth for peace, family health, and prosperity. It is typically performed on Purnima (full moon) days or during housewarmings.";
        action = { type: 'book_purohit', payload: { pujaType: 'Satyanarayana Vratam' } };
      } else if (lower.includes('ganesha') || lower.includes('ganapathy')) {
        botResponse = "Lord Ganesha is the remover of all obstacles (Vighnaharta) and the lord of beginnings. Offering modakas and Durva grass to Him ensures success in all new ventures.";
        action = { type: 'book_purohit', payload: { pujaType: 'Maha Ganapathy Homam' } };
      } else if (lower.includes('temple') || lower.includes('hub')) {
        botResponse = "We have major Vedic Peethams and Temple Hubs in Hyderabad, Chennai, and Bengaluru. You can filter Purohithas by location on the main Directory tab.";
      }

      setChatMessages(prev => [...prev, { sender: 'bot', text: botResponse, action }]);
      setAiTyping(false);
    }, 1500);
  };


  // Package modal state
  const [selectedPackage, setSelectedPackage] = useState<string | null>(null);
  const [packageModalOpen, setPackageModalOpen] = useState<boolean>(false);
  const [packageForm, setPackageForm] = useState({
    devoteeName: '',
    gotram: '',
    nakshatram: '',
    startDate: '',
    timeSlot: '',
    address: ''
  });
  const [packageMsg, setPackageMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Booking Form State
  const [bookingForm, setBookingForm] = useState({
    poojaType: '',
    bookingDate: '',
    timeSlot: '',
    address: '',
    ritualMode: '',
    email: ''
  });

  const [horoscopeForm, setHoroscopeForm] = useState({
    name: '',
    dob: '',
    tob: '',
    pob: '',
    slotDate: '',
    slotTime: '',
    priestId: ''
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [horoscopeMsg, setHoroscopeMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [printingState, setPrintingState] = useState<'idle' | 'printing' | 'done'>('idle');
  const [blessingActive, setBlessingActive] = useState<boolean>(false);
  const [blessingStage, setBlessingStage] = useState<'idle' | 'bending' | 'showering' | 'blessed'>('idle');

  // Success checklist state
  const [bookingSuccessData, setBookingSuccessData] = useState<any | null>(null);
  const [customChecklist, setCustomChecklist] = useState<ChecklistItem[]>([]);
  const [isAshirvadamOpen, setIsAshirvadamOpen] = useState<boolean>(false);
  const [customTime, setCustomTime] = useState<string>('');

  // GPS Location Sharing State
  const [detectingLocation, setDetectingLocation] = useState<boolean>(false);
  const [detectedLocationHub, setDetectedLocationHub] = useState<string | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const hubs = [
            { name: 'Hyderabad', lat: 17.3850, lng: 78.4867 },
            { name: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
            { name: 'Chennai', lat: 13.0827, lng: 80.2707 }
          ];
          let closestHub = hubs[0];
          let minDistance = Infinity;
          hubs.forEach(h => {
            const distance = Math.sqrt(Math.pow(latitude - h.lat, 2) + Math.pow(longitude - h.lng, 2));
            if (distance < minDistance) {
              minDistance = distance;
              closestHub = h;
            }
          });
          if (minDistance < 8) {
            setDetectedLocationHub(closestHub.name);
          }
        },
        (error) => {
          console.log('Browser geolocation auto-detection skipped/denied:', error);
        },
        { enableHighAccuracy: false, timeout: 5000 }
      );
    }
  }, []);


  // Capture Devotee Coordinates & Auto-generate Google Maps pinpoint URL
  const handleDetectLocation = (formType: 'booking' | 'package') => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setDetectingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const mapsLink = `https://www.google.com/maps?q=${latitude},${longitude}`;
        if (formType === 'booking') {
          setBookingForm(prev => ({
            ...prev,
            address: prev.address 
              ? `${prev.address}\n[📍 Shared GPS Location: ${mapsLink}]`
              : `[📍 Shared GPS Location: ${mapsLink}]`
          }));
        } else {
          setPackageForm(prev => ({
            ...prev,
            address: prev.address 
              ? `${prev.address}\n[📍 Shared GPS Location: ${mapsLink}]`
              : `[📍 Shared GPS Location: ${mapsLink}]`
          }));
        }
        setDetectingLocation(false);
      },
      (error) => {
        console.error(error);
        alert("Unable to fetch location. Please ensure location permissions are enabled.");
        setDetectingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // sessionState lifecycle persistence for inputs
  useEffect(() => {
    const savedBooking = sessionStorage.getItem('gp_booking_form');
    if (savedBooking) {
      try { setBookingForm(JSON.parse(savedBooking)); } catch (e) {}
    }
    const savedPackage = sessionStorage.getItem('gp_package_form');
    if (savedPackage) {
      try { setPackageForm(JSON.parse(savedPackage)); } catch (e) {}
    }
    const savedQuote = sessionStorage.getItem('gp_quote_form');
    if (savedQuote) {
      try { setQuoteForm(JSON.parse(savedQuote)); } catch (e) {}
    }
    const savedHoroscope = sessionStorage.getItem('gp_horoscope_form');
    if (savedHoroscope) {
      try { setHoroscopeForm(JSON.parse(savedHoroscope)); } catch (e) {}
    }
  }, []);

  useEffect(() => {
    sessionStorage.setItem('gp_booking_form', JSON.stringify(bookingForm));
  }, [bookingForm]);

  useEffect(() => {
    sessionStorage.setItem('gp_package_form', JSON.stringify(packageForm));
  }, [packageForm]);

  useEffect(() => {
    sessionStorage.setItem('gp_quote_form', JSON.stringify(quoteForm));
  }, [quoteForm]);

  useEffect(() => {
    sessionStorage.setItem('gp_horoscope_form', JSON.stringify(horoscopeForm));
  }, [horoscopeForm]);

  // POS Thermal Printer Buzzy Chugging Audio Synthesis
  const playPrintSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      let time = audioCtx.currentTime;
      for (let i = 0; i < 10; i++) {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(140 + Math.random()*20, time);
        gain.gain.setValueAtTime(0.015, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.12);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(time);
        osc.stop(time + 0.12);
        time += 0.22;
      }
    } catch (e) {
      console.warn("Web Audio receipt print failed", e);
    }
  };

  const playBlessingAcoustic = (priestName: string) => {
    setBlessingActive(true);
    setBlessingStage('bending');
    
    // Play bell sound
    try {
      const bell = new Audio('https://ia800108.us.archive.org/30/items/sound-effect-pack/bell.mp3');
      bell.volume = 0.35;
      bell.play().catch(() => {});
    } catch(e) {}

    // Bending transition: priest leans forward, then showers particles
    setTimeout(() => {
      setBlessingStage('showering');
      
      // Synthesis Swasti Mantra Chanting
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(
          `Om svasti na indro vriddhasravaaha, svasti nah poosha visvavedaaha. Svasti nastaaksharyo arishtanemihi, svasti no brihaspatir dadhaatu. Om shaantih shaantih shaantihi.`
        );
        utterance.lang = 'sa-IN'; // Sanskrit accent locale
        utterance.rate = 0.72; // slow pace for children learning recitation
        utterance.pitch = 0.85; // deep, resonant priestly voice tone
        
        utterance.onend = () => {
          setBlessingStage('blessed');
        };
        utterance.onerror = () => {
          setBlessingStage('blessed');
        };
        window.speechSynthesis.speak(utterance);
      } else {
        setTimeout(() => setBlessingStage('blessed'), 2500);
      }
    }, 1200);
  };

  // Observe booking success and trigger printer print sequence
  useEffect(() => {
    if (bookingSuccessData) {
      setPrintingState('printing');
      playPrintSound();
      const timer = setTimeout(() => {
        setPrintingState('done');
      }, 2200);
      return () => clearTimeout(timer);
    } else {
      setPrintingState('idle');
      setBlessingActive(false);
      setBlessingStage('idle');
    }
  }, [bookingSuccessData]);

const INITIAL_PUROHITS: Purohit[] = [];

  const fetchPurohits = async () => {
    try {
      const purohitsRes = await fetch('/api/purohits');
      if (purohitsRes.ok) {
        const data = await purohitsRes.json();
        if (Array.isArray(data) && data.length > 0) {
          setPurohits(data);
          return;
        }
      }
    } catch (e) {
      console.error('Error fetching purohits:', e);
    }

    // Fallback Acharyas
    setPurohits([
      {
        id: 'purohit_1',
        name: 'Sri Veda Narayana Sastri',
        specialization: 'Satyanarayana Swamy Vratam, Rudrabhishekam',
        rating: 4.9,
        fee: 2500,
        image: 'https://images.unsplash.com/photo-1544717305-2782549b5136?q=80&w=400',
        location: 'Hyderabad',
        bookings_count: 142
      },
      {
        id: 'purohit_2',
        name: 'Acharya Sharma',
        specialization: 'Marriage (Vivaham), Upanayanam',
        rating: 4.8,
        fee: 5000,
        image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400',
        location: 'Bengaluru',
        bookings_count: 98
      },
      {
        id: 'purohit_3',
        name: 'Pt. Vasudevan Shastri',
        specialization: 'Chandi Homam, Grihapravesham',
        rating: 5.0,
        fee: 4500,
        image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=400',
        location: 'Chennai',
        bookings_count: 165
      },
      {
        id: 'purohit_4',
        name: 'Acharya Anantha Dikshit',
        specialization: 'Namakaranam, Sudarsana Homam',
        rating: 4.7,
        fee: 3000,
        image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=400',
        location: 'Khammam',
        bookings_count: 76
      }
    ]);
  };

  useEffect(() => {
    fetchPurohits();
  }, []);

  // Standard checklists templates
  const checklistsTemplates: Record<string, ChecklistItem[]> = {
    'Vivaham': [
      { id: 'item-1', name: 'Pure Pasupu (Turmeric Powder) - 100g', quantity: 5, price: 149, isStoreProduct: true, storeProductId: 'p1' },
      { id: 'item-2', name: 'Pure Kumkum - 100g', quantity: 2, price: 129, isStoreProduct: true, storeProductId: 'p2' },
      { id: 'item-3', name: 'Gandham (Chandanam Sandalwood Paste) - 50g', quantity: 2, price: 249, isStoreProduct: true, storeProductId: 'p3' },
      { id: 'item-4', name: 'Yagnopavitam (Sacred Janeu Cotton Threads)', quantity: 3, price: 199, isStoreProduct: true, storeProductId: 'p5' },
      { id: 'item-5', name: 'Complete 5-in-1 Puja Combo Kit', quantity: 1, price: 599, isStoreProduct: true, storeProductId: 'p6' },
      { id: 'item-6', name: 'Sacred Vibhuti (Holy Ash) - 100g', quantity: 1, price: 99, isStoreProduct: true, storeProductId: 'p4' },
      { id: 'item-7', name: 'Sacred Coconuts (for Kalasha puja)', quantity: 4, price: 40, isStoreProduct: false },
      { id: 'item-8', name: 'Betel Leaves & Areca Nuts Bundle', quantity: 1, price: 50, isStoreProduct: false }
    ],
    'Satyanarayana Vratam': [
      { id: 'item-1', name: 'Complete 5-in-1 Puja Combo Kit', quantity: 1, price: 599, isStoreProduct: true, storeProductId: 'p6' },
      { id: 'item-2', name: 'Pure Pasupu (Turmeric Powder) - 100g', quantity: 2, price: 149, isStoreProduct: true, storeProductId: 'p1' },
      { id: 'item-3', name: 'Pure Kumkum - 100g', quantity: 1, price: 129, isStoreProduct: true, storeProductId: 'p2' },
      { id: 'item-4', name: 'Gandham (Chandanam Sandalwood Paste) - 50g', quantity: 1, price: 249, isStoreProduct: true, storeProductId: 'p3' },
      { id: 'item-5', name: 'Sacred Coconuts', quantity: 2, price: 40, isStoreProduct: false }
    ],
    'default': [
      { id: 'item-1', name: 'Complete 5-in-1 Puja Combo Kit', quantity: 1, price: 599, isStoreProduct: true, storeProductId: 'p6' },
      { id: 'item-2', name: 'Pure Pasupu (Turmeric Powder) - 100g', quantity: 1, price: 149, isStoreProduct: true, storeProductId: 'p1' },
      { id: 'item-3', name: 'Pure Kumkum - 100g', quantity: 1, price: 129, isStoreProduct: true, storeProductId: 'p2' }
    ]
  };

  const handlePurohitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedPurohit) {
      setMsg({ type: 'error', text: 'Please log in to book a priest.' });
      return;
    }
    if (!bookingForm.ritualMode) {
      setMsg({ type: 'error', text: 'Please select either an Online or Offline ritual mode.' });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const payload = {
        ...bookingForm,
        timeSlot: bookingForm.timeSlot === 'Custom' ? customTime : bookingForm.timeSlot
      };
      const res = await fetch(`/api/purohits/${selectedPurohit.id}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (res.ok) {
        // Success: Setup dynamic success checklist
        const pujaTypeKey = bookingForm.poojaType === 'Vivaham' ? 'Vivaham' : 
                            bookingForm.poojaType === 'Satyanarayana Vratam' ? 'Satyanarayana Vratam' : 'default';
        const initialChecklist = JSON.parse(JSON.stringify(checklistsTemplates[pujaTypeKey]));
        
        setBookingSuccessData({
          bookingId: data.bookingId,
          priestName: selectedPurohit.name,
          poojaType: bookingForm.poojaType,
          date: bookingForm.bookingDate,
          time: bookingForm.timeSlot === 'Custom' ? customTime : bookingForm.timeSlot,
          address: bookingForm.address,
          ritualMode: bookingForm.ritualMode,
          googleMeetLink: data.googleMeetLink,
          googleCalendarUrl: data.googleCalendarUrl
        });
        setCustomChecklist(initialChecklist);

        setBookingForm({ poojaType: '', bookingDate: '', timeSlot: '', address: '', ritualMode: '', email: '' });
        setCustomTime('');
        setSelectedPurohit(null);
        fetchPurohits(); // Refresh bookings count
      } else {
        setMsg({ type: 'error', text: data.message || 'Booking failed.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Network connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePackageBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setPackageMsg({ type: 'error', text: 'Please log in to book monthly packages.' });
      return;
    }
    setLoading(true);
    setPackageMsg(null);

    // Assigning a package priest dynamically or using local hub default
    const matchingPurohit = purohits.find(p => p.location === locationFilter) || purohits[0];

    if (!matchingPurohit) {
      setPackageMsg({ type: 'error', text: 'No priests available currently in your location hub.' });
      setLoading(false);
      return;
    }

    try {
      const payload = {
        poojaType: `${selectedPackage} [Gotram: ${packageForm.gotram}, Star: ${packageForm.nakshatram}]`,
        bookingDate: packageForm.startDate,
        timeSlot: packageForm.timeSlot,
        address: `${packageForm.address} (Devotee: ${packageForm.devoteeName})`
      };

      const res = await fetch(`/api/purohits/${matchingPurohit.id}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (res.ok) {
        setPackageMsg({ type: 'success', text: `✦ Successfully registered for ${selectedPackage}! Your festival session is Confirmed (Ref: ${data.bookingId}). We will contact you on WhatsApp with customized item checklists.` });
        setTimeout(() => {
          setPackageModalOpen(false);
          setSelectedPackage(null);
          setPackageForm({ devoteeName: '', gotram: '', nakshatram: '', startDate: '', timeSlot: '', address: '' });
          setPackageMsg(null);
        }, 4000);
      } else {
        setPackageMsg({ type: 'error', text: data.message || 'Package booking failed.' });
      }
    } catch (err) {
      setPackageMsg({ type: 'error', text: 'Network communication failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleHoroscopeBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setHoroscopeMsg({ type: 'error', text: 'Please log in to book an astrology consultation.' });
      return;
    }
    setLoading(true);
    setHoroscopeMsg(null);
    try {
      const res = await fetch('/api/horoscopes/book', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(horoscopeForm)
      });
      const data = await res.json();
      if (res.ok) {
        setHoroscopeMsg({ type: 'success', text: `Astrology Horoscope Reading scheduled successfully! Session ID: ${data.horoscopeId}` });
        setHoroscopeForm({ name: '', dob: '', tob: '', pob: '', slotDate: '', slotTime: '', priestId: '' });
      } else {
        setHoroscopeMsg({ type: 'error', text: data.message || 'Consultation booking failed.' });
      }
    } catch (e) {
      setHoroscopeMsg({ type: 'error', text: 'Network connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      alert("Please log in to submit a ceremony request.");
      return;
    }
    if (selectedPriestIds.length === 0) {
      alert("Please select at least one Purohit to request quotations from.");
      return;
    }
    setSubmittingQuote(true);
    const success = await submitQuoteRequest({
      purohitIds: selectedPriestIds,
      pujaType: quoteForm.pujaType,
      preferredDate: quoteForm.preferredDate,
      details: quoteForm.requirements
    });
    if (success) {
      setQuoteForm({ purohitId: '', pujaType: '', preferredDate: '', requirements: '' });
      setSelectedPriestIds([]);
    }
    setSubmittingQuote(false);
  };  const syncChecklistItems = async (bookingId: string, updatedList: ChecklistItem[], purchased: boolean) => {
    try {
      await fetch(`/api/bookings/${bookingId}/items`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ items: updatedList, itemsPurchased: purchased ? 1 : 0 })
      });
    } catch (e) {
      console.error("Checklist synchronization failed", e);
    }
  };

  const handleIncrement = (id: string) => {
    setCustomChecklist(prev => {
      const newList = prev.map(item => item.id === id ? { ...item, quantity: item.quantity + 1 } : item);
      if (bookingSuccessData) {
        syncChecklistItems(bookingSuccessData.bookingId, newList, false);
      }
      return newList;
    });
  };

  const handleDecrement = (id: string) => {
    setCustomChecklist(prev => {
      const newList = prev.map(item => item.id === id && item.quantity > 1 ? { ...item, quantity: item.quantity - 1 } : item);
      if (bookingSuccessData) {
        syncChecklistItems(bookingSuccessData.bookingId, newList, false);
      }
      return newList;
    });
  };

  const handleRemove = (id: string) => {
    setCustomChecklist(prev => {
      const newList = prev.filter(item => item.id !== id);
      if (bookingSuccessData) {
        syncChecklistItems(bookingSuccessData.bookingId, newList, false);
      }
      return newList;
    });
  };

  const handleBulkPurchase = async () => {
    const storeItems = customChecklist.filter(item => item.isStoreProduct && item.storeProductId);
    if (storeItems.length === 0) {
      alert("No store-sourced items are present in your current list.");
      return;
    }

    let addedCount = 0;
    storeItems.forEach(item => {
      const matchedProduct = products.find(p => p.id === item.storeProductId);
      if (matchedProduct) {
        addToCart(matchedProduct, item.quantity);
        addedCount++;
      }
    });

    if (addedCount > 0) {
      if (bookingSuccessData) {
        await syncChecklistItems(bookingSuccessData.bookingId, customChecklist, true);
      }
      localStorage.setItem('gp_booking_discount', 'true'); // Flag 15% discount checkout active
      alert("✦ Sacred items successfully added to your cart with a 15% discount preloaded! Redirecting to checkout portal... 🙏");
      navigate('/cart');
    }
  };

  const handleWhatsAppShare = () => {
    if (!bookingSuccessData) return;
    
    let text = `*GURUPADUKAM PUJA CHECKLIST*\n`;
    text += `--------------------------------------\n`;
    text += `*Puja:* ${bookingSuccessData.poojaType}\n`;
    text += `*Priest:* ${bookingSuccessData.priestName}\n`;
    text += `*Date:* ${bookingSuccessData.date} | ${bookingSuccessData.time}\n`;
    text += `*Booking ID:* ${bookingSuccessData.bookingId}\n\n`;
    text += `*Sourced Puja Checklist Required:*\n`;
    
    customChecklist.forEach((item, index) => {
      text += `${index + 1}. ${item.name} x ${item.quantity}\n`;
    });
    
    text += `\n--------------------------------------\n`;
    text += `Purchase your 100% Pure ingredients directly on *gurupadukam.com* to get an exciting *15% off discount* on your complete combo kit!`;

    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const devoteeHub = (() => {
    if (user && user.location) {
      try {
        const parsed = JSON.parse(user.location);
        if (parsed.city) return parsed.city;
      } catch (e) {
        if (user.location) return user.location;
      }
    }
    return detectedLocationHub;
  })();

  const getDynamicSpecialtyChips = () => {
    const categoriesSet = new Set<string>();
    purohits.forEach(p => {
      if (!p.specialization) return;
      const spec = p.specialization.toLowerCase();
      if (spec.includes('homa') || spec.includes('sudarshana') || spec.includes('chandi') || spec.includes('rudra')) {
        categoriesSet.add('Homams');
      }
      if (spec.includes('vratha') || spec.includes('vratam') || spec.includes('satyanarayana') || spec.includes('puja') || spec.includes('pooja')) {
        categoriesSet.add('Vrathams');
      }
      if (spec.includes('vivaha') || spec.includes('marriage') || spec.includes('kalyana') || spec.includes('wedding')) {
        categoriesSet.add('Vivaham');
      }
      if (spec.includes('griha') || spec.includes('gruha') || spec.includes('housewarming')) {
        categoriesSet.add('Gruhapravesham');
      }
      
      // Extract other unique specialty categories dynamically
      const customItems = p.specialization.split(/[,;&]/);
      customItems.forEach(w => {
        const clean = w.trim();
        if (clean.length > 3) {
          const capitalized = clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
          const lowerClean = clean.toLowerCase();
          const isStandard = 
            lowerClean.includes('homa') || 
            lowerClean.includes('vrat') || 
            lowerClean.includes('vivah') || 
            lowerClean.includes('griha') || 
            lowerClean.includes('gruha') || 
            lowerClean.includes('housewarming') || 
            lowerClean.includes('marriage') ||
            lowerClean.includes('kalyan') ||
            lowerClean.includes('wedding') ||
            lowerClean.includes('sudarshana') ||
            lowerClean.includes('chandi') ||
            lowerClean.includes('rudra') ||
            lowerClean.includes('puja') ||
            lowerClean.includes('pooja');
            
          if (!isStandard) {
            categoriesSet.add(capitalized);
          }
        }
      });
    });
    return Array.from(categoriesSet);
  };

  const getPurohitGroups = () => {
    let filtered = [...purohits];
    if (specializationFilter) {
      const query = specializationFilter.toLowerCase();
      filtered = filtered.filter(p => {
        const nameMatch = p.name && p.name.toLowerCase().includes(query);
        const specMatch = p.specialization && p.specialization.toLowerCase().includes(query);
        
        // Dynamic query mapping:
        const isHomamQuery = query === 'homams' || query === 'homam';
        const homamMatch = isHomamQuery && p.specialization && (
          p.specialization.toLowerCase().includes('homa') ||
          p.specialization.toLowerCase().includes('sudarshana') ||
          p.specialization.toLowerCase().includes('chandi') ||
          p.specialization.toLowerCase().includes('rudra')
        );

        const isVrathamQuery = query === 'vrathams' || query === 'vratham';
        const vrathamMatch = isVrathamQuery && p.specialization && (
          p.specialization.toLowerCase().includes('vratha') ||
          p.specialization.toLowerCase().includes('vratam') ||
          p.specialization.toLowerCase().includes('satyanarayana') ||
          p.specialization.toLowerCase().includes('puja') ||
          p.specialization.toLowerCase().includes('pooja')
        );

        const isVivahaQuery = query === 'vivaham' || query === 'marriage';
        const marriageMatch = isVivahaQuery && p.specialization && (
          p.specialization.toLowerCase().includes('marriage') || 
          p.specialization.toLowerCase().includes('vivaha') || 
          p.specialization.toLowerCase().includes('kalyana') || 
          p.specialization.toLowerCase().includes('wedding')
        );

        const isGruhaQuery = query === 'gruhapravesham' || query === 'housewarming';
        const housewarmingMatch = isGruhaQuery && p.specialization && (
          p.specialization.toLowerCase().includes('housewarming') || 
          p.specialization.toLowerCase().includes('grihapravesham') || 
          p.specialization.toLowerCase().includes('gruhapravesham') || 
          p.specialization.toLowerCase().includes('gruha') ||
          p.specialization.toLowerCase().includes('home')
        );

        return nameMatch || specMatch || homamMatch || vrathamMatch || marriageMatch || housewarmingMatch;
      });
    }

    const sorted = filtered.sort((a, b) => {
      if (b.rating !== a.rating) {
        return b.rating - a.rating;
      }
      return b.bookings_count - a.bookings_count;
    });

    if (locationFilter !== 'All') {
      return [
        {
          title: `Verified Acharyas in ${locationFilter} Hub`,
          list: sorted.filter(p => p.location === locationFilter)
        }
      ];
    }

    if (devoteeHub && ['Hyderabad', 'Bengaluru', 'Chennai'].includes(devoteeHub)) {
      const localList = sorted.filter(p => p.location === devoteeHub);
      const otherList = sorted.filter(p => p.location !== devoteeHub);
      
      const groups = [];
      if (localList.length > 0) {
        groups.push({
          title: `Verified Acharyas in Your Local Hub (${devoteeHub})`,
          list: localList
        });
      }
      if (otherList.length > 0) {
        groups.push({
          title: "Verified Acharyas in Other Hubs",
          list: otherList
        });
      }
      return groups;
    }

    return [
      {
        title: "All Verified Acharyas (Sorted by Rating)",
        list: sorted
      }
    ];
  };

  const purohitGroups = getPurohitGroups();

  const packages = [
    {
      title: 'Sri Pradosha Abhishekam',
      desc: 'Milk, honey, and sandalwood abhishekam on every bi-weekly Pradosham (24 times/year) for Lord Shiva. Invokes divine health and wisdom.',
      badge: 'Most Popular',
      priceText: 'Concealed Platform Dakshina'
    },
    {
      title: 'Sankashti Ganesha Chaturthi',
      desc: 'Monthly Ganesha Chaturthi Durva grass archana & modaka offering. Removes life obstacles and brings high prosperity.',
      badge: 'Family Blessing',
      priceText: 'Concealed Platform Dakshina'
    },
    {
      title: 'Masa Shivaratri & Rudra',
      desc: 'Powerful Rudrabhishekam and Shiva Namakam/Chamakam chanting performed monthly on Masa Shivaratri. Brings complete peace.',
      badge: 'Astro-Protection',
      priceText: 'Concealed Platform Dakshina'
    },
    {
      title: 'Nakshatra Birth-Star Puja',
      desc: 'Ensure personalized divine blessings every single month on the exact day of your family Janma Nakshatram (star birthday).',
      badge: 'Personal Blessing',
      priceText: 'Concealed Platform Dakshina'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 animate-fade-in bg-[#FAF4EE] font-sans">
      {/* Category Selection Pop-up Modal */}
      {showCategoryPopup && (
        <div className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-md flex justify-center items-center p-4 overflow-y-auto">
          <div className="bg-[#FAF8F5] border-2 border-gold/45 max-w-2xl w-full rounded-3xl shadow-2xl p-6 md:p-8 space-y-6 relative text-left animate-slide-up">
            <button 
              onClick={() => {
                setShowCategoryPopup(false);
                setSelectedParentCategory(null);
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-maroon font-bold text-lg w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
            >
              ✕
            </button>

            {!selectedParentCategory ? (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <span className="text-gold font-cinzel text-xs uppercase tracking-widest font-extrabold block">✦ Vedic Services peetham ✦</span>
                  <h2 className="font-cinzel text-xl md:text-2xl text-maroon font-bold uppercase tracking-wide">What are you looking for?</h2>
                  <div className="w-12 h-0.5 bg-gold/50 mx-auto mt-2" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[60vh] overflow-y-auto pr-1">
                  {PUJA_CATEGORIES.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedParentCategory(cat.id)}
                      className="bg-white border border-gold/15 hover:border-gold hover:shadow-md hover:scale-[1.02] p-5 rounded-2xl text-left transition-all group flex flex-col justify-between"
                    >
                      <div>
                        <h4 className="font-cinzel text-sm font-bold text-maroon-dk group-hover:text-maroon transition-colors uppercase tracking-wider">
                          {cat.name}
                        </h4>
                        <p className="text-[11px] text-gray-500 font-garamond mt-1.5 leading-relaxed">
                          {cat.description}
                        </p>
                      </div>
                      <span className="text-[10px] text-gold font-cinzel font-bold mt-3 inline-block group-hover:translate-x-1 transition-transform">
                        Select Category ➔
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    onClick={() => setShowCategoryPopup(false)}
                    className="font-cinzel text-xs font-bold text-gray-400 hover:text-maroon uppercase tracking-widest hover:underline"
                  >
                    Skip & View All Purohits
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {(() => {
                  const currentCat = PUJA_CATEGORIES.find(c => c.id === selectedParentCategory);
                  if (!currentCat) return null;
                  return (
                    <>
                      <div className="flex items-center justify-between border-b border-gold/15 pb-4">
                        <button
                          onClick={() => setSelectedParentCategory(null)}
                          className="text-maroon font-cinzel font-bold text-xs uppercase hover:underline flex items-center gap-1"
                        >
                          ← Back
                        </button>
                        <h3 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-widest">
                          {currentCat.name}
                        </h3>
                        <div className="w-10" /> {/* Spacer */}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {currentCat.subcategories.map((sub, idx) => (
                          <button
                            key={idx}
                            onClick={() => {
                              setSearchInput(sub.query);
                              setSpecializationFilter(sub.query);
                              setShowCategoryPopup(false);
                              setSelectedParentCategory(null);
                            }}
                            className="bg-white border border-gold/10 hover:border-gold hover:bg-gold/5 p-4 rounded-xl text-left transition-all group flex justify-between items-center"
                          >
                            <span className="font-cinzel text-xs font-bold text-gray-800 group-hover:text-maroon uppercase tracking-wide">
                              {sub.name}
                            </span>
                            <span className="text-gold text-xs font-bold font-mono">➔</span>
                          </button>
                        ))}
                      </div>

                      <div className="flex justify-center pt-4">
                        <button
                          onClick={() => setSelectedParentCategory(null)}
                          className="font-cinzel text-xs font-bold text-gray-400 hover:text-maroon uppercase tracking-widest hover:underline"
                        >
                          View Other Categories
                        </button>
                      </div>
                    </>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}
      {/* Page Header */}
      <div className="text-center mb-8">
        <HeartHandshake className="mx-auto text-gold w-16 h-16 mb-2" />
        <h1 className="font-cinzel text-4xl md:text-5xl text-maroon font-bold tracking-wide uppercase">
          Vaidika Purohitha Peetham
        </h1>
        <p className="font-telugu text-gold text-lg mt-1 font-bold">
          శ్రీ గురుపాదుకం వైదిక ఆచార్య పీఠము
        </p>
        <p className="font-garamond text-md text-gray-600 max-w-2xl mx-auto italic mt-2 leading-relaxed">
          Book certified, vetted, highly-rated Purohithas and Pundits directly to perform sacred pujas, homams, and custom ritual ceremonies in your home, with standard item checklists sent automatically to your WhatsApp.
        </p>
      </div>

      {/* Tab Selector Bar */}
      <div className="grid grid-cols-3 border-b border-gold/30 mb-10 max-w-2xl mx-auto uppercase tracking-wider text-[9px] sm:text-xs font-bold font-cinzel text-center">
        <button
          type="button"
          onClick={() => setActiveTab('directory')}
          className={`py-3.5 transition-all ${activeTab === 'directory' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
        >
          Directory
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('calendar')}
          className={`py-3.5 transition-all ${activeTab === 'calendar' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
        >
          Calendar
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('quotes')}
          className={`py-3.5 transition-all ${activeTab === 'quotes' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
        >
          Quotes
        </button>
      </div>

      {/* ✦ TAB 2: SACRED 2026 TITHI & FESTIVAL CALENDAR ✦ */}
      {activeTab === 'calendar' && (() => {
        const calendarMonths = [
          { name: 'January', nameTe: 'పుష్యము - మాఘము' },
          { name: 'February', nameTe: 'మాఘము - ఫాల్గుణము' },
          { name: 'March', nameTe: 'ఫాల్గుణము - చైత్రము' },
          { name: 'April', nameTe: 'చైత్రము - వైశాఖము' },
          { name: 'May', nameTe: 'వైశాఖము - జ్యేష్ఠము' },
          { name: 'June', nameTe: 'జ్యేష్ఠము - ఆషాఢము' },
          { name: 'July', nameTe: 'ఆషాఢము - శ్రావణము' },
          { name: 'August', nameTe: 'శ్రావణము - భాద్రపదము' },
          { name: 'September', nameTe: 'భాద్రపదము - ఆశ్వయుజము' },
          { name: 'October', nameTe: 'ఆశ్వయుజము - కార్తీకము' },
          { name: 'November', nameTe: 'కార్తీకము - మార్గశిరము' },
          { name: 'December', nameTe: 'మార్గశిరము - పుష్యము' }
        ];

        const calendarEvents: Record<string, Array<{ name: string; nameTe: string; date: string; tithi: string; location: string; details: string }>> = {
          'January': [
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'January 6, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Removes obstacles and invokes deep elephant-wisdom blessings.' },
            { name: 'Shattila Ekadashi', nameTe: 'షట్తిల ఏకాదశి', date: 'January 14, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Sesame seed offerings invoke physical cleansing and health.' },
            { name: 'Pradosha Vratam', nameTe: 'ప్రదోష వ్రతం', date: 'January 15, 2026', tithi: 'Krishna Trayodashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Evening abhishekam for Lord Shiva to vanquish karma.' },
            { name: 'Bhaimi Ekadashi', nameTe: 'భైమీ ఏకాదశి', date: 'January 29, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Invokes prosperity and shields from negative planetary grids.' }
          ],
          'February': [
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'February 5, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Ganesha durva grass archana for domestic peace and wisdom.' },
            { name: 'Jaya Ekadashi', nameTe: 'జయా ఏకాదశి', date: 'February 13, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Removes ancestral blocks and brings spiritual victory.' },
            { name: 'Maha Shivaratri', nameTe: 'మహా శివరాత్రి', date: 'February 15, 2026', tithi: 'Magha Bahula Chaturdashi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'All-night divine Rudrabhishekam and Shiva Namakam chanting.' },
            { name: 'Pradosha Vratam', nameTe: 'ప్రదోష వ్రతం', date: 'February 27, 2026', tithi: 'Shukla Trayodashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Dignified Sandhya Kaala Bilva leaves offering to Lord Shiva.' }
          ],
          'March': [
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'March 6, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Modaka offering and sacred Ganesha Homam for material success.' },
            { name: 'Amalaki Ekadashi', nameTe: 'ఆమలకీ ఏకాదశి', date: 'March 14, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Amla tree puja invokes the health blessings of Lord Vishnu.' },
            { name: 'Sri Rama Navami', nameTe: 'శ్రీరామ నవమి', date: 'March 27, 2026', tithi: 'Chaitra Shuddha Navami', location: 'Bhadrachalam Rama Temple Hub', details: 'Sacred Sita-Rama wedding (Kalyanotsavam) performed live.' },
            { name: 'Papamochanika Ekadashi', nameTe: 'పాపమోచనిక ఏకాదశి', date: 'March 28, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Dissolves historical sins and anchors dharmic clarity.' }
          ],
          'April': [
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'April 5, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Vighneswara puja for steady focus and domestic harmony.' },
            { name: 'Kamada Ekadashi', nameTe: 'కామదా ఏకాదశి', date: 'April 13, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Fulfills pure spiritual desires and anchors family prosperity.' },
            { name: 'Varuthini Ekadashi', nameTe: 'వరూధిని ఏకాదశి', date: 'April 27, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Sacred protection from illnesses and absolute financial blocks.' },
            { name: 'Pradosha Vratam', nameTe: 'ప్రదోష వ్రతం', date: 'April 28, 2026', tithi: 'Shukla Trayodashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Evening abhishekam for complete mental peace.' }
          ],
          'May': [
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'May 5, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Auspicious Chaturthi prayers for child well-being and health.' },
            { name: 'Mohini Ekadashi', nameTe: 'మోహినీ ఏకాదశి', date: 'May 12, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Brings immense self-control and clears sensory distractions.' },
            { name: 'Apara Ekadashi', nameTe: 'అపరా ఏకాదశి', date: 'May 27, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Bestows limitless positive energy and wipes out bad karma.' },
            { name: 'Pradosha Vratam', nameTe: 'ప్రదోష వ్రతం', date: 'May 28, 2026', tithi: 'Shukla Trayodashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Subdue internal ego and seek cosmic peace.' }
          ],
          'June': [
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'June 3, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Obstacle removal and Ganapathi Homam.' },
            { name: 'Nirjala Ekadashi', nameTe: 'నిర్జల ఏకాదశి', date: 'June 11, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Waterless fasting that equals all 24 Ekadashis combined.' },
            { name: 'Yogini Ekadashi', nameTe: 'యోగినీ ఏకాదశి', date: 'June 26, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Cures physical ailments and guarantees deep spiritual growth.' },
            { name: 'Pradosha Vratam', nameTe: 'ప్రదోష వ్రతం', date: 'June 27, 2026', tithi: 'Shukla Trayodashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Sandhya Kaala Shambo Panchakshari archana.' }
          ],
          'July': [
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'July 3, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Sankashti Ganesha prayers for immediate family harmony.' },
            { name: 'Devshayani Ekadashi', nameTe: 'దేవశయనీ ఏకాదశి', date: 'July 11, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Start of the holy Chaturmasya period. Vishnu enters sleep state.' },
            { name: 'Kamika Ekadashi', nameTe: 'కామికా ఏకాదశి', date: 'July 25, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Ethically elevates ancestral lines to higher dimensions.' },
            { name: 'Guru Purnima', nameTe: 'గురు పౌర్ణమి', date: 'July 29, 2026', tithi: 'Ashadha Purnima', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Sacred Vyasa Puja and Guru Paduka Abhishekams.' }
          ],
          'August': [
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'August 1, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Obstacle destruction Ganesha Durva grass offering.' },
            { name: 'Putrada Ekadashi', nameTe: 'పుత్రదా ఏకాదశి', date: 'August 9, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Brings dynamic wisdom and long life blessings to children.' },
            { name: 'Aja Ekadashi', nameTe: 'అజా ఏకాదశి', date: 'August 24, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Bestows integrity and removes mental illusion.' },
            { name: 'Varalakshmi Vratam', nameTe: 'వరలక్ష్మీ వ్రతం', date: 'August 28, 2026', tithi: 'Shravana Shukla Shukravaram', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Grand Lakshmi Puja and sacred Kumkuma archana for ladies.' },
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'August 31, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Special Sankashti Chavithi Ganesha Pooja.' }
          ],
          'September': [
            { name: 'Sri Krishna Janmashtami', nameTe: 'శ్రీకృష్ణ జన్మాష్టమి', date: 'September 4, 2026', tithi: 'Shravana Bahula Ashtami', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Grand cow worship and Gopala Krishna infant milk abhishekam.' },
            { name: 'Parsva Ekadashi', nameTe: 'పార్శ్వ ఏకాదశి', date: 'September 8, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Lord Vishnu changes sleeping posture. Wipes out poverty.' },
            { name: 'Vinayaka Chaturthi', nameTe: 'వినాయక చతుర్థి', date: 'September 14, 2026', tithi: 'Bhadrapada Shuddha Chaturthi', location: 'Bhadrachalam Rama Temple Hub', details: 'Grand festival modaka offering and soil Ganesha worship.' },
            { name: 'Indira Ekadashi', nameTe: 'ఇందిరా ఏకాదశి', date: 'September 22, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Releases Pitru ancestors from deep karmic bondages.' },
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'September 29, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Ganesha Sankatahara Chavithi Pooja.' }
          ],
          'October': [
            { name: 'Papankusha Ekadashi', nameTe: 'పాపాంకుశ ఏకాదశి', date: 'October 7, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Controls bad thoughts and acts like a hook to catch sins.' },
            { name: 'Vijayadasami / Dasara', nameTe: 'విజయదశమి / దసరా', date: 'October 20, 2026', tithi: 'Ashwayuja Shuddha Dashami', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Shami Vriksha puja and victory blessings.' },
            { name: 'Rama Ekadashi', nameTe: 'రమా ఏకాదశి', date: 'October 22, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Gives multi-fold riches and spiritual purity.' },
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'October 29, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Obtain relief from ongoing career delays.' }
          ],
          'November': [
            { name: 'Utpanna Ekadashi', nameTe: 'ఉత్పన్న ఏకాదశి', date: 'November 6, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Commemorates the birth of Ekadashi Devi, the slayer of Mura.' },
            { name: 'Deepavali Lakshmi Puja', nameTe: 'దీపావళి లక్ష్మీ పూజ', date: 'November 8, 2026', tithi: 'Ashwayuja Amavasya', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Clay lamps illumination and pure cow ghee offerings.' },
            { name: 'Devotthana Ekadashi', nameTe: 'దేవోత్థాన ఏకాదశి', date: 'November 20, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Yadadri Narasimha Divine Shelter', details: 'Lord Vishnu wakes up. Marks the start of marriage season.' },
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'November 27, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Ganesha blessings for peace and academic focus.' }
          ],
          'December': [
            { name: 'Mokshada / Gita Jayanti', nameTe: 'మోక్షద ఏకాదశి / గీతా జయంతి', date: 'December 5, 2026', tithi: 'Krishna Ekadashi Tithi', location: 'Gurupadukam Srisailam Vedic Peetham', details: 'Sacred chanting of Bhagavad Gita and liberation blessings.' },
            { name: 'Vaikuntha Ekadashi', nameTe: 'వైకుంఠ ఏకాదశి', date: 'December 19, 2026', tithi: 'Shukla Ekadashi Tithi', location: 'Bhadrachalam Rama Temple Hub', details: 'Passing through Vaikuntha Dwaram for absolute salvation.' },
            { name: 'Sankatahara Chaturthi', nameTe: 'సంకటహర చతుర్థి', date: 'December 27, 2026', tithi: 'Krishna Chaturthi Tithi', location: 'Penugonda Sri Kaleshwar Goshala', details: 'Year-end obstacle removal prayers.' }
          ]
        };

        const activeMonthEvents = calendarEvents[activeCalMonth] || [];

        return (
          <div className="space-y-10 animate-fade-in text-left">
            {/* Calendar Main Showcase Bezel */}
            <div className="bg-gradient-to-br from-maroon-dk to-maroon text-cream border-2 border-gold/40 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(201,148,58,0.12)_0%,transparent_60%)] pointer-events-none"></div>
              
              <div className="text-center border-b border-gold/20 pb-5 mb-6">
                <Compass className="mx-auto text-gold w-12 h-12 mb-2 animate-spin-slow" />
                <h2 className="font-cinzel text-2xl md:text-3xl text-gold font-bold uppercase tracking-wider">
                  2026 Sacred Tithi & Festival Calendar
                </h2>
                <p className="font-telugu text-gold-pale text-xs font-bold mt-1">నిత్య పూజలు & మాస పర్వదినోత్సవములు</p>
                <p className="font-garamond text-xs text-cream/70 max-w-xl mx-auto mt-2 italic leading-relaxed">
                  Track the exact 2026 astronomical timings for Ganesha Sankatahara Chaturthi, bi-weekly Ekadashis, Pradoshams, and sacred Hindu festivals. View the consecrated temple, Goshala, or Vaidika Peetham location hosting each puja event live.
                </p>
              </div>

              {/* Month Slider Scroll Selector */}
              <div className="flex overflow-x-auto gap-2 pb-4 mb-6 border-b border-gold/10 scrollbar-thin scrollbar-thumb-gold max-w-4xl mx-auto">
                {calendarMonths.map(m => (
                  <button
                    key={m.name}
                    onClick={() => setActiveCalMonth(m.name)}
                    className={`px-4 py-2.5 rounded-xl shrink-0 font-cinzel text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-all border ${
                      activeCalMonth === m.name
                        ? 'bg-gold text-maroon-dk border-gold shadow-md'
                        : 'bg-maroon-dk/80 text-gold-pale border-gold/20 hover:bg-maroon'
                    }`}
                  >
                    <span>{m.name}</span>
                    <span className="block text-[8px] font-telugu normal-case opacity-80 mt-0.5">{m.nameTe}</span>
                  </button>
                ))}
              </div>

              {/* Display Events of Selected Month */}
              <div className="space-y-4 max-w-4xl mx-auto">
                <div className="font-cinzel text-xs text-gold-pale tracking-widest uppercase border-b border-gold/10 pb-2 mb-2 font-bold">
                  ✦ Consecrated Events in {activeCalMonth} 2026
                </div>
                
                {activeMonthEvents.length === 0 ? (
                  <p className="font-garamond italic text-sm text-cream/60 py-6 text-center">No major calendar events listed for this month.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {activeMonthEvents.map((evt, idx) => (
                      <div key={idx} className="bg-maroon-dk/50 border border-gold/25 rounded-2xl p-5 hover:border-gold/60 transition-all flex flex-col justify-between hover:shadow-lg">
                        <div className="space-y-2">
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="font-cinzel text-sm text-gold font-bold uppercase tracking-wide leading-tight">
                              {evt.name}
                            </h4>
                            <span className="bg-gold/10 text-gold-lt border border-gold/30 px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-mono font-bold shrink-0">
                              {evt.date.split(',')[0]}
                            </span>
                          </div>
                          
                          <span className="font-telugu text-[10px] text-gold-pale/80 font-bold block">{evt.nameTe}</span>
                          
                          <div className="text-[10px] text-cream/70 font-cinzel font-medium flex items-center gap-1">
                            <Clock size={12} className="text-gold" /> {evt.tithi}
                          </div>
                          
                          <p className="font-garamond text-xs text-cream/90 leading-relaxed italic">
                            "{evt.details}"
                          </p>
                        </div>

                        <div className="pt-3 border-t border-gold/15 mt-4 flex flex-col gap-2">
                          <div className="text-[10px] font-cinzel font-bold text-gold-pale flex items-center gap-1">
                            <MapPin size={12} className="text-gold animate-bounce" /> Host: <strong className="text-cream">{evt.location}</strong>
                          </div>
                          
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPackage(`${evt.name} (${evt.date})`);
                              setPackageModalOpen(true);
                            }}
                            className="w-full bg-gold hover:bg-gold-lt text-maroon-dk font-cinzel font-bold text-[9px] uppercase tracking-widest py-2 rounded shadow transition-all mt-1 active:scale-[0.98]"
                          >
                            Sponsor Live Sankalpam ✦
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Recurring Puja Packages Bezel */}
            <div className="bg-white border-2 border-gold/25 p-6 md:p-8 rounded-3xl shadow-md max-w-6xl mx-auto">
              <div className="text-center mb-6">
                <span className="bg-maroon/10 text-maroon text-[9px] px-2.5 py-1 rounded border border-gold/30 font-cinzel uppercase tracking-widest font-bold inline-block">
                  ✦ Sacred Recurring Consecrated Pujas
                </span>
                <h3 className="font-cinzel text-lg md:text-xl text-maroon-dk font-bold uppercase tracking-wider mt-1">
                  Monthly Repeating Puja Subscriptions
                </h3>
                <p className="font-garamond text-xs text-gray-500 max-w-xl mx-auto mt-1 italic">
                  Ensure permanent Gotra-Namarchanas and weekly blessings performed continuously by our Purohithas.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {packages.map((pkg, idx) => (
                  <div key={idx} className="bg-[#FCFBF8] border border-gold/20 hover:border-gold/50 rounded-2xl p-5 text-left flex flex-col justify-between hover:shadow-lg transition-all duration-300">
                    <div className="space-y-2">
                      <span className="bg-gold/15 text-maroon border border-gold/30 px-2 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold inline-block">
                        ✦ {pkg.badge}
                      </span>
                      <h4 className="font-cinzel text-xs text-maroon-dk font-bold uppercase tracking-wide">
                        {pkg.title}
                      </h4>
                      <p className="font-garamond text-xs text-gray-600 leading-relaxed font-garamond italic">
                        {pkg.desc}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-gray-100 mt-4 flex items-center justify-between">
                      <span className="text-[10px] text-gold-pale/75 italic">gurupadukam.com</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedPackage(pkg.title);
                          setPackageForm(prev => ({ ...prev, preferredDate: '', requirements: '' }));
                          setPackageModalOpen(true);
                        }}
                        className="bg-maroon hover:bg-maroon-md text-gold font-cinzel font-bold text-[9px] uppercase tracking-wider px-3 py-1.5 rounded transition-colors shadow-sm"
                      >
                        Register
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* ✦ TAB 1: VETTED PUROHIT DIRECTORY ✦ */}
      {activeTab === 'directory' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start animate-fade-in">
          {/* Priest Booking Column (8 Cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20 mb-6 space-y-4">
              <div className="flex flex-wrap justify-between items-center">
                <span className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
                  Filter by Hub Location:
                </span>
                <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
                  {['All', 'Hyderabad', 'Bengaluru', 'Chennai'].map(loc => (
                    <button
                      key={loc}
                      type="button"
                      onClick={() => setLocationFilter(loc)}
                      className={`font-cinzel text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded transition-all ${
                        locationFilter === loc
                          ? 'bg-maroon text-gold border border-gold/40 shadow-md'
                          : 'bg-cream text-maroon-md hover:bg-maroon/10 border border-gold/10'
                      }`}
                    >
                      {loc}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-3 border-t border-gold/15 space-y-3">
                <div className="relative flex items-center">
                  <Search size={14} className="absolute left-3 text-maroon/60" />
                  <input
                    type="text"
                    placeholder="Search by specialty (e.g. housewarming, marriage, homam, rigveda)..."
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    className="w-full bg-cream border border-gold/30 rounded-lg pl-9 pr-4 py-2 text-xs text-maroon-dk focus:outline-none focus:border-gold focus:ring-1 focus:ring-gold font-garamond shadow-inner placeholder-maroon/50"
                  />
                  {searchInput && (
                    <button
                      onClick={() => {
                        setSearchInput('');
                        setSpecializationFilter('');
                      }}
                      className="absolute right-3 text-[10px] uppercase font-cinzel text-maroon hover:text-maroon-dk font-bold"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Horizontal Swipable tags slider */}
                <div className="flex items-center gap-2 relative overflow-hidden">
                  <span className="font-cinzel text-[9px] text-maroon font-bold tracking-wider uppercase whitespace-nowrap flex-shrink-0">
                    Quick Tags:
                  </span>
                  
                  {/* Webkit scrollbar hiding style injection */}
                  <style dangerouslySetInnerHTML={{__html: `
                    .no-scrollbar::-webkit-scrollbar { display: none; }
                    .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
                  `}} />
                  
                  <div className="flex overflow-x-auto whitespace-nowrap gap-1.5 py-1 flex-1 no-scrollbar scroll-smooth">
                    <button
                      type="button"
                      onClick={() => setShowCategoryPopup(true)}
                      className="font-cinzel text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md bg-maroon text-gold border border-gold/30 hover:bg-maroon-md transition-all"
                    >
                      Browse Categories 🕉️
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSpecializationFilter('');
                        setSearchInput('');
                      }}
                      className={`font-cinzel text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md transition-all ${
                        specializationFilter === ''
                          ? 'bg-gold text-maroon-dk border border-gold shadow-sm shadow-gold/20'
                          : 'bg-cream text-maroon border border-gold/20 hover:bg-gold/10'
                      }`}
                    >
                      All Specialties
                    </button>
                    {getDynamicSpecialtyChips().map(category => {
                      const filterValue = category.toLowerCase();
                      return (
                        <button
                          key={category}
                          type="button"
                          onClick={() => {
                            setSpecializationFilter(filterValue);
                            setSearchInput(filterValue);
                          }}
                          className={`font-cinzel text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md transition-all ${
                            specializationFilter === filterValue
                              ? 'bg-gold text-maroon-dk border border-gold shadow-sm shadow-gold/20'
                              : 'bg-cream text-maroon border border-gold/20 hover:bg-gold/10'
                          }`}
                        >
                          {category}
                        </button>
                      );
                    })}
                  </div>
                  {/* Subtle visual fade indicator */}
                  <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-[#FAF8F5] to-transparent pointer-events-none"></div>
                </div>
              </div>

              {/* Acharya Badge Legend */}
              <div className="pt-3 border-t border-gold/15 flex items-center justify-between flex-wrap gap-2 text-[10px] text-maroon font-cinzel">
                <span className="font-bold tracking-wider uppercase">Acharya Badges:</span>
                <div className="flex flex-wrap gap-x-4 gap-y-1">
                  <span className="flex items-center gap-1">🥈 Silver (50+ Poojas)</span>
                  <span className="flex items-center gap-1">🥇 Gold (100+ Poojas)</span>
                </div>
              </div>
            </div>

            {msg && (
              <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-md ${
                msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                {msg.type === 'success' ? <CheckCircle size={20} className="text-green-600" /> : <ShieldAlert size={20} className="text-red-600" />}
                <span className="font-cinzel text-xs font-semibold tracking-wide">{msg.text}</span>
              </div>
            )}

            {/* ✦ CONSECRATED KULA ACHARYAS SHELF (Continuous Coordination) ✦ */}
            {(() => {
              const seenPriestIds = new Set();
              const uniqueConnectedPriests = [];
              if (devoteeQuotes) {
                for (const q of devoteeQuotes) {
                  if (((q.status === 'accepted' || q.status === 'Accepted') || (q.status === 'confirmed' || q.status === 'Confirmed')) && q.priest_phone) {
                    if (q.purohit_id && !seenPriestIds.has(q.purohit_id)) {
                      seenPriestIds.add(q.purohit_id);
                      uniqueConnectedPriests.push(q);
                    }
                  }
                }
              }

              if (uniqueConnectedPriests.length === 0) return null;

              return (
                <div className="bg-[#FAF7F2] border-2 border-gold/45 rounded-3xl p-5 md:p-6 mb-8 text-left animate-slide-up shadow-md">
                  <div className="flex items-center gap-2 border-b border-gold/25 pb-3 mb-4">
                    <Award className="text-maroon animate-spin-slow" size={20} />
                    <div>
                      <h4 className="font-cinzel text-xs md:text-sm font-bold text-maroon uppercase tracking-widest">
                        Your Consecrated Kula Purohithas
                      </h4>
                      <p className="text-[9px] text-gold font-cinzel font-semibold uppercase tracking-wider mt-0.5">
                        ✦ Direct Continuous Coordination Channel ✦
                      </p>
                    </div>
                  </div>

                  <p className="text-[10px] text-gray-500 font-garamond italic mb-4 leading-relaxed">
                    Hari Om! The direct coordinate exchanges for these Purohithas have been successfully unlocked. Under our continuous relationship model, you can maintain direct contact with them for future guidance, and directly book new rituals with them anytime.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {uniqueConnectedPriests.map((q: any) => (
                      <div key={q.purohit_id} className="bg-white border border-gold/15 p-4 rounded-xl shadow-xs space-y-3 relative overflow-hidden group hover:border-gold/45 transition-all duration-300">
                        {/* Filigree corner gold accent */}
                        <div className="absolute top-0 right-0 w-8 h-8 bg-gradient-to-bl from-gold/10 to-transparent"></div>

                        <div>
                          <h5 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider">{q.purohit_name}</h5>
                          <span className="text-[8px] bg-maroon/5 text-maroon font-cinzel uppercase px-2 py-0.5 rounded border border-maroon/10 inline-block mt-1">
                            {q.puja_type} Specialist
                          </span>
                        </div>

                        <div className="bg-emerald-50/60 border border-emerald-100 p-2.5 rounded-lg space-y-1 text-[9px] text-gray-700 leading-normal">
                          <div>📞 Phone: <span className="font-mono font-bold select-all text-gray-900">{q.priest_phone}</span></div>
                          <div>✉️ Email: <span className="select-all font-semibold text-gray-900">{q.priest_email}</span></div>
                        </div>

                        <div className="flex gap-2">
                          <a 
                            href={`https://wa.me/${q.priest_phone.replace(/[^0-9]/g, '')}?text=Hari%20Om%20Acharya%20ji!%20I%20am%20getting%20in%20touch%20for%20further%2520spiritual%2520guidance.`}
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="flex-grow flex items-center justify-center gap-1.5 py-1.5 bg-[#25D366] hover:bg-[#20BA5A] text-white text-[9px] font-bold font-cinzel uppercase rounded shadow-xs transition-colors"
                          >
                            WhatsApp
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedPriestIds([q.purohit_id]);
                              setActiveTab('quotes');
                              setQuoteForm(prev => ({
                                ...prev,
                                pujaType: q.puja_type || '',
                                requirements: ''
                              }));
                            }}
                            className="flex-grow py-1.5 bg-maroon hover:bg-maroon-md text-gold-pale text-[9px] font-cinzel font-bold uppercase rounded border border-gold/20 hover:border-gold/40 shadow-xs transition-colors"
                          >
                            ✦ Book Direct
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}

            {/* Booking Overlay Form */}
            {selectedPurohit && (
              <div className="bg-maroon-dk text-cream border-2 border-gold/40 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden animate-slide-up mb-8 text-left">
                <div className="flex justify-between items-center border-b border-gold/20 pb-3 mb-4">
                  <div>
                    <h3 className="font-cinzel text-lg text-gold font-bold uppercase tracking-wider">
                      Book Puja with {selectedPurohit.name}
                    </h3>
                    <p className="text-xs text-gold-pale italic">Location: {selectedPurohit.location} Hub Coordinate System</p>
                  </div>
                  <button
                    onClick={() => setSelectedPurohit(null)}
                    className="text-gold-pale hover:text-gold text-sm font-cinzel font-bold uppercase px-3 py-1 border border-gold/20 hover:border-gold/60"
                  >
                    Cancel
                  </button>
                </div>

                {/* Promo Card for Puja Kit discount */}
                <div className="bg-maroon/50 border border-gold/30 p-4 rounded-xl mb-6 flex flex-col sm:flex-row gap-4 items-center justify-between text-left relative overflow-hidden">
                  <div className="space-y-1">
                    <h4 className="font-cinzel text-xs font-bold text-gold uppercase tracking-wider flex items-center gap-1.5">
                      ✦ WhatsApp Pooja Items Integration
                    </h4>
                    <p className="font-garamond text-xs text-cream/90 leading-relaxed">
                      Upon booking your Purohit, the complete list of required sacred items for your selected Pooja will be instantly sent to your **WhatsApp**. 
                      Purchase your **Complete Puja Combo Kit** directly on <strong className="text-gold">gurupadukam.com</strong> and receive an exciting <strong className="text-yellow-400">15% off discount</strong>!
                    </p>
                  </div>
                </div>

                <form onSubmit={handlePurohitBooking} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Select Ritual Pooja Type</label>
                    <select
                      required
                      value={bookingForm.poojaType}
                      onChange={(e) => setBookingForm({ ...bookingForm, poojaType: e.target.value })}
                      className="bg-maroon border border-gold/20 rounded px-3 py-2 text-sm text-cream focus:outline-none focus:border-gold cursor-pointer"
                    >
                      <option value="">-- Choose Pooja --</option>
                      <option value="Satyanarayana Vratam">Sri Satyanarayana Swamy Vratam</option>
                      <option value="Griha Pravesham">Griha Pravesham (Housewarming)</option>
                      <option value="Upanayanam">Upanayanam (Thread Ceremony)</option>
                      <option value="Maha Ganapathy Homam">Maha Ganapathy Homam</option>
                      <option value="Vivaham">Vivaha Mahotsavam (Marriage Puja)</option>
                      <option value="Rudrabhishekam">Shravana Rudrabhishekam</option>
                      <option value="Maha Chandi Homam">Maha Chandi Homam (Harmony & Protection)</option>
                      <option value="Sudarsana Homam">Sri Sudarsana Homam (Victory & Peace)</option>
                      <option value="Aksharabhyasam">Aksharabhyasam (Child Education Initiation)</option>
                      <option value="Namakaranam">Namakaranam (Baby Naming Ceremony)</option>
                      <option value="Ayushya Homam">Ayushya Homam (Star Birthday Blessing)</option>
                      <option value="Shraddha Karyam">Traditional Shraddha / Pitru Karyam</option>
                      <option value="Custom Puja Ritual">Other Custom Ritual Ceremony</option>
                    </select>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Booking Date</label>
                    <input
                      type="date"
                      required
                      min="2026-05-25"
                      value={bookingForm.bookingDate}
                      onChange={(e) => setBookingForm({ ...bookingForm, bookingDate: e.target.value })}
                      className="bg-maroon border border-gold/20 rounded px-3 py-2 text-sm text-cream focus:outline-none focus:border-gold"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Preferred Time Slot</label>
                    <select
                      required
                      value={bookingForm.timeSlot}
                      onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                      className="bg-maroon border border-gold/20 rounded px-3 py-2 text-sm text-cream focus:outline-none focus:border-gold cursor-pointer"
                    >
                      <option value="">-- Choose Time Slot --</option>
                      <option value="06:00 AM - 08:30 AM">Pratahkalam (06:00 AM - 08:30 AM)</option>
                      <option value="09:00 AM - 11:30 AM">Madhyaahnam (09:00 AM - 11:30 AM)</option>
                      <option value="05:00 PM - 07:30 PM">Pradoshakalam (05:00 PM - 07:30 PM)</option>
                      <option value="Custom">Custom / Specific Time</option>
                    </select>
                    {bookingForm.timeSlot === 'Custom' && (
                      <input
                        type="text"
                        required
                        placeholder="Enter custom time slot (e.g. 10:30 AM)"
                        value={customTime}
                        onChange={(e) => setCustomTime(e.target.value)}
                        className="bg-maroon border border-gold/20 rounded px-3 py-2 text-sm text-cream focus:outline-none focus:border-gold mt-2 animate-fade-in"
                      />
                    )}
                    <p className="text-[10px] text-gold-pale/75 mt-1 italic">
                      ℹ️ A mandatory 1.5‑hour Vedic travel & purificatory preparation buffer is automatically block-scheduled before and after every booking.
                    </p>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Ritual Pooja Mode</label>
                    <select
                      required
                      value={bookingForm.ritualMode}
                      onChange={(e) => setBookingForm({ ...bookingForm, ritualMode: e.target.value })}
                      className="bg-maroon border border-gold/20 rounded px-3 py-2 text-sm text-cream focus:outline-none focus:border-gold cursor-pointer"
                    >
                      <option value="" disabled>-- Select Ritual Mode * --</option>
                      <option value="Offline">Offline (Traditional In-Person)</option>
                      <option value="Online">Online (Virtual Google Meet Session)</option>
                    </select>
                  </div>

                  {bookingForm.ritualMode === 'Online' && !user?.email && (
                    <div className="flex flex-col md:col-span-2">
                      <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">
                        Contact Email <span className="text-gold lowercase normal-case">(Required for Google Meet / Calendar Invites)</span>
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="Enter your email to receive calendar invites..."
                        value={bookingForm.email}
                        onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                        className="bg-maroon border border-gold/20 rounded px-3 py-2 text-sm text-cream focus:outline-none focus:border-gold"
                      />
                    </div>
                  )}

                  <div className="flex flex-col md:col-span-2">
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider">Ritual Location Full Address</label>
                      <button
                        type="button"
                        onClick={() => handleDetectLocation('booking')}
                        disabled={detectingLocation}
                        className="text-[10px] font-bold font-cinzel uppercase tracking-widest text-gold hover:text-gold-lt bg-maroon-dk/45 border border-gold/30 px-2.5 py-1 rounded transition-all flex items-center gap-1.5 active:scale-95 animate-pulse"
                      >
                        {detectingLocation ? '📍 Fetching GPS...' : '📍 Detect & Share GPS Pin'}
                      </button>
                    </div>
                    <textarea
                      required
                      rows={2}
                      placeholder="Enter flat number, society name, street details..."
                      value={bookingForm.address}
                      onChange={(e) => setBookingForm({ ...bookingForm, address: e.target.value })}
                      className="bg-maroon border border-gold/20 rounded px-3 py-2 text-sm text-cream focus:outline-none focus:border-gold font-garamond"
                    />
                  </div>

                  {/* Consecrated Convenience Fee & Billing Breakdown */}
                  <div className="md:col-span-2 bg-[#FAF6F0] border border-[#C9943A]/40 rounded-2xl p-4 my-2 text-left font-sans space-y-3">
                    <span className="font-cinzel text-[10px] text-[#5C0A20] tracking-widest font-bold uppercase block border-b border-[#C9943A]/30 pb-1.5">
                      ✦ SECURED PLATFORM CONVENIENCE BILLING
                    </span>
                    <div className="space-y-1.5 text-xs text-[#1F1815] font-mono">
                      <div className="flex justify-between">
                        <span>Priest Dakshina & Travel:</span>
                        <span className="text-[#5C0A20] font-bold">Filled by Purohit on Booking Card</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Platform Convenience Fee (Booking & Swap Protection):</span>
                        <span>₹29.00</span>
                      </div>
                      <div className="flex justify-between">
                        <span>GST (18% on Platform Convenience Fee):</span>
                        <span>₹5.22</span>
                      </div>
                      <div className="flex justify-between text-[#5C0A20] border-t border-dashed border-[#C9943A]/40 pt-2 font-bold text-sm">
                        <span>Platform Confirmation Charge Payable Now:</span>
                        <span>₹34.22</span>
                      </div>
                    </div>
                    <p className="text-[10px] text-[#1F1815]/70 font-garamond italic mt-1 leading-normal">
                      * Platform Policy Note: Gurupadukam charges only ₹29 + GST as a platform convenience fee. Traditional Dakshina is filled by the Purohit on the Booking Card, avoiding fee conflicts.
                    </p>
                  </div>

                  <div className="flex justify-end gap-3 md:col-span-2 pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase px-6 py-2.5 hover:shadow-[0_0_15px_rgba(201,148,58,0.4)] transition-all"
                    >
                      {loading ? 'Processing...' : 'Confirm Pooja Booking'}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* Purohit Sections & Cards List */}
            <div className="space-y-8 w-full text-left">
              {purohitGroups.every(g => g.list.length === 0) ? (
                <div className="text-center py-12 text-gray-500 font-garamond italic">
                  No verified priests available for this selection currently.
                </div>
              ) : (
                purohitGroups.map((group, gIdx) => {
                  if (group.list.length === 0) return null;
                  return (
                    <div key={gIdx} className="space-y-4">
                      {/* Section Title */}
                      <div className="border-b border-gold/20 pb-2 flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-maroon inline-block"></span>
                        <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest">
                          {group.title}
                        </h4>
                      </div>

                      {/* Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {group.list.slice(0, visibleCount).map(p => (
                          <div key={p.id} className="bg-white/90 backdrop-blur-md border border-gold/10 rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_rgba(201,148,58,0.15)] transition-all duration-300 flex flex-col sm:flex-row gap-4 items-center sm:items-start relative overflow-hidden text-center sm:text-left">
                            {/* Subtle top decoration */}
                            <div className="absolute top-0 right-0 w-24 h-1 bg-gradient-to-l from-gold/30 to-transparent"></div>
                            
                            <div className="relative flex-shrink-0 mx-auto sm:mx-0">
                              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gold/40 bg-maroon flex items-center justify-center text-gold-pale shadow-inner">
                                {p.image ? (
                                  <img src={p.image} alt={p.name || 'Priest'} className="w-full h-full object-cover" loading="lazy" />
                                ) : (
                                  <span className="font-cinzel text-xl font-bold uppercase tracking-wider">{p.name ? p.name.split(' ').filter(word => word && !['Shri', 'Sri'].includes(word)).map(n => n && n[0] ? n[0] : '').join('').slice(0, 2) : 'VA'}</span>
                                )}
                              </div>
                              {/* Verified Tiered Seal Overlay */}
                              {p.bookings_count >= 50 && (
                                <div 
                                  title={`Gurupadukam Verified - Completed ${p.bookings_count} Poojas`}
                                  className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br border shadow flex items-center justify-center text-xs text-white select-none z-10 font-bold border-[#C9943A] ${
                                    p.bookings_count >= 100 
                                      ? 'from-[#D4AF37] to-[#AA7C11] text-yellow-100' 
                                      : 'from-[#C0C0C0] to-[#808080] text-gray-100'
                                  }`}
                                >
                                  {p.bookings_count >= 100 ? '🥇' : '🥈'}
                                </div>
                              )}
                            </div>
                            
                            <div className="flex-1 min-w-0 space-y-2 text-left w-full">
                              <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between flex-wrap gap-1">
                                <h3 className="font-cinzel text-md text-maroon-dk font-bold tracking-wide text-center sm:text-left">
                                  {p.name || 'Vaidik Scholar'}
                                </h3>
                                <span className="flex items-center gap-0.5 text-xs font-bold text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-200">
                                  <Star size={12} className="fill-yellow-500 text-yellow-500" /> {Number(p.rating || 5.0).toFixed(1)}
                                </span>
                              </div>

                              <div className="flex flex-wrap justify-center sm:justify-start gap-x-3 gap-y-1 text-[10px] text-gray-500 font-cinzel">
                                <span className="flex items-center gap-1"><MapPin size={11} className="text-gold" /> {p.location} Hub</span>
                                <span className="flex items-center gap-1">
                                  <Award size={11} className="text-gold" /> 
                                  {p.bookings_count} Bookings{p.bookings_count >= 100 ? ' (Gold Badge 🥇)' : p.bookings_count >= 50 ? ' (Silver Badge 🥈)' : ''}
                                </span>
                              </div>

                              <p className="text-xs text-gray-700 italic font-garamond line-clamp-2 text-center sm:text-left">
                                Specialized: {p.specialization}
                              </p>

                              <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2 pt-2 border-t border-gold/10 w-full">
                                {/* Multi-Select Bidding Checkbox/Toggle */}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setSelectedPriestIds(prev => {
                                      const isSelected = prev.includes(p.id);
                                      if (isSelected) {
                                        return prev.filter(id => id !== p.id);
                                      } else {
                                        if (prev.length >= 3) {
                                          alert("You can select up to 3 Purohits for a quotation request.");
                                          return prev;
                                        }
                                        return [...prev, p.id];
                                      }
                                    });
                                  }}
                                  className={`font-cinzel font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 rounded transition-all shadow-sm border ${
                                    selectedPriestIds.includes(p.id)
                                      ? 'bg-gold text-maroon border-gold'
                                      : 'bg-white text-gray-500 hover:bg-gold/15 border-gold/30'
                                  }`}
                                >
                                  {selectedPriestIds.includes(p.id) ? '✦ Selected' : '✦ Add Bidding'}
                                </button>

                                <button
                                  onClick={() => navigate(`/acharya/${p.id}`)}
                                  className="border border-maroon hover:bg-maroon/10 text-maroon font-cinzel font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 rounded transition-colors shadow-sm"
                                >
                                  Profile 🕉️
                                </button>

                                <button
                                  onClick={() => {
                                    setHoroscopeForm(prev => ({ ...prev, priestId: String(p.id) }));
                                    const element = document.getElementById('astrology-card');
                                    if (element) {
                                      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                                    }
                                  }}
                                  className="border border-gold hover:bg-gold/15 text-maroon font-cinzel font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 rounded transition-all shadow-sm"
                                >
                                  Horoscope 🌌
                                </button>

                                <button
                                  onClick={() => setSelectedPurohit(p)}
                                  className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 rounded transition-colors shadow-sm"
                                >
                                  Book Priest
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {(() => {
              const totalPurohitsInGroups = purohitGroups.reduce((acc, g) => acc + g.list.length, 0);
              const totalVisiblePurohits = purohitGroups.reduce((acc, g) => acc + Math.min(g.list.length, visibleCount), 0);
              if (totalPurohitsInGroups > totalVisiblePurohits) {
                return (
                  <div className="flex justify-center pt-6">
                    <button
                      type="button"
                      onClick={() => setVisibleCount(prev => prev + 8)}
                      className="px-6 py-2.5 border border-gold hover:bg-gold/15 text-maroon font-cinzel font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md flex items-center gap-2"
                    >
                      Show More Acharyas <Plus size={14} />
                    </button>
                  </div>
                );
              }
              return null;
            })()}

            {/* Floating Selection Bar for Justdial-style multi-quote bidding */}
            {selectedPriestIds.length > 0 && (
              <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50 bg-white/95 backdrop-blur-md border-2 border-gold/45 shadow-[0_10px_35px_rgba(92,10,32,0.22)] px-6 py-4 rounded-2xl flex items-center justify-between gap-6 max-w-lg w-full animate-slide-up">
                <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-maroon via-gold to-maroon rounded-t-2xl"></div>
                <div className="text-left space-y-1">
                  <span className="font-cinzel text-[10px] font-bold text-gold tracking-widest uppercase block">✦ Bidding Desk Active ✦</span>
                  <p className="text-xs text-maroon-dk font-bold font-cinzel">
                    Selected Purohithas: <span className="font-mono text-sm text-maroon font-bold">{selectedPriestIds.length} / 3</span>
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedPriestIds([])}
                    className="px-3 py-2 border border-gray-300 hover:bg-gray-50 text-[10px] font-cinzel font-bold uppercase rounded-lg transition-all"
                  >
                    Clear
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab('quotes');
                      setQuoteForm(prev => ({
                        ...prev,
                        purohitId: ''
                      }));
                    }}
                    className="px-4 py-2 bg-maroon hover:bg-maroon-md text-gold-pale text-[10px] font-cinzel font-bold uppercase rounded-lg shadow transition-all flex items-center gap-1 active:scale-98"
                  >
                    Request Bids <ArrowRight size={10} />
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Horoscope / Astrology Booking Column (4 Cols) */}
          <div id="astrology-card" className="lg:col-span-4 bg-maroon-dk text-cream border-2 border-gold/40 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden text-left">
            <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full border border-gold/10 pointer-events-none"></div>
            
            <div className="text-center border-b border-gold/20 pb-4 mb-6">
              <Compass className="mx-auto text-gold w-10 h-10 mb-1.5 animate-spin-slow" />
              <h2 className="font-cinzel text-xl text-gold font-bold uppercase tracking-wider">Astrology Consultations</h2>
              <p className="text-xs font-telugu text-gold-pale font-bold mt-1">జాతక విశ్లేషణ & జన్మ కుండలి</p>
            </div>

            {horoscopeMsg && (
              <div className={`p-3.5 mb-6 rounded-lg text-xs font-semibold ${
                horoscopeMsg.type === 'success' ? 'bg-green-100/90 text-green-900 border border-green-200' : 'bg-red-100/90 text-red-900 border border-red-200'
              }`}>
                {horoscopeMsg.text}
              </div>
            )}

            <form onSubmit={handleHoroscopeBooking} className="space-y-4">
              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Select Astrologer / Purohit</label>
                <select
                  value={horoscopeForm.priestId}
                  onChange={(e) => setHoroscopeForm({ ...horoscopeForm, priestId: e.target.value })}
                  className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                >
                  <option value="">No preference (Hub-Assigned Astrologer)</option>
                  {purohits.map((p) => (
                    <option key={p.id} value={p.id}>{p.name} - {p.specialization}</option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Devotee Full Name</label>
                <input
                  type="text"
                  required
                  placeholder="Name as per birth charts"
                  value={horoscopeForm.name}
                  onChange={(e) => setHoroscopeForm({ ...horoscopeForm, name: e.target.value })}
                  className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Date of Birth (DOB)</label>
                <input
                  type="date"
                  required
                  value={horoscopeForm.dob}
                  onChange={(e) => setHoroscopeForm({ ...horoscopeForm, dob: e.target.value })}
                  className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Time of Birth (TOB)</label>
                <input
                  type="time"
                  required
                  value={horoscopeForm.tob}
                  onChange={(e) => setHoroscopeForm({ ...horoscopeForm, tob: e.target.value })}
                  className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Place of Birth (POB)</label>
                <input
                  type="text"
                  required
                  placeholder="City, State (e.g. Hyderabad, TS)"
                  value={horoscopeForm.pob}
                  onChange={(e) => setHoroscopeForm({ ...horoscopeForm, pob: e.target.value })}
                  className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col">
                  <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Preferred Date</label>
                  <input
                    type="date"
                    required
                    min="2026-05-25"
                    value={horoscopeForm.slotDate}
                    onChange={(e) => setHoroscopeForm({ ...horoscopeForm, slotDate: e.target.value })}
                    className="bg-maroon border border-gold/20 rounded px-2.5 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Preferred Time</label>
                  <input
                    type="time"
                    required
                    value={horoscopeForm.slotTime}
                    onChange={(e) => setHoroscopeForm({ ...horoscopeForm, slotTime: e.target.value })}
                    className="bg-maroon border border-gold/20 rounded px-2.5 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase tracking-widest py-3 hover:shadow-lg transition-all"
              >
                {loading ? 'Scheduling...' : 'Schedule Reading Slot'}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-gold/10 text-[10px] text-gold-pale/70 text-center leading-relaxed">
              *Horoscopes are mapped with astro-coordinates and verified by {horoscopeForm.priestId ? (purohits.find(p => String(p.id) === String(horoscopeForm.priestId))?.name || 'Shri Srinivasa Acharya') : 'Shri Srinivasa Acharya'}. Details are strictly secure.
            </div>
          </div>
        </div>
      )}

      {/* ✦ TAB 3: CEREMONY QUOTATIONS EXCHANGE ✦ */}
      {activeTab === 'quotes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start text-left animate-fade-in">
          {/* Custom Request Form (5 Cols) */}
          <div className="lg:col-span-5 bg-maroon-dk text-cream border-2 border-gold/40 rounded-2xl p-6 md:p-8 shadow-xl relative overflow-hidden">
            <div className="text-center border-b border-gold/20 pb-4 mb-6">
              <Compass className="mx-auto text-gold w-10 h-10 mb-1.5 animate-spin-slow" />
              <h2 className="font-cinzel text-xl text-gold font-bold uppercase tracking-wider">Request Custom Quote</h2>
              <p className="text-[10px] text-gold-pale font-bold mt-1 font-cinzel">శ్రీ గురుపాదుకం ప్రత్యేక వైదిక క్రతువులు</p>
            </div>

            <form onSubmit={handleQuoteSubmit} className="space-y-4">
              <div className="flex flex-col">
                <label className="text-[10px] text-gold font-cinzel uppercase tracking-wider mb-1 block border-b border-gold/15 pb-1">Select Vetted Priest(s) (1 to 3)</label>
                
                {selectedPriestIds.length > 0 ? (
                  <div className="bg-maroon/20 border border-gold/30 rounded p-3.5 space-y-2 text-xs text-left mb-3">
                    <span className="block text-[9px] uppercase tracking-wider text-gold-pale font-cinzel font-bold">Selected Purohithas for Bidding:</span>
                    <div className="divide-y divide-gold/10 font-sans text-cream">
                      {selectedPriestIds.map(id => {
                        const priest = purohits.find(p => p.id === id);
                        return (
                          <div key={id} className="py-1.5 flex justify-between items-center gap-2">
                            <span className="font-semibold">{priest ? priest.name : 'Vetted Acharya'}</span>
                            <button
                              type="button"
                              onClick={() => setSelectedPriestIds(prev => prev.filter(x => x !== id))}
                              className="text-red-300 hover:text-red-400 font-bold text-[9px] uppercase font-sans tracking-wider"
                            >
                              Remove
                            </button>
                          </div>
                        );
                      })}
                    </div>
                    <p className="text-[9px] text-gold-pale/75 font-garamond italic mt-1.5 leading-normal">
                      *Quotations will be requested from these selected Purohithas. Bids remain private between you and each priest.
                    </p>
                  </div>
                ) : (
                  <div className="bg-maroon/15 border border-gold/10 rounded p-4 text-center text-xs text-gold-pale font-garamond mb-3 leading-relaxed">
                    ⚠️ No priests selected for bidding. Please go back to the <button type="button" onClick={() => setActiveTab('directory')} className="text-gold font-bold underline font-sans">Purohitha Directory</button> to select up to 3 priests for quotation bidding.
                  </div>
                )}
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Ceremony Ritual Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Maha Chandi Homam at Factory"
                  value={quoteForm.pujaType}
                  onChange={(e) => setQuoteForm({ ...quoteForm, pujaType: e.target.value })}
                  className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Preferred Date</label>
                <input
                  type="date"
                  required
                  min="2026-05-25"
                  value={quoteForm.preferredDate}
                  onChange={(e) => setQuoteForm({ ...quoteForm, preferredDate: e.target.value })}
                  className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Special Requirements</label>
                <textarea
                  rows={3}
                  placeholder="Specify guest count, space constraints, specific samidha types or items required..."
                  value={quoteForm.requirements}
                  onChange={(e) => setQuoteForm({ ...quoteForm, requirements: e.target.value })}
                  className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-garamond"
                />
              </div>

              <button
                type="submit"
                disabled={submittingQuote}
                className="w-full bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase tracking-widest py-3 hover:shadow-lg transition-all"
              >
                {submittingQuote ? 'Submitting...' : 'Submit Quote Request'}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-gold/10 text-[10px] text-gold-pale/70 text-center leading-relaxed">
              *Once submitted, the priest or hub admin will respond with custom pricing quotes and preparation guidelines in Rupees.
            </div>
          </div>

          {/* Active Quotes Ledger (7 Cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20 text-left">
              <h3 className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
                My Custom Ceremony Quotations Ledger
              </h3>
            </div>

            {devoteeQuotes && devoteeQuotes.length > 0 ? (
              <div className="space-y-4">
                {devoteeQuotes.map((q: any) => (
                  <div key={q.id} className="bg-white border border-gold/20 rounded-2xl p-6 shadow-sm text-left flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-lg transition-all">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="bg-maroon-dk/10 text-maroon font-cinzel font-bold text-[10px] uppercase px-2 py-0.5 rounded border border-maroon/20">
                          {q.puja_type}
                        </span>
                        <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                          q.status === 'accepted' ? 'bg-green-100 text-green-700' :
                          q.status === 'rejected' ? 'bg-red-100 text-red-700' :
                          q.status === 'quoted' ? 'bg-blue-100 text-blue-700 animate-pulse' :
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {q.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 font-cinzel font-semibold">
                        Date: {q.preferred_date} | Priest: {q.purohit_name || 'Hub Assigned'}
                      </p>
                      {q.requirements && (
                        <p className="text-xs text-gray-700 font-garamond italic bg-cream/30 p-2.5 rounded border border-gold/10 leading-relaxed">
                          Requirements: {q.requirements}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col items-end justify-center gap-2 border-t md:border-t-0 pt-4 md:pt-0 border-gray-100 min-w-[150px]">
                      {q.status === 'pending' && (
                        <span className="text-[10px] text-gray-400 italic">Waiting for quote...</span>
                      )}
                      {q.status === 'quoted' && (
                        <div className="text-right space-y-2 w-full">
                          <div className="text-xs font-cinzel font-bold text-maroon">
                            Quote: <span className="text-base font-bold font-mono text-gray-900">₹{q.quote_amount}</span>
                          </div>
                          <div className="flex gap-2 justify-end">
                            <button
                              type="button"
                              onClick={() => rejectQuote(q.id)}
                              className="px-2.5 py-1 border border-red-300 text-red-600 hover:bg-red-50 text-[9px] font-cinzel font-bold uppercase rounded"
                            >
                              Reject
                            </button>
                            <button
                              type="button"
                              onClick={() => acceptQuote(q.id)}
                              className="px-3 py-1 bg-maroon hover:bg-maroon-md text-gold-pale text-[9px] font-cinzel font-bold uppercase rounded shadow-sm"
                            >
                              Accept
                            </button>
                          </div>
                        </div>
                      )}
                      {q.status === 'accepted' || q.status === 'Accepted' ? (
                        <div className="text-right w-full">
                          <span className="text-xs text-green-600 font-bold block animate-bounce">✓ Consecrated Contact Established</span>
                          <span className="text-[10px] font-mono text-gray-500 block">Dakshina: ₹{q.quote_amount}</span>
                          
                          {q.priest_phone && (
                            <div className="bg-emerald-50 border border-emerald-250 p-3 rounded-xl space-y-1.5 mt-2 animate-fade-in text-left shadow-sm w-full">
                              <p className="text-[10px] text-emerald-850 font-cinzel font-bold uppercase tracking-wider">📞 Priest Contact coordinates</p>
                              <div className="text-[10px] space-y-1 text-gray-800">
                                <div>Phone: <span className="font-mono font-bold select-all">{q.priest_phone}</span></div>
                                <div>Email: <span className="select-all font-semibold">{q.priest_email}</span></div>
                              </div>
                              <a 
                                href={`https://wa.me/${q.priest_phone.replace(/[^0-9]/g, '')}?text=Hari%20Om%20Acharya%20ji!%20I%20finalized%20your%20quotation%20on%20Gurupadukam%20for%20the%20${encodeURIComponent(q.puja_type)}%20ceremony.`}
                                target="_blank" 
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 mt-1 px-2.5 py-1 bg-[#25D366] hover:bg-[#20BA5A] text-white text-[9px] font-bold font-cinzel uppercase rounded shadow transition-all"
                              >
                                Chat on WhatsApp
                              </a>
                            </div>
                          )}
                        </div>
                      ) : null}
                      {(q.status === 'rejected' || q.status === 'Rejected') && (
                        <span className="text-xs text-red-600 font-bold">✗ Quote Rejected</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12 bg-white border border-gold/15 rounded-2xl italic text-gray-400 font-garamond">
                You have not submitted any ceremony custom quote requests yet.
              </div>
            )}
          </div>
        </div>
      )}


      {/* ✦ PUJA ITEMS LIST CUSTOMIZER OVERLAY MODAL ✦ */}
      {bookingSuccessData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fade-in text-left">
          <div className="bg-[#FAF8F5] border-2 border-gold/40 shadow-2xl max-w-2xl w-full p-6 md:p-8 rounded-2xl animate-slide-up relative max-h-[90vh] overflow-y-auto">
            <button 
              type="button" 
              onClick={() => setBookingSuccessData(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white hover:bg-maroon hover:text-gold-pale text-maroon flex items-center justify-center shadow-md transition-colors"
            >
              <X size={16} />
            </button>

            {/* ✦ Collapsible 3D REALTIME INTERACTIVE ASHIRVADAM BLESSING PANEL ✦ */}
            {!isAshirvadamOpen ? (
              <div className="bg-gradient-to-r from-maroon via-maroon-dk to-maroon border border-gold/45 rounded-xl p-3.5 mb-4 shadow-md flex justify-between items-center text-cream">
                <div className="flex items-center gap-3 text-left">
                  <span className="text-2xl">🙏</span>
                  <div>
                    <span className="font-cinzel text-xs font-bold text-gold uppercase tracking-wider block">Sacred Real-Time Ashirvadam</span>
                    <span className="text-[10px] text-gray-300 font-sans block">Tap to receive traditional Sanskrit blessings from your assigned Purohitha</span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAshirvadamOpen(true)}
                  className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-[10px] uppercase tracking-wider py-1.5 px-3 rounded shadow-sm hover:scale-102 active:scale-98 transition-all shrink-0"
                >
                  Touch Feet & Bless
                </button>
              </div>
            ) : (
              <div className="bg-gradient-to-br from-[#200500] to-[#0A0200] border-2 border-gold/50 rounded-2xl p-6 mb-6 shadow-2xl relative overflow-hidden text-center text-cream">
                <button
                  type="button"
                  onClick={() => setIsAshirvadamOpen(false)}
                  className="absolute top-3 right-3 text-cream/50 hover:text-gold text-xs font-sans font-bold"
                >
                  Collapse ✕
                </button>
                
                {/* Dynamic falling golden akshata particles during showering stage */}
                {blessingStage === 'showering' && (
                  <div className="absolute inset-0 pointer-events-none z-30 overflow-hidden">
                    {[...Array(30)].map((_, i) => (
                      <div 
                        key={i} 
                        className="absolute bg-gold rounded-full animate-fall"
                        style={{
                          width: `${Math.random() * 6 + 3}px`,
                          height: `${Math.random() * 6 + 3}px`,
                          left: `${Math.random() * 100}%`,
                          top: `-10px`,
                          animationDuration: `${Math.random() * 1.5 + 1}s`,
                          animationDelay: `${Math.random() * 0.8}s`
                        }}
                      />
                    ))}
                    {/* CSS keyframe animation for akshata/flower falling */}
                    <style dangerouslySetInnerHTML={{__html: `
                      @keyframes fall {
                        0% { transform: translateY(-10px) rotate(0deg); opacity: 1; }
                        100% { transform: translateY(350px) rotate(360deg); opacity: 0; }
                      }
                      .animate-fall {
                        animation-name: fall;
                        animation-timing-function: linear;
                        animation-iteration-count: infinite;
                      }
                    `}} />
                  </div>
                )}

                <div className="relative z-10 max-w-sm mx-auto space-y-4">
                  <span className="bg-gold/15 text-gold border border-gold/30 px-3 py-1 rounded text-[9px] uppercase tracking-widest font-cinzel font-bold inline-block">
                    ✦ Sacred Real-Time Ashirvadam ✦
                  </span>
                  
                  <h3 className="font-cinzel text-md text-gold font-bold uppercase tracking-wider">
                    Receive Vedic Blessing
                  </h3>

                  {/* 3D Priest Avatar Container */}
                  <div className="w-40 h-40 mx-auto bg-gradient-to-b from-maroon/20 to-maroon-dk/40 rounded-full border-2 border-gold/35 flex items-center justify-center relative overflow-hidden shadow-[0_0_30px_rgba(201,148,58,0.25)]">
                    {/* Outer glowing halo */}
                    <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(201,148,58,0.3)_0%,transparent_75%)] animate-pulse"></div>
                    
                    {/* Dynamic Bending Priest SVG */}
                    <svg 
                      className="w-32 h-32 transform transition-all duration-[1000ms] ease-in-out relative z-10"
                      style={{
                        transformOrigin: 'bottom center',
                        transform: blessingStage === 'bending' || blessingStage === 'showering' 
                          ? 'scale(1.05) rotateX(15deg) translateY(5px)' 
                          : 'scale(1) rotateX(0deg) translateY(0px)'
                      }}
                      viewBox="0 0 100 100"
                    >
                      {/* Head / Forehead with Tilak */}
                      <circle cx="50" cy="30" r="14" fill="#E6A672" />
                      <line x1="50" y1="20" x2="50" y2="28" stroke="#8B1619" strokeWidth="2.5" />
                      <circle cx="50" cy="24" r="1.5" fill="#C9943A" />
                      
                      {/* Traditional Shaven hair/Tonsure with Choti knot */}
                      <path d="M38 25 Q35 15 50 15 Q65 15 62 25 Z" fill="#1C1A17" />
                      <circle cx="60" cy="18" r="3" fill="#1C1A17" />
                      
                      {/* Eyes and peaceful smile */}
                      <path d="M44 32 Q46 34 47 32" stroke="#1C1A17" strokeWidth="1" fill="none" />
                      <path d="M53 32 Q54 34 56 32" stroke="#1C1A17" strokeWidth="1" fill="none" />
                      <path d="M47 38 Q50 40 53 38" stroke="#8B1619" strokeWidth="1" fill="none" />

                      {/* Sacred Janeu Threads / Rudraksha Necklaces */}
                      <path d="M36 44 Q50 56 64 44" fill="none" stroke="#C9943A" strokeWidth="1.5" strokeDasharray="2,2" />
                      <circle cx="50" cy="46" r="2" fill="#5C0A20" />
                      
                      {/* Torso wearing traditional saffron/gold angavastram */}
                      <path d="M22 68 C22 45, 78 45, 78 68 Z" fill="#E58E26" />
                      {/* Saffron Wrap Details */}
                      <path d="M25 60 Q50 50 75 60" fill="none" stroke="#F39C12" strokeWidth="3" />
                      <path d="M22 68 Q50 64 78 68" fill="none" stroke="#D35400" strokeWidth="2.5" />
                      
                      {/* Blessing Right Hand (abhaya mudra) - rises on blessing */}
                      <g 
                        className="transition-transform duration-500"
                        style={{
                          transformOrigin: '25px 50px',
                          transform: blessingStage === 'showering' || blessingStage === 'blessed'
                            ? 'translateY(-6px) rotate(-15deg)'
                            : 'translateY(0px) rotate(0deg)'
                        }}
                      >
                        <path d="M24 50 Q20 40 25 34 Q30 40 28 50 Z" fill="#E6A672" />
                        {/* Abhaya mudra glow circle */}
                        {(blessingStage === 'showering' || blessingStage === 'blessed') && (
                          <circle cx="25" cy="34" r="5" fill="none" stroke="#C9943A" strokeWidth="1" className="animate-ping" />
                        )}
                      </g>

                      {/* Left hand holding copper vessel of sacred akshata */}
                      <rect x="66" y="52" width="12" height="8" rx="2" fill="#D35400" stroke="#C9943A" strokeWidth="1" />
                      <path d="M68 52 Q72 45 76 52 Z" fill="#F1C40F" />
                    </svg>
                  </div>

                  {/* Blessing Status Text */}
                  <div className="space-y-2">
                    {blessingStage === 'idle' && (
                      <p className="font-garamond text-sm text-cream/70 italic">
                        Touch the Priest's feet to receive the dynamic Sanskrit Ashirvadam and traditional blessings.
                      </p>
                    )}
                    {blessingStage === 'bending' && (
                      <p className="font-cinzel text-xs text-yellow-300 font-bold animate-pulse tracking-widest">
                        ✦ Bending and Preparing Blessings... ✦
                      </p>
                    )}
                    {blessingStage === 'showering' && (
                      <div className="space-y-1 animate-fade-in">
                        <p className="font-telugu text-md text-gold font-bold animate-bounce tracking-wide">
                          " దీర్ఘాయుష్మాన్ భవ! సకల ఐశ్వర్య సిద్ధిరస్తు! "
                        </p>
                        <p className="font-mono text-[9px] text-emerald-400 font-bold uppercase tracking-widest">
                          🔊 Vedic chanting Swasti Na Indro active...
                        </p>
                      </div>
                    )}
                    {blessingStage === 'blessed' && (
                      <div className="space-y-1.5 animate-slide-up text-left bg-gold/10 border border-gold/30 p-3 rounded-xl">
                        <span className="font-cinzel font-bold text-gold uppercase tracking-wider block text-[9px] text-center">✓ Sacred Blessing Transferred</span>
                        <p className="font-telugu text-xs text-yellow-300 font-semibold leading-relaxed text-center">
                          హరిః ఓమ్। స్వస్తి నః ఇంద్రో వృద్ధశ్రవాః స్వస్తి నః పూషా విశ్వవేదాః। స్వస్తి నస్తాక్ష్యో అరిష్టనేమిః స్వస్తి నో బృహస్పతిర్దధాతు॥
                        </p>
                        <p className="font-garamond text-[11px] text-cream/80 text-center italic">
                          "May the universal forces of goodness shield your family, remove all obstacles, and anchor peace and supreme prosperity!"
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Interactive Action Trigger */}
                  <button
                    type="button"
                    disabled={blessingStage === 'bending' || blessingStage === 'showering'}
                    onClick={() => playBlessingAcoustic(bookingSuccessData.priestName)}
                    className={`w-full py-3.5 px-4 font-cinzel font-bold text-xs uppercase tracking-widest rounded-xl transition-all shadow-md flex items-center justify-center gap-2 active:scale-95 ${
                      blessingStage === 'blessed'
                        ? 'bg-transparent border border-gold text-gold hover:bg-gold/10'
                        : 'bg-gradient-to-r from-gold to-gold-lt text-maroon-dk hover:shadow-[0_0_20px_rgba(201,148,58,0.5)]'
                    }`}
                  >
                    {blessingStage === 'idle' ? '🙏 Touch Priest Feet & Receive Ashirvadam' :
                     blessingStage === 'bending' ? 'Bow In Respect...' :
                     blessingStage === 'showering' ? 'Receiving Sacred Akshata...' :
                     '🙏 Touch Feet to Re-Chant Blessing'}
                  </button>
                </div>
              </div>
            )}

            {/* ✦ DOWNLOAD / PRINT SACRED BOOKING CARD BUTTON ✦ */}
            <button
              type="button"
              onClick={() => {
                const printContent = `
                  <html>
                    <head>
                      <title>GuruPadukam Booking Card - ${bookingSuccessData.bookingId}</title>
                      <style>
                        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Garamond:ital,wght@0,600;1,400&display=swap');
                        body { font-family: 'Garamond', serif; background: #FDFAF4; color: #3A0C11; padding: 40px; text-align: center; }
                        .card { border: 4px double #C9943A; padding: 35px; background: #FFF; max-width: 500px; margin: auto; box-shadow: 0 10px 40px rgba(0,0,0,0.1); border-radius: 16px; border-style: double; }
                        .header h1 { font-family: 'Cinzel', serif; font-size: 28px; color: #8B1619; margin: 0; text-transform: uppercase; letter-spacing: 2px; }
                        .header p { font-family: 'Cinzel', serif; font-size: 10px; color: #C9943A; margin: 5px 0 0 0; letter-spacing: 3px; font-weight: bold; }
                        .details { margin: 25px 0; text-align: left; font-size: 15px; line-height: 1.9; border-top: 1px solid #C9943A; border-bottom: 1px solid #C9943A; padding: 20px 0; }
                        .field { font-family: 'Cinzel', serif; font-size: 11px; font-weight: bold; color: #8B1619; display: inline-block; width: 160px; letter-spacing: 1px; }
                        .footer { font-size: 13px; color: #555; margin-top: 20px; font-style: italic; }
                        .stamp { display: inline-block; margin-top: 15px; border: 2px solid #28a745; color: #28a745; text-transform: uppercase; font-family: 'Cinzel', serif; font-size: 10px; font-weight: bold; padding: 4px 10px; border-radius: 4px; transform: rotate(-3deg); }
                      </style>
                    </head>
                    <body>
                      <div class="card">
                        <div class="header">
                          <h1>GuruPadukam</h1>
                          <p>Sacred Booking Invitation & Pass</p>
                        </div>
                        <div class="details">
                          <div><span class="field">Booking ID:</span> <strong style="font-family: monospace;">${bookingSuccessData.bookingId}</strong></div>
                          <div><span class="field">Ritual Pooja:</span> ${bookingSuccessData.poojaType}</div>
                          <div><span class="field">Vedic Purohita:</span> ${bookingSuccessData.priestName}</div>
                          <div><span class="field">Muhurtham Date:</span> ${bookingSuccessData.date}</div>
                          <div><span class="field">Time Slot:</span> ${bookingSuccessData.time}</div>
                          <div><span class="field">Pooja Mode:</span> ${bookingSuccessData.ritualMode}</div>
                          <div><span class="field">Security Escrow:</span> Locked & Secured (GST Paid)</div>
                          <div><span class="field">Service Address:</span> ${bookingSuccessData.address}</div>
                        </div>
                        <div class="stamp">✓ Verified & Consecrated</div>
                        <div class="footer">
                          <p>May this holy ceremony bring supreme peace, abundance, and cosmic alignment to your home. 🙏</p>
                          <small style="font-family: 'Cinzel', serif; font-size: 8px; color: #999; display: block; margin-top: 15px; letter-spacing: 1px;">gurupadukam.com • Secure Vedic Coordination Platform</small>
                        </div>
                      </div>
                      <script>window.print();</script>
                    </body>
                  </html>
                `;
                const win = window.open('', '_blank');
                if (win) {
                  win.document.write(printContent);
                  win.document.close();
                }
              }}
              className="w-full mb-4 bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl border border-gold/45 shadow transition-all flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            >
              📄 Download / Print Sacred Booking Card
            </button>

            {/* ✦ DECENT & PREMIUM METALLIC VIRTUAL POS PRINTER ASSEMBLY ✦ */}
            <div className="bg-[#1F2022] border-4 border-[#353639] rounded-2xl shadow-inner p-4 mb-6 relative overflow-hidden text-center">
              <div className="absolute top-1 right-3 flex gap-1">
                <span className={`w-2 h-2 rounded-full ${printingState === 'printing' ? 'bg-orange-500 animate-ping' : 'bg-green-500'}`}></span>
                <span className="text-[7px] text-gray-500 font-mono font-bold uppercase tracking-wider">
                  {printingState === 'printing' ? 'ONLINE PRINT...' : 'DEVICE READY'}
                </span>
              </div>
              
              <div className="bg-[#121212] border border-[#444] rounded p-2.5 max-w-xs mx-auto mb-3 shadow-[inset_0_2px_4px_black] text-left">
                <span className="text-[8px] font-mono text-emerald-400 font-bold block tracking-widest uppercase">✦ SYSTEM LOG CONSOLE ✦</span>
                <span className="text-[10px] font-mono text-emerald-300 block">
                  {printingState === 'printing' 
                    ? '> Chugging thermal printhead lines...' 
                    : `> Assigned to ${bookingSuccessData.priestName.split(' ')[1]} Sourced Queue.`
                  }
                </span>
              </div>

              {/* Thermal Printer Output Mouth Gutter */}
              <div className="w-[95%] h-2.5 bg-black rounded-full border-t border-t-[#555] shadow-[inset_0_3px_5px_black] relative z-10 mx-auto"></div>
              
              {/* Dynamic Scrolling Thermal Receipt Sheet */}
              <div 
                className={`bg-[#FAFAFA] border-x-2 border-dashed border-gray-400 shadow-2xl rounded-b mx-auto max-w-[90%] text-left font-mono text-black text-[11px] p-5 relative transition-all duration-[2000ms] ease-out select-none ${
                  printingState === 'printing' ? 'max-h-0 opacity-10 overflow-hidden' : 'max-h-[500px] opacity-100'
                }`}
                style={{ borderBottom: '6px dotted #CCC' }}
              >
                {/* Receipt Header Filigree */}
                <div className="text-center border-b border-dashed border-gray-400 pb-3 mb-3">
                  <span className="text-sm font-extrabold font-cinzel tracking-widest uppercase block text-maroon-dk">gurupadukam.com</span>
                  <span className="text-[8px] tracking-wider block font-bold uppercase text-gray-600">Pure Vedic Sourcing</span>
                  <span className="text-[8px] font-bold block text-gray-500">gurupadukam.com</span>
                </div>

                <div className="space-y-1.5 font-bold">
                  <div className="flex justify-between">
                    <span>TXN REF ID:</span>
                    <span className="text-gray-800 font-mono text-[10px]">{bookingSuccessData.bookingId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>RITUAL POOJA:</span>
                    <span className="text-maroon text-right">{bookingSuccessData.poojaType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ASSIGNED VEDIC PRIEST:</span>
                    <span className="text-gray-800 text-right">{bookingSuccessData.priestName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>BOOKING DATE:</span>
                    <span className="text-gray-800">{bookingSuccessData.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>TIME SLOT:</span>
                    <span className="text-gray-800">{bookingSuccessData.time}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>RITUAL MODE:</span>
                    <span className="text-gray-800 uppercase">{bookingSuccessData.ritualMode || 'Offline'}</span>
                  </div>
                  {bookingSuccessData.ritualMode === 'Online' && bookingSuccessData.googleMeetLink && (
                    <div className="flex justify-between">
                      <span>MEET LINK:</span>
                      <span className="text-emerald-700 text-[9px] break-all select-all font-bold">{bookingSuccessData.googleMeetLink}</span>
                    </div>
                  )}
                  <div className="pt-1.5 border-t border-dashed border-gray-300 space-y-1">
                    <span className="block text-[10px] text-gray-500">CONSECRATED SERVICE ADDRESS:</span>
                    <p className="text-gray-800 leading-relaxed text-[10px] whitespace-pre-line italic">
                      {bookingSuccessData.address}
                    </p>
                  </div>
                </div>

                {/* Simulated Barcode & Serial Footer */}
                <div className="text-center pt-4 mt-4 border-t border-dashed border-gray-400">
                  <div className="font-mono text-lg tracking-[0.2em] text-gray-700 font-bold block select-none">||| | || ||| | ||| ||</div>
                  <span className="text-[8px] text-gray-500 font-mono block">gurupadukam.com * secured * transaction</span>
                </div>
              </div>
            </div>

            {/* Google Meet & Calendar Booking coordination buttons */}
            <div className="bg-white/95 backdrop-blur-md border-2 border-gold/45 shadow-[0_8px_30px_rgba(92,10,32,0.08)] rounded-2xl p-5 mb-6 text-center space-y-4">
              <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider flex items-center justify-center gap-1.5">
                ✦ Sacred Coordination Desk ✦
              </h4>
              <p className="font-garamond text-xs text-gray-700 leading-relaxed">
                Hari Om! Your booking request has been successfully submitted and is currently <strong className="text-maroon">Pending Purohitha Confirmation</strong>.
              </p>
              <div className="flex flex-col gap-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  {bookingSuccessData.ritualMode === 'Online' && bookingSuccessData.googleMeetLink && (
                    <a
                      href={bookingSuccessData.googleMeetLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-cinzel font-bold uppercase tracking-widest py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      <Video size={14} /> Join Google Meet Session
                    </a>
                  )}
                  {bookingSuccessData.googleCalendarUrl && (
                    <a
                      href={bookingSuccessData.googleCalendarUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 bg-gradient-to-r from-gold to-gold-lt text-maroon-dk hover:shadow-[0_0_15px_rgba(201,148,58,0.3)] font-cinzel font-bold text-xs uppercase tracking-widest py-3 px-4 rounded-xl border border-gold/45 shadow-sm transition-all flex items-center justify-center gap-2"
                    >
                      📅 Add to Google Calendar
                    </a>
                  )}
                </div>
                <a
                  href={`https://wa.me/919949730175?text=${encodeURIComponent(
                    `Hari Om GuruPadukam Team!\nHere are my ritual booking details:\n\n` +
                    `• Booking ID: ${bookingSuccessData.bookingId}\n` +
                    `• Devotee Name: ${bookingSuccessData.devoteeName}\n` +
                    `• Nakshatram: ${bookingSuccessData.nakshatram || 'N/A'}\n` +
                    `• Gotram: ${bookingSuccessData.gotram || 'N/A'}\n` +
                    `• Ritual: ${bookingSuccessData.poojaType}\n` +
                    `• Date: ${bookingSuccessData.date}\n` +
                    `• Time Slot: ${bookingSuccessData.time}\n` +
                    `• Priest Assigned: ${bookingSuccessData.priestName}\n` +
                    `• Mode: ${bookingSuccessData.ritualMode || 'Offline'}\n` +
                    `• Address: ${bookingSuccessData.address}\n\n` +
                    `Please verify and coordinate support. Thank you!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#25D366] hover:bg-[#20BA5A] text-white text-xs font-cinzel font-bold uppercase tracking-widest py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                >
                  📲 Send Booking to WhatsApp Support (9949730175)
                </a>
              </div>
            </div>

            {user?.role !== 'user' && (
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider">
                    Customized Pooja Items Checklist
                  </span>
                  <span className="text-[10px] text-gray-400 italic">Adjust item quantities as required</span>
                </div>

                {/* Items List */}
                <div className="border border-gold/20 rounded-xl bg-white overflow-hidden max-h-60 overflow-y-auto shadow-inner">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-maroon/5 border-b border-gold/15 text-maroon font-cinzel uppercase tracking-wider text-[10px]">
                      <tr>
                        <th className="px-4 py-2.5">Puja Item Description</th>
                        <th className="px-4 py-2.5 text-center">Quantity</th>
                        <th className="px-4 py-2.5 text-right">Source Recommendation</th>
                        <th className="px-4 py-2.5 text-right">Remove</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-sans text-gray-700">
                      {customChecklist.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-gray-400 italic font-garamond">
                            Checklist is empty. Add items or close details.
                          </td>
                        </tr>
                      ) : (
                        customChecklist.map(item => (
                          <tr key={item.id} className="hover:bg-cream/10">
                            <td className="px-4 py-3.5">
                              <span className="font-bold block text-gray-800">{item.name}</span>
                            </td>
                            <td className="px-4 py-3.5 text-center">
                              <div className="inline-flex items-center gap-2 border border-gray-200 rounded px-1.5 py-0.5 bg-gray-50">
                                <button 
                                  type="button"
                                  onClick={() => handleDecrement(item.id)}
                                  className="text-gray-500 hover:text-maroon p-0.5"
                                >
                                  <Minus size={11} />
                                </button>
                                <span className="font-bold font-mono w-4 text-center text-xs">{item.quantity}</span>
                                <button 
                                  type="button"
                                  onClick={() => handleIncrement(item.id)}
                                  className="text-gray-500 hover:text-maroon p-0.5"
                                >
                                  <Plus size={11} />
                                </button>
                              </div>
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              {item.isStoreProduct ? (
                                <span className="bg-green-50 text-green-700 border border-green-200 px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-bold">
                                  🌿 gurupadukam.com Sourced
                                </span>
                              ) : (
                                <span className="bg-gray-50 text-gray-500 border border-gray-200 px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-medium">
                                  Local Market Sourced
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3.5 text-right">
                              <button 
                                  type="button"
                                  onClick={() => handleRemove(item.id)}
                                  className="text-red-400 hover:text-red-600 p-1"
                                >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleBulkPurchase}
                  className="flex-1 bg-maroon text-gold-pale hover:bg-maroon-md text-xs font-cinzel font-bold uppercase tracking-widest py-3 rounded-lg shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <ShoppingBag size={14} /> Buy Sourced Items (15% Off)
                </button>
                
                <button
                  type="button"
                  onClick={handleWhatsAppShare}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white text-xs font-cinzel font-bold uppercase tracking-widest py-3 rounded-lg shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  <Share2 size={14} /> Share List to WhatsApp
                </button>
              </div>

              <div className="bg-gold-pale/15 border border-gold/20 p-3 rounded-xl text-[10px] text-maroon font-cinzel leading-relaxed text-center">
                ✦ **Puja Checklist Customizer**: You can completely edit quantities or remove any local items you already have. Sourced items are linked to pure chemical-free `gurupadukam.com` stocks!
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={() => setBookingSuccessData(null)}
            className="w-full border border-maroon/30 text-maroon hover:bg-maroon/5 text-xs font-cinzel font-bold uppercase py-2.5 rounded mt-4"
          >
            Close & Return to directory
          </button>
        </div>
      </div>
    )}

      {/* ✦ MONTHLY FESTIVAL PUJA REGISTRATION MODAL ✦ */}
      {packageModalOpen && selectedPackage && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 backdrop-blur-md p-4 animate-fade-in text-left">
          <div className="bg-[#FAF8F5] border-2 border-gold/40 shadow-2xl max-w-xl w-full p-6 rounded-2xl animate-slide-up relative">
            <button 
              type="button" 
              onClick={() => {
                setPackageModalOpen(false);
                setSelectedPackage(null);
                setPackageMsg(null);
              }}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white hover:bg-maroon hover:text-gold-pale text-maroon flex items-center justify-center shadow-md transition-colors"
            >
              <X size={16} />
            </button>

            <div className="text-center pb-4 mb-4 border-b border-gold/20">
              <ShieldCheck size={36} className="mx-auto text-emerald-600 mb-2" />
              <h3 className="font-cinzel font-bold text-maroon text-lg uppercase tracking-wider">
                Monthly Festival Puja Registration
              </h3>
              <p className="text-xs text-gray-500 font-sans mt-0.5 font-cinzel">Festival Selected: <strong className="text-gold-pale font-cinzel">{selectedPackage}</strong></p>
            </div>

            {packageMsg && (
              <div className={`p-3 mb-4 rounded text-xs font-semibold ${
                packageMsg.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
              }`}>
                {packageMsg.text}
              </div>
            )}

            <form onSubmit={handlePackageBooking} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-[10px] text-gray-500 font-cinzel uppercase tracking-wider mb-1">Devotee Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter name"
                    value={packageForm.devoteeName}
                    onChange={(e) => setPackageForm({ ...packageForm, devoteeName: e.target.value })}
                    className="border border-gold/20 rounded px-3 py-2 text-xs focus:outline-none focus:border-gold bg-white"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[10px] text-gray-500 font-cinzel uppercase tracking-wider mb-1">Pooja Gotram</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bharadwaja"
                    value={packageForm.gotram}
                    onChange={(e) => setPackageForm({ ...packageForm, gotram: e.target.value })}
                    className="border border-gold/20 rounded px-3 py-2 text-xs focus:outline-none focus:border-gold bg-white"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[10px] text-gray-500 font-cinzel uppercase tracking-wider mb-1">Devotee Janma Nakshatram</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Uttara Phalguni"
                    value={packageForm.nakshatram}
                    onChange={(e) => setPackageForm({ ...packageForm, nakshatram: e.target.value })}
                    className="border border-gold/20 rounded px-3 py-2 text-xs focus:outline-none focus:border-gold bg-white"
                  />
                </div>

                <div className="flex flex-col">
                  <label className="text-[10px] text-gray-500 font-cinzel uppercase tracking-wider mb-1">Preferred Start Date</label>
                  <input
                    type="date"
                    required
                    min="2026-05-25"
                    value={packageForm.startDate}
                    onChange={(e) => setPackageForm({ ...packageForm, startDate: e.target.value })}
                    className="border border-gold/20 rounded px-3 py-2 text-xs focus:outline-none focus:border-gold bg-white"
                  />
                </div>
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gray-500 font-cinzel uppercase tracking-wider mb-1">Preferred Daily Time Slot</label>
                <select
                  required
                  value={packageForm.timeSlot}
                  onChange={(e) => setPackageForm({ ...packageForm, timeSlot: e.target.value })}
                  className="border border-gold/20 rounded px-3 py-2 text-xs focus:outline-none focus:border-gold bg-white cursor-pointer"
                >
                  <option value="">-- Choose Time Slot --</option>
                  <option value="06:00 AM - 08:30 AM">Pratahkalam (06:00 AM - 08:30 AM)</option>
                  <option value="09:00 AM - 11:30 AM">Madhyaahnam (09:00 AM - 11:30 AM)</option>
                  <option value="05:00 PM - 07:30 PM">Pradoshakalam (05:00 PM - 07:30 PM)</option>
                </select>
              </div>

              <div className="flex flex-col">
                <div className="flex justify-between items-center mb-1">
                  <label className="text-[10px] text-gray-500 font-cinzel uppercase tracking-wider">Full Service Address</label>
                  <button
                    type="button"
                    onClick={() => handleDetectLocation('package')}
                    disabled={detectingLocation}
                    className="text-[9px] font-bold font-cinzel uppercase tracking-wider text-maroon hover:text-gold bg-gold/10 border border-gold/20 px-2 py-0.5 rounded transition-all flex items-center gap-1 active:scale-95 animate-pulse"
                  >
                    {detectingLocation ? '📍 GPS...' : '📍 Share GPS Pin'}
                  </button>
                </div>
                <textarea
                  required
                  rows={2}
                  placeholder="Enter house details for puja setup"
                  value={packageForm.address}
                  onChange={(e) => setPackageForm({ ...packageForm, address: e.target.value })}
                  className="border border-gold/20 rounded px-3 py-2 text-xs focus:outline-none focus:border-gold bg-white font-garamond"
                />
              </div>

              <div className="bg-gold-pale/10 border border-gold/20 p-3 rounded-lg text-[9px] text-maroon font-semibold leading-relaxed text-center font-cinzel">
                ✦ **gurupadukam.com Consecrated Festivals**: Your registered session will be automatically scheduled, and complete item checklists will be sent to your WhatsApp.
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setPackageModalOpen(false);
                    setSelectedPackage(null);
                    setPackageMsg(null);
                  }}
                  className="border border-gray-300 text-gray-600 font-cinzel font-bold text-xs uppercase px-4 py-2 rounded hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase px-6 py-2 rounded hover:shadow-lg transition-colors"
                >
                  {loading ? 'Registering...' : 'Confirm Registration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
