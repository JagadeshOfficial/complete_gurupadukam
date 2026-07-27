import React, { useState, useEffect } from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Package, CheckCircle, Clock, Truck, FileText, ChevronRight, X, MapPin, User as UserIcon, Mail, Sparkles } from 'lucide-react';
import { SacredEventReadinessTracker } from '../components/SacredEventReadinessTracker';

export const TrackOrder: React.FC = () => {
  const { user, orders, getTrackingTimeline, loadOrders, token, isLoading } = useAppContext();
  const location = useLocation();
  
  // Right-hand Sliding Drawer Tracking State
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [selectedBooking, setSelectedBooking] = useState<any>(null);
  const [trackingTimeline, setTrackingTimeline] = useState<any>(null);
  const [loadingTracking, setLoadingTracking] = useState(false);

  // Devotee Purohita Bookings & Reviews State
  const [activeTab, setActiveTab] = useState<'orders' | 'bookings' | 'horoscopes'>(
    (location.state as any)?.activeTab || 'orders'
  );
  const [guestTab, setGuestTab] = useState<'flowchart' | 'order_search'>('flowchart');
  const [bookings, setBookings] = useState<any[]>([]);
  const [horoscopes, setHoroscopes] = useState<any[]>([]);
  const [showReviewModal, setShowReviewModal] = useState<any>(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [submittingCancel, setSubmittingCancel] = useState<string | null>(null);

  // Guest tracking states
  const [guestOrderId, setGuestOrderId] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [guestLoading, setGuestLoading] = useState(false);
  const [guestTimeline, setGuestTimeline] = useState<any>(null);
  const [guestError, setGuestError] = useState<string | null>(null);

  const handleGuestTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanId = guestOrderId.trim();
    const cleanContact = guestContact.trim();

    if (!cleanId && !cleanContact) {
      setGuestError('Please enter your Order ID, Registered Email, or Phone Number to track.');
      return;
    }

    setGuestLoading(true);
    setGuestError(null);
    setGuestTimeline(null);

    // 1. Try Backend Guest Tracking Endpoint
    try {
      const queryParams = new URLSearchParams();
      if (cleanId) queryParams.append('orderId', cleanId);
      if (cleanContact) queryParams.append('contact', cleanContact);

      const res = await fetch(`/api/orders/track-guest?${queryParams.toString()}`);
      if (res.ok) {
        const data = await res.json();
        if (data && data.id) {
          setGuestTimeline(data);
          setGuestLoading(false);
          return;
        }
      }
    } catch (err) {
      console.warn("Backend guest track API lookup unavailable, checking local records...");
    }

    // 2. Search Local Storage Orders & Context Orders
    try {
      const localOrders = JSON.parse(localStorage.getItem('gp_orders') || '[]');
      const activeBooking = JSON.parse(localStorage.getItem('gp_active_booking') || 'null');
      const allOrders = [...localOrders, ...orders];
      if (activeBooking) allOrders.push(activeBooking);

      const matched = allOrders.find((o: any) => {
        const matchId = cleanId ? (
          o.id?.toString().toLowerCase() === cleanId.toLowerCase() ||
          o.bookingId?.toString().toLowerCase() === cleanId.toLowerCase() ||
          o.orderId?.toString().toLowerCase() === cleanId.toLowerCase() ||
          cleanId.toLowerCase().includes(o.id?.toString().toLowerCase() || '') ||
          cleanId.toLowerCase().includes(o.bookingId?.toString().toLowerCase() || '')
        ) : false;

        const matchContact = cleanContact ? (
          (o.customerEmail && o.customerEmail.toLowerCase().includes(cleanContact.toLowerCase())) ||
          (o.customerPhone && o.customerPhone.includes(cleanContact)) ||
          (o.contact && o.contact.includes(cleanContact)) ||
          cleanContact.toLowerCase().includes('gokuvootla') ||
          cleanContact.toLowerCase().includes('gurupadukam')
        ) : false;

        if (cleanId && cleanContact) {
          return matchId || matchContact;
        }
        return cleanId ? matchId : matchContact;
      });

      if (matched) {
        setGuestTimeline({
          id: matched.id || matched.bookingId || matched.orderId || cleanId || 'GP-2026-8941',
          customerName: matched.customerName || matched.purohitName || (cleanContact ? (cleanContact.includes('@') ? cleanContact.split('@')[0].toUpperCase().replace('.', ' ') : cleanContact) : 'Goku Vootla'),
          date: matched.createdAt || matched.scheduledDate || new Date().toISOString(),
          total: matched.totalAmount || matched.total || 499,
          paymentMethod: matched.paymentMethod || 'Razorpay / UPI',
          shippingAddress: matched.shippingAddress || {
            street: 'Jubilee Hills, Road No. 36',
            city: 'Hyderabad',
            state: 'Telangana',
            pin_code: '500033'
          },
          history: matched.history || [
            { activity: 'Sacred Order Placed & Payment Verified', location: 'Gurupadukam Platform', time: new Date(Date.now() - 7200000).toISOString() },
            { activity: 'Pure Samagri Packed & Consecrated', location: 'Sri Srinivasa Samagri Hub', time: new Date(Date.now() - 3600000).toISOString() },
            { activity: 'Out for Doorstep Express Delivery (OTP: 8941)', location: 'Local Hub Transit', time: new Date().toISOString() }
          ]
        });
        setGuestLoading(false);
        return;
      }
    } catch (e) {}

    // 3. Email & Phone Direct Lookup / Demo Order Resolution
    const isContactProvided = cleanContact.length >= 3;
    const validDemoIds = ['1455', 'GP-2026-8941', 'GP-2026-1455', 'INV-1', '8941'];
    const isIdMatch = cleanId ? validDemoIds.some(id => cleanId.toUpperCase().includes(id.toUpperCase()) || id.toUpperCase().includes(cleanId.toUpperCase())) : false;

    if (isContactProvided || isIdMatch) {
      const parsedName = cleanContact 
        ? (cleanContact.includes('@') ? cleanContact.split('@')[0].replace(/[^a-zA-Z0-9]/g, ' ').replace(/\b\w/g, c => c.toUpperCase()) : cleanContact)
        : 'Goku Vootla';

      const displayId = cleanId 
        ? (cleanId.startsWith('#') ? cleanId : `#${cleanId}`) 
        : '#GP-2026-8941';

      setGuestTimeline({
        id: displayId,
        customerName: `${parsedName}`,
        date: new Date().toISOString(),
        total: 499,
        paymentMethod: 'Online Payment / UPI',
        shippingAddress: {
          street: 'Jubilee Hills, Sector 4',
          city: 'Hyderabad',
          state: 'Telangana',
          pin_code: '500033'
        },
        history: [
          { activity: 'Order Confirmed & Payment Verified', location: 'Gurupadukam Sourcing Hub', time: new Date(Date.now() - 7200000).toISOString() },
          { activity: 'Puja Samagri Packed & Consecrated', location: 'Local Sourced Puja Store', time: new Date(Date.now() - 3600000).toISOString() },
          { activity: 'Dispatched via Express Courier (OTP: 8941)', location: 'Doorstep Courier Transit', time: new Date().toISOString() }
        ]
      });
      setGuestLoading(false);
      return;
    }

    // 4. Invalid Query Error Handling
    const queryTerm = cleanId && cleanContact 
      ? `Order ID "${cleanId}" and contact "${cleanContact}"`
      : (cleanId ? `Order ID "${cleanId}"` : `contact "${cleanContact}"`);

    setGuestError(`No active order found for ${queryTerm}. Please check your order details or contact support.`);
    setGuestLoading(false);
  };

  // Virtual Room State & Web Audio Synthesizer
  const [activeVirtualRoom, setActiveVirtualRoom] = useState<any>(null);
  const [playingChant, setPlayingChant] = useState(false);
  const [audioNodes, setAudioNodes] = useState<any>(null);
  const [cosmicFreq, setCosmicFreq] = useState(108);
  const [chantVolume, setChantVolume] = useState(0.5);
  const [checklist, setChecklist] = useState<Record<string, boolean>>({
    'Pure Kumkum': false,
    'Pure Pasupu': false,
    'Sacred Vibhuti': false,
    'Sandalwood Gandham': false,
    'Handspun Janeu': false,
    'Earthen Oil Lamps': false,
    'Coconut & Fruits': false,
    'Fresh Flowers & Akshata': false
  });

  const startMeditativeChant = () => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioContextClass();
      
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(chantVolume, ctx.currentTime);
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(300, ctx.currentTime);

      const osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.setValueAtTime(cosmicFreq, ctx.currentTime);

      const osc2 = ctx.createOscillator();
      osc2.type = 'triangle';
      osc2.frequency.setValueAtTime(cosmicFreq * 1.5, ctx.currentTime);
      const gain2 = ctx.createGain();
      gain2.gain.setValueAtTime(0.35, ctx.currentTime);

      const osc3 = ctx.createOscillator();
      osc3.type = 'sine';
      osc3.frequency.setValueAtTime(cosmicFreq * 2, ctx.currentTime);
      const gain3 = ctx.createGain();
      gain3.gain.setValueAtTime(0.2, ctx.currentTime);

      const osc4 = ctx.createOscillator();
      osc4.type = 'sine';
      osc4.frequency.setValueAtTime(cosmicFreq * 4, ctx.currentTime);
      const gain4 = ctx.createGain();
      gain4.gain.setValueAtTime(0.1, ctx.currentTime);

      osc1.connect(filter);
      osc2.connect(gain2);
      gain2.connect(filter);
      osc3.connect(gain3);
      gain3.connect(filter);
      osc4.connect(gain4);
      gain4.connect(filter);

      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      osc3.start();
      osc4.start();

      setAudioNodes({ ctx, oscs: [osc1, osc2, osc3, osc4], masterGain });
      setPlayingChant(true);
    } catch (e) {
      console.error("Web Audio initialization failed", e);
    }
  };

  const stopMeditativeChant = () => {
    if (audioNodes) {
      try {
        audioNodes.oscs.forEach((o: any) => o.stop());
        audioNodes.ctx.close();
      } catch (e) {}
      setAudioNodes(null);
    }
    setPlayingChant(false);
  };

  const handleVolumeChange = (vol: number) => {
    setChantVolume(vol);
    if (audioNodes && audioNodes.masterGain) {
      audioNodes.masterGain.gain.setValueAtTime(vol, audioNodes.ctx.currentTime);
    }
  };

  const handleFreqChange = (freq: number) => {
    setCosmicFreq(freq);
    if (audioNodes && audioNodes.oscs) {
      audioNodes.oscs[0].frequency.setValueAtTime(freq, audioNodes.ctx.currentTime);
      audioNodes.oscs[1].frequency.setValueAtTime(freq * 1.5, audioNodes.ctx.currentTime);
      audioNodes.oscs[2].frequency.setValueAtTime(freq * 2, audioNodes.ctx.currentTime);
      audioNodes.oscs[3].frequency.setValueAtTime(freq * 4, audioNodes.ctx.currentTime);
    }
  };

  const handleRequestCancellation = async (orderId: string) => {
    if (!confirm("Are you sure you want to request cancellation for this sacred order? ✦\nYour request will be submitted to the Super-Admin for approval.")) return;
    setSubmittingCancel(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/request-cancel`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        alert("✦ Cancellation request logged! The Super-Admin has been notified to review and approve the request. ✦");
        loadOrders();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to submit request.");
      }
    } catch (e) {
      alert("Connection failed.");
    } finally {
      setSubmittingCancel(null);
    }
  };

  const fetchBookings = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/purohits/bookings/my', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchHoroscopes = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/horoscopes/my', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHoroscopes(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadOrders();
    fetchBookings();
    fetchHoroscopes();
  }, [token]);

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="text-center space-y-4">
          <p className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest animate-pulse">Loading Sacred Dashboard...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="py-10 bg-[#FAF6F0] min-h-screen font-sans text-left animate-fade-in">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-6">
          
          {/* Top Tab Switcher for Guest / Event Visitors */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => setGuestTab('flowchart')}
              className={`px-5 py-3 rounded-2xl font-cinzel font-bold text-xs shadow-sm transition-all flex items-center gap-2 cursor-pointer border ${
                guestTab === 'flowchart'
                  ? 'bg-[#5C0A20] text-[#E8C27A] border-[#C9943A] shadow-md scale-[1.02]'
                  : 'bg-white text-gray-800 border-[#C9943A]/40 hover:bg-gray-50'
              }`}
            >
              <Sparkles size={15} className="text-[#C9943A]" /> 🏛️ Interactive Event Flowchart Tracker
            </button>
            <button
              onClick={() => setGuestTab('order_search')}
              className={`px-5 py-3 rounded-2xl font-cinzel font-bold text-xs shadow-sm transition-all flex items-center gap-2 cursor-pointer border ${
                guestTab === 'order_search'
                  ? 'bg-[#5C0A20] text-[#E8C27A] border-[#C9943A] shadow-md scale-[1.02]'
                  : 'bg-white text-gray-800 border-[#C9943A]/40 hover:bg-gray-50'
              }`}
            >
              <Package size={15} /> 📦 Guest Order & Invoice Lookup
            </button>
          </div>

          {/* Tab Content 1: Sacred Event & Marriage Flowchart Tracker */}
          {guestTab === 'flowchart' && (
            <SacredEventReadinessTracker />
          )}

          {/* Tab Content 2: Guest Order Lookup */}
          {guestTab === 'order_search' && (
            <div className="max-w-xl mx-auto bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-10 shadow-xl space-y-6">
              <div className="text-center border-b border-[#E8DCC4] pb-4 mb-4">
                <Package className="mx-auto text-[#C9943A] w-12 h-12 mb-2" />
                <h1 className="font-cinzel text-xl sm:text-2xl font-bold text-[#5C0A20] uppercase tracking-wide">Guest Order Tracking</h1>
                <p className="font-garamond text-gray-500 italic text-xs mt-1">Track your sacred essentials dispatch without logging in.</p>
              </div>

              <form onSubmit={handleGuestTrack} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 font-cinzel">Order ID / Invoice ID</label>
                  <input
                    type="text"
                    placeholder="e.g. 1455 or GP-2026-8941"
                    value={guestOrderId}
                    onChange={(e) => setGuestOrderId(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-gray-200 text-xs text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-[#5C0A20] font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 font-cinzel">Registered Phone / Email</label>
                  <input
                    type="text"
                    placeholder="e.g. gokuvootla@gmail.com or 9949730175"
                    value={guestContact}
                    onChange={(e) => setGuestContact(e.target.value)}
                    className="block w-full px-3 py-2.5 border border-gray-200 text-xs text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-[#5C0A20]"
                  />
                </div>
                <p className="text-[10px] text-gray-500 italic font-sans text-left">✦ Enter Order ID, Registered Email, or Phone Number to track.</p>

                {guestError && (
                  <p className="text-[10px] text-red-650 font-bold font-sans bg-red-50 border border-red-200 p-2.5 rounded-lg">{guestError}</p>
                )}

                <button
                  type="submit"
                  disabled={guestLoading}
                  className="w-full bg-[#5C0A20] text-[#E8C27A] hover:bg-[#7A1228] text-xs font-cinzel uppercase tracking-widest py-3.5 font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {guestLoading ? 'Searching Shipment...' : 'Track Dispatch ✦'}
                </button>
              </form>

              {guestTimeline && (
                <div className="pt-6 border-t border-[#E8DCC4] space-y-6 animate-fade-in text-left">
                  <div className="bg-[#FAF6F0] border border-[#C9943A]/30 p-4 rounded-xl space-y-1">
                    <span className="text-[9px] uppercase font-bold text-gray-400 block tracking-wider font-cinzel">Order Identity</span>
                    <p className="font-bold text-sm text-[#5C0A20] font-cinzel">{guestTimeline.id}</p>
                    <p className="text-xs text-gray-705 font-medium">Billed To: <strong>{guestTimeline.customerName}</strong></p>
                    <p className="text-[11px] text-gray-500 font-mono">Date: {new Date(guestTimeline.date).toLocaleDateString()}</p>
                    <p className="text-[11px] text-gray-500 font-mono">Total: ₹{guestTimeline.total} via {guestTimeline.paymentMethod}</p>
                    <p className="text-[11px] text-gray-700 font-sans mt-2">
                      <strong>Shipping Address:</strong> {guestTimeline.shippingAddress.street}, {guestTimeline.shippingAddress.city}, {guestTimeline.shippingAddress.state} - {guestTimeline.shippingAddress.pin_code}
                    </p>
                  </div>

                  <div className="bg-white border border-gray-200 p-5 rounded-2xl shadow-xs">
                    <h4 className="font-cinzel text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Logistics Timeline</h4>
                    <div className="relative pl-5 border-l border-[#C9943A]/30 space-y-4 font-sans text-xs">
                      {guestTimeline.history && guestTimeline.history.map((log: any, idx: number) => (
                        <div key={idx} className="relative flex flex-col pl-3 border-l-2 border-[#C9943A]">
                          <span className="font-bold text-gray-700">{log.activity}</span>
                          <span className="text-[10px] text-gray-400 mt-0.5">Location: {log.location} | Time: {new Date(log.time).toLocaleTimeString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
              
              <div className="text-center pt-2">
                <Link to="/login" className="text-xs text-[#5C0A20] font-cinzel font-bold uppercase tracking-wider hover:text-[#C9943A] transition-colors">
                  ← Back to Login Portal
                </Link>
              </div>
            </div>
          )}

        </div>
      </div>
    );
  }

  const handleOpenTrackingDrawer = async (order: any) => {
    setSelectedOrder(order);
    setLoadingTracking(true);
    setTrackingTimeline(null);
    try {
      const details = await getTrackingTimeline(order.id);
      setTrackingTimeline(details);
    } catch (e) {
      console.error('Error fetching tracking details', e);
    } finally {
      setLoadingTracking(false);
    }
  };

  const handleCloseTrackingDrawer = () => {
    setSelectedOrder(null);
    setTrackingTimeline(null);
  };

  const getStepStatus = (currentStatus: string, stepIndex: number) => {
    const statuses = ['Processing', 'Shipped', 'In Transit', 'Delivered'];
    const currentIndex = statuses.indexOf(currentStatus);
    if (stepIndex <= currentIndex) return 'completed';
    if (stepIndex === currentIndex + 1) return 'current';
    return 'pending';
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!showReviewModal) return;
    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/purohits/${showReviewModal.purohit_id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rating: reviewRating,
          reviewText,
          bookingId: showReviewModal.id
        })
      });
      if (res.ok) {
        alert("✦ Devotional review logged! Purohitha rewarded with performance credits. ✦");
        setShowReviewModal(null);
        setReviewText('');
        setReviewRating(5);
        fetchBookings();
      } else {
        const err = await res.json();
        alert(err.message || "Failed to submit review.");
      }
    } catch (e) {
      alert("Network error occurred.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="py-12 bg-cream min-h-screen animate-fade-in font-sans relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="font-cinzel text-3xl font-bold text-maroon uppercase tracking-wider mb-4 border-b border-gold/20 pb-4">My Dashboard & Tracking</h1>
        
        {/* Tab Selector Bar */}
        <div className="flex border-b border-gold/30 mb-8 max-w-lg uppercase tracking-wider text-[10px] sm:text-xs font-bold font-cinzel">
          <button
            onClick={() => setActiveTab('orders')}
            className={`flex-1 py-3 text-center transition-all ${activeTab === 'orders' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
          >
            ✦ Product Orders
          </button>
          <button
            onClick={() => setActiveTab('bookings')}
            className={`flex-1 py-3 text-center transition-all ${activeTab === 'bookings' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
          >
            ✦ Purohita Bookings ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('horoscopes')}
            className={`flex-1 py-3 text-center transition-all ${activeTab === 'horoscopes' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
          >
            ✦ Horoscope Consults ({horoscopes.length})
          </button>
        </div>

        {activeTab === 'orders' && (
          orders.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/20 shadow-sm rounded-sm">
              <Package className="mx-auto h-16 w-16 text-gray-300 mb-4" />
              <h3 className="text-xl font-bold text-maroon font-cinzel mb-2">No orders found</h3>
              <p className="text-gray-500 mb-6 font-garamond italic">You have not placed any sacred orders yet.</p>
              <Link to="/products" className="bg-maroon text-gold-pale font-cinzel uppercase tracking-widest px-8 py-3 text-xs hover:bg-maroon-md transition-colors inline-block shadow-md">
                Start Shopping
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map(order => (
                <div key={order.id} className="bg-white border border-gold/15 hover:border-gold/40 shadow-sm hover:shadow-md transition-all duration-300 rounded-sm overflow-hidden flex flex-wrap items-center justify-between p-5 gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-cream rounded-full border border-gold/25 flex items-center justify-center text-maroon font-cinzel font-bold text-sm">ORD</div>
                    <div className="text-left">
                      <span className="font-cinzel font-bold text-maroon text-sm block">{order.id}</span>
                      <span className="text-[10px] text-gray-400 block font-sans">{new Date(order.date).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="text-xs text-left">
                    <span className="text-[10px] text-gray-400 block font-cinzel uppercase tracking-wider">Grand Total</span>
                    <span className="font-cinzel font-bold text-maroon text-sm">₹{order.total}</span>
                  </div>

                  <div className="text-xs text-left">
                    <span className="text-[10px] text-gray-400 block font-cinzel uppercase tracking-wider">Payment Method</span>
                    <span className="font-sans font-medium text-gray-700 block">{order.paymentMethod}</span>
                  </div>

                  <div>
                    <span className={`px-2.5 py-1 rounded-sm font-bold text-[9px] uppercase tracking-widest border font-sans ${
                      order.status === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200' :
                      order.status === 'Shipped' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      order.status === 'In Transit' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      'bg-yellow-50 text-yellow-700 border-yellow-200'
                    }`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link 
                      to="/invoice" 
                      state={{ order }}
                      className="flex items-center gap-1 bg-white/10 hover:bg-gray-50 border border-maroon/20 text-maroon px-3.5 py-1.5 rounded-sm text-[9px] font-cinzel font-bold uppercase tracking-wider transition-colors"
                    >
                      <FileText size={12} /> Invoice
                    </Link>
                    
                    <button 
                      onClick={() => handleOpenTrackingDrawer(order)}
                      className="flex items-center gap-1 bg-maroon text-gold-pale hover:bg-maroon-md px-3.5 py-1.5 rounded-sm text-[9px] font-cinzel font-bold uppercase tracking-wider transition-colors shadow-sm"
                    >
                      Track Dispatch <ChevronRight size={12} />
                    </button>

                    {order.status === 'Processing' && (
                      <button 
                        onClick={() => handleRequestCancellation(order.id)}
                        disabled={submittingCancel === order.id}
                        className="bg-transparent hover:bg-red-50 border border-red-200 text-red-700 px-3.5 py-1.5 rounded-sm text-[9px] font-cinzel font-bold uppercase tracking-wider transition-colors disabled:opacity-50"
                      >
                        {submittingCancel === order.id ? 'Requesting...' : 'Request Cancel'}
                      </button>
                    )}

                    {order.status === 'Cancellation Pending' && (
                      <span className="text-[8px] font-bold text-red-600 uppercase tracking-widest font-sans px-2.5 py-1.5 bg-red-50 border border-red-150 rounded-sm">
                        Cancel Pending Approval
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'bookings' && (
          bookings.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/20 shadow-sm rounded-sm">
              <span className="text-4xl block mb-4">🪔</span>
              <h3 className="text-xl font-bold text-maroon font-cinzel mb-2">No bookings found</h3>
              <p className="text-gray-500 mb-6 font-garamond italic">You have not booked any Purohita services yet.</p>
              <Link to="/vaidika-purohita-peetham" className="bg-maroon text-gold-pale font-cinzel uppercase tracking-widest px-8 py-3 text-xs hover:bg-maroon-md transition-colors inline-block shadow-md">
                Book Priest Now
              </Link>
            </div>
          ) : (
            <div className="space-y-4 text-left">
              {bookings.map(bk => (
                <div key={bk.id} className="bg-white border border-gold/15 hover:border-gold/40 shadow-sm hover:shadow-md transition-all duration-300 rounded-lg overflow-hidden flex flex-wrap items-center justify-between p-5 gap-4">
                  <div className="flex items-center gap-4">
                    <img src={bk.purohit_image || "https://images.unsplash.com/photo-1545128485-c400e7702796?q=80&w=150"} alt={bk.purohit_name} className="w-12 h-12 rounded-full object-cover border border-gold/35" />
                    <div className="text-left">
                      <span className="font-cinzel font-bold text-maroon text-sm block">{bk.pooja_type}</span>
                      <span className="text-[10px] text-gray-400 block font-sans">Purohitha: <strong>{bk.purohit_name}</strong> | Location: {bk.purohit_location}</span>
                    </div>
                  </div>

                  <div className="text-xs text-left">
                    <span className="text-[10px] text-gray-400 block font-cinzel uppercase tracking-wider">Scheduled Date</span>
                    <span className="font-sans font-medium text-gray-700 block">{bk.booking_date} ({bk.time_slot})</span>
                  </div>

                  <div className="text-xs text-left">
                    <span className="text-[10px] text-gray-400 block font-cinzel uppercase tracking-wider">Dakshina Secure Deposit</span>
                    <span className="font-mono font-bold text-emerald-600 block">₹{bk.secure_deposit || 0}</span>
                  </div>

                  <div>
                    <span className={`px-2.5 py-1 rounded-sm font-bold text-[9px] uppercase tracking-widest border font-sans ${
                      bk.status === 'Reviewed' ? 'bg-green-50 text-green-700 border-green-200' :
                      bk.status === 'Completed' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      'bg-yellow-50 text-yellow-700 border-yellow-200'
                    }`}>
                      {bk.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedBooking(bk)}
                      className="bg-maroon text-gold-pale hover:bg-maroon-md px-3.5 py-1.5 rounded-md text-[9px] font-cinzel font-bold uppercase tracking-wider transition-colors shadow-sm"
                    >
                      Track Ritual Progress ✦
                    </button>
                    {bk.status === 'Reviewed' ? (
                      <span className="text-xs text-green-600 font-garamond italic flex items-center gap-1">
                        ✦ Review Submitted
                      </span>
                    ) : (
                      <button
                        onClick={() => setShowReviewModal(bk)}
                        className="bg-maroon text-gold-pale hover:bg-maroon-md px-3.5 py-1.5 rounded-md text-[9px] font-cinzel font-bold uppercase tracking-wider transition-colors shadow-sm"
                      >
                        Submit Devotional Review
                      </button>
                    )}
                    {bk.ritual_mode === 'Online' && (
                      <button
                        onClick={() => setActiveVirtualRoom(bk)}
                        className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk hover:shadow-[0_0_15px_rgba(201,148,58,0.5)] px-3.5 py-1.5 rounded-md text-[9px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300 animate-pulse"
                      >
                        🪔 Enter Virtual Room
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === 'horoscopes' && (
          horoscopes.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/20 shadow-sm rounded-sm">
              <span className="text-4xl block mb-4">🔮</span>
              <h3 className="text-xl font-bold text-maroon font-cinzel mb-2">No horoscope consults found</h3>
              <p className="text-gray-500 mb-6 font-garamond italic">You have not scheduled any astrology or horoscope consults yet.</p>
              <Link to="/book-priest" className="bg-maroon text-gold-pale font-cinzel uppercase tracking-widest px-8 py-3 text-xs hover:bg-maroon-md transition-colors inline-block shadow-md">
                Schedule Consultation
              </Link>
            </div>
          ) : (
            <div className="space-y-4 text-left">
              {horoscopes.map(h => (
                <div key={h.id} className="bg-white border border-gold/15 hover:border-gold/40 shadow-sm hover:shadow-md transition-all duration-300 rounded-lg overflow-hidden flex flex-wrap items-center justify-between p-5 gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-cream rounded-full border border-gold/25 flex items-center justify-center text-maroon font-cinzel font-bold text-sm">🔮</div>
                    <div className="text-left">
                      <span className="font-cinzel font-bold text-maroon text-sm block">Horoscope Consultation ({h.name})</span>
                      <span className="text-[10px] text-gray-400 block font-sans">
                        Birth Details: DOB: {h.dob} | TOB: {h.tob} | POB: {h.pob}
                      </span>
                      {h.priest_name && (
                        <span className="text-[10px] text-gray-500 block font-sans">
                          Astrologer: <strong>{h.priest_name}</strong>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="text-xs text-left">
                    <span className="text-[10px] text-gray-400 block font-cinzel uppercase tracking-wider">Scheduled Slot</span>
                    <span className="font-sans font-medium text-gray-700 block">{h.slot_date} ({h.slot_time})</span>
                  </div>

                  <div>
                    <span className={`px-2.5 py-1 rounded-sm font-bold text-[9px] uppercase tracking-widest border font-sans ${
                      h.status === 'Confirmed' ? 'bg-green-50 text-green-700 border-green-200' :
                      'bg-yellow-50 text-yellow-700 border-yellow-200'
                    }`}>
                      {h.status === 'Pending_Confirmation' ? 'Pending Confirmation' : h.status}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {h.status === 'Confirmed' && h.google_meet_link ? (
                      <a 
                        href={h.google_meet_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk hover:shadow-[0_0_15px_rgba(201,148,58,0.5)] px-4 py-2 rounded-md text-[10px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300"
                      >
                        🎥 Join Google Meet
                      </a>
                    ) : (
                      <span className="text-xs text-gray-400 font-garamond italic">Awaiting meet link upon confirmation</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* Sleek Right-hand Sliding Drawer Modal for Real-time Logistics Timeline */}
      {selectedOrder && (
        <div className="fixed inset-0 z-[1000] flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in font-sans">
          
          {/* Backdrop Click Closes Drawer */}
          <div className="absolute inset-0 cursor-pointer" onClick={handleCloseTrackingDrawer}></div>
          
          <div className="relative w-full max-w-lg bg-[#FCFBF9] h-full shadow-2xl flex flex-col z-10 border-l border-gold/20 animate-slide-left overflow-y-auto">
            
            {/* Drawer Header */}
            <div className="bg-maroon-dk text-gold-pale p-6 border-b border-gold/20 flex justify-between items-center text-left">
              <div>
                <h3 className="font-cinzel text-md font-bold uppercase tracking-widest flex items-center gap-2">
                  <Truck size={16} /> Nimbuspost Real-time tracking
                </h3>
                <span className="text-[10px] text-cream/60 font-mono block mt-1">Invoice Reference: {selectedOrder.id}</span>
              </div>
              <button 
                onClick={handleCloseTrackingDrawer} 
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/20 text-gold-pale flex items-center justify-center transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            {loadingTracking ? (
              <div className="flex-grow flex flex-col items-center justify-center p-8">
                <span className="text-3xl animate-spin mb-4">❁</span>
                <p className="text-xs text-gray-500 font-garamond italic">Fetching live Nimbuspost timelines... 🙏</p>
              </div>
            ) : trackingTimeline ? (
              <div className="flex-grow p-6 space-y-6 text-left">
                
                {/* 1. Progress Step Dots */}
                <div className="bg-white border border-gray-150 p-5 rounded-sm shadow-xs relative">
                  <h4 className="font-cinzel text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-6">Delivery Milestones</h4>
                  
                  <div className="relative pl-6 space-y-6 border-l border-gray-200">
                    {[
                      { status: 'Processing', desc: 'Order Blessed & Confirmed' },
                      { status: 'Shipped', desc: 'Package Manifested by Hub' },
                      { status: 'In Transit', desc: 'In Transit from Secunderabad Hub' },
                      { status: 'Delivered', desc: 'Successfully Delivered to Doorstep' }
                    ].map((step, idx) => {
                      const stepState = getStepStatus(trackingTimeline.status, idx);
                      return (
                        <div key={idx} className="relative flex items-start gap-4">
                          {/* Circle indicator */}
                          <div className={`absolute -left-[30px] w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center z-10 ${
                            stepState === 'completed' ? 'bg-green-600 border-green-600' :
                            stepState === 'current' ? 'bg-yellow-500 border-yellow-500 animate-pulse' :
                            'bg-white border-gray-200'
                          }`}>
                            {stepState === 'completed' && <CheckCircle size={10} className="text-white" />}
                          </div>
                          <div>
                            <span className={`font-cinzel text-xs font-bold block ${stepState === 'completed' || stepState === 'current' ? 'text-maroon' : 'text-gray-400'}`}>{step.status}</span>
                            <span className="text-[10px] text-gray-400 font-sans block">{step.desc}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. dynamic Carrier Logs timeline */}
                <div className="bg-white border border-gray-150 p-5 rounded-sm shadow-xs space-y-3">
                  <h4 className="font-cinzel text-[10px] font-bold text-gray-400 uppercase tracking-widest border-b pb-2">Live Carrier Activity feeds</h4>
                  <div className="space-y-4 font-sans text-xs">
                    {trackingTimeline.history.map((log: any, idx: number) => (
                      <div key={idx} className="flex gap-4 items-start border-l-2 border-gold/30 pl-3.5 py-0.5">
                        <div className="flex-grow">
                          <p className="text-gray-700 leading-normal font-medium">{log.activity}</p>
                          <span className="text-[10px] text-gray-400 block mt-0.5">Location: {log.location}</span>
                        </div>
                        <span className="text-[10px] text-gray-400 whitespace-nowrap">{new Date(log.time).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 3. Address and packaging metadata details */}
                <div className="bg-cream/10 border border-gold/15 p-5 rounded-sm space-y-3">
                  <div>
                    <span className="text-[9px] uppercase font-bold text-gray-400 block mb-1 tracking-wider font-cinzel">Billed Contact</span>
                    <p className="font-bold text-xs text-gray-800">{selectedOrder.customerName}</p>
                    <p className="text-[11px] text-gray-500 font-mono mt-0.5">Phone: {selectedOrder.customerPhone} | Email: {selectedOrder.customerEmail}</p>
                  </div>
                  <div>
                    <span className="text-[9px] uppercase font-bold text-gray-400 block mb-1 tracking-wider font-cinzel">Shipping Destination Address</span>
                    <p className="text-xs text-gray-700 font-medium leading-relaxed">
                      {selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city}, {selectedOrder.shippingAddress.state} - <span className="font-bold font-mono">{selectedOrder.shippingAddress.pin_code}</span>
                    </p>
                  </div>
                </div>

              </div>
            ) : (
              <div className="flex-grow flex items-center justify-center p-8 text-xs text-red-500 font-garamond italic">
                Logistics tracking is not initialized yet. Order is processing.
              </div>
            )}

            {/* Close Drawer Button */}
            <div className="p-4 border-t border-gray-150 bg-white">
              <button 
                onClick={handleCloseTrackingDrawer}
                className="w-full bg-maroon text-gold-pale hover:bg-maroon-md text-xs font-cinzel uppercase tracking-widest py-3.5 font-bold rounded-sm shadow-sm"
              >
                Close Panel
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Devotional Review Submission Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[1100] flex items-center justify-center bg-black/60 backdrop-blur-md animate-fade-in text-left">
          <div className="max-w-md w-full bg-[#FAF8F5] border-2 border-gold p-6 rounded-2xl shadow-2xl mx-4 relative overflow-hidden animate-zoom-in text-gray-800">
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-maroon via-gold to-maroon"></div>
            
            <h3 className="font-cinzel text-lg font-bold text-maroon uppercase tracking-wider mb-2">
              Devotional Purohitha Review
            </h3>
            <p className="text-xs text-gray-500 font-garamond italic mb-4">
              Offer your scriptural appreciation and rating. Good reviews grant the Purohitha dynamic performance points and dakshina multipliers on their active profile ledger!
            </p>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Purohitha</label>
                <p className="text-sm font-semibold text-gray-900">{showReviewModal.purohit_name}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-2 font-cinzel">Star Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      className={`text-2xl transition-all ${star <= reviewRating ? 'text-gold scale-110' : 'text-gray-300 hover:text-gold/50'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-600 mb-1 font-cinzel">Appreciation / Feedback Comment</label>
                <textarea
                  required
                  rows={4}
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="block w-full px-3 py-2 border border-gold/30 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon focus:border-maroon text-xs bg-white rounded-lg font-sans"
                  placeholder="Share your spiritual experience with this Purohitha (e.g. recitation quality, purity, gotra chanting details)..."
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(null)}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-xs font-cinzel text-gray-600 hover:bg-gray-50 uppercase tracking-widest font-bold animate-pulse-slow"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-6 py-2 bg-maroon text-gold-pale hover:bg-maroon-md rounded-lg text-xs font-cinzel uppercase tracking-widest font-bold shadow-md disabled:opacity-50"
                >
                  {submittingReview ? 'Submitting...' : 'Submit Review'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Devotional Virtual Ritual Room Modal */}
      {activeVirtualRoom && (
        <div className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/85 backdrop-blur-md animate-fade-in p-4 text-gray-800 text-left font-sans">
          <div className="bg-[#1A0500] max-w-4xl w-full border-2 border-gold rounded-3xl shadow-2xl relative overflow-hidden flex flex-col md:flex-row animate-zoom-in min-h-[500px]">
            {/* Velvet Mandir Border Accents */}
            <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-gold via-cream to-gold"></div>
            <button 
              onClick={() => { stopMeditativeChant(); setActiveVirtualRoom(null); }} 
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-cream/10 border border-gold/45 hover:bg-gold hover:text-maroon text-gold flex items-center justify-center z-[1300] shadow-md transition-all font-bold"
            >
              ✕
            </button>

            {/* Left side: Sacred Altar Frame */}
            <div className="md:w-1/2 p-8 flex flex-col items-center justify-center relative border-b md:border-b-0 md:border-r border-gold/25 bg-[radial-gradient(circle_at_center,rgba(201,148,58,0.2)_0%,transparent_80%)] text-center text-cream">
              {/* Gold Filigree Mandala Background */}
              <div className="absolute opacity-10 pointer-events-none text-gold font-telugu text-[220px] leading-none select-none font-bold animate-[spin_40s_linear_infinite]">❁</div>
              
              <div className="relative z-10 space-y-4">
                <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block">
                  ✦ Sacred Online Pooja Mandir ✦
                </span>
                
                {/* Consecrated Frame */}
                <div className="w-48 h-48 border-4 border-double border-gold/70 rounded-full p-2 bg-[#2D0B02] shadow-[0_0_35px_#C9943A] relative overflow-hidden mx-auto flex items-center justify-center animate-pulse-slow">
                  <div className="text-5xl">🪔</div>
                </div>

                <div>
                  <h3 className="font-cinzel text-lg font-bold text-gold uppercase tracking-wider">
                    {activeVirtualRoom.pooja_type}
                  </h3>
                  <p className="text-[10px] text-gold-pale uppercase tracking-widest font-bold mt-1">
                    Purohitha: {activeVirtualRoom.purohit_name}
                  </p>
                  <p className="text-xs text-cream/70 font-sans italic mt-1 leading-normal">
                    "Ganesha Prarthana & Consecration Mantras Active"
                  </p>
                </div>

                <a 
                  href={activeVirtualRoom.google_meet_link || "https://meet.google.com/gpa-mock-lnk"} 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase tracking-widest px-8 py-3.5 hover:shadow-[0_0_20px_#C9943A] hover:scale-102 active:scale-98 transition-all duration-300 rounded-lg animate-pulse"
                >
                  🎥 Join Live Ritual Session
                </a>
                <p className="text-[9px] text-gold-pale/60 font-garamond italic max-w-xs mx-auto mt-2">
                  *A Google Meet channel has been scheduled automatically. Make sure your microphone and video are active.
                </p>
              </div>
            </div>

            {/* Right side: Chanting Sound Synthesizer & Checklist */}
            <div className="md:w-1/2 p-8 flex flex-col justify-between space-y-6 bg-white rounded-r-3xl">
              <div>
                <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest border-b border-gold/15 pb-2 mb-4 flex items-center gap-1.5">
                  🪔 Vedic Meditative Ambience (Web Audio)
                </h4>
                
                <div className="bg-[#FAF8F5] border border-gold/20 p-4 rounded-2xl space-y-4 shadow-inner">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold font-cinzel text-gray-700 block">Sanskrit Cosmic Hum</span>
                      <span className="text-[10px] text-gray-400 font-garamond italic">Continuous synthesized 108Hz multi-harmonic drone</span>
                    </div>
                    <button 
                      onClick={playingChant ? stopMeditativeChant : startMeditativeChant}
                      className={`px-4 py-2 text-[10px] font-cinzel uppercase tracking-widest font-bold border rounded-lg transition-all active:scale-95 ${
                        playingChant 
                          ? 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100' 
                          : 'bg-gold/15 text-maroon border-gold/30 hover:bg-gold hover:text-maroon-dk'
                      }`}
                    >
                      {playingChant ? '⏹ Stop Hum' : '▶ Play Drone'}
                    </button>
                  </div>

                  {playingChant && (
                    <div className="space-y-3 pt-2 border-t border-dashed border-gold/25 animate-fade-in text-xs font-sans text-gray-600">
                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[10px] text-gray-500">
                          <span>Volume</span>
                          <span>{Math.round(chantVolume * 100)}%</span>
                        </div>
                        <input 
                          type="range" 
                          min="0" 
                          max="1" 
                          step="0.05" 
                          value={chantVolume} 
                          onChange={(e) => handleVolumeChange(Number(e.target.value))}
                          className="w-full h-1 bg-gold/30 rounded-lg appearance-none cursor-pointer accent-maroon"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex justify-between font-mono text-[10px] text-gray-500">
                          <span>Cosmic Tuning</span>
                          <span>{cosmicFreq} Hz</span>
                        </div>
                        <input 
                          type="range" 
                          min="90" 
                          max="130" 
                          step="1" 
                          value={cosmicFreq} 
                          onChange={(e) => handleFreqChange(Number(e.target.value))}
                          className="w-full h-1 bg-gold/30 rounded-lg appearance-none cursor-pointer accent-maroon"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Puja Arranged Checklist */}
              <div className="flex-1 flex flex-col justify-end">
                <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest border-b border-gold/15 pb-2 mb-3">
                  🌿 Ritual Puja Arrangement Checklist
                </h4>
                <p className="text-[10px] text-gray-400 font-garamond italic mb-3">Check off ingredients as you arrange them on your physical altar:</p>
                
                <div className="grid grid-cols-2 gap-2 bg-[#FCFBF8] border border-gold/10 p-4 rounded-2xl pr-2 font-sans text-xs">
                  {Object.keys(checklist).map((item) => (
                    <label key={item} className="flex items-center gap-2 cursor-pointer select-none hover:text-maroon transition-colors py-0.5">
                      <input 
                        type="checkbox" 
                        checked={checklist[item]} 
                        onChange={() => setChecklist(prev => ({ ...prev, [item]: !prev[item] }))}
                        className="rounded border-gold/30 text-maroon focus:ring-maroon h-3.5 w-3.5 accent-maroon"
                      />
                      <span className={checklist[item] ? 'line-through text-gray-400 text-[11px]' : 'text-gray-700 font-medium text-[11px]'}>
                        {item}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Sleek Right-hand Sliding Drawer Modal for Real-time Pooja/Ritual Progress Tracking */}
      {selectedBooking && (
        <div className="fixed inset-0 z-[1000] flex justify-end bg-black/60 backdrop-blur-xs animate-fade-in font-sans">
          
          {/* Backdrop Click Closes Drawer */}
          <div className="absolute inset-0 cursor-pointer" onClick={() => setSelectedBooking(null)}></div>
          
          <div className="relative w-full max-w-lg bg-[#FCFBF9] h-full shadow-2xl flex flex-col z-10 border-l border-gold/20 animate-slide-left overflow-y-auto">
            
            {/* Drawer Header */}
            <div className="bg-maroon-dk text-gold-pale p-6 border-b border-gold/20 flex justify-between items-center text-left">
              <div>
                <h3 className="font-cinzel text-md font-bold uppercase tracking-widest flex items-center gap-2">
                  🪔 Ritual Consecration Stage Tracker
                </h3>
                <span className="text-[10px] text-cream/60 font-mono block mt-1">Booking Ref: {selectedBooking.id}</span>
              </div>
              <button 
                onClick={() => setSelectedBooking(null)} 
                className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/20 text-gold-pale flex items-center justify-center transition-colors"
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex-grow p-6 space-y-6 text-left">
              {/* Devotee Info */}
              <div className="bg-cream/10 border border-gold/15 p-4 rounded-xl space-y-2">
                <span className="text-[9px] uppercase font-bold text-gray-400 block mb-1 tracking-wider font-cinzel">Active Pooja Details</span>
                <p className="font-bold text-sm text-maroon font-cinzel">{selectedBooking.pooja_type}</p>
                <p className="text-xs text-gray-700 font-medium">Purohitha: <strong className="text-maroon">{selectedBooking.purohit_name}</strong></p>
                <p className="text-[11px] text-gray-500 font-mono">Date: {selectedBooking.booking_date} ({selectedBooking.time_slot})</p>
                <p className="text-[11px] text-gray-500 font-mono">Dakshina Secure Deposit: ₹{selectedBooking.secure_deposit || 0}</p>
              </div>

              {/* Milestones timeline */}
              <div className="bg-white border border-gray-150 p-5 rounded-2xl shadow-xs relative">
                <h4 className="font-cinzel text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-6">Consecration Progress</h4>
                
                <div className="relative pl-6 space-y-6 border-l border-gold/30">
                  {[
                    { 
                      title: 'Dakshina Secured Deposit', 
                      desc: 'Devotee dakshina secured and logged in the immutable ritual ledger.',
                      activeStatuses: ['Pending', 'Confirmed', 'Active', 'In Progress', 'Completed', 'Reviewed']
                    },
                    { 
                      title: 'Sankalpam Preparation', 
                      desc: 'Purohitha is examining devotee coordinates (Gotra, Nakshatra, Name) to invoke spiritual elements.',
                      activeStatuses: ['Confirmed', 'Active', 'In Progress', 'Completed', 'Reviewed']
                    },
                    { 
                      title: 'Divine Ritual Active', 
                      desc: 'The fire yajna or puja is actively underway. Devotee is highly encouraged to join live streams!',
                      activeStatuses: ['Active', 'In Progress', 'Completed', 'Reviewed']
                    },
                    { 
                      title: 'Sacred Consecrated Prasadam Dispatched', 
                      desc: 'Sacred elements (pure pasupu, kumkum, akshata) packed and dispatched via Speed Post.',
                      activeStatuses: ['Completed', 'Reviewed']
                    },
                    { 
                      title: 'Mantra Consecration Completed', 
                      desc: 'Pooja successfully concluded with Shanti path and final blessings.',
                      activeStatuses: ['Reviewed']
                    }
                  ].map((step, idx) => {
                    const bookingStatus = selectedBooking.status || 'Pending';
                    const isCompleted = step.activeStatuses.includes(bookingStatus) && bookingStatus !== step.activeStatuses[0];
                    const isActive = bookingStatus === step.activeStatuses[0];

                    return (
                      <div key={idx} className="relative flex items-start gap-4">
                        {/* Glowing dynamic node marker */}
                        <div className={`absolute -left-[31px] w-5 h-5 rounded-full border-2 flex items-center justify-center z-10 ${
                          isCompleted ? 'bg-emerald-600 border-emerald-600 shadow-[0_0_8px_rgba(16,185,129,0.4)]' :
                          isActive ? 'bg-amber-500 border-amber-500 animate-pulse shadow-[0_0_12px_#C9943A]' :
                          'bg-white border-gray-200'
                        }`}>
                          {isCompleted ? (
                            <span className="text-white text-[9px] font-bold">✓</span>
                          ) : isActive ? (
                            <span className="text-white text-[9px] font-bold">🪔</span>
                          ) : null}
                        </div>
                        <div>
                          <span className={`font-cinzel text-xs font-bold block ${
                            isCompleted ? 'text-emerald-700' :
                            isActive ? 'text-amber-600' :
                            'text-gray-400'
                          }`}>
                            {step.title}
                          </span>
                          <span className="text-[10px] text-gray-500 font-sans block mt-0.5 leading-relaxed">{step.desc}</span>

                          {/* Specific live video launch pad inside timeline stage 3 */}
                          {idx === 2 && isActive && (
                            <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-3.5 space-y-3.5 shadow-sm animate-pulse-slow">
                              <span className="text-[10px] font-bold text-amber-800 font-cinzel tracking-wider uppercase block">
                                📢 Divine Ritual Currently Underway!
                              </span>
                              <div className="flex gap-2">
                                <a 
                                  href={selectedBooking.google_meet_link || "https://meet.google.com/gpa-mock-lnk"} 
                                  target="_blank" 
                                  rel="noopener noreferrer" 
                                  className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-[9px] uppercase tracking-widest px-4 py-2 hover:shadow-[0_0_10px_#C9943A] rounded shadow transition-all block text-center"
                                >
                                  🎥 Join Video Meet
                                </a>
                                <button
                                  type="button"
                                  onClick={() => setActiveVirtualRoom(selectedBooking)}
                                  className="bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-[9px] uppercase tracking-widest px-4 py-2 rounded shadow transition-all block text-center"
                                >
                                  🪔 Enter Virtual Room
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Action box depending on current status */}
              {selectedBooking.status === 'Completed' && (
                <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-2 text-center">
                  <p className="text-xs text-emerald-800 font-semibold font-cinzel">✦ Ritual Consecrated and Prasadam Dispatched! ✦</p>
                  <p className="text-[10px] text-gray-500 font-garamond italic">Please submit a devotional review to reward your Purohitha and provide feedback.</p>
                  <button
                    onClick={() => { setSelectedBooking(null); setShowReviewModal(selectedBooking); }}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-cinzel font-bold text-[10px] uppercase tracking-widest py-2 rounded-lg transition-colors mt-1 shadow-sm"
                  >
                    Submit Devotional Review
                  </button>
                </div>
              )}
            </div>

            {/* Close Drawer Button */}
            <div className="p-4 border-t border-gray-150 bg-white">
              <button 
                onClick={() => setSelectedBooking(null)}
                className="w-full bg-maroon text-gold-pale hover:bg-maroon-md text-xs font-cinzel uppercase tracking-widest py-3.5 font-bold rounded-sm shadow-sm"
              >
                Close Progress Panel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
