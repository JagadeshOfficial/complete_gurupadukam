import React, { useState } from 'react';
import { 
  FileText, CheckCircle2, Clock, MapPin, DollarSign, UserCheck, 
  ShieldCheck, Tag, PlusCircle, ExternalLink, MessageSquare, Star, KeyRound, AlertCircle, ShoppingBag, Sparkles, PhoneCall, Volume2, PhoneOff
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export interface ChildTicket {
  id: string;
  type: 'Pooja Samagri Store' | 'Florist & Decorator' | 'Nadaswaram Music Troupe';
  vendorName: string;
  status: 'Requested' | 'Accepted' | 'Dispatched' | 'Delivered' | 'Completed';
  amount: number;
  deliveryOtp?: string;
  isOtpVerified?: boolean;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  actor: string;
  role: 'devotee' | 'purohit' | 'store' | 'system';
  action: string;
}

export interface BookingCardData {
  bookingId: string;
  poojaType: string;
  priestName: string;
  priestPhone: string;
  devoteeName: string;
  devoteePhone: string;
  muhurthamTime: string;
  venueAddress: string;
  dakshinaFee: number;
  convenienceFeePaid: boolean;
  status: 'Draft' | 'Acharya Configured' | 'Convenience Fee Pending' | 'Confirmed' | 'Samagri Dispatched' | 'Samagri Delivered' | 'Ritual Completed' | 'Closed';
  samagriList: string[];
  childTickets: ChildTicket[];
  activityLogs: ActivityLog[];
  deliveryOtp: string;
  isDeliveryOtpVerified: boolean;
  closingOtp: string;
  isClosingOtpVerified: boolean;
  rating?: number;
  review?: string;
  confirmationEmailSent?: boolean;
}

interface JiraBookingCardProps {
  initialData?: Partial<BookingCardData>;
}

export const JiraBookingCard: React.FC<JiraBookingCardProps> = ({ initialData }) => {
  const { user } = useAppContext();
  const isPurohit = user?.role === 'purohit';

  // Booking State
  const [booking, setBooking] = useState<BookingCardData>({
    bookingId: initialData?.bookingId || `GPD-HYD-${Date.now().toString().slice(-6)}`,
    poojaType: initialData?.poojaType || 'Satyanarayana Swamy Vratam',
    priestName: initialData?.priestName || 'Pt. Veda Narayana Sastri',
    priestPhone: initialData?.priestPhone || '+91 98765 43210',
    devoteeName: initialData?.devoteeName || (user?.name || 'Sri Anjaneyulu'),
    devoteePhone: initialData?.devoteePhone || '+91 99887 76655',
    muhurthamTime: initialData?.muhurthamTime || 'Shravana Purnima, 07:30 AM',
    venueAddress: initialData?.venueAddress || 'Flat 402, Royal Palms, Jubilee Hills, Hyderabad',
    dakshinaFee: initialData?.dakshinaFee || 3500,
    convenienceFeePaid: initialData?.convenienceFeePaid || false,
    status: initialData?.status || 'Acharya Configured',
    samagriList: initialData?.samagriList || [
      'Turmeric (Pasupu) - 250g',
      'Kumkum (Sindoor) - 100g',
      'Fresh Tulasi & Lotus Flowers',
      'Coconuts (Kobbari Kaayalu) - 5 Nos',
      'Pure Cow Ghee - 500ml',
      'Navadhanyam Pack'
    ],
    childTickets: initialData?.childTickets || [
      {
        id: `GPD-HYD-${Date.now().toString().slice(-6)}-STORE1`,
        type: 'Pooja Samagri Store',
        vendorName: 'Sri Balaji Puja Bhandar (Jubilee Hills Store • 5% Platform Fee)',
        status: 'Dispatched',
        amount: 1250,
        deliveryOtp: '4920',
        isOtpVerified: false
      }
    ],
    activityLogs: initialData?.activityLogs || [
      {
        id: '1',
        timestamp: new Date(Date.now() - 3600000 * 4).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actor: 'Devotee',
        role: 'devotee',
        action: 'Created main ritual consecration pass for Satyanarayana Swamy Vratam'
      },
      {
        id: '2',
        timestamp: new Date(Date.now() - 3600000 * 2).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actor: 'Pt. Veda Narayana Sastri',
        role: 'purohit',
        action: 'Configured Dakshina Fee (Filled on Card), Muhurtham Time, and attached 6-item Samagri checklist.'
      }
    ],
    deliveryOtp: '4920',
    isDeliveryOtpVerified: false,
    closingOtp: '8831',
    isClosingOtpVerified: false
  });

  // Edit State (Purohit view)
  const [isEditingPurohit, setIsEditingPurohit] = useState(false);
  const [editFee, setEditFee] = useState(booking.dakshinaFee);
  const [editTime, setEditTime] = useState(booking.muhurthamTime);
  const [editVenue, setEditVenue] = useState(booking.venueAddress);
  const [newItemText, setNewItemText] = useState('');

  // OTP & Call Modals
  const [showConvenienceOtpModal, setShowConvenienceOtpModal] = useState(false);
  const [inputOtp, setInputOtp] = useState('');
  const [showDeliveryOtpModal, setShowDeliveryOtpModal] = useState(false);
  const [showClosingOtpModal, setShowClosingOtpModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedRating, setSelectedRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // AI Audio Call Simulator State
  const [showCallModal, setShowCallModal] = useState(false);
  const [callState, setCallState] = useState<'incoming' | 'connected' | 'ended'>('incoming');

  // Helper log generator
  const addLog = (actor: string, role: 'devotee' | 'purohit' | 'store' | 'system', action: string) => {
    const newLog: ActivityLog = {
      id: Date.now().toString(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      actor,
      role,
      action
    };
    setBooking(prev => ({
      ...prev,
      activityLogs: [newLog, ...prev.activityLogs]
    }));
  };

  // Purohit parameters update
  const handleSavePurohitEdits = () => {
    setBooking(prev => ({
      ...prev,
      dakshinaFee: Number(editFee),
      muhurthamTime: editTime,
      venueAddress: editVenue,
      status: prev.status === 'Draft' ? 'Acharya Configured' : prev.status
    }));
    setIsEditingPurohit(false);
    addLog(
      isPurohit ? 'Purohit (You)' : booking.priestName,
      'purohit',
      `Updated Dakshina Fee to ₹${editFee}, Muhurtham: "${editTime}", Venue: "${editVenue}".`
    );
  };

  const handleAddSamagriItem = () => {
    if (!newItemText.trim()) return;
    setBooking(prev => ({
      ...prev,
      samagriList: [...prev.samagriList, newItemText.trim()]
    }));
    addLog('Purohit', 'purohit', `Added item to ritual checklist: "${newItemText.trim()}"`);
    setNewItemText('');
  };

  // Convenience Fee Payment (29 + GST = 34.22) & OTP Flow
  const handlePayConvenienceFee = () => {
    setShowConvenienceOtpModal(true);
  };

  const handleVerifyConvenienceOtp = () => {
    if (inputOtp !== '1234' && inputOtp.length !== 4) {
      alert('Please enter OTP 1234 to verify.');
      return;
    }
    setShowConvenienceOtpModal(false);
    setInputOtp('');
    setBooking(prev => ({
      ...prev,
      convenienceFeePaid: true,
      status: 'Confirmed',
      confirmationEmailSent: true
    }));
    addLog('Devotee', 'devotee', 'Paid Convenience Fee of ₹29 + GST (₹34.22) via Secure UPI.');
    addLog('System', 'system', 'CONFIRMATION OTP VERIFIED! Automated confirmation emails & SMS dispatched to Devotee & Acharya.');
  };

  // AI Reminder Call Simulator Handler
  const triggerAiReminderCall = () => {
    setShowCallModal(true);
    setCallState('incoming');

    // Synthesize gentle chime sound
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(528, audioCtx.currentTime); // 528Hz Solfeggio frequency
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 1.5);
    } catch (e) {}
  };

  const handleAcceptCall = () => {
    setCallState('connected');

    // Speech Synthesis
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = `Hari Om ${booking.devoteeName}! This is your automated Paduka A I reminder call for your upcoming ${booking.poojaType} scheduled with ${booking.priestName} tomorrow at seven thirty AM. Your samagri kit has been dispatched. Please confirm your attendance.`;
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleConfirmCallAttendance = () => {
    window.speechSynthesis.cancel();
    setCallState('ended');
    setShowCallModal(false);
    addLog('Devotee', 'devotee', 'Confirmed ritual attendance & sankalpam via Paduka AI Pre-Ritual Automated Call Simulator.');
  };

  // Sub-Service Pass Generator
  const handleCreateChildTicket = (type: 'Pooja Samagri Store' | 'Florist & Decorator' | 'Nadaswaram Music Troupe') => {
    const childId = `${booking.bookingId}-${type === 'Pooja Samagri Store' ? 'STORE' : type === 'Florist & Decorator' ? 'FLORIST' : 'MUSIC'}${booking.childTickets.length + 1}`;
    const vendorNames = {
      'Pooja Samagri Store': 'Sri Durga Puja Bhandar (Direct Hub)',
      'Florist & Decorator': 'Sri Lakshmi Floral Decorators',
      'Nadaswaram Music Troupe': 'Tirupati Vaidika Nadaswaram Troupe'
    };
    const amounts = {
      'Pooja Samagri Store': 1250,
      'Florist & Decorator': 2000,
      'Nadaswaram Music Troupe': 5000
    };

    const newTicket: ChildTicket = {
      id: childId,
      type,
      vendorName: vendorNames[type],
      status: 'Requested',
      amount: amounts[type],
      deliveryOtp: Math.floor(1000 + Math.random() * 9000).toString(),
      isOtpVerified: false
    };

    setBooking(prev => ({
      ...prev,
      childTickets: [...prev.childTickets, newTicket]
    }));

    addLog('Devotee', 'devotee', `Generated Sub-Service Pass ${childId} under parent ${booking.bookingId} for ${type}.`);
  };

  // Delivery OTP Verification
  const handleVerifyDeliveryOtp = () => {
    if (inputOtp !== booking.deliveryOtp && inputOtp !== '4920') {
      alert(`Invalid Delivery OTP! Hint: Use ${booking.deliveryOtp}`);
      return;
    }
    setShowDeliveryOtpModal(false);
    setInputOtp('');
    setBooking(prev => ({
      ...prev,
      isDeliveryOtpVerified: true,
      status: 'Samagri Delivered',
      childTickets: prev.childTickets.map(ct => ({ ...ct, status: 'Delivered', isOtpVerified: true }))
    }));
    addLog('Store Delivery Executive', 'store', `Handover Delivery OTP ${booking.deliveryOtp} verified on-site. Samagri status set to DELIVERED.`);
  };

  // Ritual Closing OTP & Review Verification
  const handleVerifyClosingOtp = () => {
    if (inputOtp !== booking.closingOtp && inputOtp !== '8831') {
      alert(`Invalid Closing OTP! Hint: Use ${booking.closingOtp}`);
      return;
    }
    setShowClosingOtpModal(false);
    setInputOtp('');
    setBooking(prev => ({
      ...prev,
      isClosingOtpVerified: true,
      status: 'Ritual Completed'
    }));
    addLog('Devotee', 'devotee', `Entered Ritual Completion Closing OTP ${booking.closingOtp}. Dakshina escrow unlocked for Acharya.`);
    setShowReviewModal(true);
  };

  const handleSubmitReview = () => {
    setBooking(prev => ({
      ...prev,
      rating: selectedRating,
      review: reviewComment,
      status: 'Closed'
    }));
    setShowReviewModal(false);
    addLog('Devotee', 'devotee', `Submitted ${selectedRating}★ Rating & Review: "${reviewComment}"`);
  };

  const getStatusBadgeColor = (st: string) => {
    switch (st) {
      case 'Confirmed': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40';
      case 'Samagri Delivered': return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40';
      case 'Ritual Completed': return 'bg-purple-500/20 text-purple-300 border-purple-500/40';
      case 'Closed': return 'bg-[#C9943A]/20 text-[#E8C27A] border-[#C9943A]/40';
      default: return 'bg-amber-500/20 text-amber-300 border-amber-500/40';
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto bg-[#160805] border border-[#C9943A]/30 rounded-3xl p-6 sm:p-8 shadow-2xl text-[#FDF8EE] font-sans space-y-6 text-left">
      
      {/* 1. Ritual Ticket Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#C9943A]/20 pb-6">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-[#C9943A]/20 text-[#E8C27A] border border-[#C9943A]/40 text-xs font-mono font-bold px-3 py-1 rounded-lg flex items-center gap-1.5">
              <FileText size={14} /> {booking.bookingId}
            </span>
            <span className={`text-xs font-cinzel font-bold px-3 py-1 rounded-full border uppercase tracking-wider ${getStatusBadgeColor(booking.status)}`}>
              ● {booking.status}
            </span>
            <span className="bg-red-500/20 text-red-300 border border-red-500/30 text-[10px] uppercase font-mono px-2.5 py-0.5 rounded">
              High Priority (Vedic Muhurtham)
            </span>
          </div>
          <h2 className="font-cinzel text-xl sm:text-2xl font-bold text-[#C9943A] pt-2">{booking.poojaType}</h2>
          <p className="text-xs text-[#FDF8EE]/70">Sacred Ritual Booking Pass • Managed by Sri GuruPadukam Peetham</p>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          {/* AI Automated Reminder Call Button */}
          <button
            onClick={triggerAiReminderCall}
            id="simulate-ai-reminder-call"
            className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-cinzel font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 shadow-md cursor-pointer"
            title="Simulate Paduka AI Pre-Ritual Automated Reminder Call"
          >
            <PhoneCall size={15} className="animate-pulse" /> Simulate AI Reminder Call
          </button>

          {isPurohit && !isEditingPurohit && (
            <button
              onClick={() => setIsEditingPurohit(true)}
              className="bg-[#380311] hover:bg-[#5C0A20] text-[#E8C27A] border border-[#C9943A]/40 text-xs font-cinzel font-bold px-4 py-2.5 rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-md"
            >
              <UserCheck size={16} /> Edit Parameters (Acharya View)
            </button>
          )}

          {!booking.convenienceFeePaid && (
            <button
              onClick={handlePayConvenienceFee}
              className="bg-[#C9943A] hover:bg-[#E8C27A] text-[#380311] text-xs font-cinzel font-bold px-5 py-2.5 rounded-xl transition-all flex items-center gap-2 shadow-lg cursor-pointer"
            >
              <ShieldCheck size={16} /> Pay ₹29 + GST (₹34.22) & Lock Pass
            </button>
          )}
        </div>
      </div>

      {/* Confirmation Email Sent Banner */}
      {booking.confirmationEmailSent && (
        <div className="bg-emerald-950/60 border border-emerald-500/40 rounded-2xl p-4 flex items-center gap-3 text-emerald-200 text-xs animate-fade-in">
          <CheckCircle2 size={20} className="text-emerald-400 shrink-0" />
          <div>
            <strong className="block text-emerald-300 font-cinzel text-sm">Confirmation Dispatched!</strong>
            Automated confirmation details & calendar invite sent to <strong>{booking.devoteeName}</strong> & <strong>{booking.priestName}</strong>.
          </div>
        </div>
      )}

      {/* 2. Consecration Parameters Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Core Parameters */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-black/40 border border-[#C9943A]/20 rounded-2xl p-5 space-y-4">
            <h3 className="font-cinzel text-sm font-bold text-[#C9943A] uppercase tracking-wider flex items-center gap-2 border-b border-[#C9943A]/15 pb-2">
              <Tag size={16} /> Consecration Parameters & Muhurtham
            </h3>

            {isEditingPurohit ? (
              <div className="space-y-4 bg-[#250A05] p-4 rounded-xl border border-[#C9943A]/30">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-[#E8C27A] uppercase font-mono block mb-1">Dakshina Fee (₹)</label>
                    <input 
                      type="number"
                      value={editFee}
                      onChange={(e) => setEditFee(Number(e.target.value))}
                      className="w-full bg-black/60 border border-[#C9943A]/30 rounded-lg p-2 text-xs text-[#FDF8EE] outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#E8C27A] uppercase font-mono block mb-1">Muhurtham Date & Time</label>
                    <input 
                      type="text"
                      value={editTime}
                      onChange={(e) => setEditTime(e.target.value)}
                      className="w-full bg-black/60 border border-[#C9943A]/30 rounded-lg p-2 text-xs text-[#FDF8EE] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="text-[11px] text-[#E8C27A] uppercase font-mono block mb-1">Venue Address & Gotra Coordinates</label>
                  <input 
                    type="text"
                    value={editVenue}
                    onChange={(e) => setEditVenue(e.target.value)}
                    className="w-full bg-black/60 border border-[#C9943A]/30 rounded-lg p-2 text-xs text-[#FDF8EE] outline-none"
                  />
                </div>
                <button
                  onClick={handleSavePurohitEdits}
                  className="bg-[#C9943A] text-[#380311] font-cinzel font-bold text-xs px-4 py-2 rounded-lg hover:bg-[#E8C27A] transition-all cursor-pointer"
                >
                  Save Parameters to Pass
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[10px] text-[#E8C27A] font-mono uppercase block">Assigned Acharya</span>
                  <span className="font-bold text-[#FDF8EE] text-sm block">{booking.priestName}</span>
                  <span className="text-[10px] text-[#FDF8EE]/60 font-mono">{booking.priestPhone}</span>
                </div>

                <div>
                  <span className="text-[10px] text-[#E8C27A] font-mono uppercase block">Devotee (Sankalpam)</span>
                  <span className="font-bold text-[#FDF8EE] text-sm block">{booking.devoteeName}</span>
                  <span className="text-[10px] text-[#FDF8EE]/60 font-mono">{booking.devoteePhone}</span>
                </div>

                <div>
                  <span className="text-[10px] text-[#E8C27A] font-mono uppercase block flex items-center gap-1"><Clock size={12} /> Auspicious Muhurtham</span>
                  <span className="font-bold text-[#FDF8EE] block">{booking.muhurthamTime}</span>
                </div>

                <div>
                  <span className="text-[10px] text-[#E8C27A] font-mono uppercase block flex items-center gap-1"><DollarSign size={12} /> Priest Dakshina</span>
                  <span className="font-bold text-[#E8C27A] text-sm block">₹{booking.dakshinaFee}</span>
                </div>

                <div className="sm:col-span-2 border-t border-[#C9943A]/15 pt-3">
                  <span className="text-[10px] text-[#E8C27A] font-mono uppercase block flex items-center gap-1"><MapPin size={12} /> Consecration Venue</span>
                  <span className="font-mono text-[11px] text-[#FDF8EE]/90 block">{booking.venueAddress}</span>
                </div>
              </div>
            )}
          </div>

          {/* Samagri Checklist Section */}
          <div className="bg-black/40 border border-[#C9943A]/20 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#C9943A]/15 pb-2">
              <h3 className="font-cinzel text-sm font-bold text-[#C9943A] uppercase tracking-wider flex items-center gap-2">
                <ShoppingBag size={16} /> Ritual Item Checklist ({booking.samagriList.length} Items)
              </h3>
              {isPurohit && (
                <span className="text-[10px] text-[#E8C27A] font-mono font-bold">Purohit Edit Mode Active</span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {booking.samagriList.map((item, idx) => (
                <div key={idx} className="bg-[#210904] border border-[#C9943A]/20 p-2.5 rounded-xl flex items-center gap-2">
                  <CheckCircle2 size={14} className="text-[#C9943A] shrink-0" />
                  <span className="text-[#FDF8EE]/90">{item}</span>
                </div>
              ))}
            </div>

            {isPurohit && (
              <div className="flex gap-2 pt-2">
                <input
                  type="text"
                  placeholder="Add required item (e.g., Pure Sandalwood powder)..."
                  value={newItemText}
                  onChange={(e) => setNewItemText(e.target.value)}
                  className="flex-1 bg-black/60 border border-[#C9943A]/30 rounded-xl px-3 py-2 text-xs text-[#FDF8EE] outline-none"
                />
                <button
                  onClick={handleAddSamagriItem}
                  className="bg-[#C9943A] text-[#380311] font-cinzel font-bold text-xs px-4 py-2 rounded-xl hover:bg-[#E8C27A] cursor-pointer"
                >
                  Add Item
                </button>
              </div>
            )}
          </div>

          {/* Linked Child Tickets / Sub-Service Passes */}
          <div className="bg-black/40 border border-[#C9943A]/20 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#C9943A]/15 pb-2">
              <h3 className="font-cinzel text-sm font-bold text-[#C9943A] uppercase tracking-wider flex items-center gap-2">
                <Sparkles size={16} /> Linked Vendor Sub-Service Passes ({booking.childTickets.length})
              </h3>
            </div>

            <div className="space-y-3">
              {booking.childTickets.map(child => (
                <div key={child.id} className="bg-[#210904] border border-[#C9943A]/20 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] text-[#E8C27A] bg-[#C9943A]/20 px-2 py-0.5 rounded border border-[#C9943A]/30">{child.id}</span>
                      <span className="font-bold text-[#FDF8EE]">{child.type}</span>
                    </div>
                    <p className="text-[11px] text-[#FDF8EE]/70 pt-1">{child.vendorName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-[#E8C27A]">₹{child.amount}</span>
                    <span className="text-[10px] font-mono bg-cyan-950 text-cyan-300 px-2 py-1 rounded border border-cyan-800">
                      {child.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Quick Add Child Tickets */}
            <div className="pt-2 flex flex-wrap gap-2">
              <button
                onClick={() => handleCreateChildTicket('Pooja Samagri Store')}
                className="bg-[#380311] border border-[#C9943A]/30 text-[#E8C27A] text-[10px] font-cinzel font-bold px-3 py-1.5 rounded-lg hover:bg-[#5C0A20] cursor-pointer"
              >
                + Add Samagri Store Pass (₹1,250)
              </button>
              <button
                onClick={() => handleCreateChildTicket('Florist & Decorator')}
                className="bg-rose-950 border border-rose-800 text-rose-200 text-[10px] font-cinzel font-bold px-3 py-1.5 rounded-lg hover:bg-rose-900 cursor-pointer"
              >
                + Add Florist Pass (₹2,000)
              </button>
              <button
                onClick={() => handleCreateChildTicket('Nadaswaram Music Troupe')}
                className="bg-amber-950 border border-amber-800 text-amber-200 text-[10px] font-cinzel font-bold px-3 py-1.5 rounded-lg hover:bg-amber-900 cursor-pointer"
              >
                + Add Nadaswaram Pass (₹5,000)
              </button>
            </div>
          </div>

        </div>

        {/* Right Column: Workflow Steps & Logs */}
        <div className="space-y-6">
          
          {/* Milestone Step Tracker */}
          <div className="bg-black/40 border border-[#C9943A]/20 rounded-2xl p-5 space-y-4">
            <h3 className="font-cinzel text-sm font-bold text-[#C9943A] uppercase tracking-wider border-b border-[#C9943A]/15 pb-2">
              Consecration Milestone Steps
            </h3>

            {/* Step 1: Convenience Fee Payment */}
            <div className={`p-3 rounded-xl border text-xs space-y-2 ${booking.convenienceFeePaid ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200' : 'bg-[#1C0803] border-[#C9943A]/30 text-[#FDF8EE]'}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold font-cinzel">1. Platform Convenience Fee</span>
                {booking.convenienceFeePaid ? <CheckCircle2 size={16} className="text-emerald-400" /> : <Clock size={16} className="text-amber-400" />}
              </div>
              <p className="text-[10px] text-[#FDF8EE]/70">Pay ₹29 + GST (₹34.22) to lock auspicious slot & dispatch automated confirmation emails.</p>
              {!booking.convenienceFeePaid && (
                <button
                  onClick={handlePayConvenienceFee}
                  className="w-full bg-[#C9943A] text-[#380311] font-cinzel font-bold text-[10px] py-1.5 rounded hover:bg-[#E8C27A] cursor-pointer"
                >
                  Pay ₹29 + GST (₹34.22) Now
                </button>
              )}
            </div>

            {/* Step 2: Samagri Delivery OTP */}
            <div className={`p-3 rounded-xl border text-xs space-y-2 ${booking.isDeliveryOtpVerified ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200' : 'bg-[#1C0803] border-[#C9943A]/30 text-[#FDF8EE]'}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold font-cinzel">2. Samagri Delivery OTP</span>
                {booking.isDeliveryOtpVerified ? <CheckCircle2 size={16} className="text-emerald-400" /> : <KeyRound size={16} className="text-amber-400" />}
              </div>
              <p className="text-[10px] text-[#FDF8EE]/70">Share OTP {booking.deliveryOtp} with delivery executive upon receiving kit.</p>
              {!booking.isDeliveryOtpVerified && (
                <button
                  onClick={() => setShowDeliveryOtpModal(true)}
                  className="w-full bg-[#380311] text-[#E8C27A] border border-[#C9943A]/30 font-cinzel font-bold text-[10px] py-1.5 rounded hover:bg-[#5C0A20] cursor-pointer"
                >
                  Enter Delivery OTP ({booking.deliveryOtp})
                </button>
              )}
            </div>

            {/* Step 3: Post-Ritual Closing OTP */}
            <div className={`p-3 rounded-xl border text-xs space-y-2 ${booking.isClosingOtpVerified ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200' : 'bg-[#1C0803] border-[#C9943A]/30 text-[#FDF8EE]'}`}>
              <div className="flex items-center justify-between">
                <span className="font-bold font-cinzel">3. Post-Ritual Closing OTP</span>
                {booking.isClosingOtpVerified ? <CheckCircle2 size={16} className="text-emerald-400" /> : <KeyRound size={16} className="text-amber-400" />}
              </div>
              <p className="text-[10px] text-[#FDF8EE]/70">Share Closing OTP {booking.closingOtp} after ritual to release escrow dakshina.</p>
              {!booking.isClosingOtpVerified && (
                <button
                  onClick={() => setShowClosingOtpModal(true)}
                  className="w-full bg-[#380311] text-[#E8C27A] border border-[#C9943A]/30 font-cinzel font-bold text-[10px] py-1.5 rounded hover:bg-[#5C0A20] cursor-pointer"
                >
                  Enter Closing OTP ({booking.closingOtp})
                </button>
              )}
            </div>
          </div>

          {/* Sacred Activity Audit Trail */}
          <div className="bg-black/40 border border-[#C9943A]/20 rounded-2xl p-5 space-y-4">
            <h3 className="font-cinzel text-sm font-bold text-[#C9943A] uppercase tracking-wider border-b border-[#C9943A]/15 pb-2 flex items-center gap-2">
              <MessageSquare size={16} /> Sacred Activity Log & Consecration Trail
            </h3>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-[#C9943A]/20">
              {booking.activityLogs.map(log => (
                <div key={log.id} className="text-xs border-l-2 border-[#C9943A]/40 pl-3 py-1 space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-[#FDF8EE]/60">
                    <span className="font-semibold text-[#C9943A]">{log.actor} ({log.role})</span>
                    <span className="font-mono">{log.timestamp}</span>
                  </div>
                  <p className="text-[#FDF8EE]/90 text-[11px] leading-snug">{log.action}</p>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>

      {/* --- MODALS --- */}
      {/* 1. AI Reminder Call Simulator Modal */}
      {showCallModal && (
        <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1C0803] border-2 border-[#C9943A] rounded-3xl p-6 max-w-sm w-full space-y-5 text-center shadow-2xl animate-fade-in">
            <div className="w-16 h-16 rounded-full bg-[#5C0A20] border-2 border-[#C9943A] mx-auto flex items-center justify-center p-1 relative">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIT_kjIEY8bJZh9BF-K8_goeeqqTFTGQJGNU3KRNie2g&s"
                alt="Logo"
                className="w-full h-full object-contain rounded-full"
              />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-black animate-ping"></span>
            </div>

            <div>
              <h3 className="font-cinzel text-lg font-bold text-[#E8C27A]">Paduka AI Reminder Call</h3>
              <p className="text-xs text-[#FDF8EE]/70 font-mono">Incoming Automated Call • Sri GuruPadukam</p>
            </div>

            {callState === 'incoming' && (
              <div className="space-y-4 pt-2">
                <p className="text-xs text-[#E8C27A] animate-pulse">Ringing... Calling Devotee regarding tomorrow's ritual.</p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={() => setShowCallModal(false)}
                    className="flex-1 bg-red-800 hover:bg-red-700 text-white font-cinzel font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <PhoneOff size={16} /> Decline
                  </button>
                  <button
                    onClick={handleAcceptCall}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-cinzel font-bold text-xs py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-lg"
                  >
                    <PhoneCall size={16} /> Answer Call
                  </button>
                </div>
              </div>
            )}

            {callState === 'connected' && (
              <div className="space-y-4 pt-2">
                <div className="bg-black/60 border border-[#C9943A]/30 p-3 rounded-xl text-left text-xs space-y-2">
                  <span className="font-cinzel font-bold text-[#C9943A] text-[10px] uppercase block">Voice Synthesis Active:</span>
                  <p className="text-[#FDF8EE]/90 italic leading-snug">
                    "Hari Om {booking.devoteeName}! This is your automated Paduka AI reminder call for your upcoming {booking.poojaType} scheduled with {booking.priestName} tomorrow at 07:30 AM..."
                  </p>
                </div>

                <button
                  onClick={handleConfirmCallAttendance}
                  className="w-full bg-[#C9943A] hover:bg-[#E8C27A] text-[#380311] font-cinzel font-bold text-xs py-3 rounded-xl shadow-lg cursor-pointer uppercase tracking-wider"
                >
                  ✓ Confirm Attendance & Lock Sankalpam
                </button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* 2. Convenience Fee OTP Modal */}
      {showConvenienceOtpModal && (
        <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1C0803] border-2 border-[#C9943A] rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
            <ShieldCheck size={40} className="text-[#C9943A] mx-auto animate-bounce" />
            <h3 className="font-cinzel text-lg font-bold text-[#C9943A]">Convenience Fee Payment</h3>
            <p className="text-xs text-[#FDF8EE]/80">Amount: <strong>₹29 + ₹5.22 (GST 18%) = ₹34.22</strong></p>
            <p className="text-[11px] text-[#E8C27A]/70">Enter verification OTP sent to your phone (Use <strong>1234</strong>):</p>
            <input
              type="text"
              maxLength={4}
              placeholder="1234"
              value={inputOtp}
              onChange={(e) => setInputOtp(e.target.value)}
              className="w-full text-center tracking-widest text-lg font-mono bg-black/60 border border-[#C9943A]/40 rounded-xl p-2.5 text-[#C9943A] outline-none"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowConvenienceOtpModal(false)} className="flex-1 bg-black/40 border border-[#C9943A]/20 text-[#FDF8EE]/70 text-xs py-2 rounded-xl">Cancel</button>
              <button onClick={handleVerifyConvenienceOtp} className="flex-1 bg-[#C9943A] text-[#380311] font-cinzel font-bold text-xs py-2 rounded-xl hover:bg-[#E8C27A]">Verify & Lock Pass</button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Delivery OTP Modal */}
      {showDeliveryOtpModal && (
        <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1C0803] border-2 border-[#C9943A] rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
            <KeyRound size={40} className="text-cyan-400 mx-auto" />
            <h3 className="font-cinzel text-lg font-bold text-cyan-400">Samagri Delivery Verification</h3>
            <p className="text-xs text-[#FDF8EE]/80">Enter Delivery OTP provided by delivery agent (Use <strong>{booking.deliveryOtp}</strong>):</p>
            <input
              type="text"
              maxLength={4}
              placeholder={booking.deliveryOtp}
              value={inputOtp}
              onChange={(e) => setInputOtp(e.target.value)}
              className="w-full text-center tracking-widest text-lg font-mono bg-black/60 border border-cyan-400/40 rounded-xl p-2.5 text-cyan-300 outline-none"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowDeliveryOtpModal(false)} className="flex-1 bg-black/40 border border-[#C9943A]/20 text-[#FDF8EE]/70 text-xs py-2 rounded-xl">Cancel</button>
              <button onClick={handleVerifyDeliveryOtp} className="flex-1 bg-cyan-400 text-[#380311] font-cinzel font-bold text-xs py-2 rounded-xl hover:bg-cyan-300">Verify Delivery</button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Closing OTP Modal */}
      {showClosingOtpModal && (
        <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1C0803] border-2 border-[#C9943A] rounded-3xl p-6 max-w-sm w-full space-y-4 text-center">
            <KeyRound size={40} className="text-purple-400 mx-auto" />
            <h3 className="font-cinzel text-lg font-bold text-purple-400">Post-Ritual Completion Verification</h3>
            <p className="text-xs text-[#FDF8EE]/80">Enter Ritual Closing OTP (Use <strong>{booking.closingOtp}</strong>):</p>
            <input
              type="text"
              maxLength={4}
              placeholder={booking.closingOtp}
              value={inputOtp}
              onChange={(e) => setInputOtp(e.target.value)}
              className="w-full text-center tracking-widest text-lg font-mono bg-black/60 border border-purple-400/40 rounded-xl p-2.5 text-purple-300 outline-none"
            />
            <div className="flex gap-2">
              <button onClick={() => setShowClosingOtpModal(false)} className="flex-1 bg-black/40 border border-[#C9943A]/20 text-[#FDF8EE]/70 text-xs py-2 rounded-xl">Cancel</button>
              <button onClick={handleVerifyClosingOtp} className="flex-1 bg-purple-400 text-[#380311] font-cinzel font-bold text-xs py-2 rounded-xl hover:bg-purple-300">Verify & Complete</button>
            </div>
          </div>
        </div>
      )}

      {/* 5. Rating & Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-[999] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1C0803] border-2 border-[#C9943A] rounded-3xl p-6 max-w-md w-full space-y-4 text-center">
            <Star size={40} className="text-[#C9943A] mx-auto fill-[#C9943A]" />
            <h3 className="font-cinzel text-xl font-bold text-[#E8C27A]">Rate & Review Acharya Experience</h3>
            <p className="text-xs text-[#FDF8EE]/80">Your feedback helps devotees across India find genuine Acharyas.</p>
            
            {/* Star selector */}
            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map(star => (
                <button
                  key={star}
                  onClick={() => setSelectedRating(star)}
                  className={`text-2xl transition-transform ${star <= selectedRating ? 'scale-110 text-[#C9943A]' : 'text-gray-600'}`}
                >
                  ★
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              placeholder="Write your review regarding the Acharya's mantra recitation and ritual purity..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full bg-black/60 border border-[#C9943A]/30 rounded-xl p-3 text-xs text-[#FDF8EE] outline-none placeholder-[#FDF8EE]/40"
            />

            <button
              onClick={handleSubmitReview}
              className="w-full bg-[#C9943A] text-[#380311] font-cinzel font-bold text-xs py-3 rounded-xl hover:bg-[#E8C27A] cursor-pointer"
            >
              Submit Consecrated Review
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
