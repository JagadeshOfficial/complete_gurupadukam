import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, LogOut, ShieldCheck, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext } from '../context/AppContext';
import { LOGO_URL } from '../constants';

export const Layout: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const { user, cart, logout, language, setLanguage, t } = useAppContext();
  const [scrolled, setScrolled] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoHovered, setLogoHovered] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [mobileAboutOpen, setMobileAboutOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const isHomePage = location.pathname === '/';
  const cartCount = useMemo(() => cart?.reduce((s, i) => s + (i.quantity || 0), 0) || 0, [cart]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); setProfileOpen(false); };

  // Unified color and layout calculation: solid background active if scrolled OR not on Home Page
  const isNavbarSolid = scrolled || !isHomePage;

  const getNavLinkClass = (path: string, altPath?: string) => {
    const isActive = location.pathname === path || (altPath && location.pathname === altPath);
    const baseTextClass = isNavbarSolid ? 'text-gray-900 hover:text-[#5C0A20]' : 'text-white hover:text-gray-200';
    return `${baseTextClass} transition-all relative py-1 duration-300 ${
      isActive ? 'text-[#C9943A] font-extrabold after:absolute after:-bottom-2 after:left-1/2 after:-translate-x-1/2 after:w-1.5 after:h-1.5 after:bg-[#C9943A] after:rounded-full drop-shadow-[0_0_6px_rgba(201,148,58,0.9)] animate-pulse' : ''
    }`;
  };

  return (
    <div className="min-h-screen bg-[#FCFBF8] text-[#1A1A1A] font-sans selection:bg-[#5C0A20] selection:text-white relative overflow-x-hidden">
      {/* Global Translucent Background Logo Watermarks */}
      <div className="absolute left-1/2 top-[35%] -translate-x-1/2 -translate-y-1/2 opacity-[0.025] pointer-events-none w-[850px] h-[850px] rounded-full z-10 select-none overflow-hidden no-print" style={{ backgroundImage: `url(${LOGO_URL})`, backgroundSize: 'contain', backgroundPosition: 'center', backgroundRepeat: 'no-repeat' }}></div>
      
      {/* 1. GLOBAL NAVBAR */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-500 no-print ${isNavbarSolid ? 'bg-[#FCFBF8]/95 backdrop-blur-md border-b border-[#C9943A]/20 shadow-lg py-3' : 'bg-gradient-to-b from-black/60 to-transparent py-5'}`}>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between">
          
          <div 
            className="relative"
            onMouseEnter={() => setLogoHovered(true)}
            onMouseLeave={() => setLogoHovered(false)}
          >
            <Link to="/" className="flex items-center gap-3 group">
              <img 
                src={LOGO_URL} 
                alt="Logo" 
                className={`w-9 h-9 rounded-full object-cover border shadow-md group-hover:scale-105 transition-transform duration-300 ${isNavbarSolid ? 'border-[#C9943A]/30' : 'border-white/20'} cursor-help`} 
              />
              <span className={`font-decorative text-sm sm:text-lg lowercase tracking-widest transition-colors drop-shadow-md group-hover:text-[#C9943A] ${isNavbarSolid ? 'text-[#5C0A20]' : 'text-white'} hidden min-[380px]:inline-block`}>
                gurupadukam.com
              </span>
            </Link>
            
            <AnimatePresence>
              {logoHovered && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.2 }}
                  className="absolute left-0 top-14 bg-white/95 backdrop-blur-xl border border-gold/40 text-gray-800 p-5 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.2)] z-50 w-80 text-left"
                >
                  <div className="flex items-center gap-3 border-b border-gold/20 pb-3 mb-3">
                    <img src={LOGO_URL} alt="" className="w-8 h-8 rounded-full object-cover border border-gold/30 shadow-sm" />
                    <span className="font-cinzel text-sm font-bold text-maroon uppercase tracking-widest">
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

          <div className="hidden lg:flex gap-3 xl:gap-6 items-center uppercase tracking-[0.15em] xl:tracking-[0.2em] text-[10px] xl:text-xs font-extrabold">
            <Link to="/" className={getNavLinkClass('/')}>{t('home')}</Link>
            <Link to="/products" className={getNavLinkClass('/products')}>{t('shop')}</Link>
            <Link to="/gurukulam" className={getNavLinkClass('/gurukulam')}>{t('gurukulam')}</Link>
            <Link to="/vaidika-purohita-peetham" className={getNavLinkClass('/vaidika-purohita-peetham', '/book-priest')}>{t('priests')}</Link>
            <Link to="/satsang" className={getNavLinkClass('/satsang')}>{t('satsang')}</Link>
            <Link to="/parinayam" className={getNavLinkClass('/parinayam')}>{t('parinayam')}</Link>
            <Link to="/about" className={getNavLinkClass('/about')}>{t('aboutUs')}</Link>
            {(user?.role === 'admin' || user?.role === 'super_admin') && (
              <Link to="/admin" className={getNavLinkClass('/admin')}>{t('adminPortal')}</Link>
            )}
            {user?.role === 'purohit' && (
              <Link to="/priest" className={getNavLinkClass('/priest')}>{t('priestDashboard')}</Link>
            )}
            {user?.role === 'cottage_partner' && (
              <Link to="/cottage" className={getNavLinkClass('/cottage')}>{t('artisanPortal')}</Link>
            )}
            {user?.role === 'hub_manager' && (
              <Link to="/hub" className={getNavLinkClass('/hub')}>Hub Desk</Link>
            )}
          </div>

          <div className={`flex items-center gap-3 sm:gap-6 ${isNavbarSolid ? 'text-gray-900' : 'text-white'}`}>
            <button 
              onClick={() => setLanguage(language === 'en' ? 'te' : 'en')}
              className="text-[10px] sm:text-xs uppercase font-bold tracking-widest px-2 py-1.5 sm:px-3 sm:py-2 border border-gold/50 rounded-full hover:bg-gold/20 hover:scale-105 shadow-md transition-all font-cinzel text-gold bg-black/10 backdrop-blur-md active:scale-95 flex items-center gap-1 sm:gap-1.5 shrink-0 cursor-pointer"
              title="Change Language / భాష మార్చండి"
            >
              🌐 <span className="hidden sm:inline">{language === 'en' ? 'తెలుగు' : 'English'}</span>
              <span className="sm:hidden">{language === 'en' ? 'తె' : 'EN'}</span>
            </button>

            <Link id="navbar-cart-btn" to="/cart" className="relative hover:scale-110 hover:text-gold transition-all drop-shadow-md shrink-0">
              <ShoppingCart size={22} />
              {cartCount > 0 && <span className="absolute -top-2 -right-2 bg-maroon text-white border border-gold/50 text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold shadow-lg">{cartCount}</span>}
            </Link>
            
            <div className="hidden sm:block">
              {user ? (
                <div className="relative">
                  <button onClick={() => setProfileOpen(!profileOpen)} className="flex items-center gap-1.5 text-[10px] xl:text-xs uppercase tracking-widest font-bold hover:text-gold transition-colors drop-shadow-md whitespace-nowrap">
                    <span className="max-w-[80px] xl:max-w-[120px] truncate">{user.name}</span> <ChevronDown size={14} />
                  </button>
                  {profileOpen && (
                    <div className="absolute right-0 top-12 bg-white/95 backdrop-blur-xl border border-gold/30 shadow-[0_10px_40px_rgba(0,0,0,0.15)] rounded-xl p-3 w-48 text-black z-50 overflow-hidden">
                      <Link to="/profile" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-xs uppercase hover:bg-maroon/5 hover:text-maroon font-bold rounded-lg transition-colors">{t('myProfile')}</Link>
                      {user.role === 'user' && (
                        <Link to="/dashboard" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-xs uppercase hover:bg-maroon/5 hover:text-maroon font-bold rounded-lg transition-colors">My Dashboard</Link>
                      )}
                      <Link to="/track-order" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-xs uppercase hover:bg-maroon/5 hover:text-maroon font-bold rounded-lg transition-colors">{t('myOrders')}</Link>
                      {(user.role === 'admin' || user.role === 'super_admin') && (
                        <Link to="/admin" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-xs uppercase hover:bg-gold/10 text-gold font-bold rounded-lg transition-colors">{t('adminPortal')}</Link>
                      )}
                      {user.role === 'purohit' && (
                        <Link to="/priest" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-xs uppercase hover:bg-gold/10 text-gold font-bold rounded-lg transition-colors">{t('priestDashboard')}</Link>
                      )}
                      {user.role === 'cottage_partner' && (
                        <Link to="/cottage" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-xs uppercase hover:bg-gold/10 text-gold font-bold rounded-lg transition-colors">{t('artisanPortal')}</Link>
                      )}
                      {user.role === 'hub_manager' && (
                        <Link to="/hub" onClick={() => setProfileOpen(false)} className="block px-4 py-2.5 text-xs uppercase hover:bg-gold/10 text-gold font-bold rounded-lg transition-colors">Hub Dashboard</Link>
                      )}
                      <button onClick={handleLogout} className="block w-full text-left px-4 py-2.5 text-xs uppercase text-red-600 font-bold border-t border-gray-100 mt-2 hover:bg-red-50 rounded-lg transition-colors">{t('logout')}</button>
                    </div>
                  )}
                </div>
              ) : (
                <Link to="/login" className="hover:scale-110 hover:text-gold transition-all drop-shadow-md"><User size={22} /></Link>
              )}
            </div>

            {/* Mobile Nav Toggle */}
            <button 
              onClick={() => setMobileMenuOpen(true)} 
              className={`lg:hidden p-2 rounded-full border transition-all ${isNavbarSolid ? 'text-[#5C0A20] border-[#C9943A]/30 bg-gold/5' : 'text-white border-white/25 bg-black/20'} hover:scale-105 active:scale-95 shadow-sm shrink-0`}
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </nav>

      {/* 1.5 MOBILE MENU DRAWER */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Dark Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-[99] lg:hidden"
            />
            {/* Velvet-Maroon Sidebar Content */}
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
              className="fixed right-0 top-0 bottom-0 w-[280px] bg-[#5C0A20] text-cream z-[100] shadow-2xl p-8 flex flex-col lg:hidden"
            >
              <div className="flex justify-between items-center border-b border-gold/20 pb-6 mb-8">
                <span className="font-decorative text-lg lowercase text-gold-pale font-bold tracking-wider">gurupadukam.com</span>
                <button onClick={() => setMobileMenuOpen(false)} className="text-gold-pale hover:text-white">
                  <X size={20} />
                </button>
              </div>

              <nav className="flex flex-col gap-6 uppercase tracking-[0.2em] text-xs font-bold font-cinzel">
                <Link to="/" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('home')}</Link>
                <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('shop')}</Link>
                <Link to="/gurukulam" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('gurukulam')}</Link>
                <Link to="/vaidika-purohita-peetham" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('priests')}</Link>
                <Link to="/satsang" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('satsang')}</Link>
                <Link to="/parinayam" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('parinayam')}</Link>
                <Link to="/about" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('aboutUs')}</Link>
                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('myProfile')}</Link>
                {user?.role === 'user' ? (
                  <Link to="/dashboard" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">My Dashboard</Link>
                ) : null}
                <Link to="/track-order" onClick={() => setMobileMenuOpen(false)} className="hover:text-gold-pale transition-colors py-2 border-b border-white/5">{t('myOrders')}</Link>
                {user?.role === 'admin' || user?.role === 'super_admin' ? (
                  <Link to="/admin" onClick={() => setMobileMenuOpen(false)} className="text-gold-lt hover:text-gold-pale transition-colors py-2 border-b border-white/5 flex items-center gap-2">
                    <ShieldCheck size={14} /> {t('adminPortal')}
                  </Link>
                ) : null}
                {user?.role === 'purohit' ? (
                  <Link to="/priest" onClick={() => setMobileMenuOpen(false)} className="text-gold-lt hover:text-gold-pale transition-colors py-2 border-b border-white/5 flex items-center gap-2">
                    <ShieldCheck size={14} /> {t('priestDashboard')}
                  </Link>
                ) : null}
                {user?.role === 'cottage_partner' ? (
                  <Link to="/cottage" onClick={() => setMobileMenuOpen(false)} className="text-gold-lt hover:text-gold-pale transition-colors py-2 border-b border-white/5 flex items-center gap-2">
                    <ShieldCheck size={14} /> {t('artisanPortal')}
                  </Link>
                ) : null}
                {user?.role === 'hub_manager' ? (
                  <Link to="/hub" onClick={() => setMobileMenuOpen(false)} className="text-gold-lt hover:text-gold-pale transition-colors py-2 border-b border-white/5 flex items-center gap-2">
                    <ShieldCheck size={14} /> Hub Dashboard
                  </Link>
                ) : null}
              </nav>

              <div className="mt-auto border-t border-gold/20 pt-6">
                {user ? (
                  <div className="space-y-4">
                    <div className="text-[10px] uppercase tracking-widest text-cream/50">Logged in as</div>
                    <div className="font-bold text-sm text-gold-pale">{user.name}</div>
                    <button 
                      onClick={() => { handleLogout(); setMobileMenuOpen(false); }} 
                      className="w-full bg-[#FAF8F5] text-[#5C0A20] font-cinzel uppercase text-center font-bold tracking-widest py-3 text-xs rounded-sm hover:bg-[#C9943A] hover:text-white transition-colors"
                    >
                      {t('logout')}
                    </button>
                  </div>
                ) : (
                  <Link 
                    to="/login" 
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full bg-[#FAF8F5] text-[#5C0A20] font-cinzel uppercase text-center font-bold tracking-widest py-3 text-xs rounded-sm hover:bg-[#C9943A] hover:text-white transition-colors"
                  >
                    {t('signIn')}
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>



      {/* 3. MAIN WORKSPACE */}
      <main className={`relative z-20 ${isHomePage ? 'w-full' : 'max-w-[1400px] mx-auto px-6 pt-32 pb-20'}`}>
        <AnimatePresence mode="wait">
          <motion.div key={location.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            {children}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* 4. PROFESSIONAL FOOTER */}
      <footer className="relative bg-[#0A0201] text-[#E5D3B3]/60 py-24 border-t border-[#C9943A]/20 overflow-hidden font-sans mt-auto no-print">
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#C9943A]/50 to-transparent"></div>
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] bg-[#C9943A]/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-[#5C0A20]/20 rounded-full blur-[120px] pointer-events-none"></div>
        
        <div className="max-w-[1400px] mx-auto px-6 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-16 lg:gap-8">
          
          {/* Branding Block */}
          <div className="lg:col-span-5 flex flex-col items-start space-y-8">
            <Link to="/" className="inline-block group">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full bg-white/5 p-1 backdrop-blur-sm border border-[#C9943A]/30 shadow-[0_0_30px_rgba(201,148,58,0.15)] group-hover:shadow-[0_0_40px_rgba(201,148,58,0.3)] transition-all duration-500 flex items-center justify-center">
                  <img src={LOGO_URL} alt="Logo" className="w-full h-full rounded-full object-cover" />
                </div>
                <div className="flex flex-col">
                  <h2 className="font-cinzel text-[#C9943A] text-2xl tracking-[0.2em] uppercase font-bold group-hover:text-white transition-colors duration-500">Gurupadukam</h2>
                  <span className="font-garamond text-[#E5D3B3]/60 italic text-sm tracking-wider">Absolute Purity</span>
                </div>
              </div>
            </Link>
            <p className="font-garamond text-lg leading-relaxed text-[#E5D3B3]/80 italic max-w-sm">
              Bringing the authentic essence of Vedic heritage and uncompromised purity directly to your home.
            </p>
          </div>

          {/* Links Block */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-12 sm:gap-8 lg:pl-10">
            <div>
              <h4 className="font-cinzel text-white text-sm font-bold tracking-[0.25em] uppercase mb-8 flex items-center gap-3">
                <span className="w-6 h-px bg-[#C9943A]/60"></span> Explore
              </h4>
              <div className="space-y-5 text-xs font-medium tracking-[0.15em] uppercase text-[#E5D3B3]/60">
                <Link to="/products" className="block hover:text-[#C9943A] transition-colors w-fit">All Products</Link>
                <Link to="/about" className="block hover:text-[#C9943A] transition-colors w-fit">Our Story</Link>
                <Link to="/about" className="block hover:text-[#C9943A] transition-colors w-fit">Vedic Process</Link>
              </div>
            </div>
            
            <div>
              <h4 className="font-cinzel text-white text-sm font-bold tracking-[0.25em] uppercase mb-8 flex items-center gap-3">
                <span className="w-6 h-px bg-[#C9943A]/60"></span> Support
              </h4>
              <div className="space-y-5 text-xs font-medium tracking-[0.15em] uppercase text-[#E5D3B3]/60">
                <Link to="/support" className="block hover:text-[#C9943A] transition-colors w-fit">Support Desk</Link>
                <Link to="/track-order" className="block hover:text-[#C9943A] transition-colors w-fit">Track Order</Link>
                <Link to="/shipping-policy" className="block hover:text-[#C9943A] transition-colors w-fit">Shipping Policy</Link>
                <Link to="/faq" className="block hover:text-[#C9943A] transition-colors w-fit">FAQ</Link>
              </div>
            </div>
            
            <div>
              <h4 className="font-cinzel text-white text-sm font-bold tracking-[0.25em] uppercase mb-8 flex items-center gap-3">
                <span className="w-6 h-px bg-[#C9943A]/60"></span> Connect
              </h4>
              <div className="space-y-5 text-[13px] font-sans text-[#E5D3B3]/70 font-light tracking-wide">
                <p className="flex items-start gap-3 hover:text-white transition-colors">
                  <span className="text-[#C9943A] text-lg leading-none mt-0.5">✦</span>
                  Hyderabad – 500090, India
                </p>
                <div className="flex items-start gap-3 hover:text-white transition-colors">
                  <span className="text-[#C9943A] text-lg leading-none mt-0.5">✦</span>
                  <div className="flex flex-wrap gap-x-1.5">
                    <span>WhatsApp / Phone:</span>
                    <a href="https://wa.me/919949730175" target="_blank" rel="noopener noreferrer" className="hover:text-[#C9943A] whitespace-nowrap">+91 99497 30175</a>
                  </div>
                </div>
                <p className="flex items-start gap-3 group hover:text-white transition-colors">
                  <span className="text-[#C9943A] text-lg leading-none mt-0.5">✦</span>
                  <a href="mailto:reach@gurupadukam.com" className="group-hover:text-[#C9943A] transition-colors break-all">reach@gurupadukam.com</a>
                </p>
                <p className="flex items-start gap-3 group hover:text-white transition-colors">
                  <span className="text-[#C9943A] text-lg leading-none mt-0.5">✦</span>
                  <a href="https://www.instagram.com/gurupadukam/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 group-hover:text-[#C9943A] transition-colors">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg> Instagram
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
        
        <div className="max-w-[1400px] mx-auto px-6 mt-20 pt-8 border-t border-[#C9943A]/10 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] sm:text-xs tracking-widest uppercase text-[#E5D3B3]/40 hover:text-[#E5D3B3]/80 transition-colors duration-500">
          <p>© 2026 gurupadukam.com. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <span>Absolute Purity</span>
            <span className="w-1 h-1 rounded-full bg-[#C9943A]"></span>
            <span>Vedic Heritage</span>
          </div>
        </div>
      </footer>

      {/* FLOATING WHATSAPP BUTTON */}
      <a
        href="https://wa.me/919949730175?text=Hello!%20I%20would%20like%20to%20know%20more%20about%20ordering%20and%20booking%20poojas."
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-3.5 rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-transform flex items-center justify-center border-2 border-white/50 no-print"
        aria-label="Contact us on WhatsApp"
      >
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      </a>
    </div>
  );
};