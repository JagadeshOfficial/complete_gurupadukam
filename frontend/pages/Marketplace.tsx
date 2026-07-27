// pages/Marketplace.tsx
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Star, ShoppingCart, Globe, Search, MapPin, Compass, Clock, Percent, Upload, ShieldCheck, FileText, CheckCircle2, X } from 'lucide-react';

interface Store {
  id: string;
  name: string;
  rating: string;
  tags: string[];
  distance: string;
  deliveryTime: string;
  image: string;
  sponsored: boolean;
  offers: string[];
  hub: 'ALL' | 'HYDERABAD' | 'BENGALURU' | 'CHENNAI' | 'KHAMMAM';
  category: 'all' | 'flowers' | 'idols' | 'oils' | 'copper';
}

const STORES_DATA: Store[] = [
  {
    id: 'store-1',
    name: 'Shri Krishna Samagri Hub',
    rating: '4.8',
    tags: ['Fresh Flowers', 'Custom Havan Packs'],
    distance: '2.4 km',
    deliveryTime: '25-30 mins',
    image: 'https://images.unsplash.com/photo-1609137144813-98285514f08e?q=80&w=600',
    sponsored: true,
    offers: ['FLAT ₹50 OFF', 'FREE DELIVERY'],
    hub: 'BENGALURU',
    category: 'flowers'
  },
  {
    id: 'store-2',
    name: 'Sri Srinivasa Samagri Stores',
    rating: '4.9',
    tags: ['All Puja Kits', 'Auspicious Accessories'],
    distance: '1.8 km',
    deliveryTime: '15-20 mins',
    image: 'https://images.unsplash.com/photo-1596436889106-be35e843f974?q=80&w=600',
    sponsored: false,
    offers: ['FLAT 20% OFF'],
    hub: 'HYDERABAD',
    category: 'all'
  },
  {
    id: 'store-3',
    name: 'Kanchi Divine Idols & Vigrahas',
    rating: '5.0',
    tags: ['Idols & Vigrahas', 'Pure Panchadhatu'],
    distance: '4.2 km',
    deliveryTime: '45-50 mins',
    image: 'https://images.unsplash.com/photo-1608976478546-d8f99e3a6a9d?q=80&w=600',
    sponsored: true,
    offers: ['FREE RITUAL GUIDE'],
    hub: 'CHENNAI',
    category: 'idols'
  },
  {
    id: 'store-4',
    name: 'Khammam Vedic Oils Depot',
    rating: '4.6',
    tags: ['Traditional Oils', 'Pure Desi Ghee'],
    distance: '0.9 km',
    deliveryTime: '10-15 mins',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=600',
    sponsored: false,
    offers: ['BUY 1 GET 1 FREE'],
    hub: 'KHAMMAM',
    category: 'oils'
  },
  {
    id: 'store-5',
    name: 'Tirupati Copper Copperware',
    rating: '4.7',
    tags: ['Copper Copperware', 'Brass Lamps'],
    distance: '3.5 km',
    deliveryTime: '30-35 mins',
    image: 'https://images.unsplash.com/photo-1608976478546-d8f99e3a6a9d?q=80&w=600',
    sponsored: false,
    offers: ['FLAT ₹100 OFF'],
    hub: 'BENGALURU',
    category: 'copper'
  }
];

export const Marketplace: React.FC = () => {
  const { language, t, user } = useAppContext();
  const [selectedHub, setSelectedHub] = useState<'ALL' | 'HYDERABAD' | 'BENGALURU' | 'CHENNAI' | 'KHAMMAM'>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'flowers' | 'idols' | 'oils' | 'copper'>('all');

  // Typed Samagri List Quotation State
  const [samagriText, setSamagriText] = useState(`Turmeric (Pasupu) - 250g
Kumkum (Sindoor) - 100g
Fresh Tulasi & Lotus Flowers
Coconuts (Kobbari Kaayalu) - 5 Nos
Pure Cow Ghee - 500ml`);
  
  const [quotationCalculated, setQuotationCalculated] = useState(false);
  const [itemizedTotal, setItemizedTotal] = useState(850);
  const [platformFee, setPlatformFee] = useState(42.50); // 5%
  const [grandTotal, setGrandTotal] = useState(892.50);

  // Razorpay Regulations Modal State
  const [showRazorpayModal, setShowRazorpayModal] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const handleCalculateQuotation = () => {
    const lines = samagriText.split('\n').filter(l => l.trim().length > 0);
    const calculatedSubtotal = Math.max(350, lines.length * 170);
    const fee = calculatedSubtotal * 0.05; // 5% platform convenience fee
    setItemizedTotal(calculatedSubtotal);
    setPlatformFee(fee);
    setGrandTotal(calculatedSubtotal + fee);
    setQuotationCalculated(true);
  };

  const handleLaunchRazorpay = () => {
    if (!acceptedTerms) {
      alert('Please check and accept Sri GuruPaduka.com Transaction Regulations first.');
      return;
    }
    setShowRazorpayModal(false);

    // Initialize Razorpay SDK Payment Popup
    const options = {
      key: 'rzp_test_mock_key',
      amount: Math.round(grandTotal * 100),
      currency: 'INR',
      name: 'gurupaduka.com',
      description: 'Sacred Samagri Store Checkout (5% Platform Convenience Fee)',
      image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIT_kjIEY8bJZh9BF-K8_goeeqqTFTGQJGNU3KRNie2g&s',
      handler: function (response: any) {
        alert(`✓ Razorpay Payment Successful! Payment ID: ${response.razorpay_payment_id || 'pay_test_9921'}. Store dispatch initiated!`);
      },
      prefill: {
        name: user?.name || 'Devotee',
        email: user?.email || 'devotee@gurupaduka.com',
        contact: user?.phone || '+91 9949730175'
      },
      theme: {
        color: '#5C0A20'
      }
    };

    if ((window as any).Razorpay) {
      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } else {
      alert(`✓ Razorpay Checkout Initialized! Total Payable: ₹${grandTotal.toFixed(2)} (Subtotal: ₹${itemizedTotal} + 5% Platform Fee: ₹${platformFee.toFixed(2)}). Receipt sent to ${user?.email || 'your email'}.`);
    }
  };

  const filteredStores = STORES_DATA.filter(store => {
    if (selectedHub !== 'ALL' && store.hub !== selectedHub) return false;
    if (selectedCategory !== 'all' && store.category !== selectedCategory) return false;
    return true;
  });

  return (
    <div className="bg-[#FAF4EE] min-h-screen text-[#1F1815] font-sans pb-16 pt-28 text-left">
      
      {/* Header Banner */}
      <div className="bg-white border-b border-[#E8DCC4] py-10 mb-8">
        <div className="max-w-[1200px] mx-auto px-6 text-center space-y-3">
          <h1 className="font-cinzel text-3xl sm:text-4xl font-extrabold text-[#5C0A20] tracking-wider uppercase">
            Pooja Stores & Samagri Hubs
          </h1>
          <p className="font-garamond text-base text-[#1F1815]/75 max-w-3xl mx-auto italic leading-relaxed">
            "Source premium, verified Vedic items, pure brassware, fresh ritual flowers, and complete samagri bundles delivered cleanly to your home or temple venue."
          </p>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-6 space-y-8">
        
        {/* 1. Typed Samagri List Upload & Instant 5% Platform Quotation Box */}
        <div className="bg-white border-2 border-[#C9943A]/40 rounded-3xl p-6 sm:p-8 shadow-md space-y-6 text-left">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E8DCC4] pb-4">
            <div>
              <span className="bg-[#FAF6F0] text-[#5C0A20] text-[10px] font-mono font-bold uppercase tracking-widest px-3 py-1 rounded-full border border-[#C9943A]/30 inline-block mb-1">
                INSTANT SOURCED SAMAGRI QUOTATION
              </span>
              <h2 className="font-cinzel text-xl font-bold text-[#5C0A20]">Upload / Paste Samagri List for Instant Store Quotation</h2>
              <p className="text-xs text-[#1F1815]/70">Paste your priest's typed list. We calculate store item prices with a transparent 5% platform fee.</p>
            </div>

            <div className="flex items-center gap-2 bg-emerald-50 border border-emerald-300 px-4 py-2 rounded-xl text-xs text-emerald-900 font-bold">
              <ShieldCheck size={18} className="text-emerald-600 shrink-0" />
              <span>Direct Acharya Dakshina • 5% Platform Fee at Checkout</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs">
            <div className="md:col-span-2 space-y-3">
              {/* Store Selector Dropdown */}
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

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-[#5C0A20] uppercase font-mono font-bold block">
                    📄 Paste / Type Samagri Checklist Items
                  </label>
                  <span className="text-[10px] font-mono text-emerald-700 font-bold">✓ Itemized Auto Parse</span>
                </div>
                <textarea
                  rows={4}
                  value={samagriText}
                  onChange={(e) => setSamagriText(e.target.value)}
                  className="w-full bg-[#FAF6F0] border border-[#E8DCC4] rounded-2xl p-3.5 text-xs text-[#1F1815] outline-none font-mono focus:border-[#C9943A]"
                />
              </div>

              <button
                onClick={handleCalculateQuotation}
                className="bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-xs px-6 py-3 rounded-xl shadow cursor-pointer uppercase tracking-wider flex items-center gap-2"
              >
                <FileText size={15} /> Calculate Instant Store Quotation
              </button>
            </div>

            <div className="bg-[#FAF6F0] border border-[#C9943A]/30 rounded-2xl p-5 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] text-[#5C0A20] uppercase font-mono font-bold block border-b border-[#C9943A]/20 pb-1">
                  Estimated Sourced Store Copy
                </span>
                
                {quotationCalculated ? (
                  <div className="space-y-2 mt-3 font-mono text-xs text-[#1F1815]">
                    <div className="flex justify-between">
                      <span>Sourced Items Total:</span>
                      <span>₹{itemizedTotal.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-[#5C0A20]">
                      <span>Platform Fee (5%):</span>
                      <span>₹{platformFee.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-emerald-800 font-bold border-t border-dashed border-[#C9943A]/40 pt-2 text-sm">
                      <span>Total Checkout:</span>
                      <span>₹{grandTotal.toFixed(2)}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-[#1F1815]/60 italic mt-3 font-garamond">
                    Click "Calculate Instant Store Quotation" to generate your itemized store quotation copy.
                  </p>
                )}
              </div>

              {quotationCalculated && (
                <button
                  onClick={() => setShowRazorpayModal(true)}
                  className="w-full bg-[#C9943A] hover:bg-[#E8C27A] text-[#380311] font-cinzel font-bold text-xs py-3.5 rounded-xl shadow-lg hover:scale-105 transition-all cursor-pointer uppercase tracking-wider"
                >
                  Pay ₹{grandTotal.toFixed(2)} via Razorpay ✦
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 2. Filters Toolbar */}
        <div className="bg-white border border-[#E8DCC4] rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          
          {/* Location Hub Row */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
            <span className="text-xs font-bold text-[#5C0A20] uppercase tracking-widest shrink-0">
              Filter by Location Hub:
            </span>
            <div className="flex flex-wrap gap-2">
              {(['ALL', 'HYDERABAD', 'BENGALURU', 'CHENNAI', 'KHAMMAM'] as const).map((hub) => (
                <button
                  key={hub}
                  onClick={() => setSelectedHub(hub)}
                  className={`px-4 py-2 text-xs font-bold tracking-wider uppercase border transition-all rounded-xl cursor-pointer ${
                    selectedHub === hub 
                      ? 'bg-[#5C0A20] text-white border-[#5C0A20]' 
                      : 'bg-[#FAF6F0] text-[#5C0A20] border-[#E8DCC4] hover:bg-[#E8DCC4]/20'
                  }`}
                >
                  {hub}
                </button>
              ))}
            </div>
          </div>

          {/* Category Slider Strip */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none text-[11px] font-bold">
            {[
              { key: 'all', label: 'All Kits' },
              { key: 'flowers', label: 'Fresh Flowers' },
              { key: 'idols', label: 'Idols & Vigrahas' },
              { key: 'oils', label: 'Oils & Camphor' },
              { key: 'copper', label: 'Copper Copperware' }
            ].map((cat) => (
              <button
                key={cat.key}
                onClick={() => setSelectedCategory(cat.key as any)}
                className={`px-4 py-2 border transition-all rounded-xl shrink-0 cursor-pointer ${
                  selectedCategory === cat.key 
                    ? 'bg-[#C9943A] text-[#380311] border-[#C9943A]' 
                    : 'bg-[#FAF6F0] text-[#5C0A20] border-[#E8DCC4] hover:bg-[#E8DCC4]/20'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Zomato-Style Store Marketplace Listings */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
          {filteredStores.map((store) => (
            <div 
              key={store.id} 
              className="bg-white border border-[#E8DCC4] rounded-3xl overflow-hidden p-3 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              
              {/* Cover Photo */}
              <div className="relative h-48 w-full rounded-2xl overflow-hidden bg-gray-50 shrink-0 shadow-inner">
                <img 
                  src={store.image} 
                  alt={store.name} 
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />

                {store.sponsored && (
                  <span className="absolute top-3 left-3 bg-black/60 text-white text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded">
                    Promoted
                  </span>
                )}
                
                {store.offers.length > 0 && (
                  <div className="absolute bottom-3 left-3 bg-[#5C0A20] text-white text-xs font-bold px-3 py-1 rounded-lg flex items-center gap-1 shadow-md">
                    <Percent size={12} /> {store.offers[0]}
                  </div>
                )}

                <div className="absolute top-3 right-3 bg-emerald-600 text-white text-xs font-extrabold px-2.5 py-1 rounded-lg shadow flex items-center gap-0.5">
                  {store.rating} <Star size={12} className="fill-white" />
                </div>
              </div>

              {/* Meta info */}
              <div className="p-3 text-left space-y-2 flex-1">
                <h4 className="text-[16px] font-bold text-[#1F1815] hover:text-[#5C0A20] transition-colors leading-snug">
                  {store.name}
                </h4>
                
                <p className="text-[12px] text-[#1F1815]/60 font-semibold truncate">
                  {store.tags.join(' • ')}
                </p>

                <div className="flex items-center justify-between text-xs text-[#1F1815]/75 font-medium border-t border-[#E8DCC4]/50 pt-2.5">
                  <span className="flex items-center gap-1">
                    <Compass size={14} className="text-[#C9943A]" /> {store.distance}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-[#5C0A20]">
                    <Clock size={14} /> {store.deliveryTime}
                  </span>
                </div>
              </div>

              <div className="p-3 pt-0">
                <Link 
                  to={`/store/${store.id}`} 
                  className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-white text-xs font-cinzel font-bold py-2.5 rounded-xl text-center block shadow transition-colors"
                >
                  View Store & Order Menu
                </Link>
              </div>

            </div>
          ))}
        </div>

      </div>

      {/* --- RAZORPAY TRANSACTION REGULATIONS MODAL --- */}
      {showRazorpayModal && (
        <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border-2 border-[#C9943A] rounded-3xl max-w-md w-full p-6 text-left space-y-4 shadow-2xl animate-fade-in text-[#1F1815]">
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3">
              <h3 className="font-cinzel text-base font-bold text-[#5C0A20] uppercase">
                Sri GuruPaduka.com Terms & Razorpay Checkout
              </h3>
              <button onClick={() => setShowRazorpayModal(false)} className="text-gray-400 hover:text-black">
                <X size={20} />
              </button>
            </div>

            <div className="space-y-2 text-xs font-sans text-gray-700 bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DCC4]">
              <span className="font-cinzel font-bold text-[#5C0A20] block uppercase text-[10px]">✦ Sacred Transaction Regulations:</span>
              <p>• <strong>5% Platform Convenience Fee:</strong> Applied to store samagri orders to maintain real-time hub tracking and dispatch.</p>
              <p>• <strong>Direct Acharya Dakshina:</strong> Dakshina is handed directly to the Purohit on-site upon ritual completion.</p>
              <p>• <strong>100% Organic Purity Guarantee:</strong> Certified turmeric, kumkum, and pure cow ghee sourced directly from cooperative hubs.</p>
              <p>• <strong>Escrow & Refund Terms:</strong> Standard cancellations refunded within 48 hours to original payment method.</p>
            </div>

            <div className="flex items-start gap-2 pt-1 text-xs">
              <input
                type="checkbox"
                id="terms-check"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 rounded border-[#C9943A] text-[#5C0A20] focus:ring-[#5C0A20]"
              />
              <label htmlFor="terms-check" className="cursor-pointer text-[#1F1815]/90">
                I accept Sri GuruPaduka.com Transaction Regulations & Store Terms.
              </label>
            </div>

            <button
              onClick={handleLaunchRazorpay}
              className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs py-3.5 rounded-xl shadow-lg cursor-pointer uppercase tracking-wider"
            >
              Pay ₹{grandTotal.toFixed(2)} via Razorpay (UPI / Cards / NetBanking)
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
