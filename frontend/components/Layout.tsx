import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, LogOut, ShieldCheck, ChevronDown, Globe } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../context/AppContext';
import { LOGO_URL } from '../constants';
import { LANGUAGE_OPTIONS } from '../translations';
import { FloatingAIAssistant } from './FloatingAIAssistant';

export const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user, cart, logout, language, setLanguage, t } = useAppContext();
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const cartCount = useMemo(() => cart?.reduce((s, i) => s + (i.quantity || 0), 0) || 0, [cart]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); setProfileOpen(false); };

  const getNavLinkClass = (path: string, altPath?: string) => {
    const isActive = location.pathname === path || (altPath && location.pathname === altPath);
    return `text-[#5C0A20] hover:text-[#C9943A] transition-all relative py-1 duration-300 font-extrabold ${
      isActive ? 'text-[#C9943A] after:absolute after:-bottom-2 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-[#C9943A] after:rounded-full' : ''
    }`;
  };

  return (
    <div className="min-h-screen bg-[#FAF4EE] text-[#1F1815] font-sans selection:bg-[#5C0A20] selection:text-white relative">
      
      {/* ALWAYS FIXED TOP HEADER (Stays on top whether scrolling up or down) */}
      <header className="fixed top-0 left-0 right-0 z-50 w-full no-print shadow-lg bg-white">
        
        {/* 0. POST-SPLASH INITIAL ONBOARDING BANNER */}
        <div className="bg-gradient-to-r from-[#5C0A20] via-[#7A1228] to-[#5C0A20] text-white px-4 py-2 text-xs font-sans flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-[#C9943A]/30">
          <div className="flex items-center gap-2">
            <span className="font-bold text-[#E8C27A]">Hi {user ? user.name : 'Devotee'}! 👋 Welcome to Sri GURUPADUKAM.COM</span>
            <span className="hidden md:inline text-white/70">• Select your preferred language & access sacred services:</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-black/30 border border-[#C9943A]/40 rounded-lg px-2.5 py-1 text-[11px]">
              <Globe size={12} className="text-[#E8C27A]" />
              <select 
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="bg-transparent text-[#E8C27A] font-bold outline-none cursor-pointer"
              >
                {LANGUAGE_OPTIONS.map(l => (
                  <option key={l.code} value={l.code} className="bg-[#5C0A20] text-white">
                    {l.nativeName} ({l.label})
                  </option>
                ))}
              </select>
            </div>
            {!user ? (
              <Link 
                to="/login"
                className="bg-[#C9943A] hover:bg-[#E8C27A] text-[#380311] font-cinzel font-bold text-[10px] uppercase px-3 py-1 rounded-lg transition-all shadow"
              >
                Login / Sign In ✦
              </Link>
            ) : (
              <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-500/40">
                ● Connected: {user.role.toUpperCase()}
              </span>
            )}
          </div>
        </div>

        {/* 1. GLOBAL LIGHT NAVBAR */}
        <nav className="bg-white/95 backdrop-blur-md border-b border-[#E8DCC4] py-3">
          <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between">
            
            {/* Logo Brand */}
            <div 
              className="relative"
              onMouseEnter={() => setLogoHovered(true)}
              onMouseLeave={() => setLogoHovered(false)}
            >
              <Link to="/" className="flex items-center gap-3.5 group">
                <img 
                  src={LOGO_URL} 
                  alt="Logo" 
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#C9943A]/40 shadow-sm group-hover:scale-105 transition-transform" 
                />
                <span className="font-cinzel text-base sm:text-lg font-black text-[#5C0A20] group-hover:text-[#C9943A] transition-colors tracking-[0.2em] uppercase leading-none inline-flex items-center">
                  GURUPADUKAM.COM
                </span>
              </Link>
              
              <AnimatePresence>
                {logoHovered && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="absolute left-0 top-14 bg-white border border-[#C9943A]/30 text-gray-800 p-5 rounded-2xl shadow-xl z-50 w-80 text-left"
                  >
                    <div className="flex items-center gap-3 border-b border-[#C9943A]/20 pb-3 mb-3">
                      <img src={LOGO_URL} alt="" className="w-8 h-8 rounded-full object-cover border border-[#C9943A]/30" />
                      <span className="font-cinzel text-sm font-bold text-[#5C0A20] uppercase tracking-widest">
                        {t('logoTooltipTitle')}
                      </span>
                    </div>
                    <p className="font-garamond text-sm text-gray-700 leading-relaxed font-medium whitespace-pre-line">
                      {t('logoTooltipDesc')}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Desktop Navigation Links (Clean, Public View Has NO Admin Link) */}
            <div className="hidden lg:flex gap-4 xl:gap-8 items-center uppercase tracking-[0.15em] text-[11px] xl:text-xs">
              <Link to="/" className={getNavLinkClass('/')}>{t('home')}</Link>
              <Link to="/vaidika-purohita-peetham" className={getNavLinkClass('/vaidika-purohita-peetham', '/book-priest')}>{t('priests')}</Link>
              <Link to="/marketplace" className={getNavLinkClass('/marketplace')}>{t('marketplace')}</Link>
              <Link to="/track-order" className={getNavLinkClass('/track-order')}>Event Tracker</Link>
              <Link to="/satsang" className={getNavLinkClass('/satsang')}>{t('satsang')}</Link>
              <Link to="/about" className={getNavLinkClass('/about')}>{t('aboutUs')}</Link>
              {user?.role === 'purohit' && (
                <Link to="/priest" className={getNavLinkClass('/priest')}>{t('priestDashboard')}</Link>
              )}
              {user?.role === 'cottage_partner' && (
                <Link to="/cottage" className={getNavLinkClass('/cottage')}>{t('artisanPortal')}</Link>
              )}
            </div>

            {/* Right Header Actions (Cart, Profile) */}
            <div className="flex items-center gap-3 sm:gap-5 text-[#5C0A20]">
              
              {/* Cart Button */}
              <Link id="navbar-cart-btn" to="/cart" className="relative hover:scale-110 text-[#5C0A20] hover:text-[#C9943A] transition-all shrink-0">
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-[#5C0A20] text-white border border-[#C9943A] text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-md">
                    {cartCount}
                  </span>
                )}
              </Link>
              
              {/* Profile / Auth Button */}
              <div className="hidden sm:block">
                {user ? (
                  <div className="relative">
                    <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-1.5 text-xs font-bold text-[#5C0A20] hover:text-[#C9943A] transition-colors whitespace-nowrap">
                      <span className="max-w-[100px] truncate">{user.name}</span> <ChevronDown size={14} />
                    </button>
                    {profileOpen && (
                      <div className="absolute right-0 top-10 bg-white border border-[#E8DCC4] shadow-xl rounded-xl p-3 w-48 text-black z-50">
                        <Link to="/profile" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-xs font-bold hover:bg-[#FAF6F0] text-[#5C0A20] rounded-lg">{t('myProfile')}</Link>
                        <Link to="/track-order" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-xs font-bold hover:bg-[#FAF6F0] text-[#5C0A20] rounded-lg">{t('myOrders')}</Link>
                        {user.role === 'admin' || user.role === 'super_admin' ? (
                          <Link to="/admin" onClick={() => setProfileOpen(false)} className="block px-4 py-2 text-xs font-bold hover:bg-[#FAF6F0] text-purple-800 rounded-lg border-t border-gray-100 mt-1">🔑 Admin Console</Link>
                        ) : null}
                        <button onClick={handleLogout} className="block w-full text-left px-4 py-2 text-xs font-bold text-red-600 border-t border-gray-100 mt-2 hover:bg-red-50 rounded-lg">{t('logout')}</button>
                      </div>
                    )}
                  </div>
                ) : (
                  <Link to="/login" className="hover:scale-110 text-[#5C0A20] hover:text-[#C9943A] transition-all"><User size={22} /></Link>
                )}
              </div>

              {/* Mobile Nav Toggle */}
              <button 
                onClick={() => setMobileMenuOpen(true)} 
                className="lg:hidden p-2 rounded-full border border-[#C9943A]/30 bg-[#FAF6F0] text-[#5C0A20] hover:scale-105 shadow-sm shrink-0"
              >
                <Menu size={20} />
              </button>
            </div>
          </div>
        </nav>
      </header>

      {/* MOBILE MENU DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-0 z-50 bg-[#FAF4EE] text-[#5C0A20] flex flex-col justify-between p-6 shadow-2xl overflow-y-auto"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-4">
                <div className="flex items-center gap-3">
                  <img src={LOGO_URL} alt="Logo" className="w-10 h-10 rounded-full border border-[#C9943A]" />
                  <span className="font-cinzel text-lg font-black text-[#5C0A20] tracking-[0.15em] uppercase leading-none inline-flex items-center">
                    GURUPADUKAM.COM
                  </span>
                </div>
                <button onClick={() => setMobileMenuOpen(false)} className="p-2 text-[#5C0A20] hover:text-[#C9943A]">
                  <X size={24} />
                </button>
              </div>

              <div className="flex flex-col space-y-4 font-cinzel text-sm font-bold tracking-wider">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#C9943A] py-2 border-b border-[#E8DCC4]/40">{t('home')}</Link>
                <Link to="/vaidika-purohita-peetham" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#C9943A] py-2 border-b border-[#E8DCC4]/40">{t('priests')}</Link>
                <Link to="/marketplace" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#C9943A] py-2 border-b border-[#E8DCC4]/40">{t('marketplace')}</Link>
                <Link to="/satsang" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#C9943A] py-2 border-b border-[#E8DCC4]/40">{t('satsang')}</Link>
                <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="hover:text-[#C9943A] py-2 border-b border-[#E8DCC4]/40">{t('aboutUs')}</Link>
              </div>
            </div>

            <div className="pt-6 border-t border-[#E8DCC4] space-y-3">
              {user ? (
                <button onClick={handleLogout} className="w-full bg-[#5C0A20] text-white py-3 rounded-xl font-cinzel font-bold text-xs uppercase shadow">
                  Logout ({user.name})
                </button>
              ) : (
                <Link to="/login" onClick={() => setMobileMenuOpen(false)} className="w-full bg-[#5C0A20] text-white py-3 rounded-xl font-cinzel font-bold text-xs uppercase shadow text-center block">
                  Login / Sign In
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT AREA (Offset for fixed header height) */}
      <main className="relative pt-[115px] sm:pt-[105px]">
        {children}
      </main>

      {/* FLOATING PADUKA AI ASSISTANT */}
      <FloatingAIAssistant />

    </div>
  );
};