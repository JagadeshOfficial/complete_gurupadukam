import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: 'flowers' | 'kits' | 'oils' | 'copper';
  image: string;
}

const MENU_ITEMS: MenuItem[] = [
  {
    id: 'item-1',
    name: 'Premium Marigold Garland',
    price: 80,
    category: 'flowers',
    image: 'https://images.unsplash.com/photo-1596436889106-be35e843f974?q=80&w=200'
  },
  {
    id: 'item-2',
    name: 'Fresh Jasmine Toran (5ft)',
    price: 150,
    category: 'flowers',
    image: 'https://images.unsplash.com/photo-1596436889106-be35e843f974?q=80&w=200'
  },
  {
    id: 'item-3',
    name: 'Satyanarayana Pooja Complete Kit',
    price: 450,
    category: 'kits',
    image: 'https://images.unsplash.com/photo-1609137144813-98285514f08e?q=80&w=200'
  },
  {
    id: 'item-4',
    name: 'Pure Sesame Pooja Oil (1L)',
    price: 180,
    category: 'oils',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?q=80&w=200'
  },
  {
    id: 'item-5',
    name: 'Vedic Copper Panchapatra Set',
    price: 350,
    category: 'copper',
    image: 'https://images.unsplash.com/photo-1608976478546-d8f99e3a6a9d?q=80&w=200'
  }
];

export const StoreMenu: React.FC = () => {
  const { addToCart } = useAppContext();
  const navigate = useNavigate();
  const [selectedTab, setSelectedTab] = useState<'flowers' | 'kits' | 'oils' | 'copper'>('flowers');
  
  // Shopping Cart state simulator mapped to items
  const [localCart, setLocalCart] = useState<Record<string, { item: MenuItem; quantity: number }>>({});

  const activeCategoryItems = MENU_ITEMS.filter(i => i.category === selectedTab);

  const handleAddItem = (item: MenuItem) => {
    setLocalCart(prev => ({
      ...prev,
      [item.id]: {
        item,
        quantity: (prev[item.id]?.quantity || 0) + 1
      }
    }));
    
    // Add to Global AppContext Cart
    addToCart({
      id: item.id,
      name: item.name,
      price: item.price,
      image: item.image,
      category: item.category,
      stock: 50,
      description: `Sourced from Shri Krishna Samagri Hub`
    }, 1);
  };

  const handleRemoveItem = (itemId: string) => {
    setLocalCart(prev => {
      const copy = { ...prev };
      if (!copy[itemId]) return prev;
      if (copy[itemId].quantity <= 1) {
        delete copy[itemId];
      } else {
        copy[itemId].quantity -= 1;
      }
      return copy;
    });
  };

  const cartList = Object.values(localCart);
  const totalQuantity = cartList.reduce((acc, current) => acc + current.quantity, 0);
  const totalPrice = cartList.reduce((acc, current) => acc + (current.item.price * current.quantity), 0);

  return (
    <div className="bg-[#FFFFFF] min-h-screen text-[#1F1A17] font-sans pb-16 pt-24 text-left">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800;900&family=Outfit:wght@300;400;600;700&display=swap');
        .font-cinzel { font-family: 'Cinzel', serif; }
        .font-outfit { font-family: 'Outfit', sans-serif; }
      `}</style>

      {/* 1200px Centered Canvas Container */}
      <div className="max-w-[1200px] mx-auto px-6 space-y-6 font-outfit">
        
        {/* 1. STORE METADATA & TOP CONTEXT ROW */}
        <div className="border-b border-[#E5E5E5] pb-4 space-y-2">
          {/* Breadcrumb Track */}
          <div className="text-[11px] text-[#6E615C] font-semibold uppercase tracking-wider">
            Marketplace / Stores / Shri Krishna Samagri
          </div>
          
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div className="space-y-1">
              <h1 className="font-cinzel text-3xl font-black text-[#5C0612] uppercase tracking-wide">
                Shri Krishna Samagri
              </h1>
              <p className="text-[12px] text-[#6E615C] font-semibold">
                📍 Jayanagar Hub • 20-30 Min Delivery • Free shipping over ₹300
              </p>
            </div>
            
            <div className="bg-[#C5A059]/15 text-[#5C0612] border border-[#C5A059] px-3 py-1.5 text-xs font-black shadow-sm">
              ⭐ 4.8 (120+ Reviews)
            </div>
          </div>
        </div>

        {/* 2. TWO-COLUMN WORKSPACE CONTENT SPLIT */}
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* LEFT GRID PANEL (65% Proportion) - ITEM MENU DIRECTORY */}
          <div className="w-full lg:w-[65%] space-y-6">
            
            {/* Tab Control Tracker */}
            <div className="flex border-b border-[#E5E5E5] overflow-x-auto scrollbar-hide text-xs font-bold uppercase tracking-wider">
              {[
                { key: 'flowers', label: 'FRESH FLOWERS' },
                { key: 'kits', label: 'COMPLETE KITS' },
                { key: 'oils', label: 'POOJA OILS' },
                { key: 'copper', label: 'COPPERWARE' }
              ].map(tab => (
                <button
                  key={tab.key}
                  onClick={() => setSelectedTab(tab.key as any)}
                  className={`px-5 py-3 transition-all shrink-0 border-b-2 rounded-none ${
                    selectedTab === tab.key 
                      ? 'border-[#C5A059] text-[#5C0612] font-black' 
                      : 'border-transparent text-[#6E615C] hover:text-[#5C0612]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Product Catalog Grid (3-Column Desktop Layout) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {activeCategoryItems.map(item => {
                const cartQty = localCart[item.id]?.quantity || 0;
                return (
                  <div 
                    key={item.id} 
                    className="bg-white border border-[#E5E5E5] p-3 flex flex-col justify-between space-y-3 rounded-none hover:border-[#C5A059] transition-all"
                  >
                    {/* Image Window - Sharp square thumbnail, zero drop shadow */}
                    <div className="h-32 w-full bg-gray-50 border border-[#E5E5E5] rounded-none overflow-hidden shrink-0">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                    </div>

                    {/* Item Data Section */}
                    <div className="text-left space-y-1">
                      <h4 className="text-[12px] sm:text-[13px] font-bold text-[#1F1A17] line-clamp-2 min-h-[36px]">
                        {item.name}
                      </h4>
                      <p className="text-[14px] font-black text-[#5C0612]">
                        ₹{item.price}
                      </p>
                    </div>

                    {/* Interaction Component */}
                    <div className="pt-2 border-t border-[#E5E5E5]/60 flex items-center justify-between">
                      {cartQty > 0 ? (
                        <div className="flex items-center gap-2 border border-[#E5E5E5] px-2.5 py-1">
                          <button onClick={() => handleRemoveItem(item.id)} className="text-[#6E615C] hover:text-[#5C0612]">
                            <Minus size={12} />
                          </button>
                          <span className="text-[11px] font-bold text-[#1F1A17]">{cartQty}</span>
                          <button onClick={() => handleAddItem(item)} className="text-[#6E615C] hover:text-[#5C0612]">
                            <Plus size={12} />
                          </button>
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleAddItem(item)}
                          className="border border-[#E5E5E5] hover:border-[#C5A059] text-xs font-bold text-[#6E615C] px-3 py-1 bg-white hover:bg-[#FFFDF9] transition-all flex items-center gap-1 rounded-none ml-auto"
                        >
                          ADD <Plus size={10} className="text-[#C5A059]" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          {/* RIGHT SIDEBAR PANEL (35% Proportion) - PREMIUM CHECKOUT MODULE */}
          <div className="w-full lg:w-[35%] shrink-0">
            <div className="bg-[#5C0612] text-white p-6 rounded-none flex flex-col justify-between min-h-[400px] border border-[#C5A059] relative">
              
              {/* Header Block inside Container */}
              <div className="text-center pb-4 border-b border-[#C5A059]/40 mb-4">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-2 border border-[#C5A059]">
                  <ShoppingBag size={18} className="text-[#C5A059]" />
                </div>
                <h3 className="font-cinzel text-base font-black text-[#C5A059] uppercase tracking-widest">
                  YOUR SAMAGRI CART
                </h3>
              </div>

              {/* Itemized Tracking Rows */}
              <div className="space-y-3 flex-1 overflow-y-auto max-h-[220px] pr-2">
                {cartList.map(({ item, quantity }) => (
                  <div key={item.id} className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                    <div className="text-left">
                      <span className="font-bold block text-white">{item.name}</span>
                      <span className="text-[10px] text-white/60">Qty: {quantity} x ₹{item.price}</span>
                    </div>
                    <span className="font-bold text-[#C5A059]">₹{item.price * quantity}</span>
                  </div>
                ))}

                {cartList.length === 0 && (
                  <div className="text-center py-10 text-white/50 text-xs italic">
                    Your cart is currently empty. Add items to checkout.
                  </div>
                )}
              </div>

              {/* Bottom Total Section */}
              <div className="pt-4 border-t border-[#C5A059]/40 mt-4 space-y-4">
                <div className="flex justify-between items-center text-sm font-bold">
                  <span>{totalQuantity} Items Selected</span>
                  <span className="text-[#C5A059] text-base font-black">Total: ₹{totalPrice}</span>
                </div>

                <button 
                  disabled={cartList.length === 0}
                  onClick={() => navigate('/cart')}
                  className={`w-full py-3 text-xs font-black uppercase tracking-wider text-[#1F1A17] bg-[#C5A059] hover:bg-[#d6b772] transition-colors rounded-none flex items-center justify-center gap-1.5 cursor-pointer ${
                    cartList.length === 0 ? 'opacity-50 cursor-not-allowed' : ''
                  }`}
                >
                  PROCEED TO MULTI-STORE CART & CHECKOUT <ArrowRight size={14} />
                </button>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
