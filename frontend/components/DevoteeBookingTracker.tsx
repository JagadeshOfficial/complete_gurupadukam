import React, { useState, useEffect } from 'react';
import { CheckCircle2, Clock, MapPin, Phone, Truck, ShieldCheck, Calendar, ChevronRight, PackageCheck, AlertCircle, Search, ArrowRight, ShoppingBag, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MOCK_DEVOTEE_BOOKING } from '../constants';
import { SacredEventReadinessTracker } from './SacredEventReadinessTracker';

export const DevoteeBookingTracker: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'ritual' | 'samagri' | 'readiness'>('readiness');
  const [lookupId, setLookupId] = useState<string>('');
  
  // Dynamic Active Booking Detection from localStorage
  const [booking, setBooking] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('gp_active_booking');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    // Default active booking demonstration
    return MOCK_DEVOTEE_BOOKING;
  });

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lookupId.trim()) return;

    // Search or simulate lookup
    if (lookupId.trim().toUpperCase().includes('8941') || lookupId.trim().toUpperCase().includes('GP')) {
      setBooking(MOCK_DEVOTEE_BOOKING);
      localStorage.setItem('gp_active_booking', JSON.stringify(MOCK_DEVOTEE_BOOKING));
    } else {
      alert(`No active booking found for Order ID "${lookupId}". Showing demo active order.`);
      setBooking(MOCK_DEVOTEE_BOOKING);
    }
  };

  const handleClearBooking = () => {
    setBooking(null);
    localStorage.removeItem('gp_active_booking');
  };

  const handleRestoreDemoBooking = () => {
    setBooking(MOCK_DEVOTEE_BOOKING);
    localStorage.setItem('gp_active_booking', JSON.stringify(MOCK_DEVOTEE_BOOKING));
  };

  // EMPTY STATE: If no active order exists
  if (!booking) {
    return (
      <div className="bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-8 shadow-sm text-left space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8DCC4] pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-gray-100 text-gray-700 border border-gray-300 text-[10px] font-mono font-bold uppercase px-3 py-0.5 rounded-full flex items-center gap-1">
                <AlertCircle size={13} className="text-gray-500" /> ORDER TRACKER
              </span>
            </div>
            <h3 className="font-cinzel text-xl font-bold text-[#5C0A20]">
              Devotee Booking & Samagri Delivery Pass
            </h3>
            <p className="text-xs text-gray-600 font-garamond">
              Track live Acharya assignment, OTP delivery codes, and status updates
            </p>
          </div>

          <div className="flex items-center gap-2 bg-[#FAF6F0] p-1.5 rounded-2xl border border-[#C9943A]/30">
            <button
              onClick={() => setActiveTab('ritual')}
              className={`px-3 py-1.5 rounded-xl font-cinzel font-bold text-xs ${activeTab === 'ritual' ? 'bg-[#5C0A20] text-[#E8C27A]' : 'text-gray-700'}`}
            >
              Order Track
            </button>
            <button
              onClick={() => setActiveTab('readiness')}
              className={`px-3 py-1.5 rounded-xl font-cinzel font-bold text-xs ${activeTab === 'readiness' ? 'bg-[#5C0A20] text-[#E8C27A]' : 'text-gray-700'}`}
            >
              🏛️ Event Readiness Hub
            </button>
          </div>
        </div>

        {activeTab === 'readiness' ? (
          <SacredEventReadinessTracker />
        ) : (
          /* Empty State Banner */
          <div className="bg-[#FAF6F0] border-2 border-dashed border-[#C9943A]/40 rounded-2xl p-6 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#5C0A20]/10 border border-[#C9943A]/40 flex items-center justify-center text-[#5C0A20] mx-auto">
              <PackageCheck size={28} />
            </div>

            <div className="max-w-md mx-auto space-y-1">
              <h4 className="font-cinzel font-bold text-lg text-[#5C0A20]">No Active Orders Currently</h4>
              <p className="text-xs text-gray-600 font-garamond leading-relaxed">
                You currently have no ongoing ritual bookings or samagri orders in progress. Book a certified Acharya or order fresh Puja Samagri to track real-time delivery and OTP verification!
              </p>
            </div>

            {/* Quick Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                to="/vaidika-purohita-peetham"
                className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs px-5 py-2.5 rounded-xl shadow border border-[#C9943A]/40 transition-all flex items-center gap-1.5"
              >
                🎓 Book a Certified Acharya
              </Link>
              <Link
                to="/marketplace"
                className="bg-white hover:bg-gray-50 text-[#5C0A20] font-cinzel font-bold text-xs px-5 py-2.5 rounded-xl shadow border border-[#C9943A]/40 transition-all flex items-center gap-1.5"
              >
                <ShoppingBag size={14} /> Shop Puja Samagri
              </Link>
              <button
                onClick={handleRestoreDemoBooking}
                className="text-xs font-mono font-bold text-[#C9943A] hover:underline cursor-pointer px-2 py-1"
              >
                [View Demo Order #GP-2026-8941]
              </button>
            </div>

            {/* Manual Order Lookup Input */}
            <form onSubmit={handleLookup} className="pt-4 max-w-md mx-auto border-t border-[#E8DCC4]/60">
              <label className="block text-[11px] font-cinzel font-bold text-[#5C0A20] uppercase mb-1.5 text-left">
                Or Lookup Past Order / AWB Tracking ID:
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search size={14} className="absolute left-3.5 top-3 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Enter Order ID (e.g. GP-2026-8941)"
                    value={lookupId}
                    onChange={(e) => setLookupId(e.target.value)}
                    className="w-full bg-white border border-[#C9943A]/40 rounded-xl pl-9 pr-3 py-2 text-xs text-[#1F1815] outline-none focus:border-[#5C0A20]"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer shadow-sm shrink-0"
                >
                  Lookup Pass
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    );
  }

  const ritualSteps = [
    { title: 'Booking Confirmed', desc: 'Platform Fee ₹29+GST Paid • Slot Reserved', done: true },
    { title: 'Acharya Assigned', desc: 'Pt. Veda Narayana Sastry (Rig Veda Specialist)', done: true },
    { title: 'Samagri Express Dispatched', desc: 'OTP: ' + (booking.samagriOrder?.otpCode || '8941') + ' • Local Store Hub', done: true },
    { title: 'Puja Consecration', desc: 'Scheduled Today ' + (booking.scheduledTime || '09:30 AM'), done: false },
    { title: 'Veda Ashirvadam & Dakshina', desc: 'On-Site Direct Dakshina & Consecration', done: false }
  ];

  return (
    <div className="bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6 text-left">
      
      {/* Active Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E8DCC4] pb-4">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-mono font-bold uppercase px-3 py-0.5 rounded-full flex items-center gap-1">
              <ShieldCheck size={13} className="text-emerald-600 animate-pulse" /> ACTIVE DEVOTEE BOOKING
            </span>
            <span className="text-xs font-mono font-bold text-[#5C0A20] bg-[#C9943A]/10 border border-[#C9943A]/30 px-2.5 py-0.5 rounded-full">
              {booking.bookingId || '#GP-2026-8941'}
            </span>
          </div>
          <h3 className="font-cinzel text-xl font-bold text-[#5C0A20]">
            {booking.ritualName || 'Satyanarayana Swamy Vratam'}
          </h3>
          <p className="text-xs text-gray-600 font-garamond">
            Scheduled: <span className="font-bold text-[#5C0A20]">{booking.scheduledDate || 'Today'}</span> at <span className="font-bold text-[#5C0A20]">{booking.scheduledTime || '09:30 AM IST'}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 bg-[#FAF6F0] p-1.5 rounded-2xl border border-[#C9943A]/30 self-start sm:self-auto">
            <button
              onClick={() => setActiveTab('ritual')}
              className={`px-4 py-2 rounded-xl font-cinzel font-bold text-xs transition-all cursor-pointer ${
                activeTab === 'ritual'
                  ? 'bg-[#5C0A20] text-[#E8C27A] shadow'
                  : 'text-gray-700 hover:text-[#5C0A20]'
              }`}
            >
              🕉️ Ritual Track
            </button>
            <button
              onClick={() => setActiveTab('samagri')}
              className={`px-4 py-2 rounded-xl font-cinzel font-bold text-xs transition-all cursor-pointer ${
                activeTab === 'samagri'
                  ? 'bg-[#5C0A20] text-[#E8C27A] shadow'
                  : 'text-gray-700 hover:text-[#5C0A20]'
              }`}
            >
              📦 Samagri Express
            </button>
            <button
              onClick={() => setActiveTab('readiness')}
              className={`px-4 py-2 rounded-xl font-cinzel font-bold text-xs transition-all cursor-pointer ${
                activeTab === 'readiness'
                  ? 'bg-[#5C0A20] text-[#E8C27A] shadow'
                  : 'text-gray-700 hover:text-[#5C0A20]'
              }`}
            >
              🏛️ Event Readiness Hub
            </button>
          </div>

          <button
            onClick={handleClearBooking}
            title="Simulate Empty Order State"
            className="text-[10px] font-mono text-gray-400 hover:text-rose-600 underline cursor-pointer px-2"
          >
            [Clear Active Order]
          </button>
        </div>
      </div>

      {/* Readiness Hub Tab */}
      {activeTab === 'readiness' && (
        <SacredEventReadinessTracker />
      )}

      {/* Ritual Tracker Tab */}
      {activeTab === 'ritual' && (
        <div className="space-y-6">
          {/* Assigned Acharya Card */}
          <div className="bg-[#FAF6F0] border border-[#C9943A]/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#5C0A20] border-2 border-[#C9943A] text-[#E8C27A] flex items-center justify-center font-bold font-cinzel text-sm shrink-0">
                VN
              </div>
              <div>
                <span className="text-[10px] font-mono text-emerald-800 font-bold uppercase block">Verified Acharya Lineage</span>
                <h4 className="font-bold text-sm text-[#5C0A20] font-cinzel">{booking.purohitName || 'Pt. Veda Narayana Sastry'}</h4>
                <p className="text-[11px] text-gray-600">Rig Veda & Smartagamas Specialist • 22 Yrs Experience</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <a
                href={`tel:${booking.purohitPhone || '9949730175'}`}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-cinzel font-bold text-xs px-4 py-2 rounded-xl shadow flex items-center gap-1.5"
              >
                <Phone size={14} /> Call Acharya
              </a>
            </div>
          </div>

          {/* Stepper Timeline */}
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 relative">
            {ritualSteps.map((step, idx) => (
              <div
                key={idx}
                className={`p-3.5 rounded-2xl border flex flex-col justify-between space-y-2 text-xs transition-all ${
                  step.done
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                    : idx === (booking.stepIndex || 2)
                    ? 'bg-amber-50 border-amber-400 text-amber-950 font-bold ring-2 ring-amber-300'
                    : 'bg-gray-50 border-gray-200 text-gray-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold uppercase">Step 0{idx + 1}</span>
                  {step.done ? (
                    <CheckCircle2 size={16} className="text-emerald-600" />
                  ) : (
                    <Clock size={16} className="text-amber-600" />
                  )}
                </div>
                <div>
                  <h5 className="font-bold font-cinzel">{step.title}</h5>
                  <p className="text-[10px] opacity-80 mt-0.5">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-900 flex items-center justify-between">
            <span className="flex items-center gap-2 font-semibold">
              <MapPin size={16} className="text-amber-600" /> Consecration Venue: {booking.venueAddress || 'Jubilee Hills, Hyderabad'}
            </span>
            <span className="text-[10px] font-mono font-bold bg-amber-200 px-2 py-1 rounded text-amber-950">
              5-Hr Backup Guarantee Active
            </span>
          </div>
        </div>
      )}

      {/* Samagri Tracker Tab */}
      {activeTab === 'samagri' && (
        <div className="space-y-4 text-xs">
          <div className="bg-[#FAF6F0] border border-[#C9943A]/30 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <Truck size={18} className="text-[#C9943A]" />
                <span className="font-bold text-sm text-[#5C0A20] font-cinzel">Live Samagri Express Delivery</span>
              </div>
              <p className="text-gray-700">Courier: <span className="font-bold">{booking.samagriOrder?.courierPartner || 'Gurupadukam Local Store Hub'}</span> • AWB: <span className="font-mono">{booking.samagriOrder?.trackingAwb || 'GP-EXPRESS-8941'}</span></p>
              <p className="text-emerald-800 font-bold mt-0.5">Estimated Delivery: {booking.samagriOrder?.estimatedDelivery || 'Today, 08:30 AM (Before Ritual)'}</p>
            </div>

            <div className="bg-white border-2 border-emerald-400 p-3 rounded-2xl text-center space-y-0.5 shadow-sm">
              <span className="text-[9px] font-mono text-gray-500 uppercase block font-bold">Delivery Verification OTP</span>
              <span className="font-mono text-xl font-extrabold text-emerald-700 tracking-widest">{booking.samagriOrder?.otpCode || '8941'}</span>
              <span className="text-[9px] text-gray-400 block">Share only upon receiving kit</span>
            </div>
          </div>

          <div className="border border-[#E8DCC4] rounded-2xl p-4 bg-white space-y-2">
            <span className="font-cinzel text-xs font-bold text-[#5C0A20] uppercase block">
              Package Items Included in Sourced Kit:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono text-gray-700">
              {(booking.samagriOrder?.items || ['Pure Pasupu & Kumkuma', 'Organic Lotus Flowers', 'Conch & Brass Diya', 'Mango Leaves & Kalash']).map((item: string, i: number) => (
                <div key={i} className="bg-[#FAF6F0] p-2 rounded-lg border border-gray-200 flex items-center gap-1.5">
                  <PackageCheck size={14} className="text-emerald-600 shrink-0" />
                  <span className="truncate">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
