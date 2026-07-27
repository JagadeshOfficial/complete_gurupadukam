import React, { useState } from 'react';
import { CheckCircle2, Clock, AlertTriangle, Phone, Calendar, MapPin, Sparkles, User, ExternalLink, PlusCircle, ArrowRight, ShieldCheck, HeartHandshake, MessageSquare, Send, Bell, FileText, Check, Navigation, Truck, Lock, Unlock, Star, CheckSquare, Zap, Building2, Flower2, Flame, ShieldAlert, ChevronRight, X, CreditCard, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';

interface VendorOption {
  id: string;
  name: string;
  phone: string;
  role: string;
  cost: string;
  rating: number;
}

interface SubTaskNode {
  subTaskId: string; // MUST START WITH GPD-
  stepNumber: number;
  title: string;
  category: string;
  icon: string;
  timestamp: string;
  status: 'completed' | 'in_transit' | 'locked' | 'pending';
  isLocked: boolean;
  selectedVendorId: string;
  vendorOptions: VendorOption[];
  otpCode: string;
  location: string;
  vehicleNumber?: string;
  driverName?: string;
  eta?: string;
  notes?: string;
  ratingSubmitted?: number;
  reviewText?: string;
}

interface RitualPreset {
  mainEventId: string; // MUST START WITH GPD-
  id: string;
  name: string;
  subtitle: string;
  icon: string;
  bannerTag: string;
  defaultDate: string;
  defaultVenue: string;
  nodes: SubTaskNode[];
}

export const SacredEventReadinessTracker: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<'auspicious' | 'shoppooja' | 'navaratris' | 'antyesti'>('auspicious');
  const [activePresetKey, setActivePresetKey] = useState<string>('gpd_vivaha');
  const [showCategoryPopup, setShowCategoryPopup] = useState<string | null>(null);
  const [showExpressModal, setShowExpressModal] = useState(false);
  const [bookedExpressAcharya, setBookedExpressAcharya] = useState<any | null>(null);

  // ₹149 Vendor Lock Payment Modal State
  const [lockModalNode, setLockModalNode] = useState<SubTaskNode | null>(null);
  const [lockingVendorOption, setLockingVendorOption] = useState<VendorOption | null>(null);

  // Devotee Purohit & Multi-Partner Dispatch Note States
  const [selectedRecipient, setSelectedRecipient] = useState<string>('all');
  const [instructionNote, setInstructionNote] = useState('');
  const [reminders, setReminders] = useState<string[]>([
    'Verify Subha Muhurtham timing with Pt. Veda Narayana Sastry by 05:00 AM',
    'Ensure fresh lotus & bilva leaves arrive before consecration',
    'Keep backup vehicle and driver contact logged in tracker pass'
  ]);
  const [sentStatus, setSentStatus] = useState<string | null>(null);

  // OTP Verification & Rating Modal States
  const [ratingModalNode, setRatingModalNode] = useState<SubTaskNode | null>(null);
  const [enteredOtp, setEnteredOtp] = useState('');
  const [selectedStars, setSelectedStars] = useState(5);
  const [ratingReview, setRatingReview] = useState('');

  // Express 30-60 Mins Doorstep Acharyas List (LIVE TEMPLATE FORMAT - ALL IDs START WITH GPD-)
  const expressAcharyas = [
    {
      id: 'GPD-EXP-PANDIT-01',
      name: 'Certified Veda Acharya (Rig Veda Scholar)',
      phone: '+91 9949730175',
      role: 'Rig Veda Specialist • 18+ Yrs Exp • 100% Vetted',
      eta: '25 Mins Doorstep ETA',
      rating: 4.9,
      distance: '1.8 km away (Local Express Hub)',
      dakshina: '₹2,500',
      passId: 'GPD-PASS-8941'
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
      passId: 'GPD-PASS-9021'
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
      passId: 'GPD-PASS-1455'
    }
  ];

  // Ritual Presets Definition (LIVE CEREMONY TEMPLATES - ALL IDs START WITH GPD-)
  const [presets, setPresets] = useState<Record<string, RitualPreset>>({
    gpd_vivaha: {
      mainEventId: 'GPD-EVT-VIVAHA-TEMPLATE',
      id: 'gpd_vivaha',
      name: 'Vedic Vivaha Muhurtham & Sacred Wedding Template',
      subtitle: 'Chronological Live Flow • Sub-Task Vendor Rate Locking, Contact Unmasking & OTP Verification',
      icon: '💍',
      bannerTag: 'VIVAHA CEREMONY TEMPLATE',
      defaultDate: '[Select Ceremony Subha Muhurtham Date]',
      defaultVenue: '[Enter Kalyana Mandapam / Wedding Venue Address]',
      nodes: [
        {
          subTaskId: 'GPD-SUB-01-MUHURTHAM',
          stepNumber: 1,
          title: 'Lagna Muhurtham & Astrologer Consecration',
          category: 'Jyotishya & Panchangam Scholar',
          icon: '🕉️',
          timestamp: 'Scheduled for 05:30 AM (Lagna Consecration)',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'v1_a',
          otpCode: '8941',
          vendorOptions: [
            { id: 'v1_a', name: 'Gold Certified Panchanga Scholar #GPD-ASTRO-01', phone: '+91 9949730175', role: 'Vedic Jyotishya & Panchangam Expert', cost: '₹3,500', rating: 4.9 },
            { id: 'v1_b', name: 'Senior Astrologer & Muhurtham Scholar #GPD-ASTRO-02', phone: '+91 9848011223', role: 'Jyotishya Samrat & Lagna Specialist', cost: '₹3,000', rating: 4.7 }
          ],
          location: 'Main Wedding Mandapam Stage',
          notes: 'Lagna Muhurtham calculation & Panchangam Vidhi'
        },
        {
          subTaskId: 'GPD-SUB-02-PUROHIT',
          stepNumber: 2,
          title: 'Primary Veda Acharyas & Pandit Team',
          category: 'Vaidika Purohit Peetham (4 Priests)',
          icon: '🎓',
          timestamp: 'Scheduled for 05:45 AM (Havan & Ritual Start)',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'v2_a',
          otpCode: '9021',
          vendorOptions: [
            { id: 'v2_a', name: 'Certified Veda Peetham Scholars Team (4 Priests)', phone: '+91 9876543210', role: 'Rig Veda & Smartagamas Experts (4 Priests)', cost: '₹15,000', rating: 5.0 },
            { id: 'v2_b', name: 'Yajur Veda Acharyas Peetham Team (4 Priests)', phone: '+91 9777788888', role: 'Yajur Veda Parayanam & Havan Experts', cost: '₹14,000', rating: 4.8 }
          ],
          location: 'Sacred Havan Kunda Stage',
          notes: '4 Veda Pandits assigned with Havan & Veda Parayanam materials'
        },
        {
          subTaskId: 'GPD-SUB-03-SAMAGRI',
          stepNumber: 3,
          title: '100% Organic Pooja Samagri & Havan Kit',
          category: 'Verified Sourced Store Hub',
          icon: '📦',
          timestamp: 'Doorstep Delivery by 05:00 AM',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'v3_a',
          otpCode: '1455',
          vendorOptions: [
            { id: 'v3_a', name: 'GPD Sourced Organic Samagri Store #GPD-STORE-01', phone: '+91 9440123456', role: '100% Pure Pasupu, Kumkum, Cow Ghee & Havan Kit', cost: '₹6,200', rating: 4.9 },
            { id: 'v3_b', name: 'Vedic Organic Pooja Bhandar #GPD-STORE-02', phone: '+91 9550011223', role: 'Herbal Samagri & Havan Wood Pack', cost: '₹5,800', rating: 4.7 }
          ],
          location: 'Mandapam Store Room / Venue',
          notes: 'Pasupu, Kumkum, Havan Wood & Pure Cow Ghee delivered to venue'
        },
        {
          subTaskId: 'GPD-SUB-04-FLOWERS',
          stepNumber: 4,
          title: 'Fresh Lotus & Wedding Garland Arrangement',
          category: 'Vaidika Floral Decorators',
          icon: '🌸',
          timestamp: 'Fresh Delivery by 05:15 AM',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'v4_a',
          otpCode: '8812',
          vendorOptions: [
            { id: 'v4_a', name: 'Fresh Lotus & Garland Floral Service #GPD-FLORA-01', phone: '+91 9123456789', role: 'Fresh Lotus & Marigold Garland Specialist', cost: '₹8,500', rating: 4.8 },
            { id: 'v4_b', name: 'Traditional Temple Decorators #GPD-FLORA-02', phone: '+91 9222233333', role: 'Traditional Wedding Floral Artist', cost: '₹7,500', rating: 4.6 }
          ],
          location: 'Venue Mandapam Entrance',
          notes: '2 Wedding Garlands + 108 Fresh Lotus flowers dispatched'
        },
        {
          subTaskId: 'GPD-SUB-05-NADASWARAM',
          stepNumber: 5,
          title: 'Nadaswaram & Mangala Vadyam Troupe',
          category: 'Traditional South Indian Musicians',
          icon: '🎺',
          timestamp: 'Live Performance at 06:00 AM',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'v5_a',
          otpCode: '5510',
          vendorOptions: [
            { id: 'v5_a', name: 'Vaidika Nadaswaram Troupe #GPD-MUSIC-01', phone: '+91 9888877777', role: '5-Musician Troupe (Nadaswaram & Thavil)', cost: '₹12,000', rating: 4.9 }
          ],
          location: 'Mandapam Entrance & Stage',
          notes: 'Mangala Vadyam playback & live performance ready for Muhurtham'
        },
        {
          subTaskId: 'GPD-SUB-06-CATERING',
          stepNumber: 6,
          title: 'Vaidika Brahmin Catering & Prasadam',
          category: 'Sattvic Feast (Annadanam)',
          icon: '🍲',
          timestamp: 'Prasadam Feast at 08:00 AM',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'v6_a',
          otpCode: '8891',
          vendorOptions: [
            { id: 'v6_a', name: 'Sattvic Brahmin Catering Hub #GPD-FEAST-01', phone: '+91 9555544444', role: '100% Pure Sattvic Brahmin Meals', cost: '₹350/Plate', rating: 4.9 }
          ],
          location: 'Mandapam Dining Hall',
          notes: 'Prasadam, Tiffin & Full Meals prep verified'
        }
      ]
    },

    gpd_gruhapravesam: {
      mainEventId: 'GPD-EVT-GRUHAPRAVESAM-TEMPLATE',
      id: 'gpd_gruhapravesam',
      name: 'Vastu Gruhapravesam & Housewarming Template',
      subtitle: 'Chronological Live Flow • Vastu Shanti to Milk Boiling & Go Puja Transport',
      icon: '🏡',
      bannerTag: 'GRUHAPRAVESAM CEREMONY TEMPLATE',
      defaultDate: '[Select Auspicious Gruhapravesam Date]',
      defaultVenue: '[Enter Residence Address / House Location]',
      nodes: [
        {
          subTaskId: 'GPD-SUB-01-VASTU',
          stepNumber: 1,
          title: 'Vastu Shanti & Brahma Muhurtham Fixing',
          category: 'Vastu & Astrologer Consecration',
          icon: '🕉️',
          timestamp: 'Scheduled for 06:30 AM IST',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'g1_a',
          otpCode: '4410',
          vendorOptions: [
            { id: 'g1_a', name: 'Certified Vastu & Jyotishya Scholar #GPD-VASTU-01', phone: '+91 9885012345', role: 'Vastu Shanti & Simha Dvaram Consecration Specialist', cost: '₹4,000', rating: 4.9 }
          ],
          location: 'Main Door (Simha Dvaram)',
          notes: 'Door Consecration & Vastu Chakra fixing'
        },
        {
          subTaskId: 'GPD-SUB-02-PUROHIT',
          stepNumber: 2,
          title: 'Gruhapravesam Veda Pandit Team',
          category: 'Vaidika Purohit Peetham (2 Priests)',
          icon: '🎓',
          timestamp: 'Scheduled for 06:45 AM IST',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'g2_a',
          otpCode: '3312',
          vendorOptions: [
            { id: 'g2_a', name: 'Gruhapravesam Veda Pandits Peetham (2 Priests)', phone: '+91 9700112233', role: 'Smartagamas & Havan Specialist Team', cost: '₹9,500', rating: 4.9 }
          ],
          location: 'Central Living Hall (Brahma Sthanam)',
          notes: 'Ganapati Puja, Navagraha & Vastu Havan setup'
        },
        {
          subTaskId: 'GPD-SUB-03-TORAN',
          stepNumber: 3,
          title: 'Fresh Mango Leaves & Entrance Toran Decor',
          category: 'Floral Decorator',
          icon: '🌿',
          timestamp: 'Scheduled for 06:00 AM IST',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'g3_a',
          otpCode: '8812',
          vendorOptions: [
            { id: 'g3_a', name: 'Fresh Mango Leaves & Toran Decorator #GPD-DECOR-01', phone: '+91 9393939393', role: 'Mango Leaves, Banana Trees & Marigold Specialist', cost: '₹3,200', rating: 4.8 }
          ],
          location: 'Main Entrance Toran',
          notes: 'Mango leaves, Banana trees & Marigold garlands delivered'
        },
        {
          subTaskId: 'GPD-SUB-04-MILK',
          stepNumber: 4,
          title: 'Milk Boiling Vessel & Havan Samagri Kit',
          category: 'Sourced Store Hub',
          icon: '🥛',
          timestamp: 'Scheduled for 06:15 AM IST',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'g4_a',
          otpCode: '1902',
          vendorOptions: [
            { id: 'g4_a', name: 'Pure Milk Vessel & Samagri Kit #GPD-KIT-01', phone: '+91 9440123456', role: 'Earthen Pot, Pasupu & Cow Milk Kit', cost: '₹4,500', rating: 4.9 }
          ],
          location: 'Kitchen & Puja Room',
          notes: 'New Earthen Pot, Cow Milk, pasupu & Havan samagri delivered'
        },
        {
          subTaskId: 'GPD-SUB-05-GOPUJA',
          stepNumber: 5,
          title: 'Desi Kapila Cow & Calf (Go Puja) Transport',
          category: 'Go Seva Consecration Transport',
          icon: '🐄',
          timestamp: 'Scheduled for 07:00 AM IST',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'g5_a',
          otpCode: '1008',
          vehicleNumber: 'GPD-EV-GOPUJA-VAN #1008',
          driverName: 'Verified Goshala Sevak Driver',
          vendorOptions: [
            { id: 'g5_a', name: 'Certified Goshala Go-Puja Transport Hub #GPD-GO-01', phone: '+91 9848012345', role: 'Sanitized Hydraulic Cow Van & Caretaker', cost: '₹4,800', rating: 5.0 }
          ],
          location: 'Residence Entrance',
          notes: 'Sanitized Desi Cow & Calf scheduled for auspicious house entry!'
        }
      ]
    },

    gpd_shoppooja: {
      mainEventId: 'GPD-EVT-SHOPPOOJA-TEMPLATE',
      id: 'gpd_shoppooja',
      name: 'Office & Shop Pooja (Business Opening Template)',
      subtitle: '⚡ Express 30-60 Mins Doorstep Acharya Booking Available!',
      icon: '🏢',
      bannerTag: 'OFFICE / SHOP POOJA TEMPLATE',
      defaultDate: '[Select Date or Request 30-60 Min Express]',
      defaultVenue: '[Enter Office / Store Opening Address]',
      nodes: [
        {
          subTaskId: 'GPD-SUB-01-SHOPMUHURTHAM',
          stepNumber: 1,
          title: 'Shop Muhurtham & Vastu Consecration',
          category: 'Vastu & Store Consecration',
          icon: '🕉️',
          timestamp: 'Scheduled for Opening Time',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 's1_a',
          otpCode: '1102',
          vendorOptions: [
            { id: 's1_a', name: 'Business Opening Vastu Scholar #GPD-BIZ-01', phone: '+91 9949730175', role: 'Store & Business Opening Acharya', cost: '₹2,500', rating: 4.9 }
          ],
          location: 'Store Entrance & Cash Counter',
          notes: 'Lakshmi-Kuber Pooja & Cash Box Blessing'
        },
        {
          subTaskId: 'GPD-SUB-02-EXPRESSACHARYA',
          stepNumber: 2,
          title: '⚡ Express Doorstep Acharya (In 30-60 Mins)',
          category: 'Under 30-60 Mins Dispatch',
          icon: '⚡',
          timestamp: 'Express Dispatch • Arrival in 30-60 Mins',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 's2_a',
          otpCode: '3060',
          eta: '30-60 Mins Doorstep Dispatch',
          vendorOptions: [
            { id: 's2_a', name: 'Express Priority Acharya Hub #GPD-EXP-HUB', phone: '+91 9949730175', role: 'On-Demand Verified Acharya (30-60 Mins Arrival)', cost: '₹2,500', rating: 4.9 }
          ],
          location: 'En Route to Shop Address',
          notes: 'Acharya dispatched via Gurupadukam Express Priority Dispatch'
        },
        {
          subTaskId: 'GPD-SUB-03-BUSINESSKIT',
          stepNumber: 3,
          title: 'Business Lakshmi-Kuber Samagri Kit',
          category: '100% Verified Sourced Store Hub',
          icon: '📦',
          timestamp: 'Doorstep Delivery',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 's3_a',
          otpCode: '8821',
          vendorOptions: [
            { id: 's3_a', name: 'Business Pooja Samagri Hub #GPD-BIZKIT-01', phone: '+91 9440123456', role: 'Business Pooja Kit & Silver Coin Pack', cost: '₹3,200', rating: 4.9 }
          ],
          location: 'Shop Cash Desk',
          notes: 'Pasupu, Kumkuma, Silver Coin, Camphor & Brass Diya delivered'
        },
        {
          subTaskId: 'GPD-SUB-04-SHOPTORAN',
          stepNumber: 4,
          title: 'Shop Entrance Garland & Mango Leaves Toran',
          category: 'Floral Decorator',
          icon: '🌿',
          timestamp: 'Doorstep Delivery',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 's4_a',
          otpCode: '5511',
          vendorOptions: [
            { id: 's4_a', name: 'Shop Entrance Floral Service #GPD-TORAN-01', phone: '+91 9393939393', role: 'Shop Entrance Toran & Marigold Garland', cost: '₹2,100', rating: 4.8 }
          ],
          location: 'Shop Main Door',
          notes: 'Mango leaf toran & marigold flower garland fixed on door'
        }
      ]
    },

    gpd_navaratris: {
      mainEventId: 'GPD-EVT-NAVARATRI-TEMPLATE',
      id: 'gpd_navaratris',
      name: 'Navaratris & Mahotsavam (Durga Puja Template)',
      subtitle: '9-Day Sacred Flow • Devi Parayanam & Chandi Yagam Consecration',
      icon: '🕉️',
      bannerTag: 'NAVARATRI MAHOTSAVAM TEMPLATE',
      defaultDate: '[Select 9-Day Mahotsavam Schedule]',
      defaultVenue: '[Enter Temple / Mandapam Address]',
      nodes: [
        {
          subTaskId: 'GPD-SUB-01-CHANDI',
          stepNumber: 1,
          title: 'Maha Chandi Yagam & Parayanam Fixing',
          category: 'Shakta Agamas Scholar',
          icon: '🔥',
          timestamp: 'Scheduled for Day 1 Morning',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'n1_a',
          otpCode: '9901',
          vendorOptions: [
            { id: 'n1_a', name: 'Maha Chandi Yagam Scholar #GPD-SHAKTA-01', phone: '+91 9949730175', role: 'Maha Chandi Yagam & Saptashati Specialist', cost: '₹21,000', rating: 5.0 }
          ],
          location: 'Temple / Yagasala Kunda',
          notes: 'Navachandi Parayanam & Saptashati Havan schedule set'
        },
        {
          subTaskId: 'GPD-SUB-02-SHAKTAPRIESTS',
          stepNumber: 2,
          title: 'Navaratri Shakta Pandit Team (9 Priests)',
          category: 'Vaidika Peetham (9 Priests)',
          icon: '🎓',
          timestamp: '9-Day Daily Consecration',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'n2_a',
          otpCode: '7712',
          vendorOptions: [
            { id: 'n2_a', name: 'Shakta Veda Pandits Peetham (9 Priests)', phone: '+91 9876543210', role: '9 Shakta Veda Pandits Team', cost: '₹35,000', rating: 4.9 }
          ],
          location: 'Main Yagasala Kunda',
          notes: '9-Day Daily Alankaram & Devi Saptashati Havan'
        }
      ]
    },

    gpd_antyesti: {
      mainEventId: 'GPD-EVT-ANTYESTI-TEMPLATE',
      id: 'gpd_antyesti',
      name: 'Aparam & Last Rites (100% Transparent Funeral Flow Template)',
      subtitle: 'Complete Dignified Tracking • Hearse Vehicle, Funeral Pandit & Crematorium',
      icon: '🕊️',
      bannerTag: 'APARAM TRANSPARENT TEMPLATE',
      defaultDate: 'Immediate Dispatch • Active Emergency Flow',
      defaultVenue: '[Enter Residence Address / Crematorium Location]',
      nodes: [
        {
          subTaskId: 'GPD-SUB-01-FUNERALACHARYA',
          stepNumber: 1,
          title: 'Funeral Acharya Assigned (Aparam Vidhi)',
          category: 'Vaidika Antyesti Specialist',
          icon: '🎓',
          timestamp: 'Immediate Dispatch',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'a1_a',
          otpCode: '0019',
          vendorOptions: [
            { id: 'a1_a', name: 'Antyesti & Funeral Rites Scholar #GPD-FUNERAL-01', phone: '+91 9949730175', role: 'Antyesti & Funeral Rites Specialist', cost: '₹7,500', rating: 5.0 }
          ],
          location: 'Residence ➔ Crematorium',
          notes: 'Verified Acharya assigned with complete funeral ritual vidhi'
        },
        {
          subTaskId: 'GPD-SUB-02-HEARSETRANSIT',
          stepNumber: 2,
          title: 'Crematorium / Funeral Transit Vehicle',
          category: 'Sacred Funeral Transport',
          icon: '🚚',
          timestamp: 'Immediate Dispatch Available',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'a2_a',
          otpCode: '4412',
          vehicleNumber: 'GPD-EV-HEARSE #4412',
          driverName: 'Verified Certified Driver',
          vendorOptions: [
            { id: 'a2_a', name: 'GPD Express Funeral Transport #GPD-HEARSE-01', phone: '+91 9876543210', role: 'Specially Equipped EV Hearse & Freezer Box', cost: '₹4,200', rating: 4.9 }
          ],
          location: 'En Route to Residence',
          notes: 'Vehicle sanitized, equipped with floral deck & freezer box'
        },
        {
          subTaskId: 'GPD-SUB-03-FUNERALSAMAGRI',
          stepNumber: 3,
          title: 'Antyesti Sacred Samagri & Bamboo Shaiya Kit',
          category: '100% Verified Sourced Store Hub',
          icon: '📦',
          timestamp: 'Immediate Doorstep Delivery',
          status: 'pending',
          isLocked: false,
          selectedVendorId: 'a3_a',
          otpCode: '9011',
          vendorOptions: [
            { id: 'a3_a', name: 'Antyesti Kit & Bamboo Shaiya Store #GPD-SAMAGRI-ANT', phone: '+91 9440123456', role: 'Complete Antyesti Kit, Bamboo Shaiya & Earthen Pots', cost: '₹5,800', rating: 4.9 }
          ],
          location: 'Handed Over to Family',
          notes: 'Bamboo Shaiya, Earthen Pots, Pasupu, Ghee, Sesame & White Cloth'
        }
      ]
    }
  });

  // Category Sub-Events Popup Mapping
  const categorySubEvents: Record<string, Array<{ key: string; name: string; icon: string; id: string }>> = {
    auspicious: [
      { key: 'gpd_vivaha', name: 'Vedic Vivaha Wedding & Muhurtham Consecration', icon: '💍', id: 'GPD-EVT-2026-VIVAHA-8941' },
      { key: 'gpd_gruhapravesam', name: 'Vastu Gruhapravesam & Cow (Go Puja) Transport', icon: '🏡', id: 'GPD-EVT-2026-GRUHAPRAVESAM-3312' }
    ],
    shoppooja: [
      { key: 'gpd_shoppooja', name: 'Office Opening Lakshmi-Kuber Puja & Vastu Consecration', icon: '🏢', id: 'GPD-EVT-2026-SHOPPOOJA-1102' }
    ],
    navaratris: [
      { key: 'gpd_navaratris', name: 'Maha Chandi Yagam & Saptashati Parayanam (9 Days)', icon: '🕉️', id: 'GPD-EVT-2026-NAVARATRI-9901' }
    ],
    antyesti: [
      { key: 'gpd_antyesti', name: 'Antyesti & Hearse Transit Transport (#TS-09-EV-4412)', icon: '🕊️', id: 'GPD-EVT-2026-ANTYESTI-0019' }
    ]
  };

  const currentPreset = presets[activePresetKey] || presets['gpd_vivaha'];
  const nodes = currentPreset.nodes;

  // Calculate Progress Percentage
  const completedCount = nodes.filter(n => n.status === 'completed' || n.status === 'in_transit' || n.status === 'locked').length;
  const progressPercent = Math.round((completedCount / nodes.length) * 100);

  // Mask Phone Number Helper
  const maskPhoneNumber = (phone: string) => {
    if (!phone) return '+91 ***** *****';
    const digits = phone.replace(/[^0-9]/g, '');
    if (digits.length >= 10) {
      return `+91 ${digits.substring(digits.length - 10, digits.length - 5)}***** (Locked)`;
    }
    return '+91 ***** ***** (Locked)';
  };

  // Vendor Option Selection
  const handleSelectVendorOption = (nodeSubTaskId: string, optionId: string) => {
    setPresets(prev => {
      const copy = { ...prev };
      const current = copy[activePresetKey];
      if (!current) return prev;
      current.nodes = current.nodes.map(n => {
        if (n.subTaskId === nodeSubTaskId) {
          return { ...n, selectedVendorId: optionId };
        }
        return n;
      });
      return copy;
    });
  };

  // Open ₹149 Vendor Lock Modal
  const handleOpenLockModal = (node: SubTaskNode) => {
    const selectedOpt = node.vendorOptions.find(opt => opt.id === node.selectedVendorId) || node.vendorOptions[0];
    setLockModalNode(node);
    setLockingVendorOption(selectedOpt);
  };

  // Confirm ₹149 Payment & Lock Vendor + Dispatch Post-Lock Notifications
  const handleConfirmPay149AndLock = () => {
    if (!lockModalNode || !lockingVendorOption) return;

    setPresets(prev => {
      const copy = { ...prev };
      const current = copy[activePresetKey];
      if (!current) return prev;
      current.nodes = current.nodes.map(n => {
        if (n.subTaskId === lockModalNode.subTaskId) {
          return { ...n, isLocked: true, status: n.status === 'pending' ? 'locked' : n.status };
        }
        return n;
      });
      return copy;
    });

    // Dispatch Post-Lock Automated Alerts
    const alertMsg = `
✓ ₹149 TOKEN PAYMENT SUCCESSFUL!
----------------------------------
Sub-Task ${lockModalNode.subTaskId} locked with ${lockingVendorOption.name}!
Contract Rate Locked: ${lockingVendorOption.cost}
Verified Contact Unlocked: ${lockingVendorOption.phone}
Completion OTP Generated: ${lockModalNode.otpCode}

Automated post-lock WhatsApp & SMS alerts dispatched to ${lockingVendorOption.name} (${lockingVendorOption.phone}).
    `.trim();

    alert(alertMsg);
    setLockModalNode(null);
    setLockingVendorOption(null);
  };

  const handleUnlockVendor = (nodeSubTaskId: string) => {
    setPresets(prev => {
      const copy = { ...prev };
      const current = copy[activePresetKey];
      if (!current) return prev;
      current.nodes = current.nodes.map(n => {
        if (n.subTaskId === nodeSubTaskId) {
          return { ...n, isLocked: false, status: 'pending' };
        }
        return n;
      });
      return copy;
    });
  };

  const handleOpenRatingModal = (node: SubTaskNode) => {
    setRatingModalNode(node);
    setEnteredOtp('');
    setSelectedStars(5);
    setRatingReview('');
  };

  const handleVerifyOtpAndRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ratingModalNode) return;

    if (enteredOtp.trim() !== ratingModalNode.otpCode) {
      alert(`Invalid Completion OTP! Correct OTP for ${ratingModalNode.subTaskId} is "${ratingModalNode.otpCode}".`);
      return;
    }

    setPresets(prev => {
      const copy = { ...prev };
      const current = copy[activePresetKey];
      if (!current) return prev;
      current.nodes = current.nodes.map(n => {
        if (n.subTaskId === ratingModalNode.subTaskId) {
          return {
            ...n,
            status: 'completed',
            ratingSubmitted: selectedStars,
            reviewText: ratingReview || 'Verified & Consecrated successfully!'
          };
        }
        return n;
      });
      return copy;
    });

    alert(`✓ Sub-Task ${ratingModalNode.subTaskId} verified with OTP ${ratingModalNode.otpCode}! Rating of ${selectedStars} Stars saved.`);
    setRatingModalNode(null);
  };

  const handleBookExpressAcharya = (ach: any) => {
    setBookedExpressAcharya(ach);
    setShowExpressModal(false);
    alert(`⚡ EXPRESS PUROHIT BOOKED IN MINUTES!\n\nBooking ID: ${ach.passId}\n${ach.name} is on the way to your shop/office!\nEstimated Arrival: ${ach.eta}\nDirect Call: ${ach.phone}\nDakshina: ${ach.dakshina}`);
  };

  // Dynamic Multi-Recipient WhatsApp & SMS Dispatch Engine
  const handleSendDispatchNote = (channel: 'whatsapp' | 'sms') => {
    if (!instructionNote.trim()) {
      alert("Please type a note or instruction first.");
      return;
    }

    let targetPhone = '+91 9949730175';
    let targetName = 'All Ceremony Partners';

    if (selectedRecipient !== 'all') {
      const foundNode = nodes.find(n => n.subTaskId === selectedRecipient);
      if (foundNode) {
        const activeVendor = foundNode.vendorOptions.find(v => v.id === foundNode.selectedVendorId) || foundNode.vendorOptions[0];
        targetPhone = activeVendor?.phone || '+91 9949730175';
        targetName = `${foundNode.title} (${activeVendor?.name || 'Partner'})`;
      }
    }

    const messageText = `
🕉️ *GURUPADUKAM EVENT INSTRUCTION NOTE* 🕉️
---------------------------------
*Main Event ID*: ${currentPreset.mainEventId}
*Event*: ${currentPreset.name}
*Target Partner*: ${targetName}
*Venue*: ${currentPreset.defaultVenue}

*Devotee Instructions*:
"${instructionNote.trim()}"

*Key Reminders*:
${reminders.map((r, i) => `${i + 1}. ${r}`).join('\n')}

_Dispatched via GURUPADUKAM.COM Sub-Task Event Command Center_
    `.trim();

    if (channel === 'whatsapp') {
      const cleanPhone = targetPhone.replace(/[^0-9]/g, '');
      const waUrl = `https://wa.me/${cleanPhone.length === 10 ? '91' + cleanPhone : cleanPhone}?text=${encodeURIComponent(messageText)}`;
      window.open(waUrl, '_blank');
      setSentStatus(`✓ Instructions dispatched via WhatsApp to ${targetName} (${targetPhone})!`);
    } else {
      alert(`✦ SMS Dispatch Alert Sent to ${targetName} (${targetPhone}):\n\n${messageText}`);
      setSentStatus(`✓ Instructions dispatched via SMS to ${targetName} (${targetPhone})!`);
    }

    setTimeout(() => setSentStatus(null), 6000);
  };

  const handleSelectCategoryCard = (catKey: 'auspicious' | 'shoppooja' | 'navaratris' | 'antyesti') => {
    setActiveCategory(catKey);
    const subList = categorySubEvents[catKey];
    if (subList && subList.length > 0) {
      if (subList.length === 1) {
        setActivePresetKey(subList[0].key);
      } else {
        setShowCategoryPopup(catKey);
      }
    }
  };

  return (
    <div className="bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8 text-left">
      
      {/* GURUPADUKAM Main Event ID Signature Header (ALL IDs START WITH GPD-) */}
      <div className="bg-[#5C0A20] text-[#E8C27A] p-4 rounded-2xl border border-[#C9943A]/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs font-cinzel font-bold tracking-widest uppercase shadow-md">
        <div className="flex items-center gap-2.5">
          <Sparkles size={18} className="text-[#C9943A] animate-spin shrink-0" />
          <div>
            <span className="text-[10px] text-gray-300 font-mono block">MAIN RITUAL EVENT ID</span>
            <span className="text-base text-white font-mono font-extrabold tracking-wider">{currentPreset.mainEventId}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="bg-[#C9943A]/20 border border-[#C9943A]/40 text-[#E8C27A] text-[9px] font-mono px-3 py-1 rounded-full uppercase font-bold">
            ₹149 VENDOR RATE LOCK & CONTACT UNLOCK HUB
          </span>
          <button
            onClick={() => setShowExpressModal(true)}
            className="bg-[#C9943A] hover:bg-amber-500 text-white px-3.5 py-1.5 rounded-full text-[10px] font-bold tracking-normal flex items-center gap-1 shadow cursor-pointer transition-all animate-pulse"
          >
            <Zap size={13} /> ⚡ BOOK PUROHIT IN MINUTES (30-60 MINS)
          </button>
        </div>
      </div>

      {/* 4 RITUAL CATEGORY CARDS SELECTOR (EXACT MATCHING DESIGN) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-cinzel text-base font-bold text-[#5C0A20] uppercase tracking-wide">
            Select Ceremony Category
          </h3>
          <span className="text-xs text-gray-500 font-garamond italic">
            Compare Options by Choice, Budget & Ratings • Lock with ₹149 Token
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Auspicious Rituals */}
          <div
            onClick={() => handleSelectCategoryCard('auspicious')}
            className={`bg-white border-2 rounded-2xl p-5 shadow-sm space-y-3 cursor-pointer transition-all hover:shadow-md ${
              activeCategory === 'auspicious' ? 'border-[#5C0A20] ring-2 ring-[#C9943A]' : 'border-gray-200'
            }`}
          >
            <span className="text-2xl p-2 bg-[#FAF6F0] rounded-xl inline-block border border-[#C9943A]/30">💍</span>
            <h4 className="font-cinzel text-sm font-bold text-[#5C0A20] uppercase">Auspicious Rituals</h4>
            <p className="text-xs text-gray-600 font-garamond leading-relaxed">
              Vrathams, House Warming, Bhoomi Pooja, Weddings, etc.
            </p>
            <span className="text-[11px] font-cinzel font-bold text-[#C9943A] flex items-center gap-1 pt-2">
              SELECT CATEGORY ➔
            </span>
          </div>

          {/* Card 2: Office / Shops Pooja */}
          <div
            onClick={() => handleSelectCategoryCard('shoppooja')}
            className={`bg-white border-2 rounded-2xl p-5 shadow-sm space-y-3 cursor-pointer transition-all hover:shadow-md ${
              activeCategory === 'shoppooja' ? 'border-[#5C0A20] ring-2 ring-[#C9943A]' : 'border-gray-200'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-2xl p-2 bg-[#FAF6F0] rounded-xl inline-block border border-[#C9943A]/30">🏢</span>
              <span className="bg-amber-100 text-amber-900 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full">30-60 Mins</span>
            </div>
            <h4 className="font-cinzel text-sm font-bold text-[#5C0A20] uppercase">Office / Shops Pooja</h4>
            <p className="text-xs text-gray-600 font-garamond leading-relaxed">
              Office Openings, Business Homams, Shop Pujas
            </p>
            <span className="text-[11px] font-cinzel font-bold text-[#C9943A] flex items-center gap-1 pt-2">
              SELECT CATEGORY ➔
            </span>
          </div>

          {/* Card 3: Navaratris */}
          <div
            onClick={() => handleSelectCategoryCard('navaratris')}
            className={`bg-white border-2 rounded-2xl p-5 shadow-sm space-y-3 cursor-pointer transition-all hover:shadow-md ${
              activeCategory === 'navaratris' ? 'border-[#5C0A20] ring-2 ring-[#C9943A]' : 'border-gray-200'
            }`}
          >
            <span className="text-2xl p-2 bg-[#FAF6F0] rounded-xl inline-block border border-[#C9943A]/30">🕉️</span>
            <h4 className="font-cinzel text-sm font-bold text-[#5C0A20] uppercase">Navaratris</h4>
            <p className="text-xs text-gray-600 font-garamond leading-relaxed">
              Durga Pooja, Chandi Homams, Devi Parayanam
            </p>
            <span className="text-[11px] font-cinzel font-bold text-[#C9943A] flex items-center gap-1 pt-2">
              SELECT CATEGORY ➔
            </span>
          </div>

          {/* Card 4: Aparam (Last Rites) */}
          <div
            onClick={() => handleSelectCategoryCard('antyesti')}
            className={`bg-white border-2 rounded-2xl p-5 shadow-sm space-y-3 cursor-pointer transition-all hover:shadow-md ${
              activeCategory === 'antyesti' ? 'border-[#5C0A20] ring-2 ring-[#C9943A]' : 'border-gray-200'
            }`}
          >
            <span className="text-2xl p-2 bg-[#FAF6F0] rounded-xl inline-block border border-[#C9943A]/30">🕊️</span>
            <h4 className="font-cinzel text-sm font-bold text-[#5C0A20] uppercase">Aparam (Last Rites)</h4>
            <p className="text-xs text-gray-600 font-garamond leading-relaxed">
              Last Rites, Pedda Karma, Monthly/Yearly ceremonies
            </p>
            <span className="text-[11px] font-cinzel font-bold text-[#C9943A] flex items-center gap-1 pt-2">
              SELECT CATEGORY ➔
            </span>
          </div>
        </div>
      </div>

      {/* Booked Express Acharya Confirmation Banner */}
      {bookedExpressAcharya && (
        <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-md">
          <div className="flex items-center gap-3">
            <Zap size={22} className="text-emerald-600 shrink-0 animate-bounce" />
            <div>
              <span className="font-mono text-[10px] text-emerald-800 font-bold uppercase block">⚡ URGENT DOORSTEP ACHARYA BOOKED • {bookedExpressAcharya.passId}</span>
              <h4 className="font-cinzel font-bold text-sm text-emerald-950">{bookedExpressAcharya.name}</h4>
              <p className="text-xs text-gray-700 font-garamond">Arriving in <strong className="text-emerald-800 font-mono">{bookedExpressAcharya.eta}</strong> • Distance: {bookedExpressAcharya.distance}</p>
            </div>
          </div>

          <a
            href={`tel:${bookedExpressAcharya.phone}`}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-cinzel font-bold text-xs px-4 py-2 rounded-xl shadow flex items-center gap-1.5 shrink-0"
          >
            <Phone size={13} /> Call {bookedExpressAcharya.name.split(' ')[0]} Now
          </a>
        </div>
      )}

      {/* Event Overview Banner */}
      <div className="bg-[#FAF6F0] border-2 border-[#C9943A]/30 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="bg-[#5C0A20] text-[#E8C27A] font-cinzel text-[10px] font-bold uppercase tracking-wider px-3 py-0.5 rounded-full flex items-center gap-1">
              {currentPreset.icon} {currentPreset.bannerTag}
            </span>
            <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-mono text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full">
              {currentPreset.mainEventId}
            </span>
          </div>
          <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#5C0A20]">{currentPreset.name}</h2>
          <p className="text-xs text-gray-600 font-garamond italic mt-0.5">{currentPreset.subtitle}</p>
          
          <div className="flex flex-wrap items-center gap-4 text-xs text-gray-700 font-garamond mt-2">
            <span className="flex items-center gap-1 font-semibold text-[#5C0A20]">
              <Calendar size={14} className="text-[#C9943A]" /> {currentPreset.defaultDate}
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={14} className="text-[#C9943A]" /> {currentPreset.defaultVenue}
            </span>
          </div>
        </div>

        {/* Overall Completion Dial */}
        <div className="bg-white border border-[#C9943A]/40 rounded-xl p-4 shrink-0 min-w-[220px] text-center shadow-xs space-y-2">
          <div className="flex items-center justify-between text-xs font-cinzel font-bold text-[#5C0A20]">
            <span>Event Readiness</span>
            <span className="text-base font-extrabold text-emerald-700 font-mono">{progressPercent}%</span>
          </div>
          
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden border border-gray-200">
            <div
              className="bg-gradient-to-r from-[#C9943A] via-emerald-500 to-emerald-600 h-full transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] font-mono font-bold text-gray-500">
            <span>{completedCount} of {nodes.length} Sub-Tasks Locked</span>
            <span className="text-emerald-700">100% Tension-Free</span>
          </div>
        </div>
      </div>

      {/* SUB-TASK CARDS & MULTI-VENDOR LOCKING GRID (ALL SUB-TASK IDs START WITH GPD-) */}
      <div className="space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-cinzel text-base font-bold text-[#5C0A20] uppercase tracking-wide flex items-center gap-2">
            <Navigation size={18} className="text-[#C9943A]" /> Event Sub-Tasks & Multi-Vendor Locking
          </h3>
          <span className="text-xs text-gray-500 font-garamond italic">
            Main Event ID: <strong className="font-mono text-[#5C0A20]">{currentPreset.mainEventId}</strong>
          </span>
        </div>

        {/* Sub-Task Flow Cards */}
        <div className="space-y-4">
          {nodes.map((node) => {
            const activeVendor = node.vendorOptions.find(v => v.id === node.selectedVendorId) || node.vendorOptions[0];

            return (
              <div key={node.subTaskId} className="relative">
                <div
                  className={`rounded-2xl border-2 p-5 transition-all space-y-4 ${
                    node.status === 'completed'
                      ? 'bg-emerald-50/70 border-emerald-400 shadow-sm'
                      : node.isLocked
                      ? 'bg-amber-50/70 border-[#C9943A] shadow-sm'
                      : 'bg-white border-gray-300'
                  }`}
                >
                  {/* Top Bar: Sub-Task ID Badge & Locking Toggle */}
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-gray-200/80 pb-3">
                    <div className="flex items-center gap-3">
                      <span className="bg-[#5C0A20] text-[#E8C27A] font-mono text-xs font-extrabold px-3 py-1 rounded-xl shadow-xs border border-[#C9943A]">
                        {node.subTaskId}
                      </span>

                      <div>
                        <h4 className="font-cinzel text-sm font-bold text-[#5C0A20]">{node.title}</h4>
                        <span className="text-[10px] font-mono text-gray-500">{node.category} • Schedule: {node.timestamp}</span>
                      </div>
                    </div>

                    {/* Status & Lock Indicator */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {node.eta && (
                        <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 text-[10px] font-mono font-bold uppercase px-2.5 py-0.5 rounded-full flex items-center gap-1">
                          <Zap size={11} className="text-emerald-700" /> {node.eta}
                        </span>
                      )}

                      {node.isLocked ? (
                        <span className="bg-[#5C0A20] text-[#E8C27A] text-[10px] font-cinzel font-bold px-3 py-1 rounded-full border border-[#C9943A] flex items-center gap-1 shadow-xs">
                          <Lock size={12} /> RATE & CONTACT LOCKED
                        </span>
                      ) : (
                        <span className="bg-amber-100 text-amber-900 text-[10px] font-cinzel font-bold px-3 py-1 rounded-full border border-amber-300 flex items-center gap-1">
                          <Unlock size={12} /> OPEN • LOCK FOR ₹149
                        </span>
                      )}

                      {/* Sub-Task OTP Badge */}
                      <span className="bg-white border border-gray-300 text-gray-800 font-mono text-[11px] font-bold px-2.5 py-1 rounded-lg">
                        OTP: {node.otpCode}
                      </span>
                    </div>
                  </div>

                  {/* Body: Multi-Vendor Options Dropdown & Details */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Left: Vendor Selector */}
                    <div className="space-y-2">
                      <label className="text-[10px] font-mono font-bold text-gray-600 uppercase block">
                        Compare Verified Vendors for {node.subTaskId} (Choice, Budget & Rating):
                      </label>
                      <select
                        disabled={node.isLocked}
                        value={node.selectedVendorId}
                        onChange={(e) => handleSelectVendorOption(node.subTaskId, e.target.value)}
                        className={`w-full bg-white border rounded-xl p-2.5 text-xs text-[#5C0A20] font-cinzel font-bold outline-none ${
                          node.isLocked ? 'border-gray-200 bg-gray-50' : 'border-[#C9943A] cursor-pointer'
                        }`}
                      >
                        {node.vendorOptions.map(opt => (
                          <option key={opt.id} value={opt.id}>
                            {opt.name} • Rate: {opt.cost} ({opt.rating}★ Verified)
                          </option>
                        ))}
                      </select>

                      <div className="bg-white/90 border border-gray-200 rounded-xl p-3 text-xs space-y-1">
                        <div className="flex items-center justify-between font-bold text-[#5C0A20]">
                          <span>{activeVendor.name}</span>
                          <span className="font-mono text-emerald-700 font-extrabold">{activeVendor.cost}</span>
                        </div>
                        <p className="text-[10px] text-gray-600 font-garamond">{activeVendor.role}</p>

                        {/* Phone Number Display: Masked when unlocked, Full when locked */}
                        <div className="bg-[#FAF6F0] border border-[#C9943A]/30 p-2 rounded-lg text-[11px] font-mono text-[#5C0A20] flex items-center justify-between mt-1">
                          <span>
                            📞 <strong>Phone:</strong> {node.isLocked ? activeVendor.phone : maskPhoneNumber(activeVendor.phone)}
                          </span>
                          {!node.isLocked && (
                            <span className="text-[9px] text-[#C9943A] font-bold uppercase">🔒 Pay ₹149 to Unlock Phone</span>
                          )}
                        </div>

                        {/* Vehicle Number for Transport / Goshala */}
                        {node.vehicleNumber && (
                          <div className="bg-amber-50 border border-amber-300 p-2 rounded-lg text-[10px] font-mono text-amber-950 mt-1">
                            🚗 <strong>Vehicle/Van:</strong> {node.vehicleNumber} | Driver: {node.driverName}
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2">
                          {node.isLocked ? (
                            <a
                              href={`tel:${activeVendor.phone}`}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold px-3 py-1 rounded-lg flex items-center gap-1 shadow-xs cursor-pointer"
                            >
                              <Phone size={10} /> Call {activeVendor.name.split(' ')[0]} Now
                            </a>
                          ) : (
                            <span className="text-[10px] text-gray-400 font-mono italic">
                              🔒 Phone Unlocks Post ₹149 Lock
                            </span>
                          )}

                          {node.isLocked ? (
                            <button
                              onClick={() => handleUnlockVendor(node.subTaskId)}
                              className="text-[10px] text-rose-700 underline font-mono cursor-pointer"
                            >
                              Unlock & Change Vendor
                            </button>
                          ) : (
                            <button
                              onClick={() => handleOpenLockModal(node)}
                              className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] text-[10px] font-cinzel font-bold px-3.5 py-1.5 rounded-lg flex items-center gap-1 shadow-md cursor-pointer border border-[#C9943A]"
                            >
                              <Lock size={10} /> Lock Vendor (₹149 Token Fee)
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right: Sub-Task Completion OTP & Individual Rating Status */}
                    <div className="bg-white/90 border border-gray-200 rounded-xl p-3 text-xs space-y-2 flex flex-col justify-between">
                      <div className="space-y-1">
                        <span className="text-[10px] font-mono uppercase font-bold text-gray-400 block">
                          Completion Verification & Rating
                        </span>
                        {node.status === 'completed' ? (
                          <div className="bg-emerald-50 border border-emerald-300 p-2.5 rounded-xl space-y-1">
                            <div className="flex items-center justify-between text-emerald-900 font-bold font-cinzel">
                              <span className="flex items-center gap-1"><CheckCircle2 size={14} className="text-emerald-600" /> Completed & Verified</span>
                              <div className="flex text-amber-500">
                                {'★'.repeat(node.ratingSubmitted || 5)}
                              </div>
                            </div>
                            <p className="text-[10px] text-gray-600 italic">"{node.reviewText}"</p>
                          </div>
                        ) : node.isLocked ? (
                          <div className="bg-amber-50 border border-amber-300 p-2.5 rounded-xl space-y-1.5">
                            <p className="text-[11px] text-amber-950 font-garamond">
                              Share OTP <strong className="font-mono text-amber-900">{node.otpCode}</strong> with vendor upon ritual completion to unlock 5-star rating!
                            </p>
                            <button
                              onClick={() => handleOpenRatingModal(node)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-cinzel font-bold text-[10px] px-3 py-1.5 rounded-lg flex items-center gap-1 shadow-xs cursor-pointer w-full justify-center"
                            >
                              <CheckSquare size={12} /> Verify OTP & Rate Sub-Task
                            </button>
                          </div>
                        ) : (
                          <div className="bg-gray-50 border border-gray-200 p-2.5 rounded-xl text-center space-y-1">
                            <span className="text-[10px] text-gray-500 font-mono block">🔒 LOCK SUB-TASK TO GENERATE OTP</span>
                            <p className="text-[10px] text-gray-400 italic">Lock vendor for ₹149 token fee to receive sub-task OTP and direct phone contact.</p>
                          </div>
                        )}
                      </div>

                      <p className="text-[9px] text-gray-400 italic text-right">Location: {node.location}</p>
                    </div>
                  </div>

                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DYNAMIC MULTI-RECIPIENT INSTRUCTION DISPATCH ENGINE */}
      <div className="bg-[#FAF6F0] border-2 border-[#C9943A]/40 rounded-2xl p-5 space-y-4 text-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#C9943A]/20 pb-3">
          <div className="flex items-center gap-2">
            <MessageSquare size={18} className="text-[#5C0A20]" />
            <h4 className="font-cinzel font-bold text-sm text-[#5C0A20]">
              Direct Partner Instruction & Note Dispatch
            </h4>
          </div>
          <span className="text-[10px] font-mono text-emerald-800 font-bold bg-emerald-100 px-3 py-0.5 rounded-full border border-emerald-300">
            Multi-Recipient WhatsApp & SMS Dispatch
          </span>
        </div>

        {/* Recipient Selector */}
        <div className="space-y-1">
          <label className="text-[10px] font-mono font-bold text-gray-600 uppercase block">
            Select Target Recipient for Instructions:
          </label>
          <select
            value={selectedRecipient}
            onChange={(e) => setSelectedRecipient(e.target.value)}
            className="w-full bg-white border border-[#C9943A]/40 rounded-xl p-2.5 text-xs text-[#5C0A20] font-cinzel font-bold outline-none"
          >
            <option value="all">📢 All Ceremony Partners (Broadcast)</option>
            {nodes.map(n => {
              const v = n.vendorOptions.find(opt => opt.id === n.selectedVendorId) || n.vendorOptions[0];
              return (
                <option key={n.subTaskId} value={n.subTaskId}>
                  {n.subTaskId}: {n.title} — {v.name} ({n.isLocked ? v.phone : 'Masked'})
                </option>
              );
            })}
          </select>
        </div>

        <textarea
          rows={3}
          value={instructionNote}
          onChange={(e) => setInstructionNote(e.target.value)}
          placeholder="e.g. Please arrive 15 minutes before Subha Muhurtham time. Gotram: Kasyapa. Keep 2 brass lamps clean."
          className="w-full bg-white border border-[#C9943A]/40 rounded-xl p-3 text-xs text-[#1F1815] outline-none font-sans focus:border-[#5C0A20]"
        />

        {sentStatus && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold text-[11px] p-2.5 rounded-xl flex items-center gap-1.5 animate-fade-in">
            <Check size={14} className="text-emerald-600 shrink-0" />
            <span>{sentStatus}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            onClick={() => handleSendDispatchNote('whatsapp')}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-cinzel font-bold text-xs px-5 py-2.5 rounded-xl shadow transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Send size={13} /> Send via WhatsApp
          </button>
          <button
            onClick={() => handleSendDispatchNote('sms')}
            className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs px-5 py-2.5 rounded-xl shadow border border-[#C9943A]/40 transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <MessageSquare size={13} /> Send via SMS
          </button>
        </div>
      </div>

      {/* MODAL 1: ₹149 VENDOR RATE LOCK & CONTACT UNLOCK MODAL */}
      {lockModalNode && lockingVendorOption && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-left animate-fade-in">
          <div className="bg-white border-2 border-[#C9943A] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#C9943A] uppercase block">GPD- TOKEN LOCK PASS</span>
                <h4 className="font-cinzel text-base font-bold text-[#5C0A20]">Lock Vendor Rate & Unlock Contact</h4>
              </div>
              <button onClick={() => setLockModalNode(null)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">×</button>
            </div>

            <div className="bg-[#FAF6F0] border border-[#C9943A]/40 p-4 rounded-2xl space-y-2 text-xs">
              <div className="flex items-center justify-between font-bold text-[#5C0A20]">
                <span>{lockingVendorOption.name}</span>
                <span className="font-mono text-emerald-700 font-extrabold">{lockingVendorOption.cost}</span>
              </div>
              <p className="text-[11px] text-gray-600 font-garamond">{lockingVendorOption.role}</p>
              <p className="text-[10px] text-gray-500 font-mono">Sub-Task ID: {lockModalNode.subTaskId}</p>
            </div>

            <div className="bg-amber-50 border border-amber-300 p-3 rounded-xl text-xs space-y-1.5">
              <span className="font-cinzel font-bold text-amber-950 flex items-center gap-1">
                <Shield size={14} className="text-[#C9943A]" /> What happens when you pay ₹149?
              </span>
              <ul className="text-[11px] text-amber-900 space-y-1 list-disc pl-4 font-garamond">
                <li>Locks in guaranteed vendor price (<strong>{lockingVendorOption.cost}</strong>) without surge.</li>
                <li>Unlocks direct mobile contact (<strong>{lockingVendorOption.phone}</strong>) & phone call button.</li>
                <li>Dispatches automated post-lock WhatsApp & SMS alerts to vendor and devotee.</li>
                <li>Generates 4-digit Sub-Task OTP for completion verification.</li>
              </ul>
            </div>

            <div className="pt-2">
              <button
                onClick={handleConfirmPay149AndLock}
                className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-extrabold text-xs uppercase tracking-widest py-3.5 rounded-xl shadow-lg border border-[#C9943A] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <CreditCard size={15} /> Pay ₹149 & Lock Vendor Rate ✦
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CATEGORY SUB-EVENTS POPUP SELECTION MODAL */}
      {showCategoryPopup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-left animate-fade-in">
          <div className="bg-white border-2 border-[#C9943A] rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-700 uppercase block">GPD-VERIFIED EVENTS</span>
                <h4 className="font-cinzel text-lg font-bold text-[#5C0A20]">Select Ceremony Flowchart Template</h4>
              </div>
              <button onClick={() => setShowCategoryPopup(null)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">×</button>
            </div>

            <p className="text-xs text-gray-600 font-garamond">
              Choose your specific ceremony to pop its customized 100% transparent flowchart template with vendor options and vehicle tracking:
            </p>

            <div className="space-y-3">
              {(categorySubEvents[showCategoryPopup] || []).map(subEv => (
                <div
                  key={subEv.key}
                  onClick={() => {
                    setActivePresetKey(subEv.key);
                    setShowCategoryPopup(null);
                  }}
                  className="bg-[#FAF6F0] border-2 border-[#C9943A]/40 rounded-2xl p-4 flex items-center justify-between gap-3 cursor-pointer hover:border-[#5C0A20] hover:bg-amber-50 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl p-2 bg-white rounded-xl border border-[#C9943A]/30">{subEv.icon}</span>
                    <div>
                      <span className="text-[10px] font-mono text-emerald-800 font-bold block">{subEv.id}</span>
                      <h5 className="font-cinzel font-bold text-xs text-[#5C0A20]">{subEv.name}</h5>
                    </div>
                  </div>
                  <ChevronRight size={18} className="text-[#C9943A]" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: ⚡ EXPRESS 30-60 MINS PUROHIT BOOKING MODAL */}
      {showExpressModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-left animate-fade-in">
          <div className="bg-white border-2 border-[#C9943A] rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2">
                <Zap size={22} className="text-[#C9943A] animate-bounce" />
                <div>
                  <span className="text-[10px] font-mono font-bold text-emerald-700 uppercase block">GPD-EXPRESS DOORSTEP DISPATCH</span>
                  <h4 className="font-cinzel text-lg font-bold text-[#5C0A20]">Book Express Purohit in 30-60 Mins</h4>
                </div>
              </div>
              <button onClick={() => setShowExpressModal(false)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">×</button>
            </div>

            <p className="text-xs text-gray-600 font-garamond">
              Need a verified Acharya urgently for a Shop Pooja, Office Opening, or Sudden Ceremony? Choose from live available nearby Pandits arriving at your doorstep in minutes!
            </p>

            <div className="space-y-3">
              {expressAcharyas.map(ach => (
                <div key={ach.id} className="bg-[#FAF6F0] border-2 border-[#C9943A]/40 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs hover:border-[#5C0A20] transition-all">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[9px] text-emerald-800 font-bold bg-emerald-100 px-2 py-0.5 rounded-full">{ach.id}</span>
                      <h5 className="font-cinzel font-bold text-sm text-[#5C0A20]">{ach.name}</h5>
                    </div>
                    <p className="text-[11px] text-gray-600 font-garamond">{ach.role}</p>
                    <p className="text-[10px] text-gray-500 font-mono">{ach.distance} • Dakshina: <strong className="text-[#5C0A20]">{ach.dakshina}</strong></p>
                  </div>

                  <button
                    onClick={() => handleBookExpressAcharya(ach)}
                    className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs px-4 py-2.5 rounded-xl shadow border border-[#C9943A] transition-all shrink-0 cursor-pointer"
                  >
                    ⚡ Book Express Acharya Now
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: SUB-TASK OTP & RATING MODAL */}
      {ratingModalNode && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-left animate-fade-in">
          <div className="bg-white border-2 border-[#C9943A] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-gray-200 pb-3">
              <div>
                <span className="text-[10px] font-mono font-bold text-emerald-700 block">{ratingModalNode.subTaskId}</span>
                <h4 className="font-cinzel text-base font-bold text-[#5C0A20]">{ratingModalNode.title}</h4>
              </div>
              <button onClick={() => setRatingModalNode(null)} className="text-gray-400 hover:text-gray-600 text-lg font-bold">×</button>
            </div>

            <form onSubmit={handleVerifyOtpAndRate} className="space-y-4">
              <div>
                <label className="block text-[11px] font-cinzel font-bold text-[#5C0A20] uppercase mb-1">
                  Enter 4-Digit Completion OTP (Default: {ratingModalNode.otpCode})
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 8941"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  className="w-full bg-gray-50 border border-[#C9943A]/40 rounded-xl p-2.5 font-mono text-center text-lg tracking-widest text-[#5C0A20] outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-cinzel font-bold text-[#5C0A20] uppercase mb-1">
                  Rate Vendor Performance (1 to 5 Stars):
                </label>
                <div className="flex items-center justify-center gap-2 text-2xl cursor-pointer py-1">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setSelectedStars(star)}
                      className={star <= selectedStars ? 'text-amber-500' : 'text-gray-300'}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-cinzel font-bold text-[#5C0A20] uppercase mb-1">
                  Review / Feedback Note (Optional):
                </label>
                <textarea
                  rows={2}
                  value={ratingReview}
                  onChange={(e) => setRatingReview(e.target.value)}
                  placeholder="e.g. Excellent service and on-time arrival!"
                  className="w-full border border-gray-300 rounded-xl p-2 text-xs"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRatingModalNode(null)}
                  className="flex-1 bg-gray-100 text-gray-700 font-cinzel font-bold text-xs py-2.5 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#5C0A20] text-[#E8C27A] font-cinzel font-bold text-xs py-2.5 rounded-xl shadow border border-[#C9943A]"
                >
                  Verify OTP & Save Rating
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
