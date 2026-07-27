import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { ShoppingCart, Eye, Plus, Minus, ArrowRight, X, Star, Lock, ShieldCheck } from 'lucide-react';
import { LOGO_URL } from '../constants';
import { Link } from 'react-router-dom';

export const Products: React.FC = () => {
  const { products, productsLoading, addToCart, cart, token, user, t, language } = useAppContext();
  const [filter, setFilter] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [qty, setQty] = useState(1);

  // Recommendations state
  const [showUpsellModal, setShowUpsellModal] = useState(false);
  const [justAddedProduct, setJustAddedProduct] = useState<any>(null);

  // Vedic AI Shopping Guide Assistant States
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [selectedNakshatra, setSelectedNakshatra] = useState('');
  const [selectedCeremony, setSelectedCeremony] = useState('');

  // Review & Sensory states
  const [modalTab, setModalTab] = useState<'details' | 'sensory' | 'reviews'>('details');
  const [reviews, setReviews] = useState<any[]>([]);
  const [verifiedBuyer, setVerifiedBuyer] = useState(false);
  const [loadingReviews, setLoadingReviews] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!selectedProduct) {
      setReviews([]);
      setVerifiedBuyer(false);
      setReviewText('');
      setReviewRating(5);
      setModalTab('details');
      return;
    }

    const fetchReviewsAndEligibility = async () => {
      setLoadingReviews(true);
      try {
        const revRes = await fetch(`/api/products/${selectedProduct.id}/reviews`);
        if (revRes.ok) {
          const revData = await revRes.json();
          setReviews(revData);
        }

        if (token) {
          const elRes = await fetch(`/api/products/${selectedProduct.id}/verify-purchase`, {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          if (elRes.ok) {
            const elData = await elRes.json();
            setVerifiedBuyer(elData.verifiedBuyer);
          }
        }
      } catch (e) {
        console.error("Error loading reviews", e);
      } finally {
        setLoadingReviews(false);
      }
    };

    fetchReviewsAndEligibility();
  }, [selectedProduct, token]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewText.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(`/api/products/${selectedProduct.id}/reviews`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rating: reviewRating, reviewText })
      });
      if (res.ok) {
        alert("✦ Review posted successfully! Thank you for your feedback. ✦");
        setReviewText('');
        // Refresh reviews
        const revRes = await fetch(`/api/products/${selectedProduct.id}/reviews`);
        if (revRes.ok) {
          const revData = await revRes.json();
          setReviews(revData);
        }
      } else {
        const data = await res.json();
        alert(`Error: ${data.message || 'Failed to submit review.'}`);
      }
    } catch (err) {
      alert("Network error. Please try again.");
    } finally {
      setSubmittingReview(false);
    }
  };

  const filteredProducts = filter === 'all' ? products : products.filter(p => p.category === filter);

  const animateFlyToCart = (startImgUrl: string) => {
    try {
      const cards = document.querySelectorAll(`img`);
      let sourceImg: HTMLImageElement | null = null;
      
      for (let i = 0; i < cards.length; i++) {
        if (cards[i].src === startImgUrl) {
          sourceImg = cards[i] as HTMLImageElement;
          break;
        }
      }

      if (!sourceImg) {
        for (let i = 0; i < cards.length; i++) {
          if (cards[i].src.includes(startImgUrl.split('/').pop() || '')) {
            sourceImg = cards[i] as HTMLImageElement;
            break;
          }
        }
      }

      const cartBtn = document.getElementById('navbar-cart-btn');
      if (!sourceImg || !cartBtn) return;

      const sourceRect = sourceImg.getBoundingClientRect();
      const targetRect = cartBtn.getBoundingClientRect();

      // Create flying clone element
      const clone = document.createElement('img');
      clone.src = startImgUrl;
      clone.style.position = 'fixed';
      clone.style.left = `${sourceRect.left}px`;
      clone.style.top = `${sourceRect.top}px`;
      clone.style.width = `${sourceRect.width}px`;
      clone.style.height = `${sourceRect.height}px`;
      clone.style.zIndex = '9999';
      clone.style.borderRadius = '50%';
      clone.style.pointerEvents = 'none';
      clone.style.transition = 'all 0.8s cubic-bezier(0.25, 1, 0.5, 1)';
      clone.style.boxShadow = '0 0 25px rgba(201, 148, 58, 0.75)';
      clone.style.border = '2.5px solid #C9943A';

      document.body.appendChild(clone);

      // Force browser reflow to trigger initial state layout
      clone.getBoundingClientRect();

      // Fly to navbar cart icon coordinates
      clone.style.left = `${targetRect.left + 5}px`;
      clone.style.top = `${targetRect.top + 5}px`;
      clone.style.width = '24px';
      clone.style.height = '24px';
      clone.style.transform = 'rotate(720deg)';
      clone.style.opacity = '0.35';

      setTimeout(() => {
        // Impact pulse on navbar cart badge
        cartBtn.style.transform = 'scale(1.35)';
        cartBtn.style.transition = 'transform 0.15s ease-in-out';
        setTimeout(() => {
          cartBtn.style.transform = 'scale(1)';
        }, 150);
        clone.remove();
      }, 800);
    } catch (e) {
      console.warn("Fly animation failed", e);
    }
  };

  const handleAddToCart = (product: any, quantity: number) => {
    animateFlyToCart(product.image);
    addToCart(product, quantity);
    setSelectedProduct(null);
    setQty(1);
    
    // Trigger premium upsell recommendations after delay
    setTimeout(() => {
      setJustAddedProduct(product);
      setShowUpsellModal(true);
    }, 900);
  };

  const getProductCartQty = (productId: string) => {
    const item = cart.find(i => i.id === productId);
    return item ? item.quantity : 0;
  };

  // Get 2 upsell recommendations from other products in stock
  const getUpsellRecommendations = () => {
    if (!justAddedProduct) return [];
    return products
      .filter(p => p.id !== justAddedProduct.id && p.stock > 0)
      .slice(0, 2);
  };

  // Sensory Blueprint Sourcing & Tactile Data
  const getSensoryBlueprint = (productId: string) => {
    const blueprints: Record<string, {
      texture: string;
      aroma: string;
      purity: string;
      origin: string;
      gps: string;
      energy: string;
      texturePercent: number;
      aromaPercent: number;
    }> = {
      p1: {
        texture: "Stone-ground, double-sifted, ultra-fine velvet powder",
        aroma: "Deep, earthy turmeric with warm honeyed saffron top-notes",
        purity: "100% Pure, Chemical-free, Zero lead, Edible grade",
        origin: "Adilabad Women Agricultural Cooperative, Telangana",
        gps: "19.5018° N, 78.4037° E",
        energy: "Balances Ajna Chakra, purifies home entrance fields",
        texturePercent: 95,
        aromaPercent: 90
      },
      p2: {
        texture: "Micro-milled, satin-smooth red powder",
        aroma: "Earthy turmeric base with fresh notes of mountain lime juice",
        purity: "Edible-grade ingredients, lead-free, non-staining, 100% natural",
        origin: "Tribal Cooperatives, Mahabubnagar District, Telangana",
        gps: "16.7488° N, 77.9774° E",
        energy: "Stimulates Ajna Chakra, centers awareness, wards negative energy",
        texturePercent: 98,
        aromaPercent: 88
      },
      p3: {
        texture: "Creamy paste when mixed, satin powder consistency",
        aroma: "Intense, warm, balsamic, authentic Indian Sandalwood oil",
        purity: "100% pure sandalwood heartwood, zero synthetic fragrances",
        origin: "Govt Sourced Cooperatives, Karnataka/Telangana border",
        gps: "15.3173° N, 75.7139° E",
        energy: "Cools the forehead, pacifies pitta (irritability), provides mental clarity",
        texturePercent: 90,
        aromaPercent: 98
      },
      p4: {
        texture: "Soft, airy, light grey traditional ash",
        aroma: "Dry wood smoke, cow-dung homa base, clean campfire scent",
        purity: "Sourced from pure Homa fires using dried cow dung, ghee & herbs",
        origin: "Sri Gurupadukam Ashram Gau-Shala, Yadadri, Telangana",
        gps: "17.5878° N, 78.9482° E",
        energy: "Reminds of formless divinity, cools sinuses, centers nervous system",
        texturePercent: 85,
        aromaPercent: 92
      },
      p5: {
        texture: "Soft handspun natural cotton threads",
        aroma: "Clean cotton yarn, subtle ghee/turmeric scent from consecration",
        purity: "100% pure cotton, hand-spun by traditional loom weavers, 9 strands",
        origin: "Handloom Weavers Circle, Dubbak, Telangana",
        gps: "17.9351° N, 78.6792° E",
        energy: "Vedic vow connection, maintains spiritual posture alignment",
        texturePercent: 70,
        aromaPercent: 30
      },
      p6: {
        texture: "Curated bundle of fine powders, paste, and cotton threads",
        aroma: "Enveloping temple fragrance: Sandalwood, Lime, Earthy Homa & Camphor",
        purity: "100% pure collection, chemical-free and verified",
        origin: "Central Vedic Sourcing Hub, Hyderabad, Telangana",
        gps: "17.3850° N, 78.4867° E",
        energy: "Complete pancha-bhuta cleansing for altar and home space",
        texturePercent: 92,
        aromaPercent: 95
      }
    };
    return blueprints[productId] || {
      texture: "Premium natural grade, crafted by cooperative circles",
      aroma: "Authentic raw fragrance, free from synthetics",
      purity: "100% safe, pure ritual quality",
      origin: "Remote rural cooperative village circles",
      gps: "17.3850° N, 78.4867° E",
      energy: "Spiritual uplifting, centers mind during daily devotion",
      texturePercent: 80,
      aromaPercent: 80
    };
  };

  // Ceremony-based shopping helper advisor
  const getCeremonyRecommendations = (ceremony: string) => {
    switch(ceremony) {
      case 'house_warming':
        return {
          ids: ['p1', 'p2', 'p3', 'p4', 'p6'],
          text: language === 'te' 
            ? "గృహప్రవేశ కార్యక్రమానికి గుమ్మాల శుద్ధి కోసం పసుపు మరియు ప్రధాన పూజా మండపం కోసం సంపూర్ణ 5-in-1 పూజా కిట్ నిర్దేశించబడింది."
            : "Gruhapravesha requires purifying threshold fields with Pure Pasupu and altar setup using the 5-in-1 Combo Kit."
        };
      case 'laxmi_puja':
        return {
          ids: ['p2', 'p3', 'p6'],
          text: language === 'te'
            ? "లక్ష్మీ దేవి పూజకు సిరి సంపదలు సిద్ధించుటకు స్వచ్ఛమైన కుంకుమ పూజ (కుంకుమార్చన) మరియు గంధపు లేపనం శ్రేష్ఠమైనది."
            : "Lakshmi Puja emphasizes Kumkum-Archana. Sourced pure Kumkum and Gandham bring visual and ritual purity."
        };
      case 'vratam':
        return {
          ids: ['p1', 'p2', 'p3', 'p4', 'p6'],
          text: language === 'te'
            ? "సత్యనారాయణ వ్రతానికి పూజ చేసే కర్త ధరించుటకు పవిత్ర వైదిక సామాగ్రి అవసరం."
            : "Vratams necessitate ritual purity of the family: sacred Vibhuti and Gandham offerings are highly advised."
        };
      case 'daily_puja':
        return {
          ids: ['p1', 'p2', 'p3', 'p4'],
          text: language === 'te'
            ? "నిత్య పూజా విధానంలో నుదుట విభూతి మరియు గంధధారణ మనస్సుకు ప్రశాంతతను మరియు ఆధ్యాత్మిక కేంద్రీకరణను కలిగిస్తాయి."
            : "Nitya Altar puja utilizes daily Vibhuti (Tripundra) and Gandham tilak to settle the nervous system and clear mental fields."
        };
      default:
        return { ids: [], text: "" };
    }
  };

  const handleAddBundleToCart = () => {
    if (!selectedCeremony) return;
    const { ids } = getCeremonyRecommendations(selectedCeremony);
    ids.forEach(id => {
      const prod = products.find(p => p.id === id);
      if (prod && prod.stock > 0) {
        addToCart(prod, 1);
      }
    });
    localStorage.setItem('gp_booking_discount', 'true');
    alert(t('ceremonyBundled'));
  };

  return (
    <div className="py-8 sm:py-12 bg-[#FCFBF8] min-h-screen animate-fade-in">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        
        {/* Header Grid Section */}
        <div className="text-center mb-8 sm:mb-16 relative">
          {/* Operational launch banner */}
          <div className="max-w-xl mx-auto mb-6 sm:mb-8 bg-gradient-to-r from-gold/15 via-gold/25 to-gold/15 border border-gold/45 px-4 py-2 sm:px-6 sm:py-3 rounded-xl sm:rounded-full text-center text-[10px] sm:text-xs text-maroon font-cinzel font-bold tracking-widest uppercase shadow-md flex flex-wrap items-center justify-center gap-2 animate-pulse">
            <span>✨</span> Operational in Telangana • Sourced Pure Pasupu Awaiting FSSAI Approval <span>✨</span>
          </div>
          <div className="font-cinzel text-gold tracking-[0.2em] sm:tracking-[0.3em] uppercase text-[10px] sm:text-xs mb-2 sm:mb-3">✦ Sacred Vedic Collection ✦</div>
          <h1 className="font-cinzel text-3xl sm:text-5xl font-bold text-maroon uppercase tracking-widest drop-shadow-sm px-2">Divine Essentials</h1>
          <div className="font-telugu text-brown mt-2 sm:mt-3 text-sm sm:text-lg font-medium">శుద్ధమైన పూజా సామగ్రి — ప్రకృతి ప్రసాదం</div>
          
          <div className="flex items-center justify-center gap-4 mt-4 sm:mt-6">
            <div className="h-[1px] bg-gradient-to-r from-transparent via-gold to-transparent w-24 sm:w-36"></div>
            <span className="text-gold text-lg sm:text-2xl animate-[spin_20s_linear_infinite]">❁</span>
            <div className="h-[1px] bg-gradient-to-r from-transparent via-gold to-transparent w-24 sm:w-36"></div>
          </div>
        </div>

        {/* Categories Navigation Bar */}
        <div className="flex flex-wrap justify-center gap-2 sm:gap-4 mb-8 sm:mb-16">
          {[
            { id: 'all', label: 'All Essentials' },
            { id: 'powder', label: 'Sacred Powders' },
            { id: 'thread', label: 'Sacred Threads' },
            { id: 'combo', label: 'Divine Combos' },
            { id: 'incense', label: 'Sacred Incense' }
          ].map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`font-cinzel text-[10px] sm:text-xs tracking-[0.1em] sm:tracking-[0.2em] uppercase px-4 py-2.5 sm:px-8 sm:py-3.5 border transition-all duration-300 ${
                filter === cat.id 
                  ? 'bg-maroon text-gold-pale border-maroon shadow-[0_4px_15px_rgba(92,10,32,0.15)] font-bold' 
                  : 'bg-transparent text-gray-500 border-gold/30 hover:border-maroon hover:text-maroon'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>



        {/* Syncing Indicator */}
        {productsLoading && products.length > 0 && (
          <div className="flex justify-center items-center gap-2 mb-8 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-ping"></span>
            <span className="text-[10px] font-cinzel text-gold tracking-widest uppercase font-bold">Syncing Sacred Catalog...</span>
          </div>
        )}

        {/* Premium Products Collection Grid */}
        {filteredProducts.length === 0 && !productsLoading ? (
          <div className="text-center py-24 bg-white border border-gold/10 rounded-sm p-8 max-w-xl mx-auto shadow-xs">
            <span className="text-3xl block mb-3">❁</span>
            <h3 className="font-cinzel text-lg font-bold text-maroon uppercase tracking-wider mb-2">Sacred Items Out of Stock</h3>
            <p className="text-xs text-gray-500 font-garamond italic leading-relaxed">
              All batches of our pure, cooperative-sourced puja materials have been temporarily claimed. Our rural artisans are actively preparing fresh batches. Please check back soon or contact support.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-8">
            {filteredProducts.length === 0 && productsLoading ? (
              // Display 4 premium skeleton cards if no products loaded yet
              Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="bg-white border border-gold/15 p-3 sm:p-6 space-y-4 rounded-sm overflow-hidden flex flex-col relative animate-pulse">
                  <div className="aspect-square bg-gray-100 rounded-sm w-full animate-pulse"></div>
                  <div className="space-y-2.5 py-1">
                    <div className="h-4 bg-gray-200 rounded w-4/5"></div>
                    <div className="h-3 bg-gray-100 rounded w-1/2"></div>
                  </div>
                  <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                    <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                    <div className="h-3.5 bg-gray-100 rounded w-1/5"></div>
                  </div>
                  <div className="h-9 bg-gray-200 rounded w-full mt-3 sm:mt-4"></div>
                </div>
              ))
            ) : (
              filteredProducts.map(product => {
                const cartQty = getProductCartQty(product.id);
                return (
                  <div key={product.id} className="bg-white border border-gold/15 group hover:-translate-y-3 hover:shadow-[0_15px_35px_rgba(201,148,58,0.15)] transition-all duration-500 relative flex flex-col rounded-sm overflow-hidden">
                    {product.badge && (
                      <div className="absolute top-4 left-4 z-10 font-cinzel text-[9px] tracking-[0.15em] uppercase px-3 py-1.5 rounded-sm shadow-sm bg-maroon text-gold-pale">
                        {product.badge}
                      </div>
                    )}
                    
                    <div className="relative aspect-square overflow-hidden bg-gradient-to-br from-[#fdfbf7] to-[#f5f0e3] cursor-pointer" onClick={() => setSelectedProduct(product)}>
                      <img src={product.image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-[1200ms] ease-out" onError={(e) => { (e.target as HTMLImageElement).src = '/images/products/pasupu.png'; }} />
                      
                      {/* Premium Hover Actions */}
                      <div className="absolute inset-0 bg-maroon-dk/35 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-4">
                        <button 
                          onClick={(e) => { e.stopPropagation(); setSelectedProduct(product); }}
                          className="w-12 h-12 rounded-full bg-white text-maroon hover:bg-gold hover:text-maroon-dk flex items-center justify-center shadow-lg transition-all duration-300"
                        >
                          <Eye size={18} />
                        </button>
                      </div>
                    </div>

                    <div className="p-3 sm:p-6 flex flex-col flex-grow bg-white relative z-10">
                      <h3 className="font-cinzel font-bold text-maroon text-sm sm:text-lg hover:text-gold transition-colors cursor-pointer line-clamp-2 min-h-[40px] sm:min-h-[56px]" onClick={() => setSelectedProduct(product)}>
                        {product.name}
                      </h3>
                      <div className="font-telugu text-[10px] sm:text-xs text-brown mt-1.5 font-medium truncate">{product.nameTe}</div>
                      
                      <div className="mt-auto pt-3 sm:pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-1">
                        <div>
                          <span className="font-cinzel font-bold text-maroon text-base sm:text-xl">₹{product.price}</span>
                          {product.originalPrice && (
                            <span className="text-[10px] sm:text-xs text-gray-400 line-through ml-1.5 sm:ml-2.5">₹{product.originalPrice}</span>
                          )}
                        </div>
                        {product.isOrganic && (
                          <span className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-green-700 bg-green-50 px-1.5 py-0.5 sm:px-2.5 sm:py-1 border border-green-200 rounded-sm">100% Pure</span>
                        )}
                      </div>
                      
                      {product.stock < 10 && product.stock > 0 && (
                        <div className="text-[9px] sm:text-[10px] text-red-500 mt-2 font-bold uppercase tracking-wider">Only {product.stock} left!</div>
                      )}

                      {/* Add/Remove Shopping Integration directly on Products card */}
                      <div className="mt-3 sm:mt-4">
                        {cartQty > 0 ? (
                          <div className="flex items-center justify-between bg-cream/30 border border-gold/40 p-1 sm:p-1.5 rounded-sm">
                            <button 
                              onClick={() => addToCart(product, -1)}
                              className="w-6 h-6 sm:w-8 sm:h-8 rounded-sm bg-maroon text-gold-pale hover:bg-maroon-md flex items-center justify-center font-bold text-xs sm:text-sm transition-colors shadow-xs"
                            >
                              <Minus size={10} />
                            </button>
                            <span className="font-cinzel text-[10px] sm:text-xs font-bold text-maroon">{cartQty} in Cart</span>
                            <button 
                              onClick={() => { animateFlyToCart(product.image); addToCart(product, 1); }}
                              disabled={cartQty >= product.stock}
                              className="w-6 h-6 sm:w-8 sm:h-8 rounded-sm bg-maroon text-gold-pale hover:bg-maroon-md flex items-center justify-center font-bold text-xs sm:text-sm transition-colors shadow-xs disabled:opacity-30"
                            >
                              <Plus size={10} />
                            </button>
                          </div>
                        ) : (
                          <button 
                            onClick={() => handleAddToCart(product, 1)}
                            disabled={product.stock === 0}
                            className="w-full bg-maroon text-gold-pale font-cinzel text-[10px] sm:text-xs uppercase tracking-widest py-2.5 sm:py-3 hover:bg-gold hover:text-maroon-dk font-bold disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center gap-1.5 sm:gap-2 rounded-sm shadow-sm"
                          >
                            <ShoppingCart size={12} /> {product.stock === 0 ? 'Out of Stock' : 'Add to Devotion'}
                          </button>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Redesigned Premium Quick View Modal */}
      {selectedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-[#FAF8F5] max-w-4xl w-full grid md:grid-cols-2 border border-gold/30 shadow-2xl relative rounded-sm overflow-hidden animate-slide-up">
            <button onClick={() => setSelectedProduct(null)} className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/80 hover:bg-maroon hover:text-gold-pale text-maroon flex items-center justify-center z-10 shadow-md transition-all">✕</button>
            
            <div className="bg-gradient-to-br from-[#fcfbf9] to-[#f4eee0] aspect-square md:aspect-auto relative flex items-center justify-center p-6 border-r border-gold/10">
              <img src={selectedProduct.image} alt={selectedProduct.name} className="w-full h-full object-cover max-h-[500px]" />
            </div>
            
            <div className="p-10 flex flex-col relative bg-white min-h-[500px]">
              <div className="absolute right-0 bottom-0 opacity-5 pointer-events-none text-gold font-telugu text-[150px] leading-none select-none font-bold">❁</div>
              
              <div className="font-cinzel text-gold text-[10px] tracking-[0.25em] uppercase mb-2">✦ Sacred Offerings</div>
              <h2 className="font-cinzel text-2xl text-maroon font-bold leading-tight mb-1">{selectedProduct.name}</h2>
              <div className="font-telugu text-xs text-brown mb-4 font-semibold">{selectedProduct.nameTe}</div>
              
              {/* Tab Swapper */}
              <div className="flex border-b border-gold/20 mb-6 font-cinzel text-[10px] tracking-widest uppercase font-bold gap-2">
                <button 
                  onClick={() => setModalTab('details')}
                  className={`flex-grow pb-2 border-b-2 text-center transition-all ${modalTab === 'details' ? 'border-maroon text-maroon' : 'border-transparent text-gray-400 hover:text-maroon'}`}
                >
                  Product Details
                </button>
                <button 
                  onClick={() => setModalTab('sensory')}
                  className={`flex-grow pb-2 border-b-2 text-center transition-all ${modalTab === 'sensory' ? 'border-maroon text-maroon' : 'border-transparent text-gray-400 hover:text-maroon'}`}
                >
                  {t('sensoryTab')}
                </button>
                <button 
                  onClick={() => setModalTab('reviews')}
                  className={`flex-grow pb-2 border-b-2 text-center transition-all ${modalTab === 'reviews' ? 'border-maroon text-maroon' : 'border-transparent text-gray-400 hover:text-maroon'}`}
                >
                  Reviews ({reviews.length})
                </button>
              </div>

              {modalTab === 'details' && (
                <div className="space-y-6 flex-grow flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-4">
                      <span className="font-cinzel text-3xl text-maroon font-bold">₹{selectedProduct.price}</span>
                      {selectedProduct.originalPrice && (
                        <span className="text-sm text-gray-400 line-through">₹{selectedProduct.originalPrice}</span>
                      )}
                      {selectedProduct.isOrganic && (
                        <span className="text-[8px] font-bold uppercase tracking-widest text-green-700 bg-green-50 px-2 py-0.5 border border-green-200 ml-2">100% Pure & Authentic</span>
                      )}
                    </div>
                    <div className="h-[1px] bg-gradient-to-r from-gold/30 via-transparent to-transparent w-full mb-4"></div>
                    <p className="font-garamond text-gray-800 leading-relaxed text-sm whitespace-pre-wrap">
                      {selectedProduct.description}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <span className="font-cinzel text-[10px] tracking-widest uppercase text-maroon block mb-2 font-bold">Quantity</span>
                      <div className="flex items-center gap-3">
                        <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 border border-maroon/30 text-maroon hover:bg-maroon hover:text-cream transition-colors font-cinzel text-lg rounded-sm flex items-center justify-center">−</button>
                        <input type="number" value={qty} readOnly className="w-16 h-10 border border-maroon/30 text-center font-cinzel text-maroon bg-transparent font-bold" />
                        <button onClick={() => setQty(Math.min(selectedProduct.stock, qty + 1))} className="w-10 h-10 border border-maroon/30 text-maroon hover:bg-maroon hover:text-cream transition-colors font-cinzel text-lg rounded-sm flex items-center justify-center">+</button>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleAddToCart(selectedProduct, qty)}
                      disabled={selectedProduct.stock === 0}
                      className="w-full bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold uppercase tracking-widest py-4 hover:shadow-[0_8px_20px_rgba(201,148,58,0.25)] transition-all disabled:opacity-50 text-xs rounded-sm"
                    >
                      {selectedProduct.stock === 0 ? 'Out of Stock' : 'Add to Devotion Basket →'}
                    </button>
                  </div>
                </div>
              )}

              {modalTab === 'sensory' && (() => {
                const blueprint = getSensoryBlueprint(selectedProduct.id);
                return (
                  <div className="space-y-4 flex-grow overflow-y-auto max-h-[360px] pr-1 scrollbar-thin text-left font-sans text-xs">
                    <div className="bg-[#FAF8F5] border border-gold/20 p-4 rounded-xl space-y-3 shadow-xs">
                      <span className="font-cinzel text-[10px] text-maroon font-bold uppercase tracking-widest block">
                        {t('sensoryTitle')}
                      </span>
                      
                      {/* Texture Progress Gauge */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider text-gray-700">
                          <span>{t('textureLabel')}</span>
                          <span className="font-mono text-maroon">{blueprint.texturePercent}%</span>
                        </div>
                        <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden border border-gold/5">
                          <div className="bg-maroon h-full rounded-full" style={{ width: `${blueprint.texturePercent}%` }}></div>
                        </div>
                        <p className="text-[10px] text-gray-500 font-garamond italic">{blueprint.texture}</p>
                      </div>

                      {/* Aroma Progress Gauge */}
                      <div className="space-y-1">
                        <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider text-gray-700">
                          <span>{t('aromaLabel')}</span>
                          <span className="font-mono text-gold">{blueprint.aromaPercent}%</span>
                        </div>
                        <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden border border-gold/5">
                          <div className="bg-gold h-full rounded-full" style={{ width: `${blueprint.aromaPercent}%` }}></div>
                        </div>
                        <p className="text-[10px] text-gray-500 font-garamond italic">{blueprint.aroma}</p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {/* Purity Verification */}
                      <div className="flex gap-2.5 items-start bg-emerald-50/50 border border-emerald-200/50 p-2.5 rounded-lg">
                        <span className="text-sm shrink-0">🛡️</span>
                        <div>
                          <span className="font-cinzel text-[9px] font-bold text-emerald-800 block uppercase tracking-wider">{t('purityLabel')}</span>
                          <p className="text-[10px] text-emerald-900 font-sans mt-0.5">{blueprint.purity}</p>
                        </div>
                      </div>

                      {/* Sourcing Location */}
                      <div className="flex gap-2.5 items-start bg-[#FAF8F5] border border-gold/15 p-2.5 rounded-lg">
                        <span className="text-sm shrink-0">📍</span>
                        <div>
                          <span className="font-cinzel text-[9px] font-bold text-maroon block uppercase tracking-wider">{t('sourceLocLabel')}</span>
                          <p className="text-[10px] text-gray-700 font-sans mt-0.5">{blueprint.origin}</p>
                          <p className="text-[8px] font-mono text-gold font-bold mt-1">Coop Coords: {blueprint.gps}</p>
                        </div>
                      </div>

                      {/* Spiritual Impact */}
                      <div className="flex gap-2.5 items-start bg-white border border-gold/20 p-2.5 rounded-lg border-l-4 border-l-gold">
                        <span className="text-sm shrink-0">🕉️</span>
                        <div>
                          <span className="font-cinzel text-[9px] font-bold text-maroon block uppercase tracking-wider">{t('spiritualEnergyLabel')}</span>
                          <p className="text-[10px] text-gray-700 font-garamond italic mt-0.5">"{blueprint.energy}"</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()}

              {modalTab === 'reviews' && (
                <div className="space-y-4 flex-grow flex flex-col justify-between overflow-y-auto max-h-[360px] pr-1 scrollbar-thin">
                  {/* Reviews Feed */}
                  <div className="space-y-3 flex-grow overflow-y-auto max-h-[220px] pr-1">
                    {loadingReviews ? (
                      <div className="text-center py-8 font-cinzel text-[10px] text-gray-400 tracking-wider animate-pulse">Loading reviews...</div>
                    ) : reviews.length === 0 ? (
                      <div className="text-center py-8 text-gray-400 italic font-garamond text-xs">No reviews logged for this product yet.</div>
                    ) : (
                      reviews.map((rev: any) => (
                        <div key={rev.id} className="bg-cream/10 border border-gold/10 p-3 rounded-lg space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="font-cinzel text-[10px] font-bold text-maroon flex items-center gap-1">
                              {rev.user_name}
                              <span className="text-[8px] bg-emerald-50 text-emerald-700 border border-emerald-200 px-1 rounded-sm uppercase tracking-wider font-bold">Verified Buyer</span>
                            </span>
                            <div className="flex text-gold text-[10px] gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => (
                                <Star key={i} size={8} fill={i < rev.rating ? "#C9943A" : "none"} className={i < rev.rating ? "text-gold" : "text-gray-200"} />
                              ))}
                            </div>
                          </div>
                          <p className="text-[11px] text-gray-650 font-sans italic leading-relaxed">
                            "{rev.review_text}"
                          </p>
                        </div>
                      ))
                    )}
                  </div>

                  {/* Write a Review Block */}
                  <div className="border-t border-gold/10 pt-4 mt-2">
                    {verifiedBuyer ? (
                      <form onSubmit={handleSubmitReview} className="space-y-3 text-left">
                        <span className="text-[10px] font-cinzel font-bold text-maroon tracking-wider uppercase block">✦ Share Your Appreciations</span>
                        <div className="flex gap-2 items-center">
                          <span className="text-[10px] font-bold text-gray-500 font-cinzel">Rating:</span>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button
                                key={star}
                                type="button"
                                onClick={() => setReviewRating(star)}
                                className={`text-lg transition-all ${star <= reviewRating ? 'text-gold scale-110' : 'text-gray-200 hover:text-gold/50'}`}
                              >
                                ★
                              </button>
                            ))}
                          </div>
                        </div>
                        <textarea
                          required
                          rows={2}
                          value={reviewText}
                          onChange={(e) => setReviewText(e.target.value)}
                          placeholder="Write your pure devotional feedback..."
                          className="w-full border border-gold/25 rounded px-2.5 py-1.5 text-xs text-gray-800 bg-[#FAF8F5] focus:outline-none focus:border-gold font-sans"
                        />
                        <button
                          type="submit"
                          disabled={submittingReview}
                          className="w-full bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel text-[9px] uppercase tracking-widest py-2 rounded-sm shadow font-bold disabled:opacity-50"
                        >
                          {submittingReview ? 'Submitting...' : 'Post Verified Review'}
                        </button>
                      </form>
                    ) : (
                      <div className="bg-[#FAF8F5] border border-gold/20 p-3 rounded-lg flex items-start gap-2.5 text-gray-500">
                        <Lock size={14} className="text-gold shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[9px] font-cinzel font-bold text-maroon block uppercase tracking-wider">Review Panel Locked</span>
                          <p className="text-[10px] font-garamond italic mt-0.5 leading-relaxed">
                            Only verified buyers who successfully purchased this pure puja material from gurupadukam.com can submit a review.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Premium recommendations Upsell Modal (Please Try Me!) */}
      {showUpsellModal && justAddedProduct && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <div className="bg-[#FAF8F5] border border-gold/30 shadow-2xl max-w-xl w-full p-8 rounded-sm animate-slide-up text-center relative">
            <button 
              onClick={() => setShowUpsellModal(false)} 
              className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white border hover:bg-maroon hover:text-gold-pale text-maroon flex items-center justify-center shadow-sm"
            >
              <X size={14} />
            </button>
            
            <span className="text-[28px] block mb-2">🌿</span>
            <h3 className="font-cinzel text-xl font-bold text-maroon uppercase tracking-wider mb-1">Divine Addition Added</h3>
            <p className="text-xs text-gray-500 font-garamond italic mb-6">
              "{justAddedProduct.name}" has been successfully added to your cart basket.
            </p>

            <div className="h-[1px] bg-gradient-to-r from-transparent via-gold/30 to-transparent w-full mb-6"></div>

            <div className="font-cinzel text-gold text-[10px] tracking-[0.25em] uppercase mb-4">❁ Devotees Also Sourced (Please Try Me!)</div>
            
            {/* Recommendations Grid */}
            <div className="grid grid-cols-2 gap-4 mb-8">
              {getUpsellRecommendations().map(item => (
                <div key={item.id} className="bg-white border border-gray-150 p-4 rounded-sm hover:shadow-md transition-shadow relative flex flex-col items-center">
                  <img src={item.image} alt={item.name} className="w-20 h-20 object-cover bg-gray-50 mb-2 border border-gray-100 rounded-sm" />
                  <h4 className="font-cinzel text-[11px] font-bold text-maroon text-center line-clamp-1">{item.name}</h4>
                  <span className="font-cinzel text-xs text-gray-800 font-bold block mt-1">₹{item.price}</span>
                  
                  <button 
                    onClick={() => { addToCart(item, 1); }}
                    className="mt-3 bg-maroon text-gold-pale text-[9px] font-cinzel uppercase tracking-widest px-3 py-1.5 hover:bg-gold hover:text-maroon-dk font-bold transition-all rounded-sm shadow-xs"
                  >
                    + Add
                  </button>
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={() => setShowUpsellModal(false)}
                className="flex-1 bg-transparent border border-maroon/30 text-maroon hover:bg-gray-50 text-xs font-cinzel uppercase tracking-widest py-3 font-bold rounded-sm"
              >
                Keep Shopping
              </button>
              <Link 
                to="/cart"
                className="flex-1 bg-maroon text-gold-pale hover:bg-maroon-md text-xs font-cinzel uppercase tracking-widest py-3 font-bold rounded-sm flex items-center justify-center gap-1 shadow-md"
              >
                Go to Cart <ArrowRight size={14} />
              </Link>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
