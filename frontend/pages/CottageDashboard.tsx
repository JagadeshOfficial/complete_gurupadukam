import React, { useState, useEffect } from 'react';
import { Navigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Compass, ShoppingBag, PlusCircle, User, MapPin, Award, CheckCircle, Package, ArrowRight, Activity, Info } from 'lucide-react';

export const CottageDashboard: React.FC = () => {
  const { token, user, isLoading } = useAppContext();
  const [profile, setProfile] = useState<any>(null);
  const [proposals, setProposals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'profile' | 'proposals'>('profile');

  // Proposal Form State
  const [craftName, setCraftName] = useState('');
  const [craftCategory, setCraftCategory] = useState('Dhoop & Agarbatti');
  const [craftPrice, setCraftPrice] = useState('');
  const [craftDesc, setCraftDesc] = useState('');
  const [craftImage, setCraftImage] = useState('https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&q=80&w=600');
  const [submitting, setSubmitting] = useState(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const loadCottageData = async () => {
    if (!token) return;
    setLoading(true);
    try {
      // Load Profile
      const profRes = await fetch('/api/cottage/profile', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (profRes.ok) {
        const profData = await profRes.json();
        setProfile(profData);
      }

      // Load Proposals
      const propRes = await fetch('/api/cottage/proposals', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (propRes.ok) {
        const propData = await propRes.json();
        setProposals(propData);
      }
    } catch (e) {
      console.error('Error loading cottage partner data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCottageData();
  }, [token]);

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!craftName || !craftPrice || !craftDesc) {
      setMsg({ type: 'error', text: 'All required craft fields must be completed.' });
      return;
    }

    setSubmitting(true);
    setMsg(null);
    try {
      const res = await fetch('/api/cottage/propose', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          name: craftName,
          category: craftCategory,
          price: Number(craftPrice),
          description: craftDesc,
          image: craftImage
        })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: '✦ Artisan craft proposal logged! Forwarded to Location Hub for approval. ✦' });
        setCraftName('');
        setCraftDesc('');
        loadCottageData();
      } else {
        setMsg({ type: 'error', text: data.message || 'Proposal logging failed.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Network connection failed.' });
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="text-center space-y-4">
          <Compass className="animate-spin-slow w-12 h-12 text-gold mx-auto" />
          <p className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest animate-pulse">Opening Cottage Hub...</p>
        </div>
      </div>
    );
  }

  if (!user || user.role !== 'cottage_partner') {
    return <Navigate to="/" />;
  }

  if (loading && !profile) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="text-center space-y-4">
          <Compass className="animate-spin-slow w-12 h-12 text-gold mx-auto" />
          <p className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest font-bold">Opening Cottage Hub...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in bg-[#FCFBF8] font-sans text-left text-gray-800">
      
      {/* Dynamic Profile Header Card */}
      <div className="bg-gradient-to-br from-[#1C0601] to-[#3B0E05] text-cream border-2 border-gold/45 rounded-3xl p-6 md:p-8 shadow-xl mb-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(201,148,58,0.1)_0%,transparent_60%)] pointer-events-none"></div>
        
        <div className="flex flex-col md:flex-row items-center gap-6 relative z-10 text-center md:text-left">
          <div className="w-20 h-20 rounded-full bg-maroon border-2 border-gold/60 flex items-center justify-center text-gold-pale text-2xl font-cinzel font-bold shadow-inner">
            {profile?.name ? profile.name.slice(0, 2).toUpperCase() : 'CP'}
          </div>
          <div>
            <h1 className="font-cinzel text-2xl font-bold text-gold uppercase tracking-wider">{profile?.name}</h1>
            <p className="text-xs text-gold-pale font-cinzel uppercase tracking-widest mt-1">Cottage Industry Partner • {profile?.location} Hub Proximity</p>
            <p className="text-xs text-cream/70 italic font-garamond mt-2 max-w-lg flex items-center gap-1">
              <MapPin size={12} className="text-gold shrink-0" /> village Unit: {profile?.address}
            </p>
          </div>
        </div>

        <div className="flex gap-4 relative z-10">
          <div className="bg-maroon/40 border border-gold/20 rounded-2xl p-4 text-center min-w-[120px]">
            <Award className="text-gold w-6 h-6 mx-auto mb-1" />
            <span className="text-[9px] uppercase tracking-wider text-cream/60 font-bold block">Craft Category</span>
            <span className="text-xs font-bold text-gold-pale font-cinzel mt-1 block">{profile?.category || 'Pure Crafts'}</span>
          </div>
          <div className="bg-maroon/40 border border-gold/20 rounded-2xl p-4 text-center min-w-[120px]">
            <Package className="text-gold w-6 h-6 mx-auto mb-1" />
            <span className="text-[9px] uppercase tracking-wider text-cream/60 font-bold block">Capacity</span>
            <span className="text-xs font-bold text-gold-pale font-cinzel mt-1 block">{profile?.capacity}</span>
          </div>
        </div>
      </div>

      {/* Tab Selectors */}
      <div className="flex border-b border-gold/30 mb-8 max-w-md mx-auto uppercase tracking-wider text-[10px] sm:text-xs font-bold font-cinzel">
        <button
          onClick={() => setActiveTab('profile')}
          className={`flex-1 py-3 text-center transition-all ${activeTab === 'profile' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
        >
          ✦ Artisan Hub Profile
        </button>
        <button
          onClick={() => setActiveTab('proposals')}
          className={`flex-1 py-3 text-center transition-all ${activeTab === 'proposals' ? 'text-maroon border-b-2 border-maroon' : 'text-gray-400 hover:text-maroon'}`}
        >
          ✦ Craft Proposals ({proposals.length})
        </button>
      </div>

      {/* Tab 1: Profile and Welfare Coordinates */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
          
          {/* Left panel: Info & Welfare cards */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-white border border-gold/30 p-6 md:p-8 rounded-3xl shadow-lg space-y-4">
              <h3 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-widest border-b pb-2 flex items-center gap-1.5">
                <Info size={16} className="text-gold" /> Fair-Trade Artisan Support
              </h3>
              <p className="text-xs text-gray-600 font-sans leading-relaxed">
                As a registered **Gurupadukam Kutir Udyog Partner**, your pure products are sourced directly from your household village units. We bypass all middlemen brokers to ensure that **100% of standard sales value (dakshina standard pricing)** is credited straight to your bank account, supporting rural women empowerment.
              </p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="bg-cream/10 border border-gold/15 p-4 rounded-2xl">
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold font-cinzel block">Logistic Delivery Partner</span>
                  <span className="text-xs font-bold text-gray-800 mt-1 block">Shiprocket Direct Pickup</span>
                </div>
                <div className="bg-cream/10 border border-gold/15 p-4 rounded-2xl">
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-bold font-cinzel block">Artisan Credit Line</span>
                  <span className="text-xs font-bold text-emerald-600 mt-1 block flex items-center gap-1">
                    <CheckCircle size={12} /> Active (0% Interest-free)
                  </span>
                </div>
              </div>
            </div>

            {/* Micro-loan Fair-Trade Certificate */}
            <div className="bg-[#FAF8F5] border-2 border-gold/30 rounded-3xl p-8 shadow-xl relative overflow-hidden font-sans border-double mt-6">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.01)_0%,transparent_80%)] pointer-events-none"></div>
              <div className="absolute top-4 left-4 right-4 bottom-4 border border-gold/15 rounded-2xl pointer-events-none"></div>
              
              <div className="text-center space-y-4 relative z-10 py-4">
                <span className="text-3xl block">🌿</span>
                <div>
                  <h3 className="font-cinzel text-md md:text-lg font-bold text-maroon uppercase tracking-widest">
                    Artisan Fair-Trade Certificate
                  </h3>
                  <p className="text-[9px] text-gray-400 uppercase tracking-widest font-bold font-cinzel mt-0.5">Gurupadukam Kutir Udyog Fair-Trade Association</p>
                </div>
                
                <div className="border-t border-b border-gold/20 py-4 max-w-md mx-auto grid grid-cols-2 gap-4 text-xs font-sans text-gray-700">
                  <div className="space-y-1.5">
                    <p><strong>Member Name:</strong> <span className="font-cinzel text-[10px] font-semibold text-gray-900">{profile?.name}</span></p>
                    <p><strong>Proximity Hub:</strong> <span className="font-cinzel text-[10px] text-gray-900">{profile?.location}</span></p>
                  </div>
                  <div className="space-y-1.5">
                    <p><strong>Micro-Credit Cover:</strong> <span className="font-bold text-indigo-600">₹20,000</span></p>
                    <p><strong>Cooperative Tier:</strong> <span className="font-cinzel text-[10px] text-gray-950 font-bold">Kalyani Tier</span></p>
                  </div>
                </div>

                <p className="text-[9px] text-gray-400 max-w-xs mx-auto italic font-garamond leading-relaxed">
                  "Encouraging remote household women to sustain traditional livelihoods. Backed securely by fair-trade artisan cooperative reserves."
                </p>
              </div>
            </div>
          </div>

          {/* Right panel: Propose Craft Form */}
          <div className="lg:col-span-5 bg-maroon-dk text-cream border-2 border-gold/45 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full pointer-events-none"></div>
            
            <h3 className="font-cinzel text-lg text-gold font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-gold/15 pb-2">
              <PlusCircle size={18} /> Propose New Craft
            </h3>

            {msg && (
              <div className={`p-3 rounded-lg border text-xs font-semibold tracking-wide mb-4 ${
                msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
              }`}>
                {msg.text}
              </div>
            )}

            <form onSubmit={handleSubmitProposal} className="space-y-4">
              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Craft Product Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Handmade Pure Vetiver Agarbatti"
                  value={craftName}
                  onChange={(e) => setCraftName(e.target.value)}
                  className="bg-maroon border border-gold/25 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-sans"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Standard Selling Price (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="Enter Rupees price (e.g. 150)"
                  value={craftPrice}
                  onChange={(e) => setCraftPrice(e.target.value)}
                  className="bg-maroon border border-gold/25 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Craft Description</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Describe your craft, materials used, and traditional process..."
                  value={craftDesc}
                  onChange={(e) => setCraftDesc(e.target.value)}
                  className="bg-maroon border border-gold/25 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-garamond"
                />
              </div>

              <div className="flex flex-col">
                <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Craft Photo URL (Unsplash)</label>
                <input
                  type="text"
                  required
                  value={craftImage}
                  onChange={(e) => setCraftImage(e.target.value)}
                  className="bg-maroon border border-gold/25 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 hover:shadow-lg transition-all flex items-center justify-center gap-1.5 rounded-lg disabled:opacity-50"
              >
                {submitting ? 'Submitting Craft...' : 'Submit to Admin Queue'} <ArrowRight size={12} />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Tab 2: Craft Proposals Queue */}
      {activeTab === 'proposals' && (
        <div className="space-y-6 animate-fade-in text-left">
          <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20">
            <h3 className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
              Artisan Craft Proposals History
            </h3>
          </div>

          {proposals.length === 0 ? (
            <div className="text-center py-16 bg-white border border-gold/15 rounded-3xl italic text-gray-400 font-garamond">
              You have not proposed any crafts yet. Propose your first handcrafted item on the left panel!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {proposals.map((prop) => {
                let detailsObj: any = {};
                try {
                  detailsObj = JSON.parse(prop.details);
                } catch(e) {
                  detailsObj = { name: prop.details };
                }
                return (
                  <div key={prop.id} className="bg-white border border-gold/20 rounded-3xl p-6 shadow-md hover:shadow-lg transition-all flex gap-4 items-center justify-between">
                    <div className="flex items-center gap-4">
                      <img src={detailsObj.image || "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&q=80&w=150"} alt={detailsObj.name} className="w-16 h-16 rounded-xl object-cover border border-gold/25" />
                      <div>
                        <span className="font-cinzel font-bold text-maroon text-sm block">{detailsObj.name}</span>
                        <span className="text-[10px] text-gray-400 block font-cinzel mt-0.5">Category: {detailsObj.category}</span>
                        <span className="text-xs font-mono font-bold text-gray-700 block mt-1">Target Price: ₹{detailsObj.price}</span>
                      </div>
                    </div>

                    <div className="text-right flex flex-col items-end gap-2">
                      <span className={`px-2.5 py-0.5 rounded text-[8px] uppercase tracking-wider font-bold border font-cinzel ${
                        prop.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' :
                        prop.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                        'bg-yellow-50 text-yellow-700 border-yellow-200'
                      }`}>
                        {prop.status}
                      </span>
                      <span className="text-[9px] text-gray-400 font-mono block">Ref: {prop.id}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

    </div>
  );
};
