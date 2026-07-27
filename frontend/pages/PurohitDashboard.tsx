import React, { useState, useEffect } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { ShieldCheck, Calendar, Clock, DollarSign, Award, MapPin, Compass, Briefcase, FileText, Send, User, Phone, Mail, Share2, GraduationCap, BookOpen, ListPlus, Users, CheckCircle } from 'lucide-react';

export const PurohitDashboard: React.FC = () => {
  const { token, user, isLoading, language } = useAppContext();
  const [activeTab, setActiveTab] = useState<'calendar' | 'quotes' | 'gurukulam' | 'alerts' | 'handover'>('calendar');
  const [workspaceMode, setWorkspaceMode] = useState<'purohit' | 'acharya'>('purohit');
  const [profile, setProfile] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [quotes, setQuotes] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [bidAmount, setBidAmount] = useState<Record<string, string>>({});

  // Handover state variables
  const [handoverBookings, setHandoverBookings] = useState<any[]>([]);
  const [handoverMsg, setHandoverMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  // Checklist editing states
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [editingItems, setEditingItems] = useState<any[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState(1);
  const [newItemSourced, setNewItemSourced] = useState(true);
  const [isSavingChecklist, setIsSavingChecklist] = useState(false);
  const [proposingBookingId, setProposingBookingId] = useState<string | null>(null);
  const [proposeForm, setProposeForm] = useState({
    fixedPrice: '',
    muhurtham: '',
    samagriList: 'Pure Kumkum, Pure Pasupu, Sacred Vibhuti, Sandalwood Gandham, Handspun Janeu, Coconut & Fruits, Fresh Flowers',
    venue: ''
  });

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

  // Helper to check 10 hours restriction on booking handover requests
  const canRequestHandover = (bookingDateStr: string, timeSlotStr: string): boolean => {
    let actualDateStr = bookingDateStr;
    if (bookingDateStr.startsWith('Start:')) {
      const parts = bookingDateStr.split('-');
      actualDateStr = parts[0].replace('Start:', '').trim();
    }

    let startHour = 9;
    let startMin = 0;
    try {
      const times = timeSlotStr.split('-');
      const startTimeStr = times[0].trim();
      const isPM = startTimeStr.toUpperCase().includes('PM');
      const parts = startTimeStr.replace(/(AM|PM)/i, '').trim().split(':');
      let hour = parseInt(parts[0]);
      let min = parseInt(parts[1] || '0');
      if (isPM && hour < 12) hour += 12;
      if (!isPM && hour === 12) hour = 0;
      startHour = hour;
      startMin = min;
    } catch (e) {}

    const dt = new Date(actualDateStr);
    dt.setHours(startHour, startMin, 0, 0);
    const diffHours = (dt.getTime() - Date.now()) / (1000 * 60 * 60);
    return diffHours >= 10;
  };

  const handleRequestHandover = async (bookingId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/purohits/bookings/${bookingId}/request-handover`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setHandoverMsg({ type: 'success', text: data.message });
        loadPriestData();
      } else {
        setHandoverMsg({ type: 'error', text: data.message || 'Failed to request handover.' });
      }
    } catch (e) {
      setHandoverMsg({ type: 'error', text: 'Network connection failed.' });
    }
  };

  const handleClaimHandover = async (bookingId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/purohits/bookings/${bookingId}/claim-handover`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setHandoverMsg({ type: 'success', text: data.message });
        loadPriestData();
      } else {
        setHandoverMsg({ type: 'error', text: data.message || 'Failed to claim handover.' });
      }
    } catch (e) {
      setHandoverMsg({ type: 'error', text: 'Network connection failed.' });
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

  // Gurukulam states & actions
  const [proposedClasses, setProposedClasses] = useState<any[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [registrations, setRegistrations] = useState<any[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newClass, setNewClass] = useState({
    title: '',
    instructor_name: user?.name || '',
    time: '',
    fee: 0,
    image: 'https://images.unsplash.com/photo-1545128485-c400e7702796?q=80&w=800',
    description: '',
    video_url: ''
  });
  const [gurukulamMsg, setGurukulamMsg] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [loadingGurukulam, setLoadingGurukulam] = useState(false);

  const fetchProposedClasses = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/classes/proposed', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setProposedClasses(data);
      }
    } catch (e) {
      console.error('Error fetching proposed classes:', e);
    }
  };

  const loadPriestData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      // 1. Load Profile
      const profRes = await fetch('/api/purohit/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profRes.ok) {
        const profData = await profRes.json();
        setProfile(profData);
      }

      // 2. Load Bookings
      const bkRes = await fetch('/api/purohit/bookings', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (bkRes.ok) {
        const bkData = await bkRes.json();
        setBookings(bkData);
      }

      // 6. Load Handover Pool
      const hoRes = await fetch('/api/purohits/handover-pool', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (hoRes.ok) {
        const hoData = await hoRes.json();
        setHandoverBookings(hoData);
      }

      // 3. Load Quotes
      const qtRes = await fetch('/api/purohit/quotes', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (qtRes.ok) {
        const qtData = await qtRes.json();
        setQuotes(qtData);
      }

      // 4. Load Notifications
      const notifRes = await fetch('/api/notifications', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (notifRes.ok) {
        const notifData = await notifRes.json();
        setNotifications(notifData);
      }

      // 5. Load Classes (to verify eligibility for Acharya Desk)
      await fetchProposedClasses();
    } catch (e) {
      console.error("Error loading priest data", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPriestData();
  }, [token]);

  useEffect(() => {
    if (workspaceMode === 'acharya') {
      setActiveTab('gurukulam');
    } else {
      setActiveTab('calendar');
    }
  }, [workspaceMode]);

  useEffect(() => {
    if (profile) {
      const isEligibleForAcharya = profile.is_verified === 1 && profile.teaching_interest === 1 && proposedClasses.length > 0;
      if (!isEligibleForAcharya) {
        setWorkspaceMode('purohit');
      }
    }
  }, [profile, proposedClasses]);

  const fetchRegistrations = async (classId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/classes/${classId}/registrations`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRegistrations(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (activeTab === 'gurukulam') {
      fetchProposedClasses();
    }
  }, [activeTab, token]);

  useEffect(() => {
    if (selectedClassId) {
      fetchRegistrations(selectedClassId);
    } else {
      setRegistrations([]);
    }
  }, [selectedClassId, token]);

  useEffect(() => {
    if (user) {
      setNewClass(prev => ({
        ...prev,
        instructor_name: user.name
      }));
    }
  }, [user]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoadingGurukulam(true);
    setGurukulamMsg(null);
    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newClass)
      });
      const data = await res.json();
      if (res.ok) {
        setGurukulamMsg({ type: 'success', text: data.message || 'Gurukulam class proposed successfully!' });
        setNewClass({
          title: '',
          instructor_name: user?.name || '',
          time: '',
          fee: 0,
          image: 'https://images.unsplash.com/photo-1545128485-c400e7702796?q=80&w=800',
          description: '',
          video_url: ''
        });
        setShowAddForm(false);
        fetchProposedClasses();
      } else {
        setGurukulamMsg({ type: 'error', text: data.message || 'Failed to propose class.' });
      }
    } catch (e) {
      setGurukulamMsg({ type: 'error', text: 'Connection failed.' });
    } finally {
      setLoadingGurukulam(false);
    }
  };

  const handleSendBid = async (quoteId: string) => {
    const amount = bidAmount[quoteId];
    if (!amount || Number(amount) <= 0) {
      alert("Please enter a valid Rupee bid amount.");
      return;
    }

    try {
      const res = await fetch(`/api/purohit/quotes/${quoteId}/send`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ quoteAmount: Number(amount) })
      });
      if (res.ok) {
        alert("✦ Quotation bid sent successfully to the devotee! ✦");
        loadPriestData();
        setBidAmount(prev => ({ ...prev, [quoteId]: '' }));
      } else {
        const data = await res.json();
        alert(`Error: ${data.message || 'Failed to submit bid.'}`);
      }
    } catch (err) {
      alert('Connection failed.');
    }
  };

  const startEditingChecklist = (bookingId: string, itemsJson: string) => {
    try {
      const parsed = JSON.parse(itemsJson || '[]');
      setEditingItems(parsed);
      setEditingBookingId(bookingId);
    } catch (e) {
      setEditingItems([]);
      setEditingBookingId(bookingId);
    }
  };

  const handleEditQty = (itemId: string, increment: boolean) => {
    setEditingItems(prev => prev.map(item => {
      if (item.id === itemId) {
        const newQty = increment ? item.quantity + 1 : Math.max(1, item.quantity - 1);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleRemoveItem = (itemId: string) => {
    setEditingItems(prev => prev.filter(item => item.id !== itemId));
  };

  const handleAddItem = () => {
    if (!newItemName.trim()) return;
    const newItem = {
      id: 'item-' + Math.random().toString(36).substr(2, 9),
      name: newItemName.trim(),
      quantity: newItemQty,
      price: newItemSourced ? 149 : 0,
      isStoreProduct: newItemSourced
    };
    setEditingItems(prev => [...prev, newItem]);
    setNewItemName('');
    setNewItemQty(1);
  };

  const handleSaveChecklist = async (bookingId: string) => {
    setIsSavingChecklist(true);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/items`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ items: editingItems, itemsPurchased: false })
      });
      if (res.ok) {
        alert("Checklist saved successfully! Devotee has been updated.");
        setEditingBookingId(null);
        loadPriestData(); // reload dashboard
      } else {
        const err = await res.json();
        alert(`Failed to save: ${err.message}`);
      }
    } catch (e) {
      alert("Failed to save checklist.");
    } finally {
      setIsSavingChecklist(false);
    }
  };

  const handleWhatsAppShare = (b: any) => {
    let itemsList = [];
    try {
      itemsList = typeof b.items === 'string' ? JSON.parse(b.items) : b.items;
    } catch (e) {
      itemsList = [];
    }

    let text = `*GURUPADUKAM PUJA CHECKLIST*\n`;
    text += `--------------------------------------\n`;
    text += `*Puja:* ${b.pooja_type}\n`;
    text += `*Date:* ${b.booking_date} | ${b.time_slot}\n`;
    text += `*Booking ID:* ${b.id}\n\n`;
    text += `*Sourced Puja Checklist Required:*\n`;

    itemsList.forEach((item: any, index: number) => {
      text += `${index + 1}. ${(language !== 'en' && item.nameTe) ? item.nameTe : item.name} x ${item.quantity}\n`;
    });

    text += `\n--------------------------------------\n`;
    text += `Purchase your 100% Pure ingredients directly on *gurupadukam.com* to get an exciting *15% off discount* on your complete combo kit!`;

    const cleanPhone = b.user_phone ? b.user_phone.replace(/\D/g, '') : '';
    const formattedPhone = cleanPhone.startsWith('91') ? cleanPhone : `91${cleanPhone}`;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=${formattedPhone}&text=${encodeURIComponent(text)}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleConfirmBooking = async (bookingId: string) => {
    const fixedPriceInput = window.prompt("Enter fixed price / Dakshina amount for this ritual (in ₹):");
    if (fixedPriceInput === null) return; // User cancelled
    const price = Number(fixedPriceInput);
    if (isNaN(price) || price <= 0) {
      alert("Please enter a valid price amount greater than 0.");
      return;
    }

    try {
      const res = await fetch(`/api/purohits/bookings/${bookingId}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ fixedPrice: price })
      });
      if (res.ok) {
        alert("Booking accepted! Price fixed to ₹" + price + ". Awaiting devotee advance payment to finalize confirmation.");
        loadPriestData();
      } else {
        const data = await res.json();
        alert(`Error: ${data.message || 'Failed to confirm.'}`);
      }
    } catch (e) {
      alert("Network connection error.");
    }
  };

  const handleSubmitProposeDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!proposingBookingId) return;
    const { fixedPrice, muhurtham, samagriList, venue } = proposeForm;
    if (!fixedPrice || !muhurtham || !samagriList || !venue) {
      alert("All fields are mandatory to propose ritual details.");
      return;
    }

    try {
      const res = await fetch(`/api/bookings/${proposingBookingId}/propose-details`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          fixedPrice: Number(fixedPrice),
          muhurtham,
          samagriList,
          venue
        })
      });
      if (res.ok) {
        alert("Details proposed! Devotee has been requested to approve and pay the convenience fee.");
        setProposingBookingId(null);
        // Reload bookings
        loadPriestData();
      } else {
        const data = await res.json();
        alert(`Error: ${data.message || 'Failed to submit proposal.'}`);
      }
    } catch (e) {
      alert("Network error.");
    }
  };

  const handleMarkAsRead = async (id: string) => {
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'PUT',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: 1 } : n));
      }
    } catch (e) {
      console.error('Error marking as read', e);
    }
  };

  const handleSendItemsList = async (bookingId: string) => {
    try {
      const res = await fetch(`/api/purohits/bookings/${bookingId}/send-items`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        alert("Puja items checklist successfully sent to Devotee's phone! 🌿");
      } else {
        const data = await res.json();
        alert(`Error: ${data.message || 'Failed to send items list.'}`);
      }
    } catch (e) {
      alert("Network connection error.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="text-center space-y-4">
          <Compass className="animate-spin-slow w-12 h-12 text-gold mx-auto" />
          <p className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest animate-pulse">Loading Purohit Workspace...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'purohit') {
    return <Navigate to="/" />;
  }

  if (loading && !profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="text-center space-y-4">
          <Compass className="animate-spin-slow w-12 h-12 text-gold mx-auto" />
          <p className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest">Loading Purohit Workspace...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in bg-[#FCFBF8] font-sans text-left">
      {/* Proposal Details Modal */}
      {proposingBookingId && (
        <div className="fixed inset-0 z-[250] bg-black/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border-2 border-gold/30 shadow-2xl p-6 md:p-8 max-w-lg w-full space-y-4">
            <h3 className="font-cinzel text-lg font-black text-maroon-dk uppercase">Propose Ritual Coordinates</h3>
            <p className="text-xs text-gray-500 font-sans">Submit the mandatory ritual parameters. The devotee will pay the convenience fee based on these details to finalize booking confirmation.</p>
            
            <form onSubmit={handleSubmitProposeDetails} className="space-y-4 text-xs font-sans text-left">
              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-600 mb-1">Fixed Dakshina Fee (₹):</label>
                <input 
                  type="number" 
                  value={proposeForm.fixedPrice}
                  onChange={(e) => setProposeForm(prev => ({ ...prev, fixedPrice: e.target.value }))}
                  placeholder="e.g. 5000" 
                  className="w-full bg-cream border border-gold/30 rounded-lg p-2.5 outline-none font-bold text-gray-900"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-600 mb-1">Fixed Muhurtham Slot:</label>
                <input 
                  type="text" 
                  value={proposeForm.muhurtham}
                  onChange={(e) => setProposeForm(prev => ({ ...prev, muhurtham: e.target.value }))}
                  placeholder="e.g. 2026-07-25 09:30 AM" 
                  className="w-full bg-cream border border-gold/30 rounded-lg p-2.5 outline-none text-gray-900 font-bold"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-600 mb-1">Venue Address:</label>
                <textarea 
                  value={proposeForm.venue}
                  onChange={(e) => setProposeForm(prev => ({ ...prev, venue: e.target.value }))}
                  placeholder="Ceremony venue location address" 
                  className="w-full bg-cream border border-gold/30 rounded-lg p-2.5 outline-none text-gray-900 h-20"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-gray-600 mb-1">Samagri Items List (comma‑separated):</label>
                <textarea 
                  value={proposeForm.samagriList}
                  onChange={(e) => setProposeForm(prev => ({ ...prev, samagriList: e.target.value }))}
                  placeholder="Pure Kumkum, Pasupu, Vibhuti..." 
                  className="w-full bg-cream border border-gold/30 rounded-lg p-2.5 outline-none text-gray-900 h-20"
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setProposingBookingId(null)}
                  className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-cinzel text-[10px] font-black uppercase py-3 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-maroon hover:bg-maroon-md text-gold font-cinzel text-[10px] font-black uppercase py-3 rounded-lg transition-colors"
                >
                  Submit Proposal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      
      {/* Profile Header Card */}
      <div 
        className="text-cream border-2 border-gold/40 rounded-3xl p-6 md:p-8 shadow-xl mb-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 bg-cover bg-center"
        style={profile?.banner_image ? { backgroundImage: `url(${profile.banner_image})` } : { backgroundColor: '#5C0A20' }}
      >
        <div className="absolute inset-0 bg-black/40 pointer-events-none"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(201,148,58,0.08)_0%,transparent_60%)] pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10 text-center md:text-left">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-maroon border-2 border-gold/60 flex items-center justify-center text-gold-pale text-2xl font-cinzel font-bold shadow-inner overflow-hidden">
              {profile?.image ? (
                <img src={profile.image} alt={profile.name} className="w-full h-full object-cover" />
              ) : (
                profile?.name ? profile.name.split(' ').filter((w: string) => !['Shri', 'Sri'].includes(w)).map((n: string) => n[0]).join('').slice(0, 2) : 'PR'
              )}
            </div>
            {/* Verification Seal on Dashboard Avatar */}
            {profile?.is_verified === 1 && (
              <div 
                title={`Gurupadukam Verified - Completed ${profile.bookings_count || 0} Poojas`}
                className={`absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-br border flex items-center justify-center text-xs text-white select-none z-30 font-bold border-[#C9943A] ${
                  (profile.bookings_count || 0) >= 250
                    ? 'from-[#D4AF37] to-[#AA7C11] text-yellow-100'
                    : (profile.bookings_count || 0) >= 100
                    ? 'from-[#C0C0C0] to-[#808080] text-gray-100'
                    : (profile.bookings_count || 0) >= 50
                    ? 'from-[#CD7F32] to-[#996515] text-amber-100'
                    : 'from-[#10B981] to-[#047857] text-white'
                }`}
              >
                {(profile.bookings_count || 0) >= 250 ? '👑' : (profile.bookings_count || 0) >= 100 ? '🥈' : (profile.bookings_count || 0) >= 50 ? '🥉' : '✓'}
              </div>
            )}
          </div>
          <div>
            <h1 className="font-cinzel text-2xl font-bold text-gold uppercase tracking-wider">{profile?.name}</h1>
            <p className="text-xs text-gold-pale font-cinzel uppercase tracking-widest mt-1">Certified Vetted Purohit • {profile?.location} Hub</p>
            <p className="text-xs text-cream/70 italic font-garamond mt-2 max-w-md">
              Specialized: {profile?.specialization}
            </p>
          </div>
        </div>

        <div className="flex gap-4 relative z-10">
          <div className="bg-maroon/40 border border-gold/20 rounded-2xl p-4 text-center min-w-[100px]">
            <Award className="text-gold w-6 h-6 mx-auto mb-1" />
            <span className="text-[9px] uppercase tracking-wider text-cream/60 font-bold block">Rating</span>
            <span className="text-base font-bold font-mono text-gold-pale">{profile?.rating ? Number(profile.rating).toFixed(1) : '5.0'} / 5</span>
          </div>
          <div className="bg-maroon/40 border border-gold/20 rounded-2xl p-4 text-center min-w-[100px]">
            <Calendar className="text-gold w-6 h-6 mx-auto mb-1" />
            <span className="text-[9px] uppercase tracking-wider text-cream/60 font-bold block">Pujas</span>
            <span className="text-base font-bold font-mono text-gold-pale">{profile?.bookings_count || 0} Done</span>
          </div>
        </div>
      </div>

      {/* Profile Incomplete Warning Alert Banner */}
      {profile && (profile.bio === 'Registered Gurupadukam Acharya' || profile.credentials === 'Certified Priest' || !profile.specialization || profile.specialization === 'Vedic Homams') && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-3xl p-5 mb-8 text-amber-900 shadow-md">
          <div className="flex items-start gap-4">
            <span className="text-3xl shrink-0">⚠️</span>
            <div className="flex-1 space-y-1">
              <h4 className="font-cinzel text-xs font-bold uppercase tracking-wider text-amber-900">Action Required: Complete Your Acharya Profile Listing</h4>
              <p className="font-sans text-xs text-amber-800 leading-relaxed">
                Hari Om Acharya ji! Your profile currently contains default registration details. Please update your specialized rituals list, bio details, Vedas training credentials, and upload a professional portrait photo to finalize your public directory listing. This builds immediate trust with devotees looking to book your services.
              </p>
              <div className="pt-2">
                <Link
                  to={`/priest-profile/${user?.id}`}
                  className="inline-flex items-center gap-1.5 bg-amber-600 hover:bg-amber-700 text-white font-cinzel font-bold text-[10px] uppercase tracking-wider py-1.5 px-4 rounded-xl shadow-sm transition-all hover:scale-102 active:scale-98"
                >
                  Edit Profile Coordinates →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Desk Switch Toggle */}
      {profile?.is_verified === 1 && profile?.teaching_interest === 1 && proposedClasses.length > 0 && (
        <div className="flex justify-center gap-4 mb-8 bg-cream/15 p-2.5 rounded-2xl border border-gold/25 max-w-md mx-auto">
          <button
            type="button"
            onClick={() => setWorkspaceMode('purohit')}
            className={`flex-1 py-2 px-4 rounded-xl font-cinzel font-bold text-xs uppercase tracking-wider transition-all duration-300 border flex items-center justify-center gap-1.5 ${
              workspaceMode === 'purohit'
                ? 'bg-maroon text-gold border-gold shadow-md font-extrabold scale-102'
                : 'bg-[#FCFBF8] text-gray-500 border-gold/10 hover:border-gold/30'
            }`}
          >
            🕉️ Purohita Desk
          </button>
          <button
            type="button"
            onClick={() => setWorkspaceMode('acharya')}
            className={`flex-1 py-2 px-4 rounded-xl font-cinzel font-bold text-xs uppercase tracking-wider transition-all duration-300 border flex items-center justify-center gap-1.5 ${
              workspaceMode === 'acharya'
                ? 'bg-maroon text-gold border-gold shadow-lg font-extrabold scale-102'
                : 'bg-[#FCFBF8] text-gray-500 border-gold/10 hover:border-gold/30'
            }`}
          >
            🎓 Acharya Desk
          </button>
        </div>
      )}

      {/* Tab Selectors */}
      {workspaceMode === 'purohit' && (
        <div className="flex border-b border-gold/30 mb-8 max-w-2xl mx-auto uppercase tracking-wider text-[10px] sm:text-xs font-bold font-cinzel">
          <button
            onClick={() => setActiveTab('calendar')}
            className={`flex-1 py-3 text-center transition-all ${activeTab === 'calendar' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
          >
            ✦ Ritual Calendar ({bookings.length})
          </button>
          <button
            onClick={() => setActiveTab('quotes')}
            className={`flex-1 py-3 text-center transition-all ${activeTab === 'quotes' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
          >
            ✧ Quote requests ({quotes.length})
          </button>
          <button
            onClick={() => setActiveTab('alerts')}
            className={`flex-1 py-3 text-center transition-all flex items-center justify-center gap-2 ${activeTab === 'alerts' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
          >
            Alerts 
            {notifications.filter(n => n.read === 0).length > 0 && (
              <span className="bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px]">
                {notifications.filter(n => n.read === 0).length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('handover')}
            className={`flex-1 py-3 text-center transition-all ${activeTab === 'handover' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
          >
            Delegations Pool (${handoverBookings.length})
          </button>
        </div>
      )}

      {/* Devotee Reviews Feed */}
      <div className="bg-white border border-gold/30 rounded-3xl p-6 md:p-8 shadow-lg mt-8 text-left animate-slide-up">
        <h3 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-widest border-b border-gold/15 pb-2 mb-4">
          ✦ Devotional Reviews & Scriptural Appreciation ({profile?.reviewCount || 0})
        </h3>
        
        <div className="space-y-4">
          {!profile?.reviews || profile.reviews.length === 0 ? (
            <div className="text-center py-8 text-gray-400 italic font-garamond">
              No devotional reviews logged yet. Completed puja sessions will populate reviews here once devotees submit feedback!
            </div>
          ) : (
            profile.reviews.map((rev: any) => (
              <div key={rev.id} className="bg-cream/10 border border-gold/10 p-4 rounded-2xl space-y-2">
                <div className="flex justify-between items-center flex-wrap gap-2">
                  <span className="font-cinzel text-xs font-bold text-maroon">
                    {rev.user_name}
                  </span>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <span key={i} className={`text-sm ${i < rev.rating ? 'text-gold' : 'text-gray-200'}`}>★</span>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-gray-650 font-sans italic leading-relaxed">
                  "{rev.review_text}"
                </p>
                <span className="text-[9px] text-gray-400 font-mono block">Log Date: {new Date(rev.created_at).toLocaleDateString()}</span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Tab 2: Ritual Calendar */}
      {workspaceMode === 'purohit' && activeTab === 'calendar' && (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20">
            <h3 className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
              My Active Ritual Puja Bookings
            </h3>
          </div>

          {bookings.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/15 rounded-3xl italic text-gray-400 font-garamond">
              No confirmed bookings currently assigned to your calendar.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {bookings.map((b) => (
                <div key={b.id} className="bg-white border border-gold/20 rounded-3xl p-6 shadow-md hover:shadow-lg transition-all flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <span className="bg-gold/15 text-gold-pale/90 border border-gold/20 px-2.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-bold inline-block font-cinzel">
                        {b.pooja_type}
                      </span>
                      <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${b.status === 'Confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700 animate-pulse'}`}>
                        {b.status === 'Pending_Acharya_Confirmation' ? 'Pending Confirmation' : b.status}
                      </span>
                      <span className="text-[9px] font-mono text-gray-400">ID: {b.id}</span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 font-cinzel">
                      <span className="flex items-center gap-1"><Calendar size={13} className="text-gold" /> {b.booking_date}</span>
                      <span className="flex items-center gap-1"><Clock size={13} className="text-gold" /> {b.time_slot}</span>
                    </div>

                    <div className="bg-cream/25 border border-gold/10 p-3 rounded-xl space-y-2 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-gray-800">
                        <User size={13} className="text-gold" /> {b.user_name}
                      </div>
                      <div className="flex flex-col gap-1 text-gray-600 font-mono">
                        <a href={`tel:${b.user_phone}`} className="flex items-center gap-1.5 hover:text-maroon transition-colors">
                          <Phone size={12} className="text-gold" /> {b.user_phone}
                        </a>
                        <a href={`mailto:${b.user_email}`} className="flex items-center gap-1.5 hover:text-maroon transition-colors truncate">
                          <Mail size={12} className="text-gold" /> {b.user_email}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-1 text-xs text-gray-700 leading-relaxed font-sans pt-1">
                      <MapPin size={14} className="text-gold shrink-0 mt-0.5" />
                      <div>
                        <strong>Ritual Address:</strong>
                        <p className="font-garamond italic text-[13px] text-gray-600">{b.address}</p>
                      </div>
                    </div>

                    {/* Devotee Items Checklist */}
                    {b.items && (
                      <div className="pt-3 border-t border-dashed border-gold/20 text-xs text-left">
                        <div className="flex justify-between items-center mb-1.5 flex-wrap gap-1">
                          <span className="font-cinzel text-[10px] font-bold text-maroon uppercase tracking-wider">🌿 Devotee Puja Checklist</span>
                          <span className={`px-2 py-0.5 rounded-sm font-bold text-[8px] uppercase tracking-widest border ${
                            b.items_purchased === 1 ? 'bg-green-50 text-green-700 border-green-200' : 'bg-gray-50 text-gray-500 border-gray-200'
                          }`}>
                            {b.items_purchased === 1 ? '🌿 Gurupadukam Sourced (15% Off)' : 'Self Sourced'}
                          </span>
                        </div>

                        {editingBookingId === b.id ? (
                          <div className="bg-cream/15 p-3 border border-gold/25 rounded-xl space-y-3 font-sans">
                            <ul className="space-y-2 max-h-40 overflow-y-auto pr-1">
                              {editingItems.map((item) => (
                                <li key={item.id} className="flex justify-between items-center text-[10px] gap-2 border-b border-gray-100 pb-1">
                                  <span className="text-gray-700 font-semibold flex-1">{(language !== 'en' && item.nameTe) ? item.nameTe : item.name}</span>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleEditQty(item.id, false)}
                                      className="w-4 h-4 rounded bg-gray-100 hover:bg-maroon hover:text-white flex items-center justify-center font-bold"
                                    >
                                      -
                                    </button>
                                    <span className="font-mono font-bold w-4 text-center">{item.quantity}</span>
                                    <button
                                      type="button"
                                      onClick={() => handleEditQty(item.id, true)}
                                      className="w-4 h-4 rounded bg-gray-100 hover:bg-maroon hover:text-white flex items-center justify-center font-bold"
                                    >
                                      +
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleRemoveItem(item.id)}
                                      className="text-red-500 hover:text-red-700 ml-1 font-bold"
                                    >
                                      ✕
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>

                            {/* Add Custom Item form */}
                            <div className="pt-2 border-t border-gray-200/50 space-y-2">
                              <span className="block text-[9px] uppercase tracking-wider text-gray-400 font-bold">Add Custom Item</span>
                              <div className="flex gap-2">
                                <input
                                  type="text"
                                  placeholder="Item Name (e.g. Cardamom)"
                                  value={newItemName}
                                  onChange={(e) => setNewItemName(e.target.value)}
                                  className="flex-1 bg-white border border-gray-200 text-gray-850 rounded px-2 py-1 text-[10px]"
                                />
                                <input
                                  type="number"
                                  min={1}
                                  value={newItemQty}
                                  onChange={(e) => setNewItemQty(Math.max(1, Number(e.target.value)))}
                                  className="w-10 bg-white border border-gray-200 text-gray-850 rounded px-1.5 py-1 text-[10px] font-mono text-center"
                                />
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <label className="flex items-center gap-1 text-[9px] text-gray-500 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={newItemSourced}
                                    onChange={(e) => setNewItemSourced(e.target.checked)}
                                    className="text-maroon focus:ring-maroon h-3 w-3"
                                  />
                                  Sourced Product (15% Off)
                                </label>
                                <button
                                  type="button"
                                  onClick={handleAddItem}
                                  className="bg-maroon text-gold-pale hover:bg-maroon-md px-3 py-1 rounded-md text-[9px] font-cinzel font-bold uppercase tracking-wider"
                                >
                                  + Add Item
                                </button>
                              </div>
                            </div>

                            <div className="flex gap-2 pt-2 border-t border-gray-200/50">
                              <button
                                type="button"
                                onClick={() => handleSaveChecklist(b.id)}
                                disabled={isSavingChecklist}
                                className="flex-1 bg-green-600 hover:bg-green-700 text-white font-cinzel font-bold text-[9px] uppercase tracking-widest py-1.5 rounded-lg transition-colors shadow-sm"
                              >
                                {isSavingChecklist ? 'Saving...' : '✓ Save Checklist'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingBookingId(null)}
                                className="bg-gray-150 hover:bg-gray-200 text-gray-600 font-cinzel font-bold text-[9px] uppercase tracking-widest py-1.5 px-3 rounded-lg transition-colors border border-gray-200"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <ul className="space-y-1 max-h-24 overflow-y-auto bg-cream/15 p-2.5 border border-gold/15 rounded-lg pr-1 font-sans mb-2">
                              {JSON.parse(b.items).map((item: any) => (
                                <li key={item.id} className="flex justify-between items-center text-[10px]">
                                  <span className={b.items_purchased === 1 ? 'text-green-700 font-semibold' : 'text-gray-600'}>
                                    {item.name}
                                  </span>
                                  <span className="font-mono font-bold text-gray-800">x{item.quantity}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={() => startEditingChecklist(b.id, b.items)}
                                className="bg-white hover:bg-gray-50 text-maroon border border-gold/45 py-2 rounded-lg text-[9px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1 shadow-sm"
                              >
                                ✍ Edit Checklist
                              </button>
                              <button
                                type="button"
                                onClick={() => handleWhatsAppShare(b)}
                                className="bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg text-[9px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1 shadow-sm"
                              >
                                <Share2 size={10} /> Share WhatsApp
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleSendItemsList(b.id)}
                              className="w-full bg-cream hover:bg-gold/20 text-maroon hover:text-maroon-dk border border-gold/40 py-2 rounded-lg text-[9px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 shadow-sm mt-2"
                            >
                              🌿 Review & Send Puja Items List (SMS)
                            </button>
                          </>
                        )}
                      </div>
                    )}
                    {['Pending_Acharya_Confirmation', 'Pending_with_Purohit'].includes(b.status) && (
                      <div className="pt-3 border-t border-gray-100 mt-2">
                        <button
                          onClick={() => {
                            setProposingBookingId(b.id);
                            setProposeForm({
                              fixedPrice: '',
                              muhurtham: b.booking_date + ' ' + b.time_slot,
                              samagriList: 'Pure Kumkum, Pure Pasupu, Sacred Vibhuti, Sandalwood Gandham, Handspun Janeu, Coconut & Fruits, Fresh Flowers',
                              venue: b.address || ''
                            });
                          }}
                          className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 text-white hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] py-2.5 rounded-lg text-[10px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5"
                        >
                          ✓ Propose Ritual Details & Muhurtham
                        </button>
                      </div>
                    )}
                    {['Confirmed', 'Pending_Acharya_Confirmation', 'Pending_with_Purohit'].includes(b.status) && (
                      <div className="pt-2 border-t border-gray-100 mt-2">
                        {canRequestHandover(b.booking_date, b.time_slot) ? (
                          <button
                            onClick={() => handleRequestHandover(b.id)}
                            className="w-full bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 py-2 rounded-lg text-[9px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            🚨 Delegate / Request Handover
                          </button>
                        ) : (
                          <button
                            disabled
                            className="w-full bg-gray-50 text-gray-400 border border-gray-150 py-2 rounded-lg text-[9px] font-cinzel font-bold uppercase tracking-wider cursor-not-allowed flex items-center justify-center gap-1.5"
                            title="Handover can only be requested at least 10 hours prior to the ritual start time."
                          >
                            🔒 Handover Locked (Starts in &lt; 10h)
                          </button>
                        )}
                      </div>
                    )}
                    {b.status === 'Confirmed' && b.ritual_mode === 'Online' && (
                      <div className="pt-3 border-t border-gray-100 mt-2">
                        <button
                          onClick={() => setActiveVirtualRoom(b)}
                          className="w-full bg-gradient-to-r from-gold to-gold-lt text-maroon-dk hover:shadow-[0_0_15px_rgba(201,148,58,0.5)] py-2.5 rounded-lg text-[10px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300 animate-pulse flex items-center justify-center gap-1.5"
                        >
                          🪔 Enter Consecrated Virtual Mandir
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab: Handover Pool */}
      {workspaceMode === 'purohit' && activeTab === 'handover' && (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20 flex justify-between items-center">
            <h3 className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
              Rituals Handover & Delegation Pool 🪔
            </h3>
            <span className="bg-gold text-maroon font-cinzel font-bold px-2 py-0.5 rounded text-[8px] uppercase tracking-wider">
              Swap Desk
            </span>
          </div>

          {handoverMsg && (
            <div className={`p-4 rounded-lg text-xs font-semibold ${
              handoverMsg.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
            }`}>
              {handoverMsg.text}
            </div>
          )}

          {handoverBookings.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/15 rounded-3xl italic text-gray-400 font-garamond">
              No pending handover requests from other Acharyas in the hub.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {handoverBookings.map((b) => (
                <div key={b.id} className="bg-[#FCFBF8] border-2 border-gold/30 rounded-3xl p-6 shadow-md hover:shadow-lg transition-all flex flex-col justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start flex-wrap gap-2">
                      <span className="bg-gold/10 text-gold-pale border border-gold/20 px-2.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-bold inline-block font-cinzel">
                        {b.pooja_type}
                      </span>
                      <span className="bg-red-50 text-red-700 border border-red-200 text-[8px] font-bold uppercase px-2 py-0.5 rounded animate-pulse">
                        HANDOVER REQUESTED
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 font-cinzel">
                      <span className="flex items-center gap-1"><Calendar size={13} className="text-gold" /> {b.booking_date}</span>
                      <span className="flex items-center gap-1"><Clock size={13} className="text-gold" /> {b.time_slot}</span>
                    </div>

                    <div className="bg-white border border-gold/10 p-3 rounded-xl space-y-1.5 text-xs text-gray-700 font-sans">
                      <div><strong>Devotee:</strong> {b.devotee_name}</div>
                      <div><strong>Location:</strong> {b.address}</div>
                    </div>

                    <div className="pt-3 border-t border-gold/25 mt-2">
                      <button
                        onClick={() => handleClaimHandover(b.id)}
                        className="w-full bg-gradient-to-r from-gold to-gold-lt hover:shadow-[0_0_15px_rgba(201,148,58,0.4)] text-maroon-dk py-2.5 rounded-lg text-[10px] font-cinzel font-bold uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        🪔 Accept Handover & Claim Ritual
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Quote requests */}
      {workspaceMode === 'purohit' && activeTab === 'quotes' && (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20">
            <h3 className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
              Custom Ceremony Quotations Exchange Board
            </h3>
          </div>

          {quotes.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/15 rounded-3xl italic text-gray-400 font-garamond">
              No custom quote requests currently open for bidding.
            </div>
          ) : (
            <div className="space-y-4">
              {quotes.map((q) => (
                <div key={q.id} className="bg-white border border-gold/20 rounded-3xl p-6 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 hover:shadow-lg transition-all">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="bg-maroon-dk/10 text-maroon font-cinzel font-bold text-[10px] uppercase px-2.5 py-0.5 rounded border border-maroon/20">
                        {q.puja_type}
                      </span>
                      <span className={`text-[9px] font-bold uppercase px-2.5 py-0.5 rounded ${
                        q.status === 'Accepted' ? 'bg-green-100 text-green-700' :
                        q.status === 'Rejected' ? 'bg-red-100 text-red-700' :
                        q.status === 'Quote Sent' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700 animate-pulse'
                      }`}>
                        {q.status}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-gray-500 font-cinzel">
                      <span><strong>Requested By:</strong> {q.user_name}</span>
                      <span><strong>Date Requested:</strong> {q.preferred_date}</span>
                    </div>

                    {q.details && (
                      <div className="bg-cream/25 border border-gold/10 p-3 rounded-xl text-xs text-gray-700 leading-relaxed font-garamond">
                        <strong>Devotee Requirements:</strong>
                        <p className="italic text-[13px] text-gray-600 mt-0.5">{q.details}</p>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col items-end justify-center min-w-[200px] border-t md:border-t-0 pt-4 md:pt-0 border-gray-100">
                    {q.status === 'Pending Quote' ? (
                      <div className="space-y-2 w-full">
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold font-cinzel text-right">Submit Rupee Quote</span>
                        <div className="flex gap-2 justify-end w-full">
                          <div className="relative max-w-[120px]">
                            <span className="absolute inset-y-0 left-0 pl-2.5 flex items-center text-xs text-gray-500 font-bold">₹</span>
                            <input
                              type="number"
                              placeholder="Amount"
                              value={bidAmount[q.id] || ''}
                              onChange={(e) => setBidAmount({ ...bidAmount, [q.id]: e.target.value })}
                              className="pl-6 pr-2 py-1.5 w-full text-xs border border-gold/30 rounded-lg text-gray-800 focus:outline-none focus:border-gold font-mono font-bold"
                            />
                          </div>
                          <button
                            type="button"
                            onClick={() => handleSendBid(q.id)}
                            className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[10px] uppercase tracking-wider px-3.5 py-1.5 rounded-lg shadow-sm flex items-center gap-1 transition-colors"
                          >
                            <Send size={11} /> Send
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="text-right space-y-1">
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider block font-bold font-cinzel">Your Bid Quote</span>
                        <span className="text-base font-mono font-bold text-gray-900">₹{q.quote_amount}</span>
                        {q.status === 'Accepted' && (
                          <div className="space-y-2 mt-1">
                            <span className="text-[10px] text-green-600 font-bold block">✓ Devotee Accepted</span>
                            {q.devotee_phone && (
                              <div className="bg-emerald-50 border border-emerald-200 p-3 rounded-xl space-y-1 mt-1.5 text-left font-sans text-[10px] leading-relaxed shadow-sm w-[220px]">
                                <p className="text-[9px] text-emerald-850 font-cinzel font-bold uppercase tracking-wider">📞 Devotee Coordinates</p>
                                <div>Phone: <span className="font-mono font-bold select-all">{q.devotee_phone}</span></div>
                                <div className="truncate" title={q.devotee_email}>Email: <span className="select-all font-semibold">{q.devotee_email}</span></div>
                                <a 
                                  href={`https://wa.me/${q.devotee_phone.replace(/[^0-9]/g, '')}?text=Hari%20Om!%20I%20am%20getting%20in%20touch%20regarding%20your%20quote%20request%20on%20Gurupadukam%20for%20the%20${encodeURIComponent(q.puja_type)}%20ritual.`}
                                  target="_blank" 
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center justify-center w-full gap-1 mt-1.5 px-2.5 py-1 bg-[#25D366] hover:bg-[#20BA5A] text-white text-[9px] font-bold font-cinzel uppercase rounded shadow transition-all"
                                >
                                  Chat on WhatsApp
                                </a>
                              </div>
                            )}
                          </div>
                        )}
                        {q.status === 'Rejected' && <span className="text-[10px] text-red-600 font-bold block">✗ Devotee Rejected</span>}
                        {q.status === 'Quote Sent' && <span className="text-[10px] text-blue-600 font-bold block">⏳ Pending Devotee Response</span>}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Alerts & Missed Schedules Tab */}
      {workspaceMode === 'purohit' && activeTab === 'alerts' && (
        <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
          <div className="flex items-center justify-between mb-4 border-b border-gold/15 pb-2">
            <h3 className="font-cinzel text-lg font-bold text-maroon uppercase tracking-widest flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span>
              Missed Schedules & Alerts
            </h3>
            <span className="text-xs text-gray-500 font-cinzel font-bold">{notifications.filter(n => n.read === 0).length} Unread</span>
          </div>

          {notifications.length === 0 ? (
            <div className="text-center py-16 bg-white/50 backdrop-blur-sm border border-gold/20 rounded-3xl">
              <CheckCircle className="w-16 h-16 text-gold/30 mx-auto mb-4" />
              <p className="text-gray-500 font-cinzel text-lg">You have no missed schedules or alerts. Har Har Mahadev.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {notifications.map((notif: any) => (
                <div key={notif.id} className={`flex flex-col sm:flex-row items-start justify-between p-5 border rounded-2xl transition-all duration-300 ${notif.read === 1 ? 'bg-white border-gold/10' : 'bg-red-50/50 border-red-200/50 shadow-sm'}`}>
                  <div className="flex-1 pr-4">
                    <div className="flex items-center gap-3 mb-2">
                      {notif.read === 0 && <span className="w-2 h-2 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]"></span>}
                      <h4 className={`font-bold ${notif.read === 1 ? 'text-gray-700' : 'text-red-900'} font-cinzel text-md`}>{notif.title}</h4>
                    </div>
                    <p className={`text-sm ${notif.read === 1 ? 'text-gray-500' : 'text-red-800/80'} mb-3`}>{notif.desc}</p>
                    <span className="text-xs text-gray-400 font-medium">{new Date(notif.created_at).toLocaleString()}</span>
                  </div>
                  {notif.read === 0 && (
                    <button 
                      onClick={() => handleMarkAsRead(notif.id)}
                      className="mt-4 sm:mt-0 whitespace-nowrap bg-white text-gray-700 border border-gray-200 hover:border-gold hover:text-maroon px-4 py-2 rounded-full text-xs font-bold transition-all shadow-sm"
                    >
                      Mark as Resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 4: Gurukulam Academy */}
      {workspaceMode === 'acharya' && activeTab === 'gurukulam' && (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-maroon/5 p-6 rounded-3xl border border-gold/20 flex flex-wrap justify-between items-center gap-4">
            <div>
              <h3 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-widest">
                Gurukulam Academy: Instructor Workspace
              </h3>
              <p className="text-xs text-gray-500 font-garamond italic mt-1 leading-normal">
                Manage your proposed courses, create new sessional cohorts, and check pre-registered student lists.
              </p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest px-4 py-2 rounded-lg shadow-sm flex items-center gap-1.5 transition-all"
            >
              <ListPlus size={13} /> {showAddForm ? 'Close Course Form' : 'Create New Cohort'}
            </button>
          </div>

          {gurukulamMsg && (
            <div className={`p-4 rounded-xl border flex items-center gap-3 shadow-md ${
              gurukulamMsg.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
            }`}>
              <CheckCircle size={20} className={gurukulamMsg.type === 'success' ? 'text-green-600' : 'text-red-600'} />
              <span className="font-cinzel text-xs font-semibold tracking-wide">{gurukulamMsg.text}</span>
            </div>
          )}

          {/* Form to Propose Course */}
          {showAddForm && (
            <form onSubmit={handleCreateClass} className="bg-white border border-gold/20 p-6 rounded-3xl shadow-lg space-y-4 font-sans text-xs">
              <h4 className="font-cinzel text-xs text-maroon font-bold uppercase tracking-widest border-b border-gold/15 pb-2 mb-4">
                ✦ Add Training Batch Details
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col">
                  <label className="text-xs text-gray-650 font-cinzel uppercase tracking-wider mb-1 font-bold">Class Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Yajurveda Sandhyavandanam Course"
                    value={newClass.title}
                    onChange={(e) => setNewClass({ ...newClass, title: e.target.value })}
                    className="border border-gold/25 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gold bg-cream/10"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs text-gray-650 font-cinzel uppercase tracking-wider mb-1 font-bold">Instructor Name</label>
                  <input
                    type="text"
                    required
                    disabled
                    value={newClass.instructor_name}
                    className="border border-gold/15 rounded-lg px-3 py-2 text-sm text-gray-400 bg-gray-100 cursor-not-allowed"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs text-gray-650 font-cinzel uppercase tracking-wider mb-1 font-bold">Schedule / Time Slot</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Every Sunday, 7:00 AM IST"
                    value={newClass.time}
                    onChange={(e) => setNewClass({ ...newClass, time: e.target.value })}
                    className="border border-gold/25 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gold bg-cream/10"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs text-gray-650 font-cinzel uppercase tracking-wider mb-1 font-bold">Cohort Banner URL</label>
                  <input
                    type="text"
                    required
                    placeholder="https://..."
                    value={newClass.image}
                    onChange={(e) => setNewClass({ ...newClass, image: e.target.value })}
                    className="border border-gold/25 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gold bg-cream/10"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs text-gray-650 font-cinzel uppercase tracking-wider mb-1 font-bold">Pre-Recorded Lecture Link (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. https://www.youtube.com/embed/dQw4w9WgXcQ"
                    value={newClass.video_url}
                    onChange={(e) => setNewClass({ ...newClass, video_url: e.target.value })}
                    className="border border-gold/25 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gold bg-cream/10"
                  />
                </div>
                <div className="flex flex-col md:col-span-2">
                  <label className="text-xs text-gray-650 font-cinzel uppercase tracking-wider mb-1 font-bold">Detailed Syllabus Description</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Provide full description of syllabus, sessional modules, and pre-requisites..."
                    value={newClass.description}
                    onChange={(e) => setNewClass({ ...newClass, description: e.target.value })}
                    className="border border-gold/25 rounded-lg px-3 py-2 text-sm text-gray-900 focus:outline-none focus:border-gold bg-cream/10 font-garamond"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={loadingGurukulam}
                  className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest px-6 py-2.5 rounded-lg shadow-sm transition-all"
                >
                  {loadingGurukulam ? 'Proposing...' : 'Publish Vedic Cohort ✦'}
                </button>
              </div>
            </form>
          )}

          {/* List of Proposed Classes */}
          <div className="bg-white border border-gold/20 p-6 rounded-3xl shadow-md">
            <h4 className="font-cinzel text-xs text-maroon font-bold uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-gold/10 pb-2">
              ✦ My Proposed Batches & Cohort History
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-gold/25 font-cinzel text-gold font-bold tracking-wider uppercase bg-cream/20">
                    <th className="py-2.5 px-3">Class Title</th>
                    <th className="py-2.5 px-3">Schedule / Time</th>
                    <th className="py-2.5 px-3">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {proposedClasses.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="py-4 text-center text-gray-400 font-garamond italic">You have not proposed any training batches yet.</td>
                    </tr>
                  ) : (
                    proposedClasses.map(c => (
                      <tr key={c.id} className="border-b border-gold/5 hover:bg-cream/10">
                        <td className="py-3 px-3 font-semibold text-gray-800">{c.title}</td>
                        <td className="py-3 px-3 text-gray-600">{c.time}</td>
                        <td className="py-3 px-3">
                          <span className={`px-2.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider border ${
                            c.status === 'approved' 
                              ? 'bg-green-50 text-green-700 border-green-200' 
                              : 'bg-yellow-50 text-yellow-700 border-yellow-200'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Student Registrations Tracker */}
          <div className="bg-white border border-gold/20 p-6 rounded-3xl shadow-md">
            <h4 className="font-cinzel text-xs text-maroon font-bold uppercase tracking-widest mb-4 flex items-center gap-1.5 border-b border-gold/10 pb-2">
              <Users size={15} /> Student Registrations Tracker
            </h4>
            
            <div className="flex flex-wrap gap-4 items-center mb-6">
              <span className="text-xs text-gray-500 font-cinzel font-bold uppercase">Select Active Batch:</span>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="bg-[#FCFBF8] border border-gold/20 rounded-lg px-3 py-1.5 text-xs text-maroon font-cinzel font-bold focus:outline-none"
              >
                <option value="">-- Choose Cohort --</option>
                {proposedClasses.filter(c => c.status === 'approved').map(c => (
                  <option key={c.id} value={c.id}>{c.title}</option>
                ))}
              </select>
            </div>

            {selectedClassId && (
              <div className="overflow-x-auto max-h-[300px] overflow-y-auto mt-2 border border-gold/10 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-gold/25 font-cinzel text-gold font-bold tracking-wider uppercase bg-cream/20">
                      <th className="py-2.5 px-3">Student Name</th>
                      <th className="py-2.5 px-3">Student Email</th>
                      <th className="py-2.5 px-3">Parent Phone</th>
                      <th className="py-2.5 px-3">Sessional Room Link</th>
                    </tr>
                  </thead>
                  <tbody>
                    {registrations.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="py-4 text-center text-gray-400 font-garamond italic">No students registered in this batch yet.</td>
                      </tr>
                    ) : (
                      registrations.map(r => (
                        <tr key={r.id} className="border-b border-gold/5 hover:bg-cream/10">
                          <td className="py-3 px-3 font-semibold text-gray-800">{r.student_name || r.user_name}</td>
                          <td className="py-3 px-3 text-gray-650">{r.user_email}</td>
                          <td className="py-3 px-3 font-mono text-gray-600">{r.parent_phone || 'None'}</td>
                          <td className="py-3 px-3">
                            <a href={r.google_meet_link} target="_blank" rel="noreferrer" className="text-maroon font-bold hover:underline">
                              Join Meeting Room ↗
                            </a>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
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
                    Devotee: {activeVirtualRoom.user_name}
                  </p>
                  <p className="text-xs text-cream/70 font-sans italic mt-1 leading-normal">
                    "Ganesha Prarthana & Consecration Mantras Active"
                  </p>
                </div>

                <a 
                  href={activeVirtualRoom.google_meet_link || "https://meet.google.com/gp-mock-link"} 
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

    </div>
  );
};
