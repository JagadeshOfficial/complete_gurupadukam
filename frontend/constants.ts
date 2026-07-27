import { Product } from './types';

export const LOGO_URL = "/gurupadukam_logo.png";

// Dynamic Active & Upcoming Festivals Data (Admin Editable Template Defaults)
export interface FestivalTemplate {
  id: string;
  name: string;
  nameTe?: string;
  tagline: string;
  taglineTe?: string;
  status: 'active' | 'upcoming' | 'seasonal';
  dateRange: string;
  description: string;
  image: string;
  badge: string;
  ctaText: string;
  ctaLink: string;
  specialKshetras?: string[];
  recommendedPurohitIds?: string[];
  purohitCtaText?: string;
  purohitCtaLink?: string;
  purohitHighlightCount?: string;
  samagriCtaText?: string;
  samagriCtaLink?: string;
  samagriDiscountOffer?: string;
}

export const DYNAMIC_FESTIVAL_TEMPLATES: FestivalTemplate[] = [
  {
    id: 'ganesha-chaturthi-2026',
    name: 'Ganesha Navaratri & Chaturthi Maha Utsav 2026',
    nameTe: 'వినాయక చవితి మరియు గణపతి నవరాత్రులు 2026',
    tagline: '🐘 Siddhi Vinayaka Prana Pratishtha & Modaka Sahasranama Archana',
    taglineTe: 'సిద్ధి వినాయక ప్రాణప్రతిష్ఠ మరియు మోదక సహస్రనామార్చన',
    status: 'upcoming',
    dateRange: '🔥 UPCOMING GRAND FESTIVAL • SEPTEMBER 2026',
    description: 'Book certified Vedic Purohits specialized in Ganesha Prana Pratishtha, Atharvashirsha Abhishekam, and Modaka Sahasranama Archana at your home. Plus order authentic eco-friendly Clay Ganesha idols & complete Puja Samagri kits with flat discounts!',
    image: 'https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?auto=format&fit=crop&w=1200&q=80',
    badge: '🐘 GANESHA NAVARATRI 2026',
    ctaText: 'Book Specialist Ganesha Purohits 🕉️',
    ctaLink: '/vaidika-purohita-peetham?ritual=Ganesha+Puja',
    specialKshetras: ['Hyderabad', 'Bengaluru', 'Chennai', 'Varanasi'],
    recommendedPurohitIds: ['p1', 'p2', 'p3'],
    purohitCtaText: 'Book Specialist Ganesha Purohits 🕉️',
    purohitCtaLink: '/vaidika-purohita-peetham?ritual=Ganesha+Puja',
    purohitHighlightCount: '24+ Verified Acharyas Available',
    samagriCtaText: 'Shop Ganesha Samagri - Flat 25% OFF! 🛍️',
    samagriCtaLink: '/marketplace?cat=ganesha_special',
    samagriDiscountOffer: 'GET FLAT 25% OFF • HURRY UP!'
  },
  {
    id: 'shravana-masam-2026',
    name: 'Pavitra Shravana Masam & Varalakshmi Vratam 2026',
    nameTe: 'పవిత్ర శ్రావణ మాసం & వరలక్ష్మీ వ్రతం 2026',
    tagline: '🌸 Varalakshmi Vratam & Shravana Somavara Maha Rudrabhishekam',
    taglineTe: 'వరలక్ష్మీ వ్రతం & శ్రావణ సోమవార రుద్రాభిషేకం',
    status: 'active',
    dateRange: '🔥 PRE-BOOKING ACTIVE • SHRAVANA AUGUST 2026',
    description: 'Lock top-rated Vedic Acharyas in advance for Varalakshmi Vratam, Mangala Gauri Vratam, and Shravana Somavara Abhishekam. Subscribe to fresh daily Lotus garlands, hand-ground Pasupu-Kumkum kits, and pure Ghee.',
    image: 'https://images.unsplash.com/photo-1545652985-5edd365b12eb?auto=format&fit=crop&w=1200&q=80',
    badge: '🌸 SHRAVANA HOLY MONTH',
    ctaText: 'Pre-Book Shravana Acharya Slots ✦',
    ctaLink: '/vaidika-purohita-peetham?ritual=Varalakshmi+Vratam',
    specialKshetras: ['Bengaluru', 'Hyderabad', 'Chennai'],
    recommendedPurohitIds: ['p1', 'p3'],
    purohitCtaText: 'Pre-Book Shravana Acharyas ✦',
    purohitCtaLink: '/vaidika-purohita-peetham?ritual=Varalakshmi+Vratam',
    purohitHighlightCount: '32+ Vetted Acharyas Ready',
    samagriCtaText: 'Shop Shravana Samagri - Flat 20% OFF! 🛍️',
    samagriCtaLink: '/marketplace?cat=shravana_kits',
    samagriDiscountOffer: 'FLAT 20% OFF • LIMITED TIME!'
  },
  {
    id: 'bonalu-ashadha-2026',
    name: 'Ashadha Bonalu & Mahakali Chandi Homam 2026',
    nameTe: 'ఆషాఢ బోనాలు మరియు మహాకాళి చండీ హోమం 2026',
    tagline: '✨ Divine Shakti Alankaram & Household Protection Homam',
    taglineTe: 'మహాకాళి బోనాలు మరియు శాంతి హోమం',
    status: 'active',
    dateRange: '✦ ONGOING HOLY SEASON • LATE JULY 2026',
    description: 'Conclude Ashadha Masam with authentic Mahakali Bonalu Archana, Durga Saptashati Parayanam, and Chandi Homam. Book verified Purohits for household peace, health, and obstacle removal.',
    image: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
    badge: '🔥 ONGOING SHAKTI RITUALS',
    ctaText: 'Book Bonalu & Homam Acharya 🕉️',
    ctaLink: '/vaidika-purohita-peetham?ritual=Chandi+Homam',
    specialKshetras: ['Hyderabad', 'Varanasi', 'Tirupati'],
    recommendedPurohitIds: ['p1', 'p2'],
    purohitCtaText: 'Book Chandi Homam Acharya 🕉️',
    purohitCtaLink: '/vaidika-purohita-peetham?ritual=Chandi+Homam',
    purohitHighlightCount: '15+ Homam Specialist Purohits',
    samagriCtaText: 'Shop Homam Samagri & Herbal Oils 🛍️',
    samagriCtaLink: '/marketplace?cat=homam_items',
    samagriDiscountOffer: 'FREE DISPATCH ON ALL HOMAM KITS'
  },
  {
    id: 'new-professional-purohits-2026',
    name: 'Vetted Vedic Acharyas Onboarding Peetham',
    nameTe: 'నూతన వేద పండితులు మరియు ఆచార్యుల చేరిక',
    tagline: '🎓 Direct Purohit Consultations & Auspicious Muhurtham Selection',
    taglineTe: 'ధార్మిక సందేహాలు నివృత్తి చేసుకోండి మరియు పూజలు జరిపించండి',
    status: 'active',
    dateRange: '🌟 100% VETTED VEDIC PEETHAM ACHARYAS',
    description: 'Consult with Rig, Yajur, Sama & Atharva Veda scholars for authentic Muhurtham selection, Gothra Sankalpam, and personalized family rituals with zero-cancel guarantee.',
    image: 'https://images.unsplash.com/photo-1608976478546-d8f99e3a6a9d?auto=format&fit=crop&w=1200&q=80',
    badge: '🌟 VETTED ACHARYA PEETHAM',
    ctaText: 'View Professional Purohit Profiles 🎓',
    ctaLink: '/vaidika-purohita-peetham',
    specialKshetras: ['Hyderabad', 'Bengaluru', 'Chennai', 'Varanasi'],
    recommendedPurohitIds: ['p1', 'p2', 'p3', 'p4'],
    purohitCtaText: 'View Specialist Purohit Profiles 🎓',
    purohitCtaLink: '/vaidika-purohita-peetham',
    purohitHighlightCount: '100% Vetted Vedic Lineage',
    samagriCtaText: 'Browse Organic Store Marketplace 🛍️',
    samagriCtaLink: '/marketplace',
    samagriDiscountOffer: 'STORE CONVENIENCE GUARANTEE'
  }
];

// Mock Devotee Active Booking Tracking Data
export const MOCK_DEVOTEE_BOOKING = {
  bookingId: 'GP-BK-88492',
  ritualName: 'Satyanarayana Swamy Vratam',
  purohitName: 'Pt. Veda Narayana Sastry',
  purohitPhone: '+91 98765 43210',
  scheduledDate: '2026-07-25',
  scheduledTime: '08:30 AM',
  venueAddress: 'Flat 402, Sai Residency, Jubilee Hills, Hyderabad',
  status: 'Confirmed & Purohit Assigned',
  stepIndex: 2, // 0: Requested, 1: Accepted, 2: Samagri Dispatched, 3: In Progress, 4: Consecrated
  samagriOrder: {
    orderId: 'ORD-99381',
    status: 'In Transit',
    courierPartner: 'GuruPadukam Express Express',
    trackingAwb: 'AWB7739281',
    otpCode: '4829',
    estimatedDelivery: 'Tomorrow, 5:00 PM',
    items: ['Organic Pasupu 250g', 'Pure Kumkuma 100g', 'Holy Vibhuti Jars', 'Standard Puja Samagri Kit']
  }
};

// Placeholder regional festivals data
export const REGIONAL_FESTIVALS: Record<string, Array<{ name: string; desc: string }>> = {
  Hyderabad: [
    { name: "Bonalu", desc: "A vibrant worship of Goddess Mahakali with drum beats and offerings." },
    { name: "Bathukamma", desc: "Floral festival where women craft colourful flower stacks." },
  ],
  Chennai: [
    { name: "Pongal", desc: "Harvest thanksgiving festival celebrated with rice dishes." },
    { name: "Navaratri", desc: "Nine nights of Durga worship, cultural performances and garlands." },
  ],
  Bengaluru: [
    { name: "Ugadi", desc: "Kannada New Year with festive foods and rituals." },
    { name: "Karaga", desc: "Traditional night procession honoring goddess Draupadi." },
  ],
  Varanasi: [
    { name: "Ganga Dussehra", desc: "Celebration of the Ganges River on the 10th day of Shukla Paksha." },
    { name: "Kartik Purnima", desc: "Full‑moon festival with river rituals and lamps." },
  ],
  Mumbai: [
    { name: "Ganesh Chaturthi", desc: "Installation and immersion of Ganesh idols across the city." },
    { name: "Navratri", desc: "Nine nights of dance and worship of the Divine Mother." },
  ],
};

// Placeholder purohit list for best‑fit carousel
export const PUROHIT_LIST = [
  { id: "p1", name: "Sri Swami Venkatesh", specialty: "Satyanarayana Vratam", img: "/images/purohits/p1.png" },
  { id: "p2", name: "Mataji Suman", specialty: "Mahalakshmi Puja", img: "/images/purohits/p2.png" },
  { id: "p3", name: "Pandit Raghav", specialty: "Krishna Janmashtami", img: "/images/purohits/p3.png" },
  { id: "p4", name: "Acharya Narayan", specialty: "Kumkumadi Tailam", img: "/images/purohits/p4.png" },
];

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    name: 'Organic Pasupu (Turmeric)',
    nameTe: 'ఆర్గానిక్ పసుపు (100% స్వచ్ఛమైనది)',
    price: 99,
    originalPrice: 150,
    category: 'powder',
    image: '/images/products/pasupu.png',
    description: '✦ Consecrated Scripture Shloka\n"హరిద్రాం ధారయేద్దేవీం సంపదం సౌభాగ్య దాయినీమ్।సర్వ దారిద్ర్య నాశినీం గౌరీం త్వాం నమామ్యహమ్॥"\n\nTraditionally hand-ground using stone cylinders to retain all natural oils and color. Safe and highly sacred for home thresholds and pujas.',
    stock: 50,
    badge: 'ORGANIC',
    isOrganic: true
  },
  {
    id: 'p2',
    name: 'Organic Kumkuma',
    nameTe: 'స్వచ్ఛమైన కుంకుమ',
    price: 149,
    originalPrice: 199,
    category: 'powder',
    image: '/images/products/kumkum.png',
    description: '✦ Consecrated Scripture Shloka\n"లక్ష్మీ శ్రేష్ఠాం సతీం దేవీం సర్వ మంగళ దాయినీమ్।కుంకుమేనార్చయామ్యద్య త్వాం నమామి హరిప్రియే॥"\n\nHandcrafted using the ancient process: 100% pure premium Kumkum stones are ground with turmeric horns for a chemical-free, natural red powder. Balances energies and wards off negative vibrations.',
    stock: 50,
    badge: 'PURE',
    isOrganic: true
  },
  {
    id: 'p3',
    name: 'Holy Vibhuti',
    nameTe: 'పవిత్రమైన విభూది',
    price: 49,
    originalPrice: 75,
    category: 'powder',
    image: '/images/products/vibhuti.png',
    description: '✦ Consecrated Scripture Shloka\n"భస్మధారణాత్ సర్వసౌఖ్యమస్తు॥"\n\nSacred ash created by burning pure cow dung with herbs. Cools the forehead, settles the nervous system, and symbolizes absolute surrender to the formless Divine.',
    stock: 100,
    badge: 'HOLY',
    isOrganic: true
  },
  {
    id: 'p4',
    name: 'Pooja Trio Pack (All 3)',
    nameTe: 'పూజా ట్రియో ప్యాక్ (పసుపు + కుంకుమ + విభూది)',
    price: 279,
    originalPrice: 297,
    category: 'combo',
    image: '/images/products/pooja_trio_pack_1782558648890.png',
    description: '✦ Special Bundle Pack ✦\nIncludes our 100% Organic Pasupu, Pure Kumkuma, and Holy Vibhuti jars at a special discounted offer price. Ideal for daily rituals and home shrines.',
    stock: 30,
    badge: 'SPECIAL OFFER',
    isOrganic: true
  },
  {
    id: 'p5',
    name: 'Agarbatti & Dhoop',
    nameTe: 'అగరబత్తులు & ధూపం',
    price: 99,
    originalPrice: 149,
    category: 'incense',
    image: '/images/products/agarbatti.png',
    description: 'Premium pure incense sticks hand-rolled by remote village artisans using natural gums, resins, and organic flower dust.',
    stock: 60,
    badge: 'COTTAGE CRAFT',
    isOrganic: true
  },
  {
    id: 'p6',
    name: 'Swachha Camphor (Karpuram)',
    nameTe: 'కర్పూరం (స్వచ్ఛమైనది)',
    price: 99,
    originalPrice: 120,
    category: 'camphor',
    image: '/images/products/pooja_camphor_1782558549107.png',
    description: '100% pure organic camphor flakes. Ignites instantly with a bright flame, leaving zero residue, purifying the atmosphere with its divine aroma.',
    stock: 40,
    badge: 'PURE',
    isOrganic: true
  },
  {
    id: 'p7',
    name: 'Wicks & Ghee Diya Samagri',
    nameTe: 'వత్తులు & నెయ్యి దీప సామగ్రి',
    price: 79,
    originalPrice: 99,
    category: 'diya',
    image: '/images/products/pooja_wicks_1782558565658.png',
    description: 'High-quality cotton wicks bundled with premium cow ghee, ideal for lighting lamps during daily sandhyavandanam and pujas.',
    stock: 80,
    badge: 'ESSENTIAL',
    isOrganic: false
  },
  {
    id: 'p8',
    name: 'Gandham (Sandalwood)',
    nameTe: 'గంధం / చందనం',
    price: 249,
    originalPrice: 320,
    category: 'powder',
    image: '/images/products/gandham.png',
    description: '✦ Consecrated Scripture Shloka\n"చందనస్య మహత్పుణ్యం పవిత్రం పాపనాశనమ్॥"\n\nAuthentic sandalwood paste possessing cooling and anti-inflammatory properties, providing mental clarity and spiritual tranquility.',
    stock: 15,
    badge: 'LIMITED',
    isOrganic: false
  },
  {
    id: 'p9',
    name: 'Pooja Oils (Neyyi & Sesame)',
    nameTe: 'పూజా నూనెలు (నెయ్యి & నువ్వుల నూనె)',
    price: 180,
    originalPrice: 220,
    category: 'oil',
    image: '/images/products/pooja_oils_1782558493333.png',
    description: 'Premium sesame oil and pure cow ghee blended specifically for lamp lighting to create a soothing, smoke-free atmosphere.',
    stock: 35,
    badge: 'ESSENTIAL',
    isOrganic: false
  },
  {
    id: 'p10',
    name: 'Complete Puja Combo Kit',
    nameTe: 'పూజా కిట్లు (5-in-1)',
    price: 699,
    originalPrice: 825,
    category: 'combo',
    image: '/images/products/combo_kit.png',
    description: '5 essential sacred items elegantly packaged in a traditional gift box. Perfect for festivals, housewarmings, or as a holy gift.',
    stock: 20,
    badge: 'BEST VALUE',
    isOrganic: false
  },
  {
    id: 'p11',
    name: 'Coconuts, Betel leaves & Betel nuts',
    nameTe: 'కొబ్బరికాయలు, తమలపాకులు & వక్కలు',
    price: 150,
    originalPrice: 180,
    category: 'fresh',
    image: '/images/products/pooja_coconut_1782558509756.png',
    description: 'Fresh organic coconuts selected for ritual purity, bundled with fresh betel leaves and premium betel nuts (tambulam).',
    stock: 25,
    badge: 'FRESH',
    isOrganic: true
  },
  {
    id: 'p12',
    name: 'Kalasha Samagri',
    nameTe: 'కలశ సామగ్రి',
    price: 120,
    originalPrice: 150,
    category: 'ritual',
    image: '/images/products/pooja_kalash_1782558530207.png',
    description: 'Traditional items required for establishing the holy Kalash, including mango leaves, coconut, thread, and sacred coins.',
    stock: 30,
    badge: 'SACRED',
    isOrganic: false
  },
  {
    id: 'p13',
    name: 'Homa Dravya Pack',
    nameTe: 'హోమ ద్రవ్యాలు',
    price: 350,
    originalPrice: 420,
    category: 'ritual',
    image: '/images/products/pooja_homa_1782558587735.png',
    description: 'A comprehensive blend of 108 pure dry herbs, roots, grains, and woods required for performing sacred homams and havans.',
    stock: 15,
    badge: 'CONSECRATED',
    isOrganic: true
  },
  {
    id: 'p14',
    name: 'Deity Decoration Samagri',
    nameTe: 'దేవతల అలంకరణ సామగ్రి',
    price: 200,
    originalPrice: 250,
    category: 'decor',
    image: '/images/products/pooja_decorations_1782558609374.png',
    description: 'Assorted floral garlands, deity garments (vastram), and decorative ornaments to beautify your home altar.',
    stock: 40,
    badge: 'BEAUTIFUL',
    isOrganic: false
  },
  {
    id: 'p15',
    name: 'Pooja Utensils & Vessels',
    nameTe: 'పూజా పాత్రలు (ఇత్తడి & రాగి)',
    price: 450,
    originalPrice: 550,
    category: 'utensils',
    image: '/images/products/pooja_vessels_1782558626861.png',
    description: 'Handcrafted pure brass and copper plates, cups, spoons, and lamps designed for ritual use.',
    stock: 12,
    badge: 'PREMIUM',
    isOrganic: false
  }
];

export const handleFileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const MAX_SIZE = 800;
        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else {
          if (height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, width, height);
          const compressedBase64 = canvas.toDataURL('image/jpeg', 0.75);
          resolve(compressedBase64);
        } else {
          resolve(e.target?.result as string);
        }
      };
      img.onerror = () => {
        resolve(e.target?.result as string);
      };
      img.src = e.target?.result as string;
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
};

export const INITIAL_STORE_BANNER_PROPOSALS = [
  {
    id: 'ad-banner-1',
    storeName: 'Sri Srinivasa Samagri Stores',
    submittedBy: 'Sri Srinivasa Hub Admin',
    submittedRole: 'admin',
    storeLocation: 'Hyderabad',
    title: 'Sri Srinivasa Shravana Special Offer 2026',
    tagline: 'Flat 20% OFF on all Organic Pasupu-Kumkum & Pure Cow Ghee Puja Kits',
    discountOffer: 'FLAT 20% OFF',
    badge: '🔥 EXCLUSIVE STORE OFFER',
    imageUrl: 'https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?auto=format&fit=crop&w=1200&q=80',
    targetLink: '/marketplace?store=store-2',
    placementSection: 'store_offers' as const,
    status: 'approved' as const,
    submittedAt: '2026-07-26T10:00:00Z'
  },
  {
    id: 'ad-banner-2',
    storeName: 'Kanchi Divine Idols & Vigrahas',
    submittedBy: 'Kanchi Store Manager',
    submittedRole: 'admin',
    storeLocation: 'Chennai',
    title: 'Grand Inaugural Offer: Pure Brass Vigrahas',
    tagline: 'Free Consecrated Kumkuma Box with every Handcrafted Idol purchase',
    discountOffer: 'FREE GIFT PACK',
    badge: '✨ NEW STORE LAUNCH',
    imageUrl: 'https://images.unsplash.com/photo-1545652985-5edd365b12eb?auto=format&fit=crop&w=1200&q=80',
    targetLink: '/marketplace?store=store-3',
    placementSection: 'store_offers' as const,
    status: 'approved' as const,
    submittedAt: '2026-07-26T11:30:00Z'
  },
  {
    id: 'ad-banner-3',
    storeName: 'Shri Krishna Samagri Hub',
    submittedBy: 'Krishna Hub Admin',
    submittedRole: 'admin',
    storeLocation: 'Bengaluru',
    title: 'Fresh Daily Flower Garland Subscriptions',
    tagline: 'Subscribe for 30 days & get 5 days of Lotus Garlands absolutely Free!',
    discountOffer: '5 DAYS FREE',
    badge: '🌸 NITYA ARCHANA SPECIAL',
    imageUrl: 'https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1200&q=80',
    targetLink: '/marketplace?store=store-1',
    placementSection: 'store_offers' as const,
    status: 'pending' as const,
    submittedAt: '2026-07-26T14:15:00Z'
  }
];
