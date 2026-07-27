import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Trash2, ArrowRight, ShieldCheck, MapPin, Phone, User as UserIcon, Mail, X } from 'lucide-react';
import { PaymentStamp } from '../components/PaymentStamp';
import { LOGO_URL } from '../constants';

export const Cart: React.FC = () => {
  const { t, cart, removeFromCart, submitOrder, createRazorpayOrder, user } = useAppContext();
  const navigate = useNavigate();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showStamp, setShowStamp] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [completedOrder, setCompletedOrder] = useState<any>(null);
  
  // UPI Modal State
  const [showUpiModal, setShowUpiModal] = useState(false);

  // Address Form State
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedSavedAddressId, setSelectedSavedAddressId] = useState<string>('');
  const [isEditingAddress, setIsEditingAddress] = useState(false);

  const getSavedAddresses = () => {
    if (!user?.location) return [];
    try {
      const parsed = JSON.parse(user.location);
      if (parsed.addresses && Array.isArray(parsed.addresses)) {
        return parsed.addresses;
      }
      if (parsed.address) {
        return [{ id: 'addr-default', street: parsed.address, city: '', state: '', pincode: '', isDefault: true }];
      }
    } catch (e) {}
    if (user.location && !user.location.startsWith('{') && !user.location.startsWith('[')) {
      return [{ id: 'addr-default', street: user.location, city: '', state: '', pincode: '', isDefault: true }];
    }
    return [];
  };

  const savedAddresses = getSavedAddresses();

  const handleSelectSavedAddress = (id: string) => {
    setSelectedSavedAddressId(id);
    if (id === 'new') {
      setStreet('');
      setCity('');
      setState('');
      setPincode('');
      setIsEditingAddress(true);
      return;
    }
    const matched = savedAddresses.find((a: any) => a.id === id);
    if (matched) {
      setStreet(matched.street || '');
      setCity(matched.city || '');
      setState(matched.state || '');
      setPincode(matched.pincode || '');
      setIsEditingAddress(false);
    }
  };

  React.useEffect(() => {
    if (user) {
      setPhone(user.phone || '');
      const defaultAddr = savedAddresses.find((a: any) => a.isDefault);
      if (defaultAddr) {
        setSelectedSavedAddressId(defaultAddr.id);
        setStreet(defaultAddr.street || '');
        setCity(defaultAddr.city || '');
        setState(defaultAddr.state || '');
        setPincode(defaultAddr.pincode || '');
        setIsEditingAddress(false);
      } else if (user.location) {
        try {
          const parsed = JSON.parse(user.location);
          if (parsed.street || parsed.addressLine || parsed.address) {
            setStreet(parsed.street || parsed.addressLine || parsed.address || '');
            setCity(parsed.city || '');
            setState(parsed.state || '');
            setPincode(parsed.pincode || parsed.pin_code || '');
            setIsEditingAddress(false);
            return;
          }
        } catch (e) {}
        setStreet(user.location);
        setIsEditingAddress(false);
      } else {
        setIsEditingAddress(true);
      }
    } else {
      setIsEditingAddress(true);
    }
  }, [user]);

  const handlePrefillAddress = () => {
    if (user && user.location) {
      try {
        const parsed = JSON.parse(user.location);
        if (parsed.street || parsed.addressLine || parsed.address) {
          setStreet(parsed.street || parsed.addressLine || parsed.address || '');
          setCity(parsed.city || '');
          setState(parsed.state || '');
          setPincode(parsed.pincode || parsed.pin_code || '');
          return;
        }
      } catch (e) {}
      setStreet(user.location);
    }
  };

  const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const isDiscountActive = localStorage.getItem('gp_booking_discount') === 'true';
  const discountAmount = isDiscountActive ? Math.round(total * 0.15) : 0;
  const cartValuation = total - discountAmount;

  const totalJars = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isFreeShipping = cartValuation >= 499;

  const [shippingFee, setShippingFee] = useState(0);
  const [grossWeight, setGrossWeight] = useState(0);
  const [activeSlabText, setActiveSlabText] = useState('Calculating...');
  const [additionalJarsAllowed, setAdditionalJarsAllowed] = useState(0);
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false);

  // Geolocation Coordinates State
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [isDetectingCoords, setIsDetectingCoords] = useState(false);
  const [coordsSuccessMsg, setCoordsSuccessMsg] = useState('');

  const handleDetectCoords = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser.");
      return;
    }
    setIsDetectingCoords(true);
    setCoordsSuccessMsg('');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setLatitude(latitude);
        setLongitude(longitude);
        setCoordsSuccessMsg('📍 GPS Location coordinates captured! Express Delivery rates calculated.');
        setIsDetectingCoords(false);
      },
      (err) => {
        console.error(err);
        alert("Unable to fetch location. Please ensure location permissions are enabled.");
        setIsDetectingCoords(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const hasLocation = !!((pincode && pincode.trim().length === 6) || (latitude !== null && longitude !== null) || (street && street.trim() !== ''));

  React.useEffect(() => {
    if (cart.length === 0) return;
    
    // Always compute total weight and slab optimizer local values
    const totalWeight = cart.reduce((sum, item) => sum + ((item.weightGrams || 500) * item.quantity), 0);
    setGrossWeight(totalWeight);
    
    const currentSlabLimit = Math.ceil(totalWeight / 500) * 500;
    const additionalJars = Math.floor((currentSlabLimit - totalWeight) / 200);
    setAdditionalJarsAllowed(isFreeShipping ? 0 : additionalJars);

    if (isFreeShipping) {
      setShippingFee(0);
      setActiveSlabText('Free Shipping Unlocked!');
      setIsCalculatingShipping(false);
      return;
    }

    if (!hasLocation) {
      setShippingFee(0);
      setActiveSlabText('Enter address to calculate');
      setIsCalculatingShipping(false);
      return;
    }
    
    const calculateShipping = async () => {
      setIsCalculatingShipping(true);
      try {
        const response = await fetch('/api/shipping/calculate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            cartItems: cart, 
            pincode, 
            latitude, 
            longitude, 
            address: `${street}, ${city}, ${state}` 
          })
        });
        const data = await response.json();
        
        if (data.success) {
          setShippingFee(data.cost);
          setActiveSlabText(data.estimatedDelivery);
        }
      } catch (err) {
        console.error('Failed to fetch shipping rates:', err);
        // Fallback
        setShippingFee(39);
        setActiveSlabText('Standard Courier Delivery');
      } finally {
        setIsCalculatingShipping(false);
      }
    };

    calculateShipping();
  }, [cart, pincode, isFreeShipping, latitude, longitude, street, city, state, hasLocation]);

  const finalTotal = cartValuation + shippingFee;

  const handleCheckout = () => {
    if (!user) {
      navigate('/login', { state: { from: '/cart' } });
      return;
    }
    setIsCheckingOut(true);
  };

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const confirmCheckout = async () => {
    if (!street || !city || !state || !pincode || !phone) {
      alert('Please fill in complete shipping and contact details. 🙏');
      return;
    }

    setIsSubmitting(true);
    try {
      if (paymentMethod === 'UPI') {
        setShowUpiModal(true);
        return;
      }

      if (paymentMethod === 'Razorpay') {
        const isLoaded = await loadRazorpayScript();
        if (!isLoaded) {
          alert('Failed to load payment portal. Please check your connection.');
          return;
        }

        // Generate Order ID on backend using final discounted total
        const rzpOrder = await createRazorpayOrder(finalTotal);
        if (!rzpOrder) {
          alert('Server error generating payment. Please try again.');
          return;
        }

        const options = {
          key: rzpOrder.key,
          amount: rzpOrder.amount,
          currency: rzpOrder.currency,
          name: 'Guru Padukam Store',
          description: 'Sacred Pure Pooja Materials',
          image: LOGO_URL,
          order_id: rzpOrder.order_id,
          handler: async function (response: any) {
            setIsSubmitting(true);
            try {
              // Cryptographically verify and insert order
              const order = await submitOrder({
                customerName: user?.name || 'Devotee',
                customerEmail: user?.email || 'devotee@gurupadukam.com',
                customerPhone: phone,
                shippingAddress: { street, city, state, pin_code: pincode, latitude: latitude || undefined, longitude: longitude || undefined },
                paymentMethod: 'Razorpay',
                razorpayOrderId: response.razorpay_order_id,
                razorpayPaymentId: response.razorpay_payment_id,
                razorpaySignature: response.razorpay_signature,
                total: finalTotal
              });
              if (order) {
                setCompletedOrder(order);
                setShowStamp(true);
              }
            } finally {
              setIsSubmitting(false);
            }
          },
          prefill: {
            name: user?.name || '',
            email: user?.email || '',
            contact: phone
          },
          theme: {
            color: '#5C0A20' // Maroon theme
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      } else {
        // Cash on Delivery
        const order = await submitOrder({
          customerName: user?.name || 'Devotee',
          customerEmail: user?.email || 'devotee@gurupadukam.com',
          customerPhone: phone,
          shippingAddress: { street, city, state, pin_code: pincode, latitude: latitude || undefined, longitude: longitude || undefined },
          paymentMethod: 'Cash on Delivery',
          total: finalTotal
        });
        if (order) {
          setCompletedOrder(order);
          setShowStamp(true);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const submitUpiOrder = async () => {
    setIsSubmitting(true);
    try {
      const order = await submitOrder({
        customerName: user?.name || 'Devotee',
        customerEmail: user?.email || 'devotee@gurupadukam.com',
        customerPhone: phone,
        shippingAddress: { street, city, state, pin_code: pincode, latitude: latitude || undefined, longitude: longitude || undefined },
        paymentMethod: 'Direct UPI (QR Code)',
        total: finalTotal,
        razorpayPaymentId: 'Direct UPI Transfer (Pending Vetting)'
      });
      if (order) {
        setCompletedOrder(order);
        setShowUpiModal(false);
        setShowStamp(true);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStampComplete = () => {
    if (completedOrder) {
      navigate('/invoice', { state: { order: completedOrder } });
    } else {
      navigate('/track-order');
    }
  };

  if (showStamp) {
    return <PaymentStamp onComplete={handleStampComplete} paymentMethod={paymentMethod} />;
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#FAF4EE] py-16 px-4 animate-fade-in text-center">
        <div className="w-20 h-20 bg-white border-2 border-[#C9943A]/40 rounded-full flex items-center justify-center text-4xl shadow-md mb-4 text-[#5C0A20]">
          🛒
        </div>
        <h2 className="font-cinzel text-2xl sm:text-3xl font-bold text-[#5C0A20] uppercase tracking-wider mb-2">
          Your Multi-Store Cart is Empty
        </h2>
        <p className="font-garamond text-sm text-gray-700 max-w-xl mx-auto italic mb-6 leading-relaxed">
          GuruPadukam aggregates your ritual requirements across multiple local stores (e.g. Sri Balaji Puja Bhandar, Shiva Flower Mart, Vinayaka Fruit Depot). Our smart logistics engine calculates inter-store distance, assigns a dedicated delivery partner to collect all items, and manages consolidated delivery for a single platform management fee of ₹29.
        </p>

        <div className="flex flex-wrap justify-center gap-3 mb-8 max-w-2xl">
          <div className="bg-white border border-[#C9943A]/30 px-3.5 py-2 rounded-xl text-left text-xs shadow-sm">
            <span className="font-bold text-[#5C0A20] block">📦 Sri Balaji Puja Bhandar</span>
            <span className="text-[10px] text-gray-500 font-mono">Organic Samagri Kits</span>
          </div>
          <div className="bg-white border border-[#C9943A]/30 px-3.5 py-2 rounded-xl text-left text-xs shadow-sm">
            <span className="font-bold text-[#5C0A20] block">🌸 Shiva Flower Mart</span>
            <span className="text-[10px] text-gray-500 font-mono">Fresh Garlands & Torans</span>
          </div>
          <div className="bg-white border border-[#C9943A]/30 px-3.5 py-2 rounded-xl text-left text-xs shadow-sm">
            <span className="font-bold text-[#5C0A20] block">🍎 Vinayaka Fruit Depot</span>
            <span className="text-[10px] text-gray-500 font-mono">Fresh Ritual Prasadam Fruits</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <Link to="/marketplace" className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] font-cinzel font-bold text-xs uppercase tracking-widest px-8 py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2">
            <span>Explore Sourced Marketplace Stores</span> <ArrowRight size={14} />
          </Link>
          <Link to="/vaidika-purohita-peetham" className="bg-white hover:bg-[#FAF6F0] border border-[#C9943A]/40 text-[#5C0A20] font-cinzel font-bold text-xs uppercase tracking-widest px-8 py-3.5 rounded-xl transition-all">
            Book Acharya First 🕉️
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="py-12 bg-cream min-h-screen animate-fade-in">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-gold/20 pb-4 mb-8">
          <div>
            <h1 className="font-cinzel text-3xl font-bold text-maroon uppercase tracking-wider">Multi-Store Sourced Cart</h1>
            <p className="text-xs font-garamond text-gray-600 italic">Add samagri, fresh flowers & Nadaswaram from multiple local stores into one consolidated cart with 5% platform fee transparency.</p>
          </div>
          <div className="bg-[#FAF6F0] border border-[#C9943A]/40 text-[#5C0A20] px-3.5 py-1.5 rounded-xl font-mono text-xs font-bold self-start sm:self-auto">
            🏬 Multi-Vendor Sourcing Active
          </div>
        </div>
        
        <div className="grid md:grid-cols-5 gap-8">
          {/* Cart Items List */}
          <div className="md:col-span-3 space-y-4">
            {!isCheckingOut ? (
              cart.map(item => (
                <div key={item.id} className="flex items-center gap-4 bg-white p-4 border border-gold/15 shadow-sm rounded-sm">
                  <img src={item.image} alt={item.name} className="w-24 h-24 object-cover bg-gray-50 border border-gray-100 rounded-sm" />
                  <div className="flex-grow">
                    <h3 className="font-cinzel font-bold text-maroon">{item.name}</h3>
                    <div className="text-sm text-gray-500 font-telugu mb-2">{item.nameTe}</div>
                    <div className="text-xs text-gray-500 mb-2">Qty: {item.quantity}</div>
                    <div className="font-cinzel font-bold text-lg">₹{item.price * item.quantity}</div>
                  </div>
                  <button onClick={() => removeFromCart(item.id)} className="text-red-400 hover:text-red-600 p-2 transition-colors">
                    <Trash2 size={20} />
                  </button>
                </div>
              ))
            ) : (
              /* Billing & Shipping Address Form */
              <div className="bg-white p-6 border border-gold/20 shadow-md rounded-sm space-y-4 animate-slide-up">
                <h3 className="font-cinzel text-lg font-bold text-maroon border-b border-gold/10 pb-2 flex items-center gap-2">
                  <MapPin size={18} className="text-gold" /> Shipping Address & Contact Details
                </h3>
                
                {!isEditingAddress && street && city && pincode ? (
                  /* Read-Only Shipping Address Preview */
                  <div className="space-y-4 animate-fade-in text-left">
                    <div className="bg-gold/[0.03] border border-gold/25 p-5 rounded-xl space-y-2 text-sm">
                      <div className="font-cinzel font-black text-maroon text-xs block uppercase tracking-widest border-b border-gold/10 pb-1.5 mb-1.5">
                        ✦ Shipping Coordinates
                      </div>
                      <div className="font-bold text-gray-800 text-sm">{user?.name || 'Devotee'}</div>
                      <div className="text-gray-700 leading-relaxed font-serif text-sm">
                        {street}, {city}, {state} - <span className="font-sans font-bold text-maroon">{pincode}</span>
                      </div>
                      <div className="text-gray-600 text-xs mt-2.5 border-t border-gold/10 pt-2 flex flex-col gap-1">
                        <span>📞 Phone: <span className="font-sans font-semibold text-gray-800">{phone || 'Not Specified'}</span></span>
                        <span>✉️ Email: <span className="font-semibold text-gray-800">{user?.email || 'Not Specified'}</span></span>
                      </div>
                    </div>
                    
                    {savedAddresses.length > 1 && (
                      <div className="flex flex-col gap-1.5 text-left">
                        <span className="text-[10px] uppercase font-bold text-gray-500 block">Switch saved shipping destination</span>
                        <select
                          value={selectedSavedAddressId}
                          onChange={(e) => handleSelectSavedAddress(e.target.value)}
                          className="block w-full px-3 py-2 border border-gold/30 text-xs text-gray-800 focus:outline-none focus:border-maroon bg-white rounded-lg cursor-pointer font-sans"
                        >
                          {savedAddresses.map((addr: any) => (
                            <option key={addr.id} value={addr.id}>
                              {addr.isDefault ? '⭐ [Default] ' : ''}{addr.street}, {addr.city} ({addr.pincode})
                            </option>
                          ))}
                          <option value="new">+ Enter New Address</option>
                        </select>
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsEditingAddress(true)}
                      className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-maroon text-maroon hover:bg-maroon hover:text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest transition-all rounded-lg active:scale-98 shadow-sm"
                    >
                      Modify / Edit Address Details ✎
                    </button>
                  </div>
                ) : (
                  /* Editable Input Form fields */
                  <div className="space-y-4 animate-fade-in text-left">
                    {savedAddresses.length > 0 && (
                      <div className="flex flex-col gap-1.5 pb-2 border-b border-gold/10 text-left">
                        <span className="text-[10px] uppercase font-bold text-gray-500 block">Select Saved Shipping Address</span>
                        <select
                          value={selectedSavedAddressId}
                          onChange={(e) => handleSelectSavedAddress(e.target.value)}
                          className="block w-full px-3 py-2.5 border border-gold/30 text-xs text-gray-800 focus:outline-none focus:border-maroon bg-white rounded-lg cursor-pointer font-sans"
                        >
                          {savedAddresses.map((addr: any) => (
                            <option key={addr.id} value={addr.id}>
                              {addr.isDefault ? '⭐ [Default] ' : ''}{addr.street}, {addr.city} ({addr.pincode})
                            </option>
                          ))}
                          <option value="new">+ Enter New Address</option>
                        </select>
                      </div>
                    )}
                    
                    {user?.location && (
                      <button
                        type="button"
                        onClick={handlePrefillAddress}
                        className="w-full flex items-center justify-center gap-2 py-2 border-2 border-dashed border-gold hover:bg-gold/10 text-maroon font-cinzel font-bold text-xs uppercase tracking-wider transition-all rounded-lg active:scale-98 shadow-sm"
                      >
                        <MapPin size={14} className="text-gold" /> {t('prefillBtn')}
                      </button>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="relative">
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Customer Name</span>
                        <div className="relative">
                          <UserIcon className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                          <input type="text" readOnly value={user?.name || ''} className="block w-full pl-10 pr-3 py-2 border border-gray-200 text-gray-900 bg-gray-50 sm:text-sm" />
                        </div>
                      </div>
                      <div className="relative">
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Customer Email</span>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                          <input type="email" readOnly value={user?.email || ''} className="block w-full pl-10 pr-3 py-2 border border-gray-200 text-gray-900 bg-gray-50 sm:text-sm" />
                        </div>
                      </div>
                    </div>

                    <div className="relative">
                      <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Contact Phone Number *</span>
                      <div className="relative">
                        <Phone className="absolute left-3 top-3 h-4.5 w-4.5 text-gray-400" />
                        <input 
                          type="tel" 
                          required 
                          value={phone} 
                          onChange={(e) => setPhone(e.target.value)} 
                          placeholder="Delivery contact number" 
                          className="block w-full pl-10 pr-3 py-2.5 border border-gray-200 text-gray-900 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20" 
                        />
                      </div>
                    </div>

                    <div className="relative">
                      <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Street Address / Landmark *</span>
                      <input 
                        type="text" 
                        required 
                        value={street} 
                        onChange={(e) => setStreet(e.target.value)} 
                        placeholder="Flat/House No, Building Name, Street Name" 
                        className="block w-full px-3 py-2.5 border border-gray-200 text-gray-900 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20" 
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">City *</span>
                        <input 
                          type="text" 
                          required 
                          value={city} 
                          onChange={(e) => setCity(e.target.value)} 
                          placeholder="City Name" 
                          className="block w-full px-3 py-2.5 border border-gray-200 text-gray-900 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20" 
                        />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">State *</span>
                        <input 
                          type="text" 
                          required 
                          value={state} 
                          onChange={(e) => setState(e.target.value)} 
                          placeholder="State Name" 
                          className="block w-full px-3 py-2.5 border border-gray-200 text-gray-900 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20" 
                        />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Pincode / Zip *</span>
                        <input 
                          type="text" 
                          required 
                          value={pincode} 
                          onChange={(e) => setPincode(e.target.value)} 
                          placeholder="6-digit Pincode" 
                          maxLength={6}
                          className="block w-full px-3 py-2.5 border border-gray-200 text-gray-900 focus:ring-maroon focus:border-maroon sm:text-sm bg-cream/20" 
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 pt-2 border-t border-gold/10 mt-2">
                      <button
                        type="button"
                        onClick={handleDetectCoords}
                        disabled={isDetectingCoords}
                        className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-gold hover:bg-gold/10 text-maroon font-cinzel font-bold text-xs uppercase tracking-wider transition-all rounded-lg active:scale-98 shadow-sm"
                      >
                        <MapPin size={14} className="text-gold" /> {isDetectingCoords ? 'Pinpointing GPS Coordinates...' : '📍 Share Current GPS Location for Express Delivery'}
                      </button>
                      {coordsSuccessMsg && (
                        <p className="text-[10px] text-green-700 font-bold text-center font-sans animate-fade-in">
                          {coordsSuccessMsg}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        if (!street || !city || !state || !pincode) {
                          alert("Please fill in all address fields (*).");
                          return;
                        }
                        setIsEditingAddress(false);
                      }}
                      className="w-full bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-lg shadow-sm mt-3"
                    >
                      ✓ Save & Confirm Address
                    </button>
                  </div>
                )}

                <button 
                  onClick={() => setIsCheckingOut(false)} 
                  className="text-xs uppercase tracking-widest font-cinzel font-bold text-maroon hover:text-gold transition-colors mt-4 block text-left"
                >
                  ← Back to Cart
                </button>
              </div>
            )}
          </div>

          {/* Checkout Totals Summary Card */}
          <div className="md:col-span-2 bg-white p-6 border border-gold/30 shadow-lg h-fit sticky top-24 rounded-sm">
            <h3 className="font-cinzel text-xl font-bold text-maroon mb-6 border-b border-gold/20 pb-2">Order Summary</h3>
            
            {/* Dynamic Shipping Slab & Free Shipping Nudge Box */}
            {totalJars > 0 && (
              <div className="mb-6 bg-cream/40 border border-gold/20 p-4 rounded-md space-y-3 shadow-inner">
                {/* Gross Weight Display */}
                <div className="flex justify-between items-center text-xs font-semibold text-maroon uppercase tracking-wider">
                  <span>📦 Package Weight:</span>
                  <span className="bg-gold-pale/35 px-2 py-0.5 rounded text-maroon border border-gold/25 font-mono">
                    {grossWeight >= 1000 ? `${(grossWeight / 1000).toFixed(2)} kg` : `${grossWeight}g`}
                  </span>
                </div>

                {/* Free Shipping Progress */}
                {isFreeShipping ? (
                  <div className="bg-green-50 border border-green-200 p-2.5 rounded text-[11px] text-green-800 font-medium flex items-center gap-2">
                    <span className="text-base">🎉</span>
                    <span><strong>Free Shipping Unlocked!</strong> Your order value is over ₹499.</span>
                  </div>
                ) : (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-medium text-maroon/80">
                      <span>Free Shipping Progress:</span>
                      <span>₹{cartValuation} / ₹499</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                      <div 
                        className="bg-maroon h-full transition-all duration-500" 
                        style={{ width: `${Math.min((cartValuation / 499) * 100, 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-[11px] text-gray-600 leading-normal">
                      Add <strong>₹{499 - cartValuation}</strong> more to unlock <strong>FREE SHIPPING</strong>!
                    </p>
                  </div>
                )}

                {/* Slab Optimizer Nudge */}
                {!isFreeShipping && additionalJarsAllowed > 0 && (
                  <div className="bg-gradient-to-r from-gold/15 to-gold-pale/30 border border-gold/35 p-3 rounded-lg text-[11px] text-maroon font-semibold leading-relaxed font-sans mt-2 shadow-sm">
                    <span className="font-cinzel font-bold text-gold uppercase tracking-wider block mb-1">💡 Shipping Saver Optimizer</span>
                    You are ordering {totalJars} item{totalJars > 1 ? 's' : ''} ({grossWeight}g total). You can add up to <strong className="text-maroon font-bold text-xs">{additionalJarsAllowed} more item{additionalJarsAllowed > 1 ? 's' : ''}</strong> without paying any extra shipping fees!
                  </div>
                )}
              </div>
            )}

            <div className="space-y-3 text-sm mb-6">
              <div className="flex justify-between text-gray-600"><span>Subtotal</span><span>₹{total}</span></div>
              {isDiscountActive && (
                <div className="flex justify-between text-gold font-bold">
                  <span>15% Vedic Puja Discount</span>
                  <span>-₹{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Multi-Store Logistics (Distance Route)</span>
                {isFreeShipping ? (
                  <span className="text-green-600 font-bold">Included Free</span>
                ) : hasLocation ? (
                  <span className="text-gray-900 font-medium">₹{shippingFee}</span>
                ) : (
                  <span className="text-gray-400 italic">Calculated at checkout</span>
                )}
              </div>
              {((hasLocation && shippingFee > 0) || !isFreeShipping) && (
                <div className="text-[10px] text-gray-500 text-right -mt-2.5 border-b border-gray-50 pb-2">
                  ({activeSlabText})
                </div>
              )}

              <div className="flex justify-between text-gray-700 text-xs border-t border-dashed border-gray-200 pt-2 pb-1">
                <span className="font-semibold">Multi-Store Management Platform Fee</span>
                <span className="font-mono text-[#5C0A20] font-bold">₹29 + GST (₹34.22)</span>
              </div>

              <div className="border-t border-gray-200 pt-3 flex justify-between font-cinzel font-bold text-xl text-maroon">
                <span>Total</span><span>₹{finalTotal + 34}</span>
              </div>
            </div>

            {isDiscountActive && (
              <div className="bg-gold-pale/15 border border-gold/30 text-maroon text-[11px] p-3 rounded-sm mb-4 font-cinzel leading-relaxed uppercase tracking-wider text-center font-bold">
                ✦ 15% Booking Discount Applied ✦
              </div>
            )}

            {!isCheckingOut ? (
              <button onClick={handleCheckout} className="w-full bg-maroon text-gold-pale font-cinzel font-bold uppercase tracking-widest py-3.5 hover:bg-maroon-md transition-colors flex items-center justify-center gap-2 rounded-sm shadow-md">
                Proceed to Checkout <ArrowRight size={16} />
              </button>
            ) : (
              <div className="animate-fade-in border-t border-gold/20 pt-4">
                <h4 className="font-cinzel text-xs font-bold mb-3 text-gray-500 uppercase tracking-widest">Select Payment Method</h4>
                
                <div className="space-y-2 mb-6">
                  <label className={`flex items-center gap-2.5 p-3 border cursor-pointer transition-all rounded-sm ${paymentMethod === 'UPI' ? 'border-maroon bg-cream/15' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <input 
                      type="radio" 
                      name="payment" 
                      value="UPI" 
                      checked={paymentMethod === 'UPI'} 
                      onChange={(e) => setPaymentMethod(e.target.value)} 
                      className="text-maroon focus:ring-maroon h-4 w-4" 
                    />
                    <div className="flex-1">
                      <span className="text-xs font-cinzel font-bold text-gray-800 block">✦ Direct UPI Scan & Pay (Zero Fees)</span>
                      <span className="text-[10px] text-green-700 font-bold">Instant Setup • No KYC Required</span>
                    </div>
                  </label>
                  
                  <label className={`flex items-center gap-2.5 p-3 border cursor-pointer transition-all rounded-sm ${paymentMethod === 'Razorpay' ? 'border-maroon bg-cream/15' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <input 
                      type="radio" 
                      name="payment" 
                      value="Razorpay" 
                      checked={paymentMethod === 'Razorpay'} 
                      onChange={(e) => setPaymentMethod(e.target.value)} 
                      className="text-maroon focus:ring-maroon h-4 w-4" 
                    />
                    <span className="text-xs font-cinzel font-bold text-gray-700">🔒 Razorpay Secured Pay (Cards, Netbanking)</span>
                  </label>
                  
                  <label className={`flex flex-col gap-1 p-3 border cursor-pointer transition-all rounded-sm ${paymentMethod === 'COD' ? 'border-maroon bg-cream/15' : 'border-gray-200 hover:bg-gray-50'}`}>
                    <div className="flex items-center gap-2.5">
                      <input 
                        type="radio" 
                        name="payment" 
                        value="COD" 
                        checked={paymentMethod === 'COD'} 
                        onChange={(e) => setPaymentMethod(e.target.value)} 
                        className="text-maroon focus:ring-maroon h-4 w-4" 
                      />
                      <span className="text-xs font-cinzel font-bold text-gray-700">📦 Cash on Delivery (COD)</span>
                    </div>
                    {city.toLowerCase().includes('hyderabad') && (
                      <span className="text-[10px] text-green-700 font-bold ml-6 bg-green-50 px-2 py-0.5 rounded w-fit">
                        ✨ Hyderabad Special: Delivery within 24 Hours!
                      </span>
                    )}
                  </label>
                </div>
                
                <button 
                  onClick={confirmCheckout} 
                  disabled={isSubmitting}
                  className="w-full bg-green-700 text-white font-cinzel font-bold uppercase tracking-widest py-3.5 hover:bg-green-800 transition-colors flex items-center justify-center gap-2 shadow-lg rounded-sm text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                      Processing Sacred Order...
                    </span>
                  ) : (
                    <>
                      <ShieldCheck size={18} /> Confirm & Pay ₹{finalTotal}
                    </>
                  )}
                </button>
                
                <div className="mt-4 border-t border-dashed border-gray-200 pt-4 text-center">
                  <p className="text-[10px] text-gray-500 font-sans mb-2">Want to inquire about custom shipping rates or local hand delivery?</p>
                  <a
                    href={`https://api.whatsapp.com/send?phone=919949730175&text=${encodeURIComponent(`Hello Gurupadukam Team! I'm checking out items from my cart and want to inquire about custom shipping rates for my address: ${street || ''}, ${city || ''}, ${state || ''} (Pincode: ${pincode || ''}).`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-cinzel font-bold uppercase tracking-wider text-green-600 hover:text-green-800 transition-colors"
                  >
                    💬 Inquire Shipping via WhatsApp
                  </a>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showUpiModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 animate-fade-in font-sans text-left">
          <div className="bg-[#FCFBF8] border border-gold rounded-xl p-8 max-w-md w-full relative shadow-2xl text-center">
            <button onClick={() => { setShowUpiModal(false); }} className="absolute top-4 right-4 text-gray-400 hover:text-maroon">
              <X size={20} />
            </button>
            <h2 className="font-cinzel text-xl font-bold text-maroon mb-2 uppercase tracking-wide">Complete Payment</h2>
            <p className="text-[10px] text-gray-400 mb-6 font-sans">Scan the QR code using Google Pay, PhonePe, or Paytm to complete the transfer.</p>
            
            <div className="bg-white border border-gold/25 p-4 rounded-xl flex flex-col items-center justify-center mb-6 shadow-sm">
              <img 
                src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(`upi://pay?pa=9494446479@ptyes&pn=VOOTLA GOKUL PRABHU&am=${finalTotal}&cu=INR`)}`} 
                alt="UPI QR Code" 
                className="w-44 h-44 mix-blend-multiply" 
              />
              <p className="mt-4 text-2xl font-extrabold font-mono text-maroon">₹{finalTotal}</p>
              <p className="text-[10px] text-gold font-bold font-sans mt-0.5">UPI ID: 9494446479@ptyes</p>
            </div>

            <div className="mb-6 text-left space-y-2 text-xs bg-gold/10 border border-gold/30 p-4 rounded-lg font-sans">
              <p className="font-bold text-maroon font-cinzel text-[10px] uppercase tracking-wider">✦ Direct UPI Payment Details</p>
              <p className="text-[10px] text-gray-700 leading-relaxed font-medium">
                Please scan the QR code and pay the exact order amount. Once you transfer the funds, click the button below to place your order. Our team will verify the payment directly with our bank ledger and confirm your order shortly.
              </p>
            </div>

            <button onClick={submitUpiOrder} className="w-full bg-green-700 text-white font-cinzel font-bold uppercase tracking-widest py-3 hover:bg-green-800 transition-colors shadow-md rounded-lg text-xs tracking-widest">
              Confirm Payment & Submit Order ✦
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
