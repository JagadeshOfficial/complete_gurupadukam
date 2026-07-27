import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Star, MapPin, Award, Calendar, Clock, HeartHandshake, ShieldCheck, Mail, Phone, Lock, Share2, Clipboard, ArrowLeft, Image as ImageIcon, MessageSquare, AlertCircle, X, Heart, Trash2, Camera, QrCode } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { LOGO_URL } from '../constants';
import { motion, AnimatePresence } from 'framer-motion';
import { ImageUploadField } from '../components/ImageUploadField';

interface Review {
  id: string;
  booking_id: string;
  purohit_id: string;
  user_name: string;
  rating: number;
  review_text: string;
  created_at: string;
}

interface Purohit {
  id: string;
  name: string;
  specialization: string;
  rating: number;
  fee: number;
  image: string;
  location: string;
  bookings_count: number;
  bio?: string;
  credentials?: string;
  portfolio_images?: string;
  email?: string;
  phone?: string;
  experience_years?: number;
  languages?: string;
  is_verified?: number;
  banner_image?: string;
  teaching_interest?: number;
}

const MOCK_PUROHITS: Record<string, Purohit> = {
  acharya_1: {
    id: 'acharya_1',
    name: 'Shri Ramakrishna Sharma',
    specialization: 'Vedic Astrology, Homams & Marriage Rituals',
    rating: 5.0,
    fee: 2100,
    image: '',
    location: 'Hyderabad',
    bookings_count: 124,
    bio: 'Vaidika Scholar specializing in authentic Rigvedic rituals, homas, and astrology matching.',
    credentials: 'Rigveda Certified, Tirupati Veda Pathashala',
    portfolio_images: JSON.stringify([]),
    email: 'priest.ramakrishna@gurupadukam.com',
    phone: '+91 98765 43210',
    experience_years: 12,
    languages: 'Telugu, Sanskrit, Hindi',
    is_verified: 1,
    banner_image: ''
  },
  acharya_2: {
    id: 'acharya_2',
    name: 'Shri Adusumalli Praveen Sharma',
    specialization: 'Housewarming, Satyanarayana Vratham',
    rating: 4.9,
    fee: 1500,
    image: '',
    location: 'Bengaluru',
    bookings_count: 89,
    bio: 'Respected scholar from a lineage of temple priests. Expert in Satyanarayana Vratam and Griha Pravesham.',
    credentials: 'Yajurveda Certified, Sringeri Pathashala',
    portfolio_images: JSON.stringify([]),
    email: 'priest.praveen@gurupadukam.com',
    phone: '+91 98765 43211',
    experience_years: 10,
    languages: 'Telugu, Kannada, Sanskrit, English',
    is_verified: 1,
    banner_image: ''
  },
  acharya_3: {
    id: 'acharya_3',
    name: 'Shri SaiRam Sharma',
    specialization: 'Navagraha Shanti, Rudrabhishekam',
    rating: 4.8,
    fee: 1100,
    image: '',
    location: 'Chennai',
    bookings_count: 56,
    bio: 'Known for pristine pronunciation of Rudram and Chamakam. Specializes in Shanti pujas.',
    credentials: 'Krishna Yajurveda Scholar, Kanchi Mutt Veda Pathashala',
    portfolio_images: JSON.stringify([]),
    email: 'priest.sairam@gurupadukam.com',
    phone: '+91 98765 43212',
    experience_years: 8,
    languages: 'Tamil, Telugu, Sanskrit',
    is_verified: 1,
    banner_image: ''
  },
  acharya_4: {
    id: 'acharya_4',
    name: 'Shri Shiva Kumar Sharma Rallabandi',
    specialization: 'Chandi Homam, Ayush Homam',
    rating: 5.0,
    fee: 3100,
    image: '',
    location: 'Hyderabad',
    bookings_count: 210,
    bio: 'Highly experienced senior acharya for large-scale Chandi Homams and corporate office blessings.',
    credentials: 'Maha Acharya title, Vedabhavan Hyderabad',
    portfolio_images: JSON.stringify([]),
    email: 'priest.shivakumar@gurupadukam.com',
    phone: '+91 98765 43213',
    experience_years: 18,
    languages: 'Telugu, Sanskrit, Hindi, English',
    is_verified: 1,
    banner_image: ''
  }
};

export const PriestProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const fromGurukulam = searchParams.get('from') === 'gurukulam';
  const { user, token, t } = useAppContext();

  const [priest, setPriest] = useState<Purohit | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [priestClasses, setPriestClasses] = useState<any[]>([]);
  const [hasBooked, setHasBooked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Instagram-style feed & Share states
  const [posts, setPosts] = useState<any[]>([]);
  const [postUploadImage, setPostUploadImage] = useState<string>('');
  const [postUploadCaption, setPostUploadCaption] = useState<string>('');
  const [uploadingPost, setUploadingPost] = useState(false);
  const [selectedPost, setSelectedPost] = useState<any | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  const isInstructor = priest?.is_verified === 1 && priest?.teaching_interest === 1 && priestClasses.length > 0;

  // Sharing states
  const [showShareSuccess, setShowShareSuccess] = useState(false);

  // Booking Form State
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    poojaType: 'Satyanarayana Vratam',
    bookingDate: '',
    endDate: '',
    timeSlot: '06:00 AM - 09:00 AM (Pratah Kaal)',
    ritualMode: 'Offline',
    address: '',
    email: user?.email || ''
  });
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccessMsg, setBookingSuccessMsg] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [customTime, setCustomTime] = useState<string>('');

  // Review Form State
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState('');
  const [userBookings, setUserBookings] = useState<any[]>([]);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState<string | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);
  
  // Edit Profile modal & form states
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    name: '',
    specialization: '',
    fee: 0,
    image: '',
    bio: '',
    credentials: '',
    portfolioImages: [] as string[],
    email: '',
    phone: '',
    location: 'Hyderabad',
    experience_years: 5,
    languages: 'Telugu, Sanskrit',
    banner_image: '',
    teaching_interest: false,
    teaching_specialization: '',
    instructor_bio: ''
  });
  const [editLoading, setEditLoading] = useState(false);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const headers: any = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(`/api/purohits/${id}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setPriest(data.purohit);
        setReviews(data.reviews || []);
        setPriestClasses(data.classes || []);
        setHasBooked(data.hasBooked || false);

        // Fetch priest Instagram-style posts
        const postsRes = await fetch(`/api/purohits/${id}/posts`);
        if (postsRes.ok) {
          const postsData = await postsRes.json();
          setPosts(postsData);
        }
        
        // Initialize edit form details
        let pImgs: string[] = [];
        if (data.purohit.portfolio_images) {
          try {
            pImgs = JSON.parse(data.purohit.portfolio_images);
          } catch (e) {
            pImgs = [];
          }
        }
        setEditForm({
          name: data.purohit.name || '',
          specialization: data.purohit.specialization || '',
          fee: data.purohit.fee || 0,
          image: data.purohit.image || '',
          bio: data.purohit.bio || '',
          credentials: data.purohit.credentials || '',
          portfolioImages: pImgs,
          email: data.purohit.email || '',
          phone: data.purohit.phone || '',
          location: data.purohit.location || 'Hyderabad',
          experience_years: data.purohit.experience_years || 5,
          languages: data.purohit.languages || 'Telugu, Sanskrit',
          banner_image: data.purohit.banner_image || '',
          teaching_interest: data.purohit.teaching_interest === 1,
          teaching_specialization: data.purohit.teaching_specialization || '',
          instructor_bio: data.purohit.instructor_bio || ''
        });
      } else {
        if (id && MOCK_PUROHITS[id]) {
          const mockPriest = MOCK_PUROHITS[id];
          setPriest(mockPriest);
          setReviews([]);
          setPriestClasses([]);
          setHasBooked(false);
          setPosts([]);
          setEditForm({
            name: mockPriest.name,
            specialization: mockPriest.specialization,
            fee: mockPriest.fee,
            image: mockPriest.image,
            bio: mockPriest.bio || '',
            credentials: mockPriest.credentials || '',
            portfolioImages: [],
            email: mockPriest.email || '',
            phone: mockPriest.phone || '',
            location: mockPriest.location,
            experience_years: mockPriest.experience_years || 5,
            languages: mockPriest.languages || 'Telugu, Sanskrit',
            banner_image: mockPriest.banner_image || '',
            teaching_interest: mockPriest.teaching_interest === 1,
            teaching_specialization: '',
            instructor_bio: ''
          });
          setError(null);
        } else {
          const errData = await res.json();
          setError(errData.message || 'Failed to load priest profile.');
        }
      }
    } catch (e) {
      if (id && MOCK_PUROHITS[id]) {
        const mockPriest = MOCK_PUROHITS[id];
        setPriest(mockPriest);
        setReviews([]);
        setPriestClasses([]);
        setHasBooked(false);
        setPosts([]);
        setEditForm({
          name: mockPriest.name,
          specialization: mockPriest.specialization,
          fee: mockPriest.fee,
          image: mockPriest.image,
          bio: mockPriest.bio || '',
          credentials: mockPriest.credentials || '',
          portfolioImages: [],
          email: mockPriest.email || '',
          phone: mockPriest.phone || '',
          location: mockPriest.location,
          experience_years: mockPriest.experience_years || 5,
          languages: mockPriest.languages || 'Telugu, Sanskrit',
          banner_image: mockPriest.banner_image || '',
          teaching_interest: mockPriest.teaching_interest === 1,
          teaching_specialization: '',
          instructor_bio: ''
        });
        setError(null);
      } else {
        setError('Connection failed. Please retry.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fetchUserBookings = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/purohits/bookings/my', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        // Filter bookings that belong to this priest, are confirmed, are in the past, and aren't reviewed yet
        const eligible = data.filter((b: any) => {
          if (b.purohit_id !== id) return false;
          if (b.status !== 'Confirmed') return false;
          const bookingDate = new Date(b.booking_date);
          const today = new Date();
          bookingDate.setHours(0, 0, 0, 0);
          today.setHours(0, 0, 0, 0);
          return today >= bookingDate;
        });
        setUserBookings(eligible);
        if (eligible.length > 0) {
          setSelectedBookingId(eligible[0].id);
        }
      }
    } catch (e) {
      console.error('Error fetching devotee bookings:', e);
    }
  };

  useEffect(() => {
    fetchProfile();
    fetchUserBookings();
  }, [id, token]);

  // Unified view automatically resolves roles

  const handleShare = () => {
    const profileUrl = window.location.href;
    navigator.clipboard.writeText(profileUrl);
    setShowShareSuccess(true);
    setTimeout(() => setShowShareSuccess(false), 3000);
  };

  const handleBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      alert("Please login as a Devotee to place a booking.");
      navigate('/login');
      return;
    }

    if (!bookingForm.bookingDate || !bookingForm.address) {
      alert("Please complete all booking coordinates.");
      return;
    }

    setBookingLoading(true);
    setBookingError(null);
    try {
      const payload = {
        ...bookingForm,
        timeSlot: bookingForm.timeSlot === 'Custom' ? customTime : bookingForm.timeSlot
      };
      const res = await fetch(`/api/purohits/${id}/book`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      const data = await res.json();
      if (res.ok) {
        setBookingSuccessMsg(`Sacred booking created successfully! Booking ID: ${data.bookingId}. Awaiting Purohitha confirmation.`);
        setShowBookModal(false);
        fetchProfile(); // refresh page state
        fetchUserBookings(); // refresh review eligibility
      } else {
        setBookingError(data.message || 'Booking request failed.');
      }
    } catch (err) {
      setBookingError('Server error occurred.');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSuccess(null);

    if (!selectedBookingId) {
      setReviewError('A valid booking reference is required.');
      return;
    }
    if (!reviewText.trim()) {
      setReviewError('Review description text is mandatory.');
      return;
    }

    setReviewLoading(true);
    try {
      const res = await fetch(`/api/purohits/${id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rating: reviewRating,
          reviewText,
          bookingId: selectedBookingId
        })
      });

      const data = await res.json();
      if (res.ok) {
        setReviewSuccess('✦ Review submitted successfully! Thank you for sharing your feedback. ✦');
        setReviewText('');
        fetchProfile(); // reload profile reviews & rating average
        fetchUserBookings(); // reload review eligibility
      } else {
        setReviewError(data.message || 'Failed to submit review.');
      }
    } catch (e) {
      setReviewError('Connection failed.');
    } finally {
      setReviewLoading(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditLoading(true);
    try {
      const res = await fetch(`/api/purohits/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(editForm)
      });
      const data = await res.json();
      if (res.ok) {
        alert('✦ Profile modified successfully! ✦');
        setShowEditModal(false);
        fetchProfile();
      } else {
        alert(data.message || 'Failed to modify profile details.');
      }
    } catch (err) {
      alert('Connection failed.');
    } finally {
      setEditLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postUploadImage) {
      alert("Please select or upload a photo first.");
      return;
    }
    setUploadingPost(true);
    try {
      const res = await fetch('/api/purohit/posts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          image: postUploadImage,
          caption: postUploadCaption
        })
      });
      const data = await res.json();
      if (res.ok) {
        setPostUploadImage('');
        setPostUploadCaption('');
        alert('✦ Post shared successfully to your updates feed! ✦');
        // Refresh posts list
        const postsRes = await fetch(`/api/purohits/${id}/posts`);
        if (postsRes.ok) {
          const postsData = await postsRes.json();
          setPosts(postsData);
        }
      } else {
        alert(data.message || 'Failed to share post.');
      }
    } catch (err) {
      alert('Connection failed.');
    } finally {
      setUploadingPost(false);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;
    try {
      const res = await fetch(`/api/purohit/posts/${postId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setSelectedPost(null);
        alert('Post deleted successfully.');
        // Refresh posts list
        const postsRes = await fetch(`/api/purohits/${id}/posts`);
        if (postsRes.ok) {
          const postsData = await postsRes.json();
          setPosts(postsData);
        }
      } else {
        const data = await res.json();
        alert(data.message || 'Failed to delete post.');
      }
    } catch (e) {
      alert('Connection error.');
    }
  };

  const handleLikePost = async (postId: string) => {
    try {
      const res = await fetch(`/api/purohits/posts/${postId}/like`, {
        method: 'POST'
      });
      if (res.ok) {
        const data = await res.json();
        setPosts((prev: any[]) => prev.map(p => p.id === postId ? { ...p, likes_count: data.likesCount } : p));
        if (selectedPost && selectedPost.id === postId) {
          setSelectedPost((prev: any) => prev ? { ...prev, likes_count: data.likesCount } : null);
        }
      }
    } catch (e) {
      console.error('Failed to like post:', e);
    }
  };

  // Dynamic seal calculation based on completed pooja count
  const getVerificationSeal = () => {
    const count = priest?.bookings_count || 0;
    if (count < 10) return null;
    let tier = '';
    let badgeColor = '';
    let emoji = '';
    
    if (count >= 100) {
      tier = 'Gold Badge';
      badgeColor = 'from-[#D4AF37] to-[#AA7C11] border-[#F3E5AB] text-yellow-100'; // Gold
      emoji = '🥇';
    } else if (count >= 50) {
      tier = 'Silver Badge';
      badgeColor = 'from-[#C0C0C0] to-[#808080] border-[#E6E6E6] text-gray-100'; // Silver
      emoji = '🥈';
    } else {
      return null;
    }

    return (
      <div 
        title={`Gurupadukam ${tier} - Completed ${count} Poojas`}
        className={`absolute -bottom-3 -right-3 w-12 h-12 rounded-full bg-gradient-to-br ${badgeColor} border-2 shadow-lg flex flex-col items-center justify-center text-white select-none z-30 animate-pulse`}
      >
        <span className="text-base leading-none">{emoji}</span>
        <span className="text-[6px] font-cinzel font-bold tracking-tight uppercase leading-none mt-0.5">{tier}</span>
      </div>
    );
  };

  // Parse portfolio images array
  let portfolioList: string[] = [];
  if (priest?.portfolio_images) {
    try {
      portfolioList = JSON.parse(priest.portfolio_images);
    } catch (e) {
      portfolioList = [];
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F5]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-maroon"></div>
      </div>
    );
  }

  if (error || !priest) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#FAF8F5] p-6 text-center space-y-4">
        <AlertCircle className="w-16 h-16 text-red-600" />
        <h2 className="font-cinzel text-xl font-bold text-maroon">Purohitha Profile Error</h2>
        <p className="font-garamond text-gray-600 max-w-md">{error || 'Priest profile could not be retrieved.'}</p>
        <button onClick={() => navigate('/vaidika-purohita-peetham')} className="bg-maroon text-gold-pale px-6 py-2.5 rounded font-cinzel text-xs uppercase tracking-widest font-bold">
          Back to Peetham
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF4EE] min-h-screen pt-24 pb-24 font-sans relative overflow-hidden text-left">
      <style>{`
        @media print {
          /* Hide website navigation, footer, whatsapp button, and other non-printable items */
          nav, footer, .no-print, button, form, iframe, script, a[href*="wa.me"] {
            display: none !important;
          }
          /* Collapse overall page layout height and padding */
          html, body, #root, #root > div, main, div[class*="min-h-screen"], div[class*="bg-[#FAF8F5]"] {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            min-height: 0 !important;
            height: auto !important;
          }
          /* Remove negative margin-top offset from wrapper */
          div[class*="max-w-5xl"] {
            margin-top: 0 !important;
            padding: 0 !important;
          }
          /* Format card to print properly on a single sheet */
          #vedic-visiting-card {
            position: relative !important;
            left: 0 !important;
            top: 0 !important;
            transform: none !important;
            margin: 40px auto !important;
            padding: 24px !important;
            width: 100% !important;
            max-width: 600px !important;
            border: 4px solid #C9943A !important;
            background: #3D0311 !important; /* Premium dark maroon */
            color: #FCFBF8 !important;
            box-shadow: none !important;
            page-break-inside: avoid !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
        }
      `}</style>
      
      {/* Banner / Header Background (Allows Custom Background Setting) */}
      <div 
        className="relative h-64 w-full bg-gradient-to-r from-[#5C0A20] via-[#7A1228] to-[#5C0A20] overflow-hidden bg-cover bg-center no-print border-b-2 border-[#C9943A]/40"
        style={priest.banner_image ? { backgroundImage: `url(${priest.banner_image})` } : {}}
      >
        <div className="absolute inset-0 bg-[#5C0A20]/40 backdrop-blur-sm"></div>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-[#C9943A]/15 via-transparent to-transparent"></div>
        
        {/* Decorative Golden Mandala Watermark & Sanskrit Text Overlay */}
        <div className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/4 opacity-[0.08] pointer-events-none w-96 h-96 select-none border-8 border-gold rounded-full flex items-center justify-center">
          <div className="w-80 h-80 border-4 border-dashed border-[#C9943A] rounded-full flex items-center justify-center">
            <div className="w-64 h-64 border-2 border-[#C9943A] rounded-full flex items-center justify-center">
              <span className="font-cinzel text-9xl font-bold text-[#C9943A]">🕉</span>
            </div>
          </div>
        </div>

        {/* Subtle Sanskrit Shloka Watermark */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.05] pointer-events-none text-center select-none w-full max-w-lg px-4 hidden md:block">
          <p className="font-cinzel text-base font-bold text-[#C9943A] tracking-widest uppercase leading-loose">
            धर्मो रक्षति रक्षितः
          </p>
          <p className="font-garamond text-xs text-[#C9943A] tracking-wider italic mt-1">
            "Dharmo Rakshati Rakshitah" • Protection through Righteousness
          </p>
        </div>

        {/* Elegant Gold Bottom Border Ribbon */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-gold/0 via-[#C9943A]/50 to-gold/0"></div>

        <div className="absolute bottom-6 left-6 sm:left-10 z-10">
          <button 
            onClick={() => navigate(fromGurukulam ? '/gurukulam' : '/vaidika-purohita-peetham')} 
            className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white/90 backdrop-blur-md px-4 py-2 rounded-lg text-xs font-bold font-cinzel transition-all shadow-md uppercase tracking-wider"
          >
            <ArrowLeft size={14} /> {fromGurukulam ? 'Back to Gurukulam' : 'Back to Hub'}
          </button>
        </div>
      </div>

      {/* Main Profile Content Wrapper */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-20">

        {/* Dynamic Digital Visiting Card (Generated automatically, displayed on top of page) */}
        <div id="vedic-visiting-card" className="relative w-full max-w-2xl mx-auto bg-gradient-to-br from-[#120408]/95 via-[#1a050b]/95 to-[#120408]/95 backdrop-blur-xl border-2 border-[#C9943A]/40 rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)] text-[#FCFBF8] mb-8 overflow-hidden">
          {/* Card background watermarks/decorations */}
          <div className="absolute right-0 top-1/2 -translate-y-1/2 opacity-[0.03] pointer-events-none w-72 h-72 rounded-full border-4 border-[#C9943A]" />
          <div className="absolute left-4 top-4 w-6 h-6 border-t-2 border-l-2 border-[#C9943A]/50 rounded-tl-md" />
          <div className="absolute right-4 top-4 w-6 h-6 border-t-2 border-r-2 border-[#C9943A]/50 rounded-tr-md" />
          <div className="absolute left-4 bottom-4 w-6 h-6 border-b-2 border-l-2 border-[#C9943A]/50 rounded-bl-md" />
          <div className="absolute right-4 bottom-4 w-6 h-6 border-b-2 border-r-2 border-[#C9943A]/50 rounded-br-md" />

          <div className="flex flex-col sm:flex-row gap-6 items-center">
            {/* Left Column: Avatar */}
            <div className="relative shrink-0">
              <div className="w-28 h-28 rounded-full overflow-hidden border-2 border-[#C9943A] shadow-lg bg-[#3D0311] flex items-center justify-center">
                {priest.image ? (
                  <img src={priest.image} alt={priest.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-cinzel text-2xl font-bold uppercase text-[#C9943A]">
                    {priest.name.split(' ').filter(w => !['Shri', 'Sri'].includes(w)).map(n => n[0]).join('').slice(0, 2)}
                  </span>
                )}
              </div>
              <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-[#C9943A] text-[#5C0A20] font-cinzel font-bold text-[8px] uppercase tracking-widest px-2.5 py-0.5 rounded-full shadow-sm whitespace-nowrap">
                PUROHITA
              </div>
            </div>

            {/* Right Column: Profile details */}
            <div className="flex-1 text-center sm:text-left space-y-3 min-w-0">
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2.5 mb-1.5">
                  <img src={LOGO_URL} alt="Gurupadukam Logo" className="w-6 h-6 object-contain rounded-full border border-[#C9943A]/30 bg-white p-0.5 shadow-sm shrink-0" />
                  <div className="text-[10px] tracking-[0.25em] text-[#C9943A] font-cinzel font-bold uppercase">
                    Gurupadukam Vaidika Purohitha Peetham
                  </div>
                </div>
                <h2 className="font-cinzel text-xl sm:text-2xl font-black text-white tracking-wide mt-1 truncate">
                  {priest.name}
                </h2>
                <p className="font-garamond text-sm text-[#E5D3B3] italic tracking-wide truncate">
                  Specialized in Rituals: {priest.specialization}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-2 border-t border-[#C9943A]/20 text-[10px] font-cinzel text-[#E5D3B3]/80">
                <div className="flex items-center gap-1.5 min-w-0">
                  <MapPin size={10} className="text-[#C9943A] shrink-0" />
                  <span className="truncate">{priest.location} Hub</span>
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <Award size={10} className="text-[#C9943A] shrink-0" />
                  <span className="truncate">{priest.experience_years || 5} Years Exp</span>
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span>🌐</span>
                  <span className="truncate">{priest.languages || 'Telugu, Sanskrit'}</span>
                </div>
                <div className="flex items-center gap-1.5 min-w-0">
                  <span>⭐</span>
                  <span className="truncate">{(Number(priest.rating) || 5.0).toFixed(1)} / 5.0 Rating</span>
                </div>
              </div>

              <div className="pt-2 flex flex-row justify-between items-end border-t border-[#C9943A]/20">
                <div className="flex flex-col gap-1 text-[10px] font-mono text-gray-300 text-left">
                  <div className="flex items-center justify-start gap-1.5">
                    <Phone size={10} className="text-[#C9943A] shrink-0" />
                    <span>{priest.phone || '+91 98765 ***** (Unlocked on Booking)'}</span>
                  </div>
                  <div className="flex items-center justify-start gap-1.5">
                    <Mail size={10} className="text-[#C9943A] shrink-0" />
                    <span>{priest.email || 'p****@gurupadukam.com'}</span>
                  </div>
                </div>

                {/* Micro QR Code printed on the Card */}
                <div className="shrink-0 flex flex-col items-center gap-1 bg-white p-1 rounded-lg border border-[#C9943A]/50">
                  <img 
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=60x60&color=3D0311&bgcolor=FFFFFF&data=${encodeURIComponent(window.location.href)}`} 
                    alt="QR Code" 
                    className="w-12 h-12 object-contain"
                  />
                  <span className="text-[6px] font-cinzel font-bold text-maroon uppercase tracking-tighter leading-none select-none">Scan to Book</span>
                </div>
              </div>
            </div>
          </div>

          {/* Actions Overlay for printing/saving (No print) */}
          <div className="absolute right-4 top-4 no-print flex gap-2">
            <button 
              type="button"
              onClick={() => setShowShareModal(true)}
              className="bg-[#C9943A] hover:bg-[#E2B765] text-[#5C0A20] font-cinzel font-bold text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-lg shadow transition-all cursor-pointer"
            >
              Share / QR 📱
            </button>
            <button 
              type="button"
              onClick={() => window.print()}
              className="bg-[#C9943A] hover:bg-[#E2B765] text-[#5C0A20] font-cinzel font-bold text-[9px] uppercase tracking-widest px-3 py-1.5 rounded-lg shadow transition-all cursor-pointer"
            >
              Print Card 🖨️
            </button>
          </div>
        </div>

        {/* LinkedIn-style Bio Card */}
        <div className="bg-white border-2 border-gold/45 rounded-3xl shadow-2xl p-6 sm:p-10 relative overflow-hidden no-print">
          {/* Circular Stamp for Verified Priests */}
          {priest.is_verified === 1 && (
            <div className="absolute top-6 right-6 flex items-center gap-1.5 bg-green-50 border border-green-200 px-3 py-1.5 rounded-full text-green-700 text-[10px] font-cinzel font-bold tracking-widest uppercase shadow-sm">
              <ShieldCheck size={14} className="text-green-600 fill-green-50" /> {isInstructor ? 'Verified Purohita & Acharya' : 'Verified Purohita'}
            </div>
          )}

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Avatar & Action Box */}
            <div className="flex flex-col items-center text-center w-full md:w-auto flex-shrink-0">
              <div className="relative">
                <div className="w-36 h-36 rounded-2xl overflow-hidden border-4 border-gold/50 shadow-xl bg-maroon flex items-center justify-center text-gold-pale">
                  {priest.image ? (
                    <img src={priest.image} alt={priest.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-cinzel text-3xl font-bold uppercase tracking-wider">
                      {priest.name.split(' ').filter(w => !['Shri', 'Sri'].includes(w)).map(n => n[0]).join('').slice(0, 2)}
                    </span>
                  )}
                </div>
                {/* Consecrated seals overlay */}
                {getVerificationSeal()}
              </div>

              {/* Average Rating Display */}
              <div className="mt-4 flex items-center gap-1 bg-yellow-50 border border-yellow-200 px-3 py-1 rounded-full text-yellow-700 text-xs font-bold">
                <Star size={14} className="fill-yellow-500 text-yellow-500" />
                <span>{(Number(priest.rating) || 5.0).toFixed(1)} / 5.0 Rating</span>
              </div>

              <div className="mt-6 w-full space-y-3">
                <button
                  onClick={() => setShowBookModal(true)}
                  className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs uppercase tracking-widest py-4 rounded-xl shadow-lg border-2 border-[#C9943A] transition-all transform hover:scale-[1.02] cursor-pointer"
                >
                  Book Pooja / Reserve Slot 🕉️
                </button>



                <button
                  onClick={handleShare}
                  className="w-full bg-white hover:bg-gray-50 border border-gold/40 text-maroon font-cinzel font-bold text-xs uppercase tracking-widest py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Share2 size={14} /> Share Profile
                </button>

                {(user?.id === id || user?.role === 'super_admin') && (
                  <button
                    onClick={() => setShowEditModal(true)}
                    className="w-full bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-800 font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                  >
                    Modify Page 🛠️
                  </button>
                )}
                
                {showShareSuccess && (
                  <p className="text-[10px] text-green-700 font-bold font-sans animate-fade-in">
                    ✓ Profile URL copied to clipboard!
                  </p>
                )}
              </div>
            </div>

            {/* Profile Data Columns */}
            <div className="flex-1 space-y-6 w-full text-left">
              <div>
                <h1 className="font-cinzel text-2xl sm:text-3xl font-black text-maroon-dk tracking-wide">
                  {priest.name}
                </h1>
                <p className="font-garamond text-base text-gray-500 font-semibold italic mt-1">
                  {isInstructor ? 'Vaidika Purohita & Gurukulam Instructor' : `Specialized in ${priest.specialization}`}
                </p>
                
                <div className="flex flex-wrap gap-4 text-xs font-cinzel text-gray-500 mt-3 border-b border-gold/10 pb-4">
                  <span className="flex items-center gap-1.5"><MapPin size={14} className="text-gold" /> {priest.location} Hub</span>
                  <span className="flex items-center gap-1.5">
                    <Award size={14} className="text-gold" /> 
                    {priest.bookings_count} Rituals Completed{priest.bookings_count >= 100 ? ' (Gold Badge 🥇)' : priest.bookings_count >= 50 ? ' (Silver Badge 🥈)' : ''}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Award size={14} className="text-gold" /> 
                    {priest.experience_years || 5} Years Experience
                  </span>
                  <span className="flex items-center gap-1.5">
                    🌐 {priest.languages || 'Telugu, Sanskrit'}
                  </span>
                </div>
              </div>

              {/* Bio Description */}
              <div className="space-y-4 text-left">
                <div className="space-y-2">
                  <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest border-l-2 border-gold pl-2">
                    Professional Biography (Purohita)
                  </h3>
                  <p className="font-garamond text-sm text-gray-700 leading-relaxed whitespace-pre-wrap italic">
                    {priest.bio || 'Vetted Vedic Purohita certified to conduct authentic Vedic ceremonies, poojas, gotra-sankalpams, and homams.'}
                  </p>
                </div>

              </div>

              {/* Vedic Credentials */}
              <div className="space-y-2 text-left">
                <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest border-l-2 border-gold pl-2">
                  Vedic Education & Credentials
                </h3>
                <p className="font-garamond text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                  {priest.credentials || 'Alumni of Tirupati Sri Venkateswara Veda Pathashala.'}
                </p>
              </div>



              {/* Contact coordinates: Masked for Privacy */}
              <div className="space-y-2 text-left bg-cream/10 border border-gold/25 p-5 rounded-2xl">
                <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest flex items-center gap-2">
                  <Lock size={13} className="text-gold" /> {isInstructor ? 'Purohitha & Instructor Contact Details' : 'Private Contact Information'}
                </h3>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-maroon/5 flex items-center justify-center text-maroon">
                      <Phone size={14} />
                    </div>
                    <div className="text-left">
                      <span className="text-[10px] text-gray-400 font-cinzel uppercase block">Phone Number</span>
                      {priest.phone ? (
                        <span className="text-sm font-semibold font-mono text-gray-800">{priest.phone}</span>
                      ) : (
                        <span className="text-xs font-medium text-gray-500 italic font-sans">+91 98765 ***** (Masked)</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-maroon/5 flex items-center justify-center text-maroon">
                      <Mail size={14} />
                    </div>
                    <div className="text-left">
                      <span className="text-[10px] text-gray-400 font-cinzel uppercase block">Email Coordinates</span>
                      {priest.email ? (
                        <span className="text-sm font-semibold text-gray-800">{priest.email}</span>
                      ) : (
                        <span className="text-xs font-medium text-gray-500 italic font-sans">p****@gurupadukam.com (Masked)</span>
                      )}
                    </div>
                  </div>
                </div>

                {!hasBooked && (
                  <p className="text-[10px] text-gray-500 font-garamond italic pt-2 border-t border-gold/10 mt-2">
                    {isInstructor ? (
                      "🔒 Security Coordinates: Contact details are kept strictly private for safety. Booking a Pooja or enrolling in a Gurukulam course with this priest unlocks their contact details instantly."
                    ) : (
                      "🔒 Security Coordinates: The phone number and email of our Purohithas are kept strictly private for safety. Booking a Pooja with this priest unlocks their contact details instantly."
                    )}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Instagram-Style Feed & Updates (Only shown if owner or has posts) */}
        {(posts.length > 0 || user?.id === priest.id) && (
          <div className="mt-12 space-y-6 text-left no-print border-t border-gold/15 pt-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-gold/15 pb-4">
              <div>
                <h2 className="font-cinzel text-lg font-black text-maroon uppercase tracking-wider flex items-center gap-2">
                  <Camera size={20} className="text-gold" /> Purohitha & Scholar Feed
                </h2>
                <p className="font-garamond text-xs text-gray-500 italic mt-0.5">Explore recent events, scriptural discourses, and holy ceremonies shared by this priest.</p>
              </div>

              {/* Upload post toggle for the profile owner */}
              {user?.id === priest.id && (
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('new-post-form');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[10px] uppercase tracking-widest px-4 py-2 rounded-xl transition-all shadow flex items-center gap-1.5"
                >
                  <Camera size={12} /> Share Update ✦
                </button>
              )}
            </div>

            {/* Form to upload new post (Visible ONLY to the profile owner) */}
            {user?.id === priest.id && (
              <div id="new-post-form" className="bg-white border-2 border-gold/30 p-6 rounded-2xl shadow-lg space-y-4 max-w-xl">
                <span className="text-[10px] font-cinzel font-bold text-maroon tracking-wider uppercase block border-b border-gold/10 pb-1">
                  ✦ Share New Ritual or Scriptural Update
                </span>
                <form onSubmit={handleCreatePost} className="space-y-4">
                  <ImageUploadField
                    label="Upload Photo (Instagram Style)"
                    value={postUploadImage}
                    onChange={setPostUploadImage}
                    placeholder="Select picture of ritual, homam, or cohort"
                  />
                  <div>
                    <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Caption / Spiritual Message</label>
                    <textarea
                      rows={3}
                      required
                      value={postUploadCaption}
                      onChange={(e) => setPostUploadCaption(e.target.value)}
                      placeholder="Share scriptural slokas, description of the ritual, or updates about Gurukulam courses..."
                      className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon font-garamond"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={uploadingPost || !postUploadImage}
                    className="w-full bg-maroon hover:bg-maroon-md disabled:bg-gray-200 disabled:text-gray-400 text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest py-3 rounded-xl shadow-md transition-colors"
                  >
                    {uploadingPost ? 'Uploading Post...' : 'Post Update ✦'}
                  </button>
                </form>
              </div>
            )}

            {/* Instagram Grid of Posts */}
            {posts.length === 0 ? (
              <div className="bg-white p-8 border border-gold/25 rounded-2xl text-center text-gray-500 italic font-garamond">
                You haven't posted any updates yet. Share your first scriptural post, ritual photos, or event updates above!
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2 sm:gap-4 md:gap-6">
                {posts.map((post) => (
                  <div
                    key={post.id}
                    onClick={() => setSelectedPost(post)}
                    className="relative aspect-square rounded-xl overflow-hidden border border-gold/20 bg-cream cursor-pointer group shadow-sm hover:shadow-md transition-all duration-300"
                  >
                    <img
                      src={post.image}
                      alt="Purohit Post"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-center items-center text-white p-3 text-center">
                      <div className="flex items-center gap-1 mb-1">
                        <Heart size={16} className="fill-red-500 text-red-500" />
                        <span className="text-sm font-bold font-mono">{post.likes_count || 0}</span>
                      </div>
                      <p className="text-[10px] font-sans line-clamp-3 leading-relaxed">
                        {post.caption}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Dynamic Reviews Section */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8 no-print">
          
          {/* Reviews List */}
          <div className="lg:col-span-2 space-y-6 text-left">
            <h2 className="font-cinzel text-lg font-black text-maroon uppercase tracking-wider flex items-center gap-2 pl-1">
              <MessageSquare size={18} className="text-gold" /> Devotee Reviews ({reviews.length})
            </h2>

            <div className="space-y-4">
              {reviews.length === 0 ? (
                <div className="bg-white p-8 border border-gold/25 rounded-2xl text-center text-gray-500 italic font-garamond">
                  No reviews recorded for this priest yet.
                </div>
              ) : (
                reviews.map(r => (
                  <div key={r.id} className="bg-white p-6 border border-gold/20 rounded-2xl shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <strong className="text-sm font-cinzel text-maroon-dk block">{r.user_name}</strong>
                      <div className="flex gap-0.5 text-xs text-yellow-600">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} size={12} className="fill-yellow-500 text-yellow-500" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-gray-650 font-garamond italic leading-relaxed">
                      "{r.review_text}"
                    </p>
                    <span className="text-[9px] text-gray-400 font-sans block">
                      Posted on {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Devotee Review Post Form */}
          <div className="text-left space-y-4">
            <h2 className="font-cinzel text-lg font-black text-maroon uppercase tracking-wider pl-1">
              Submit Review
            </h2>
            
            {token ? (
              userBookings.length > 0 ? (
                <form onSubmit={handleReviewSubmit} className="bg-white border border-gold/30 p-6 rounded-2xl shadow-lg space-y-4">
                  <span className="text-[10px] font-cinzel font-bold text-maroon tracking-wider uppercase block border-b border-gold/10 pb-1">
                    ✦ Write Pooja Review (Mandatory)
                  </span>

                  <div>
                    <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Select Completed Booking</label>
                    <select
                      value={selectedBookingId}
                      onChange={(e) => setSelectedBookingId(e.target.value)}
                      className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon"
                    >
                      {userBookings.map((b: any) => (
                        <option key={b.id} value={b.id}>
                          {b.pooja_type} ({b.booking_date})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Purohitha Rating</label>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="text-yellow-500 focus:outline-none"
                        >
                          <Star size={18} className={star <= reviewRating ? 'fill-yellow-500' : 'text-gray-300'} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Mandatory Description</label>
                    <textarea
                      required
                      rows={4}
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      className="block w-full px-3 py-2.5 border border-gold/30 text-xs text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon bg-white rounded-lg font-garamond"
                      placeholder="Explain your experience conducting the ritual under this Purohitha..."
                    />
                  </div>

                  {reviewError && (
                    <p className="text-[10px] text-red-655 font-semibold">{reviewError}</p>
                  )}
                  {reviewSuccess && (
                    <p className="text-[10px] text-green-700 font-semibold">{reviewSuccess}</p>
                  )}

                  <button
                    type="submit"
                    disabled={reviewLoading}
                    className="w-full bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[10px] uppercase tracking-wider py-2.5 rounded-lg shadow transition-colors"
                  >
                    {reviewLoading ? 'Submitting...' : 'Post Mandatory Review ✦'}
                  </button>
                </form>
              ) : (
                <div className="bg-white p-6 border border-gold/20 rounded-2xl text-center text-gray-500 text-xs italic font-garamond">
                  🔒 Reviews and ratings are only allowed after a confirmed pooja session has occurred. You have no completed or post-session bookings with this Purohitha currently.
                </div>
              )
            ) : (
              <div className="bg-white p-6 border border-gold/20 rounded-2xl text-center text-gray-500 text-xs italic font-garamond">
                Please login to review this priest.
              </div>
            )}


          </div>
        </div>

      </div>

      {/* Booking Form Modal */}
      {showBookModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-gold rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden animate-scale-up relative">
            <div className="bg-gradient-to-r from-maroon to-[#3D0311] p-6 text-white text-center relative">
              <h3 className="font-cinzel text-lg font-bold tracking-wider text-gold">🕉️ BOOK RITUAL & PUJA</h3>
              <p className="text-xs text-gold-pale uppercase tracking-widest mt-1">Vaidika Purohitha Peetham</p>
              <button 
                onClick={() => setShowBookModal(false)}
                className="absolute top-4 right-4 text-white/70 hover:text-white"
              >
                <Lock size={16} />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="p-6 space-y-4 text-left font-sans">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-650 mb-1 font-cinzel">Ritual / Pooja Type</label>
                  <select
                    value={bookingForm.poojaType}
                    onChange={(e) => setBookingForm({ ...bookingForm, poojaType: e.target.value })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon cursor-pointer"
                  >
                    <option value="Ganapati Pooja">{t('ritual_ganapati_pooja')}</option>
                    <option value="Punyaha Vachanam">{t('ritual_punyahavachanam')}</option>
                    <option value="Gruhapravesham">{t('ritual_gruhapravesham')}</option>
                    <option value="Gruhapravesham & Satyanarayana Swamy Vratham">{t('ritual_gruha_satyanarayana')}</option>
                    <option value="Gruhapravesham, Homam & Vratham">{t('ritual_gruha_homam_vratham')}</option>
                    <option value="Gruhapravesham, Inti Lagnam, Homam & Vratham">{t('ritual_gruha_marriage_homam_vratham')}</option>
                    <option value="Shankusthapana / Bhumi Pooja">{t('ritual_shankusthapana_bhumi')}</option>
                    <option value="Vyapara Prarambham">{t('ritual_vyapara_prarambham')}</option>
                    <option value="Ganapati Homam">{t('ritual_ganapati_homam')}</option>
                    <option value="Nakshatra Shanti">{t('ritual_nakshatra_shanti')}</option>
                    <option value="Nischithartham">{t('ritual_nischithartham')}</option>
                    <option value="Upanayanam">{t('ritual_upanayanam')}</option>
                    <option value="Vivaham">{t('ritual_vivaham')}</option>
                    <option value="Samagra Navagraha Pooja (Homam)">{t('ritual_samagra_navagraha')}</option>
                    <option value="Chandi Homam">{t('ritual_chandi_homam')}</option>
                    <option value="Poolu & Pandlu">{t('ritual_poolu_pandlu')}</option>
                    <option value="Pelli (Bride Side)">{t('ritual_pelli_bride')}</option>
                    <option value="Pelli (Groom Side)">{t('ritual_pelli_groom')}</option>
                    <option value="Abdhikam">{t('ritual_abhdikam')}</option>
                    <option value="Namakaranam">{t('ritual_namakaranam')}</option>
                    <option value="Annaprasana">{t('ritual_annaprasana')}</option>
                    <option value="Kesha Khandanam">{t('ritual_kesha_khandanam')}</option>
                    <option value="Karnavedha">{t('ritual_karnavedha')}</option>
                    <option value="Akshara Sweekaram">{t('ritual_akshara_sweekaram')}</option>
                    <option value="Varalakshmi Vratham">{t('ritual_varalakshmi_vratham')}</option>
                    <option value="Devata Kalyanam">{t('ritual_devata_kalyanam')}</option>
                    <option value="Sudarshana Homam">{t('ritual_sudarshana_homam')}</option>
                    <option value="Guru Pooja">{t('ritual_guru_pooja')}</option>
                    <option value="Shata Rudrabhishekam">{t('ritual_shata_rudrabhishekam')}</option>
                    <option value="Rudrabhishekam">{t('ritual_rudrabhishekam')}</option>
                    <option value="Rudra Havanam">{t('ritual_rudra_havanam')}</option>
                    <option value="Pooja, Abhishekam & Homam">{t('ritual_pooja_abhishekam_homam')}</option>
                    <option value="Navagraha Abhishekam">{t('ritual_navagraha_abhishekam')}</option>
                    <option value="Sri Satyanarayana Swamy Vratham">{t('ritual_satyadeva_vratham')}</option>
                    <option value="Shani Tila, Tailabhishekam">{t('ritual_shani_tila_tailabhishekam')}</option>
                    <option value="Anjaneya Swamy Abhishekam">{t('ritual_anjaneya_abhishekam')}</option>
                    <option value="Sahasra Modaka Ganapati Homam">{t('ritual_sahasra_modaka')}</option>
                    <option value="Other Custom Ritual Ceremony">{t('ritual_custom')}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-650 mb-1 font-cinzel">Booking Start Date</label>
                  <input
                    type="date"
                    required
                    value={bookingForm.bookingDate}
                    onChange={(e) => setBookingForm({ ...bookingForm, bookingDate: e.target.value })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-650 mb-1 font-cinzel">End Date (Optional, for multi-day)</label>
                  <input
                    type="date"
                    value={bookingForm.endDate}
                    min={bookingForm.bookingDate}
                    onChange={(e) => setBookingForm({ ...bookingForm, endDate: e.target.value })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Time Slot</label>
                  <select
                    value={bookingForm.timeSlot}
                    onChange={(e) => setBookingForm({ ...bookingForm, timeSlot: e.target.value })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                  >
                    <option value="06:00 AM - 09:00 AM (Pratah Kaal)">06:00 AM - 09:00 AM (Pratah Kaal)</option>
                    <option value="09:00 AM - 12:00 PM (Sangam Kaal)">09:00 AM - 12:00 PM (Sangam Kaal)</option>
                    <option value="04:00 PM - 07:00 PM (Sandhya Kaal)">04:00 PM - 07:00 PM (Sandhya Kaal)</option>
                    <option value="Custom">Custom / Specific Time</option>
                  </select>
                  {bookingForm.timeSlot === 'Custom' && (
                    <input
                      type="text"
                      required
                      placeholder="Enter custom time slot (e.g. 10:30 AM)"
                      value={customTime}
                      onChange={(e) => setCustomTime(e.target.value)}
                      className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-950 bg-white rounded-lg mt-2 focus:outline-none focus:ring-1 focus:ring-maroon animate-fade-in"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Ritual Mode</label>
                  <select
                    value={bookingForm.ritualMode}
                    onChange={(e) => setBookingForm({ ...bookingForm, ritualMode: e.target.value })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                  >
                    <option value="Offline">Offline at Venue</option>
                    <option value="Online">Online Video Call</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Venue Address / Location coordinates</label>
                <textarea
                  required
                  rows={2}
                  value={bookingForm.address}
                  onChange={(e) => setBookingForm({ ...bookingForm, address: e.target.value })}
                  className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                  placeholder="Street address or online link details"
                />
              </div>

              {bookingError && (
                <div className="bg-red-950/60 border border-red-500/50 p-4 text-xs text-red-200 font-sans rounded-2xl text-left font-semibold animate-shake">
                  ⚠️ Booking Slot Conflict: {bookingError}
                </div>
              )}

              <div className="bg-maroon/5 border border-gold/20 p-4 rounded-xl space-y-2 text-xs">
                <span className="text-[10px] font-cinzel font-bold text-maroon tracking-wider uppercase block">Booking Summary</span>
                <div className="flex justify-between text-gray-700">
                  <span>Booking Fee (Platform):</span>
                  <span className="font-bold text-emerald-700">Free (₹0.00)</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Vedic Board Security:</span>
                  <span className="text-emerald-700 font-bold">🔒 Secured</span>
                </div>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  type="submit"
                  disabled={bookingLoading}
                  className="w-full bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-lg shadow transition-all"
                >
                  {bookingLoading ? 'Securing Booking...' : 'Finalize & Request Booking ✦'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowBookModal(false)}
                  className="w-full bg-gray-50 hover:bg-gray-100 text-gray-500 font-cinzel font-bold text-xs uppercase tracking-widest py-3 rounded-lg transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal (Only visible to owner or super_admin) */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border-2 border-gold rounded-2xl shadow-2xl max-w-2xl w-full my-8 overflow-hidden animate-scale-up relative">
            <div className="bg-gradient-to-r from-maroon to-[#3D0311] p-6 text-white text-center relative">
              <h3 className="font-cinzel text-lg font-bold tracking-wider text-gold">🛠️ MODIFY PROFILE DESK</h3>
              <p className="text-xs text-gold-pale uppercase tracking-widest mt-1">{isInstructor ? 'LinkedIn-Style Scholar Hub' : 'LinkedIn-Style Purohita Hub'}</p>
              <button 
                onClick={() => setShowEditModal(false)}
                className="absolute top-4 right-4 text-white/70 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4 text-left font-sans max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.name}
                    onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-955 bg-white rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Dakshina Standard Fee (₹)</label>
                  <input
                    type="number"
                    required
                    value={editForm.fee}
                    onChange={(e) => setEditForm({ ...editForm, fee: Number(e.target.value) })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-955 bg-white rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Location Hub</label>
                  <select
                    value={editForm.location}
                    onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-955 bg-white rounded-lg"
                  >
                    <option value="Hyderabad">Hyderabad Hub</option>
                    <option value="Bengaluru">Bengaluru Hub</option>
                    <option value="Chennai">Chennai Hub</option>
                  </select>
                </div>

                <div>
                  <ImageUploadField
                    label="Profile Photo *"
                    value={editForm.image}
                    onChange={(val) => setEditForm({ ...editForm, image: val })}
                    placeholder="Profile Photo Link / Upload"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Years of Experience</label>
                  <input
                    type="number"
                    required
                    value={editForm.experience_years}
                    onChange={(e) => setEditForm({ ...editForm, experience_years: Number(e.target.value) })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-955 bg-white rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Languages Spoken</label>
                  <input
                    type="text"
                    required
                    value={editForm.languages}
                    onChange={(e) => setEditForm({ ...editForm, languages: e.target.value })}
                    className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-955 bg-white rounded-lg"
                    placeholder="e.g. Telugu, Sanskrit, English"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4">
                <div>
                  <ImageUploadField
                    label="Custom Banner Background Image"
                    value={editForm.banner_image}
                    onChange={(val) => setEditForm({ ...editForm, banner_image: val })}
                    placeholder="Banner Image URL / Upload"
                  />
                </div>
              </div>



              <div>
                <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Purohita Specializations (Rituals / Poojas)</label>
                <input
                  type="text"
                  required
                  value={editForm.specialization}
                  onChange={(e) => setEditForm({ ...editForm, specialization: e.target.value })}
                  className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-955 bg-white rounded-lg"
                  placeholder="e.g. Maha Chandi Homam, Rigveda Recitation"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Purohita Biography</label>
                <textarea
                  required
                  rows={3}
                  value={editForm.bio}
                  onChange={(e) => setEditForm({ ...editForm, bio: e.target.value })}
                  className="block w-full px-3 py-2.5 border border-gold/30 text-xs text-gray-955 bg-white rounded-lg font-garamond"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-655 mb-1 font-cinzel">Vedic Education & Credentials</label>
                <textarea
                  required
                  rows={2}
                  value={editForm.credentials}
                  onChange={(e) => setEditForm({ ...editForm, credentials: e.target.value })}
                  className="block w-full px-3 py-2.5 border border-gold/30 text-xs text-gray-955 bg-white rounded-lg font-garamond"
                />
              </div>

              {/* Gallery Image Updates */}
              <div className="space-y-2 pt-2 border-t border-gold/15">
                <label className="block text-xs font-bold text-gray-655 font-cinzel">Showcase Portfolio Gallery (Max 3 Images)</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[0, 1, 2].map((idx) => (
                    <div key={idx} className="relative">
                      <ImageUploadField
                        label={`Showcase Image #${idx + 1}`}
                        value={editForm.portfolioImages[idx] || ''}
                        onChange={(val) => {
                          const updated = [...editForm.portfolioImages];
                          updated[idx] = val;
                          setEditForm({ ...editForm, portfolioImages: updated });
                        }}
                        placeholder={`Showcase URL #${idx + 1}`}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t border-gold/10">
                <button
                  type="submit"
                  disabled={editLoading}
                  className="w-full bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-lg shadow transition-all"
                >
                  {editLoading ? 'Saving changes...' : 'Save Profile Changes ✦'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="w-full bg-gray-50 hover:bg-gray-100 text-gray-500 font-cinzel font-bold text-xs uppercase tracking-widest py-3 rounded-lg transition-all"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Instagram Post Detail Modal */}
      {selectedPost && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-gold rounded-2xl shadow-2xl max-w-2xl w-full overflow-hidden animate-scale-up relative flex flex-col md:flex-row max-h-[85vh]">
            <button
              onClick={() => setSelectedPost(null)}
              className="absolute top-4 right-4 text-white md:text-gray-500 hover:text-red-500 z-10 bg-black/40 md:bg-transparent p-1.5 rounded-full"
            >
              <X size={20} />
            </button>
            
            {/* Left Column: Image */}
            <div className="md:w-1/2 bg-black flex items-center justify-center overflow-hidden aspect-square md:aspect-auto">
              <img
                src={selectedPost.image}
                alt="Post Detail"
                className="w-full h-full object-contain"
              />
            </div>

            {/* Right Column: Post Details */}
            <div className="md:w-1/2 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-3">
                <div className="flex items-center gap-3 border-b border-gold/15 pb-3">
                  <div className="w-10 h-10 rounded-full bg-maroon border border-gold/30 flex items-center justify-center text-gold-pale text-sm font-cinzel font-bold overflow-hidden shrink-0">
                    {priest.image ? (
                      <img src={priest.image} alt={priest.name} className="w-full h-full object-cover" />
                    ) : (
                      'PR'
                    )}
                  </div>
                  <div>
                    <h4 className="font-cinzel text-xs font-bold text-maroon-dk leading-tight">{priest.name}</h4>
                    <span className="text-[9px] text-gray-400 font-sans">
                      Posted on {new Date(selectedPost.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="overflow-y-auto max-h-[30vh] pr-1">
                  <p className="font-garamond text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {selectedPost.caption}
                  </p>
                </div>
              </div>

              <div className="border-t border-gold/15 pt-4 flex items-center justify-between font-cinzel text-[10px] font-bold">
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleLikePost(selectedPost.id)}
                    className="flex items-center gap-1.5 text-xs text-gray-650 hover:text-red-500 transition-colors group"
                  >
                    <Heart size={18} className="text-gray-400 group-hover:text-red-500 fill-transparent group-hover:fill-red-500" />
                    <span className="font-mono font-bold">{selectedPost.likes_count || 0} Likes</span>
                  </button>
                </div>

                {(user?.id === priest.id || user?.role === 'super_admin') && (
                  <button
                    onClick={() => handleDeletePost(selectedPost.id)}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center gap-1 text-[10px] font-cinzel font-bold uppercase tracking-wider"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Share Visiting Card & QR Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-gold rounded-2xl shadow-2xl max-w-md w-full overflow-hidden animate-scale-up relative">
            <div className="bg-gradient-to-r from-maroon to-[#3D0311] p-5 text-white text-center relative">
              <h3 className="font-cinzel text-sm font-bold tracking-wider text-gold flex items-center justify-center gap-2">
                <QrCode size={16} /> SHARE VEDIC VISITING CARD
              </h3>
              <button 
                onClick={() => setShowShareModal(false)}
                className="absolute top-4 right-4 text-white/70 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-6 space-y-6 text-center">
              <div className="bg-cream/15 p-4 rounded-xl border border-gold/20 inline-block">
                <img 
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=3D0311&bgcolor=FFFFFF&data=${encodeURIComponent(window.location.href)}`} 
                  alt="Vedic QR Code" 
                  className="w-48 h-48 mx-auto object-contain border-4 border-white shadow-md rounded-lg"
                />
              </div>

              <div className="space-y-1">
                <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider">Gurupadukam Verified QR Code</h4>
                <p className="font-garamond text-xs text-gray-500 leading-relaxed max-w-xs mx-auto">
                  Devotees or other people can scan this unique QR code with their mobile phone cameras to view your verified listing, ratings, and book pujas instantly!
                </p>
              </div>

              <div className="grid grid-cols-1 gap-3 pt-2">
                <button
                  onClick={() => {
                    const text = `*GURUPADUKAM VERIFIED PROFILE*\n` +
                      `-----------------------------------\n` +
                      `*Name:* ${priest.name}\n` +
                      `*Role:* ${isInstructor ? 'Vetted Vedic Purohita & Acharya' : 'Vetted Vedic Purohita'}\n` +
                      `*Specialization:* ${priest.specialization}\n` +
                      `*Location:* ${priest.location} Hub\n` +
                      `*Rating:* ${(Number(priest.rating) || 5.0).toFixed(1)} / 5.0\n\n` +
                      `Scan QR code or click the link to view my verified credentials, read devotee reviews, and book services instantly:\n` +
                      `${window.location.href}`;
                    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
                  }}
                  className="w-full bg-[#25D366] hover:bg-[#20ba5a] text-white font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl shadow-md transition-colors flex items-center justify-center gap-2"
                >
                  Share Card on WhatsApp 💬
                </button>

                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert("✦ Profile URL link copied to clipboard! ✦");
                  }}
                  className="w-full bg-white hover:bg-gray-50 border border-gold/40 text-maroon font-cinzel font-bold text-xs uppercase tracking-widest py-3 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  Copy Profile URL Link 🔗
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Success Banner */}
      <AnimatePresence>
        {bookingSuccessMsg && (
          <motion.div 
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-10 inset-x-4 max-w-md mx-auto bg-green-50 border-2 border-green-500 text-green-800 p-4 rounded-xl shadow-2xl z-50 flex items-start gap-3 text-left font-sans"
          >
            <ShieldCheck className="text-green-600 mt-0.5 shrink-0" size={18} />
            <div className="space-y-1">
              <strong className="text-xs block font-bold font-cinzel">Booking Requested Successfully!</strong>
              <p className="text-[10px] leading-relaxed">{bookingSuccessMsg}</p>
              <button 
                onClick={() => setBookingSuccessMsg(null)}
                className="text-[10px] text-green-700 font-bold underline block pt-1"
              >
                Dismiss
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};
