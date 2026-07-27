import React, { useState, useEffect, useMemo } from 'react';
import { Navigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Package, DollarSign, ShoppingBag, Edit2, Check, ArrowLeft, ClipboardList, ShieldAlert, X, Plus, Trash2, Users, Radio, Settings, Bell, FileText, ShieldCheck, MessageSquare, GraduationCap, Clock, MapPin, Shield, Lock, Globe, Megaphone, Store, Tag } from 'lucide-react';
import { Product } from '../types';
import { ImageUploadField } from '../components/ImageUploadField';
import { INITIAL_STORE_BANNER_PROPOSALS } from '../constants';

export const AdminDashboard: React.FC = () => {
  const { 
    user, 
    products, 
    orders, 
    proposals, 
    notifications,
    updateProductStock, 
    approveProposal, 
    rejectProposal,
    loadProposals,
    loadProducts,
    loadOrders,
    loadNotifications,
    markNotificationRead,
    welfareLedger,
    loadWelfareLedger,
    submitPurohitProposal,
    isLoading,
    token
  } = useAppContext();

  const isSuperAdmin = user?.role === 'super_admin';

  // Tabs
  const [activeTab, setActiveTab] = useState<'inventory' | 'proposals' | 'orders' | 'finance' | 'users' | 'visitors' | 'config' | 'welfare' | 'satsang' | 'gurukulam' | 'home_banners' | 'banner_requests'>('inventory');
  
  // Search state for Super Admin support lookup by Invoice ID
  const [searchQuery, setSearchQuery] = useState('');

  // Selected Order for expanded details modal view
  const [selectedOrderDetails, setSelectedOrderDetails] = useState<any>(null);

  // Purohit Proposal Modal State
  const [showPurohitModal, setShowPurohitModal] = useState(false);
  const [purohitName, setPurohitName] = useState('');
  const [purohitSpecialization, setPurohitSpecialization] = useState('');
  const [purohitLocation, setPurohitLocation] = useState('Hyderabad');
  const [purohitFee, setPurohitFee] = useState(3500);
  const [purohitImage, setPurohitImage] = useState('');

  // Inventory CRUD Modal State
  const [showProductModal, setShowProductModal] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [formId, setFormId] = useState('');
  const [formName, setFormName] = useState('');
  const [formNameTe, setFormNameTe] = useState('');
  const [formPrice, setFormPrice] = useState(0);
  const [formOriginalPrice, setFormOriginalPrice] = useState(0);
  const [formCategory, setFormCategory] = useState('powder');
  const [formImage, setFormImage] = useState('');
  const [formDescription, setFormDescription] = useState('');
  const [formStock, setFormStock] = useState(0);
  const [formBadge, setFormBadge] = useState('');
  const [formIsOrganic, setFormIsOrganic] = useState(false);

  // User Management State
  const [registeredUsers, setRegisteredUsers] = useState<any[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);

  // Admin Global Audits State
  const [adminBookings, setAdminBookings] = useState<any[]>([]);
  const [adminQuotes, setAdminQuotes] = useState<any[]>([]);
  const [adminQueries, setAdminQueries] = useState<any[]>([]);
  const [adminHoroscopes, setAdminHoroscopes] = useState<any[]>([]);
  const [loadingWelfareAddons, setLoadingWelfareAddons] = useState(false);

  // Stock Edit Shorthand
  const [editingStock, setEditingStock] = useState<string | null>(null);
  const [tempStock, setTempStock] = useState<number>(0);
  
  // Orders State
  const [updatingOrderStatus, setUpdatingOrderStatus] = useState<string | null>(null);

  // Analytics Filters State
  const [dateRangeFilter, setDateRangeFilter] = useState<'30days' | '6months' | '1year' | '2years' | 'all'>('all');
  const [locationFilter, setLocationFilter] = useState<string>(
    user?.role === 'super_admin' ? 'all' : (user?.location || 'all')
  );
  const [timeOfDayFilter, setTimeOfDayFilter] = useState<'all' | 'morning' | 'afternoon' | 'evening'>('all');

  // Live Visitor Telemetry State
  const [liveWatchersCount, setLiveWatchersCount] = useState(12);
  const [telemetryLogs, setTelemetryLogs] = useState<any[]>([
    { id: 1, event: 'Product Click: Pure Pasupu', location: 'Hyderabad Hub', time: 'Just now' },
    { id: 2, event: 'Checkout Screen Initiated', location: 'Bengaluru Hub', time: '1 min ago' },
    { id: 3, event: 'User Login: Google Authentication', location: 'Chennai Hub', time: '3 mins ago' },
    { id: 4, event: 'Product Click: Sacred Vibhuti', location: 'Hyderabad Hub', time: '5 mins ago' },
    { id: 5, event: 'Secure Payment Verified via Razorpay', location: 'Hyderabad Hub', time: '9 mins ago' }
  ]);

  // Platform Security Configurations State
  const [mfaEnforced, setMfaEnforced] = useState(true);
  const [sessionTimeout, setSessionTimeout] = useState('24');
  const [maxLoginAttempts, setMaxLoginAttempts] = useState('5');
  const [loadingSettings, setLoadingSettings] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  // Hub Offices management State
  const [hubs, setHubs] = useState<any[]>([]);
  const [loadingHubs, setLoadingHubs] = useState(false);
  const [showHubModal, setShowHubModal] = useState(false);
  const [hubModalMode, setHubModalMode] = useState<'add' | 'edit'>('add');
  const [editingHubId, setEditingHubId] = useState('');
  const [hubName, setHubName] = useState('');
  const [hubHours, setHubHours] = useState('');
  const [hubCoverage, setHubCoverage] = useState('');
  const [hubLicense, setHubLicense] = useState('');

  // Fetch telemetry and DB tables
  useEffect(() => {
    if (!isSuperAdmin && ['finance', 'users', 'visitors', 'config', 'satsang'].includes(activeTab)) {
      setActiveTab('inventory');
      return;
    }
    loadProducts();
    loadOrders();
    loadProposals();
    loadNotifications();
    if (activeTab === 'users' || activeTab === 'config') {
      fetchUsers();
    }
    if (activeTab === 'config') {
      fetchSettings();
      fetchHubs();
    }
    if (activeTab === 'welfare') {
      loadWelfareLedger();
      if (isSuperAdmin) {
        loadAdminAuditLogs();
      }
    }
    if (activeTab === 'gurukulam') {
      fetchClassProposals();
      fetchApprovedClasses();
    }
  }, [activeTab]);

  // Randomize visitors counts occasionally to simulate live analytics
  useEffect(() => {
    const timer = setInterval(() => {
      setLiveWatchersCount(prev => Math.max(6, prev + Math.floor(Math.random() * 5) - 2));
    }, 8000);
    return () => clearInterval(timer);
  }, []);

  // Home Banner Proposals State (Store Offer Advertising)
  const [bannerProposals, setBannerProposals] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem('gp_home_banner_proposals');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }
    return INITIAL_STORE_BANNER_PROPOSALS;
  });

  const saveBannerProposals = (updated: any[]) => {
    setBannerProposals(updated);
    try {
      localStorage.setItem('gp_home_banner_proposals', JSON.stringify(updated));
    } catch (e) {
      console.error(e);
    }
  };

  const pendingBannerCount = useMemo(() => bannerProposals.filter((b: any) => b.status === 'pending').length, [bannerProposals]);

  // Store Banner Request Modal Form State
  const [showBannerModal, setShowBannerModal] = useState(false);
  const [bannerStoreName, setBannerStoreName] = useState('');
  const [bannerStoreLocation, setBannerStoreLocation] = useState('Hyderabad');
  const [bannerTitle, setBannerTitle] = useState('');
  const [bannerTagline, setBannerTagline] = useState('');
  const [bannerDiscountOffer, setBannerDiscountOffer] = useState('FLAT 20% OFF');
  const [bannerBadge, setBannerBadge] = useState('🔥 EXCLUSIVE STORE OFFER');
  const [bannerImageUrl, setBannerImageUrl] = useState('');
  const [bannerTargetLink, setBannerTargetLink] = useState('/marketplace');

  const handleOpenBannerModal = () => {
    setBannerStoreName(user?.name || 'Sri Srinivasa Samagri Stores');
    setBannerStoreLocation(user?.location || 'Hyderabad');
    setBannerTitle('');
    setBannerTagline('');
    setBannerDiscountOffer('FLAT 20% OFF');
    setBannerBadge('🔥 EXCLUSIVE STORE OFFER');
    setBannerImageUrl('https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?auto=format&fit=crop&w=1200&q=80');
    setBannerTargetLink('/marketplace');
    setShowBannerModal(true);
  };

  const handleSubmitBannerRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bannerTitle.trim()) {
      alert('Please enter a banner offer title');
      return;
    }
    const newProposal = {
      id: `ad-banner-${Date.now()}`,
      storeName: bannerStoreName || 'Local Puja Store',
      submittedBy: user?.name || 'Store Owner',
      submittedRole: user?.role || 'admin',
      storeLocation: bannerStoreLocation,
      title: bannerTitle,
      tagline: bannerTagline || 'Exclusive store offer for devotees',
      discountOffer: bannerDiscountOffer || 'SPECIAL OFFER',
      badge: bannerBadge,
      imageUrl: bannerImageUrl || 'https://images.unsplash.com/photo-1600093463592-8e36ae95ef56?auto=format&fit=crop&w=1200&q=80',
      targetLink: bannerTargetLink || '/marketplace',
      placementSection: 'store_offers',
      status: 'pending',
      submittedAt: new Date().toISOString()
    };

    const updated = [newProposal, ...bannerProposals];
    saveBannerProposals(updated);
    setShowBannerModal(false);
    alert('✦ Store Banner Advertising Proposal submitted successfully! It is now queued for Super Admin review & approval.');
  };

  const handleApproveBannerProposal = (id: string) => {
    const updated = bannerProposals.map(b => b.id === id ? { ...b, status: 'approved' } : b);
    saveBannerProposals(updated);
    alert('✓ Store Offer Banner approved and published live to the Homepage!');
  };

  const handleRejectBannerProposal = (id: string) => {
    const reason = prompt('Please enter rejection reason for store owner:', 'Offer details incomplete');
    if (reason === null) return;
    const updated = bannerProposals.map(b => b.id === id ? { ...b, status: 'rejected', rejectionReason: reason } : b);
    saveBannerProposals(updated);
    alert('✕ Banner request rejected.');
  };

  // Gurukulam Class Sessional States
  const [classProposals, setClassProposals] = useState<any[]>([]);
  const [approvedClasses, setApprovedClasses] = useState<any[]>([]);
  const [loadingClasses, setLoadingClasses] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [editingClass, setEditingClass] = useState<any | null>(null);
  const [classTitle, setClassTitle] = useState('');
  const [classInstructor, setClassInstructor] = useState('');
  const [classTime, setClassTime] = useState('');
  const [classImage, setClassImage] = useState('');
  const [classDescription, setClassDescription] = useState('');
  const fetchClassProposals = async () => {
    if (!token || (!isSuperAdmin && user?.role !== 'admin')) return;
    setLoadingClasses(true);
    try {
      const res = await fetch('/api/admin/class-proposals', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setClassProposals(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingClasses(false);
    }
  };

  const fetchApprovedClasses = async () => {
    setLoadingClasses(true);
    try {
      const res = await fetch('/api/classes');
      if (res.ok) {
        const data = await res.json();
        setApprovedClasses(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingClasses(false);
    }
  };

  const fetchSettings = async () => {
    setLoadingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setMfaEnforced(data.mfa_enforced === 'true');
        setSessionTimeout(data.session_timeout || '24');
        setMaxLoginAttempts(data.max_login_attempts || '5');
      }
    } catch (e) {
      console.error('Failed to fetch settings:', e);
    } finally {
      setLoadingSettings(false);
    }
  };

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}`
        },
        body: JSON.stringify({
          mfa_enforced: String(mfaEnforced),
          session_timeout: sessionTimeout,
          max_login_attempts: maxLoginAttempts
        })
      });
      if (res.ok) {
        alert('✦ Security configurations updated successfully! ✦');
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to update security settings.');
      }
    } catch (e) {
      alert('Network error.');
    } finally {
      setSavingSettings(false);
    }
  };

  const fetchHubs = async () => {
    setLoadingHubs(true);
    try {
      const res = await fetch('/api/admin/hubs', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setHubs(data);
      }
    } catch (e) {
      console.error('Failed to fetch hubs:', e);
    } finally {
      setLoadingHubs(false);
    }
  };

  const handleHubSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hubName.trim()) {
      alert('Hub Name is required.');
      return;
    }
    const payload = {
      name: hubName,
      hours: hubHours,
      coverage: hubCoverage,
      license: hubLicense
    };
    try {
      const url = hubModalMode === 'add' ? '/api/admin/hubs' : `/api/admin/hubs/${editingHubId}`;
      const method = hubModalMode === 'add' ? 'POST' : 'PUT';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}`
        },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        alert(`✦ Hub office ${hubModalMode === 'add' ? 'added' : 'updated'} successfully! ✦`);
        setShowHubModal(false);
        fetchHubs();
        // Reset form
        setHubName('');
        setHubHours('');
        setHubCoverage('');
        setHubLicense('');
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to submit hub office.');
      }
    } catch (e) {
      alert('Network error.');
    }
  };

  const handleDeleteHub = async (id: string) => {
    if (!confirm('Are you sure you want to remove this hub office from the configuration ledger? ✦')) return;
    try {
      const res = await fetch(`/api/admin/hubs/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}` }
      });
      if (res.ok) {
        alert('✦ Hub office deleted successfully. ✦');
        fetchHubs();
      } else {
        const err = await res.json();
        alert(err.message || 'Failed to delete hub.');
      }
    } catch (e) {
      alert('Network error.');
    }
  };

  const handleApproveClass = async (id: string) => {
    if (!confirm('Are you sure you want to approve this training session cohort? ✦')) return;
    try {
      const res = await fetch(`/api/admin/classes/${id}/approve`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        alert('✦ Sessional cohort successfully approved and added to the training calendar! ✦');
        fetchClassProposals();
        fetchApprovedClasses();
        loadNotifications();
      } else {
        const data = await res.json();
        alert(data.message || 'Approval failed.');
      }
    } catch (e) {
      alert('Network error.');
    }
  };

  const handleRejectClass = async (id: string) => {
    if (!confirm('Are you sure you want to reject and delete this proposed training session? ✦')) return;
    try {
      const res = await fetch(`/api/admin/classes/${id}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        alert('✦ Proposal successfully rejected and deleted. ✦');
        fetchClassProposals();
        fetchApprovedClasses();
      } else {
        const data = await res.json();
        alert(data.message || 'Rejection failed.');
      }
    } catch (e) {
      alert('Network error.');
    }
  };

  const handleDeleteClass = async (id: string) => {
    if (!confirm('Are you sure you want to delete this Gurukulam sessional cohort? This action is irreversible. ✦')) return;
    try {
      const res = await fetch(`/api/classes/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || '✦ Cohort deleted successfully. ✦');
        fetchApprovedClasses();
        if (isSuperAdmin) {
          fetchClassProposals();
        }
      } else {
        alert(data.message || 'Failed to delete cohort.');
      }
    } catch (e) {
      alert('Network error.');
    }
  };

  const handleProposeClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!classTitle || !classInstructor || !classTime || !classImage || !classDescription) {
      alert('Please fill in all sessional coordinates. 🙏');
      return;
    }
    try {
      const url = editingClass ? `/api/classes/${editingClass.id}` : '/api/classes';
      const method = editingClass ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: classTitle,
          instructor_name: classInstructor,
          time: classTime,
          fee: 0,
          image: classImage,
          description: classDescription
        })
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || '✦ Success!');
        setShowClassModal(false);
        setEditingClass(null);
        setClassTitle('');
        setClassInstructor('');
        setClassTime('');
        setClassImage('');
        setClassDescription('');
        fetchApprovedClasses();
        if (isSuperAdmin) {
          fetchClassProposals();
        }
      } else {
        alert(data.message || 'Failed to submit class details.');
      }
    } catch (err) {
      alert('Network error.');
    }
  };

  const openAddClassModal = () => {
    setEditingClass(null);
    setClassTitle('');
    setClassInstructor('');
    setClassTime('');
    setClassImage('');
    setClassDescription('');
    setShowClassModal(true);
  };

  const openEditClassModal = (cls: any) => {
    setEditingClass(cls);
    setClassTitle(cls.title);
    setClassInstructor(cls.instructor_name);
    setClassTime(cls.time);
    setClassImage(cls.image);
    setClassDescription(cls.description);
    setShowClassModal(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-cream">
        <div className="text-center space-y-4">
          <p className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest animate-pulse">Loading Admin Desk...</p>
        </div>
      </div>
    );
  }

  if (!user || (user.role !== 'admin' && user.role !== 'super_admin')) {
    return <Navigate to="/" />;
  }



  // Masking utilities to protect customer personal privacy for standard location Admins
  const maskEmail = (email: string) => {
    if (!email) return '';
    const [local, domain] = email.split('@');
    if (!domain) return '***';
    const visible = local.length > 2 ? local.slice(0, 2) : local.slice(0, 1);
    return `${visible}***@${domain}`;
  };

  const maskPhone = (phone: string) => {
    if (!phone) return '';
    if (phone.length <= 4) return '****';
    return `${phone.slice(0, 4)}******${phone.slice(-4)}`;
  };

  const maskName = (name: string) => {
    if (!name) return '';
    const parts = name.split(' ');
    return parts.map(p => p.length > 1 ? p[0] + '***' : '*').join(' ');
  };

  const maskStreet = (street: string) => {
    if (!street) return '';
    return '****, ****';
  };
  const lowStockItems = products.filter(p => p.stock < 10).length;
  const pendingProposalsCount = proposals.filter(p => p.status === 'pending').length;

  // Filter orders by Invoice ID or email, and if standard admin, by location
  const filteredOrders = orders.filter(o => {
    const matchesSearch = o.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          o.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          o.customerPhone.includes(searchQuery);
    if (!matchesSearch) return false;

    if (!isSuperAdmin && user?.location) {
      let city = 'Hyderabad';
      try {
        const addr = typeof o.shippingAddress === 'string' ? JSON.parse(o.shippingAddress) : o.shippingAddress;
        if (addr.city) city = addr.city;
      } catch (e) {}
      
      let normalizedCity = 'Hyderabad';
      if (city.toLowerCase().startsWith('bang') || city.toLowerCase().startsWith('beng')) normalizedCity = 'Bengaluru';
      else if (city.toLowerCase().startsWith('hyd')) normalizedCity = 'Hyderabad';
      else if (city.toLowerCase().startsWith('chen')) normalizedCity = 'Chennai';
      else normalizedCity = 'Hyderabad';
      
      if (normalizedCity.toLowerCase() !== user.location.toLowerCase()) return false;
    }
    return true;
  });

  // Compute filteredAnalyticsOrders based on Date, Location, and Time of Day filters
  const filteredAnalyticsOrders = useMemo(() => {
    return orders.filter(o => {
      // 1. Date filter
      const orderDate = new Date(o.date);
      const now = new Date();
      if (dateRangeFilter === '30days') {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(now.getDate() - 30);
        if (orderDate < thirtyDaysAgo) return false;
      } else if (dateRangeFilter === '6months') {
        const sixMonthsAgo = new Date();
        sixMonthsAgo.setMonth(now.getMonth() - 6);
        if (orderDate < sixMonthsAgo) return false;
      } else if (dateRangeFilter === '1year') {
        const oneYearAgo = new Date();
        oneYearAgo.setFullYear(now.getFullYear() - 1);
        if (orderDate < oneYearAgo) return false;
      } else if (dateRangeFilter === '2years') {
        const twoYearsAgo = new Date();
        twoYearsAgo.setFullYear(now.getFullYear() - 2);
        if (orderDate < twoYearsAgo) return false;
      }

      // 2. Location filter
      if (locationFilter !== 'all') {
        let city = 'Hyderabad';
        try {
          const addr = typeof o.shippingAddress === 'string' ? JSON.parse(o.shippingAddress) : o.shippingAddress;
          if (addr.city) city = addr.city;
        } catch (e) {}
        
        let normalizedCity = 'Hyderabad';
        if (city.toLowerCase().startsWith('bang') || city.toLowerCase().startsWith('beng')) normalizedCity = 'Bengaluru';
        else if (city.toLowerCase().startsWith('hyd')) normalizedCity = 'Hyderabad';
        else if (city.toLowerCase().startsWith('chen')) normalizedCity = 'Chennai';
        else normalizedCity = 'Hyderabad'; // default fallback
        
        if (normalizedCity.toLowerCase() !== locationFilter.toLowerCase()) return false;
      }

      // 3. Time of day filter
      if (timeOfDayFilter !== 'all') {
        const hour = orderDate.getHours();
        if (timeOfDayFilter === 'morning') {
          if (hour < 6 || hour >= 12) return false;
        } else if (timeOfDayFilter === 'afternoon') {
          if (hour < 12 || hour >= 17) return false;
        } else if (timeOfDayFilter === 'evening') {
          if (hour < 17 && hour >= 6) return false;
        }
      }

      return true;
    });
  }, [orders, dateRangeFilter, locationFilter, timeOfDayFilter]);

  const totalRevenue = useMemo(() => {
    return filteredAnalyticsOrders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  }, [filteredAnalyticsOrders]);

  const totalOrders = useMemo(() => {
    return filteredAnalyticsOrders.length;
  }, [filteredAnalyticsOrders]);

  // Revenue by Location
  const revenueByHub = useMemo(() => {
    return filteredAnalyticsOrders.reduce((acc: any, o) => {
      let city = 'Hyderabad'; // Default fallback
      try {
        const addr = typeof o.shippingAddress === 'string' ? JSON.parse(o.shippingAddress) : o.shippingAddress;
        if (addr.city && ['bengaluru', 'bangalore', 'chennai'].includes(addr.city.toLowerCase())) {
          city = addr.city.charAt(0).toUpperCase() + addr.city.slice(1).toLowerCase();
        }
      } catch(e) {}
      
      // Normalize city mapping to Hyderabad, Bengaluru, Chennai hubs
      if (city.toLowerCase().startsWith('bang')) city = 'Bengaluru';
      else if (city.toLowerCase().startsWith('hyd')) city = 'Hyderabad';
      else if (city.toLowerCase().startsWith('chen')) city = 'Chennai';
      else city = 'Hyderabad'; // Default
      
      acc[city] = (acc[city] || 0) + (Number(o.total) || 0);
      return acc;
    }, {});
  }, [filteredAnalyticsOrders]);

  const locationChartData = useMemo(() => {
    if (totalRevenue === 0) {
      return [
        { name: 'Hyderabad Hub', value: 12500 },
        { name: 'Bengaluru Hub', value: 7800 },
        { name: 'Chennai Hub', value: 5200 }
      ];
    }
    return [
      { name: 'Hyderabad Hub', value: revenueByHub['Hyderabad'] || 0 },
      { name: 'Bengaluru Hub', value: revenueByHub['Bengaluru'] || 0 },
      { name: 'Chennai Hub', value: revenueByHub['Chennai'] || 0 }
    ];
  }, [revenueByHub, totalRevenue]);

  // Revenue by Payment Mode
  const revenueByPayment = useMemo(() => {
    return filteredAnalyticsOrders.reduce((acc: any, o) => {
      const method = o.paymentMethod || 'Razorpay';
      acc[method] = (acc[method] || 0) + (Number(o.total) || 0);
      return acc;
    }, {});
  }, [filteredAnalyticsOrders]);

  const paymentChartData = useMemo(() => {
    if (totalRevenue === 0) {
      return [
        { name: 'Razorpay (Prepaid)', value: 15500 },
        { name: 'Cash on Delivery (COD)', value: 10000 }
      ];
    }
    return [
      { name: 'Razorpay (Prepaid)', value: revenueByPayment['Razorpay'] || 0 },
      { name: 'Cash on Delivery (COD)', value: revenueByPayment['Cash on Delivery'] || 0 }
    ];
  }, [revenueByPayment, totalRevenue]);

  // Sales and order trend by date (Orders Count & Sales Revenue)
  const chartData = useMemo(() => {
    const dailyMap = filteredAnalyticsOrders.reduce((acc: any, o) => {
      const dateKey = new Date(o.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!acc[dateKey]) {
        acc[dateKey] = { name: dateKey, revenue: 0, ordersCount: 0 };
      }
      acc[dateKey].revenue += (Number(o.total) || 0);
      acc[dateKey].ordersCount += 1;
      return acc;
    }, {});
    
    const sortedDays = Object.values(dailyMap) as any[];
    
    if (sortedDays.length === 0) {
      return [
        { name: 'May 20', revenue: 1490, ordersCount: 2 },
        { name: 'May 21', revenue: 2380, ordersCount: 3 },
        { name: 'May 22', revenue: 1990, ordersCount: 1 },
        { name: 'May 23', revenue: 3580, ordersCount: 5 },
        { name: 'May 24', revenue: 4760, ordersCount: 4 },
        { name: 'May 25', revenue: 2980, ordersCount: 2 }
      ];
    }
    return sortedDays;
  }, [filteredAnalyticsOrders]);

  const COLORS = ['#5C0A20', '#C9943A', '#6B3A1F', '#380311'];

  // 2. Fetch Users list from backend
  const fetchUsers = async () => {
    setLoadingUsers(true);
    try {
      const res = await fetch('/api/admin/users', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gp_token')}` }
      });
      if (res.ok) {
        const data = await res.json();
        setRegisteredUsers(data);
      }
    } catch(e) {
      console.error(e);
    } finally {
      setLoadingUsers(false);
    }
  };

  // 2.5 Fetch Admin global bookings and quotes audit logs
  const loadAdminAuditLogs = async () => {
    setLoadingWelfareAddons(true);
    try {
      const bkRes = await fetch('/api/admin/bookings', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gp_token')}` }
      });
      if (bkRes.ok) {
        const bkData = await bkRes.json();
        setAdminBookings(bkData);
      }

      const qtRes = await fetch('/api/admin/quotes', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gp_token')}` }
      });
      if (qtRes.ok) {
        const qtData = await qtRes.json();
        setAdminQuotes(qtData);
      }

      const qryRes = await fetch('/api/admin/queries-audit', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gp_token')}` }
      });
      if (qryRes.ok) {
        const qryData = await qryRes.json();
        setAdminQueries(qryData);
      }

      const hrRes = await fetch('/api/purohit/horoscopes', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}` }
      });
      if (hrRes.ok) {
        const hrData = await hrRes.json();
        setAdminHoroscopes(hrData);
      }
    } catch (e) {
      console.error("Error loading admin audit logs", e);
    } finally {
      setLoadingWelfareAddons(false);
    }
  };

  const handleApproveUser = async (user: any) => {
    if (user.role === 'user' && user.purohit_specialization) {
      if (!confirm(`Are you sure you want to approve devotee ${user.name}'s application to become a registered Acharya? ✦`)) return;
      try {
        const res = await fetch(`/api/admin/users/${user.id}/role`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}`
          },
          body: JSON.stringify({ role: 'purohit' })
        });
        if (res.ok) {
          alert('✦ Devotee upgraded to Acharya successfully! ✦');
          fetchUsers();
        } else {
          const err = await res.json();
          alert(`Error upgrading user: ${err.message}`);
        }
      } catch (e) {
        console.error(e);
        alert('Network error.');
      }
    } else {
      handleToggleUserBlock(user.id, false);
    }
  };

  const handleUnapproveClass = async (id: string) => {
    if (!confirm('Are you sure you want to unapprove and de-list this active session cohort? It will return to the review queue. ✦')) return;
    try {
      const res = await fetch(`/api/admin/classes/${id}/unapprove`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}`
        }
      });
      if (res.ok) {
        alert('✦ Sessional cohort successfully unapproved and returned to review queue! ✦');
        fetchClassProposals();
        fetchApprovedClasses();
        loadNotifications();
      } else {
        const data = await res.json();
        alert(data.message || 'Unapproval failed.');
      }
    } catch (e) {
      alert('Network error.');
    }
  };

  // 3. User Suspension actions
  const handleToggleUserBlock = async (userId: string, isBlocked: boolean) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/block`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        },
        body: JSON.stringify({ isBlocked })
      });
      if (res.ok) {
        const data = await res.json();
        alert(data.message);
        fetchUsers();
      } else {
        const err = await res.json();
        alert(`Error: ${err.message}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (!window.confirm("Are you absolutely sure you want to permanently delete this user account? This action is irreversible. ✦")) {
      return;
    }
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        alert(data.message);
        fetchUsers();
      } else {
        const err = await res.json();
        alert(`Error: ${err.message}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRoleUpdate = async (userId: string, role: string, location: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        },
        body: JSON.stringify({ role, location })
      });
      if (res.ok) {
        alert('User system role and location updated successfully. ❁');
        fetchUsers();
      } else {
        const err = await res.json();
        alert(`Error: ${err.message}`);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // 4. Product Catalog Modals Actions
  const openAddProductModal = () => {
    setModalMode('add');
    setFormId('p' + (products.length + 1));
    setFormName('');
    setFormNameTe('');
    setFormPrice(0);
    setFormOriginalPrice(0);
    setFormCategory('powder');
    setFormImage('');
    setFormDescription('');
    setFormStock(0);
    setFormBadge('');
    setFormIsOrganic(false);
    setShowProductModal(true);
  };

  const openEditProductModal = (product: Product) => {
    setModalMode('edit');
    setFormId(product.id);
    setFormName(product.name);
    setFormNameTe(product.nameTe || '');
    setFormPrice(product.price);
    setFormOriginalPrice(product.originalPrice || 0);
    setFormCategory(product.category);
    setFormImage(product.image);
    setFormDescription(product.description);
    setFormStock(product.stock);
    setFormBadge(product.badge || '');
    setFormIsOrganic(!!product.isOrganic);
    setShowProductModal(true);
  };

  const handlePurohitSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!purohitName || !purohitSpecialization || !purohitLocation) {
      alert('Purohit Name, Specialization, and Location are required.');
      return;
    }

    const payload = {
      name: purohitName,
      specialization: purohitSpecialization,
      location: purohitLocation,
      fee: Number(purohitFee),
      image: purohitImage
    };

    const success = await submitPurohitProposal(payload);
    if (success) {
      setShowPurohitModal(false);
      setPurohitName('');
      setPurohitSpecialization('');
      setPurohitLocation('Hyderabad');
      setPurohitFee(3500);
      setPurohitImage('');
      loadProposals();
    } else {
      alert('Failed to submit Purohit proposal.');
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formId || !formName || !formPrice) {
      alert('Product ID, Name, and Price are required.');
      return;
    }

    const payload = {
      id: formId,
      name: formName,
      nameTe: formNameTe,
      price: Number(formPrice),
      originalPrice: formOriginalPrice ? Number(formOriginalPrice) : undefined,
      category: formCategory,
      image: formImage,
      description: formDescription,
      stock: Number(formStock),
      badge: formBadge || undefined,
      isOrganic: formIsOrganic
    };

    try {
      const endpoint = modalMode === 'add' ? '/api/products' : `/api/products/${formId}`;
      const method = modalMode === 'add' ? 'POST' : 'PUT';

      const res = await fetch(endpoint, {
        method: method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        if (isSuperAdmin) {
          alert(`Product successfully ${modalMode === 'add' ? 'created' : 'updated'} inside live database. ❁`);
        } else {
          alert('Change Proposal submitted for Super Admin review successfully. ✦');
        }
        setShowProductModal(false);
        loadProducts();
        loadProposals();
      } else {
        const err = await res.json();
        alert(`Submit failed: ${err.message}`);
      }
    } catch(err) {
      console.error(err);
    }
  };

  const handleProductDelete = async (productId: string) => {
    if (!confirm('Are you sure you want to delete this product? This action is irreversible.')) return;
    
    try {
      const res = await fetch(`/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        }
      });
      if (res.ok) {
        if (isSuperAdmin) {
          alert('Product deleted successfully from catalog. ✕');
        } else {
          alert('Delete proposal submitted to Super Admin approval. ✦');
        }
        loadProducts();
        loadProposals();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleStockSave = async (id: string) => {
    const success = await updateProductStock(id, tempStock);
    if (success) {
      setEditingStock(null);
      loadProducts();
    }
  };

  const handleApproveProposal = async (id: string) => {
    await approveProposal(id);
    loadProposals();
    loadProducts();
  };

  const handleRejectProposal = async (id: string) => {
    await rejectProposal(id);
    loadProposals();
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    let reason = '';
    if (newStatus === 'Cancelled') {
      const promptRes = prompt('Please enter the reason for cancellation (sent to customer):', 'Direct UPI payment verification failed (unsuccessful).');
      if (promptRes === null) return; // cancel status update
      reason = promptRes;
    }

    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('gp_token')}`
        },
        body: JSON.stringify({ status: newStatus, reason })
      });
      if (res.ok) {
        alert('Shipment status updated securely.');
        loadOrders();
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row animate-fade-in font-sans">
      
      {/* Sidebar Navigation */}
      <div className="w-full md:w-64 bg-maroon-dk text-cream flex flex-col shadow-xl z-10">
        <div className="p-6 border-b border-gold/20">
          <h2 className="font-cinzel text-xl font-bold text-gold-pale uppercase tracking-wider">Admin Portal</h2>
          <p className="text-[10px] text-cream/60 mt-1 uppercase tracking-widest">{user.role.replace('_', ' ')} MODE</p>
          {user.location && <p className="text-[10px] text-gold mt-1 font-bold">📍 Hub: {user.location}</p>}
        </div>
        
        <nav className="flex-grow p-4 flex flex-col space-y-2">
          <button 
            onClick={() => setActiveTab('inventory')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'inventory' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
          >
            <Package size={16} /> Inventory
          </button>
          
          <button 
            onClick={() => setActiveTab('proposals')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'proposals' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
          >
            <span className="flex items-center gap-3"><ClipboardList size={16} /> {isSuperAdmin ? 'Approvals Queue' : 'My Requests'}</span>
            {pendingProposalsCount > 0 && <span className="bg-gold text-maroon-dk text-[9px] font-bold px-2 py-0.5 rounded-full">{pendingProposalsCount}</span>}
          </button>
          
          <button 
            onClick={() => setActiveTab('orders')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'orders' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
          >
            <ShoppingBag size={16} /> Orders & Logistics
          </button>

          <button 
            onClick={() => setActiveTab('gurukulam')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'gurukulam' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
          >
            <span className="flex items-center gap-3"><GraduationCap size={16} /> Gurukulam Sessions</span>
            {isSuperAdmin && classProposals.length > 0 && (
              <span className="bg-gold text-maroon-dk text-[9px] font-bold px-2 py-0.5 rounded-full">{classProposals.length}</span>
            )}
          </button>

          {!isSuperAdmin && (
            <button 
              onClick={() => setActiveTab('home_banners')}
              className={`w-full flex items-center justify-between px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'home_banners' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
            >
              <span className="flex items-center gap-3"><Megaphone size={16} /> Home Banner & Offers</span>
              {bannerProposals.filter(b => b.status === 'pending' && b.submittedBy === user?.name).length > 0 && (
                <span className="bg-gold text-maroon-dk text-[9px] font-bold px-2 py-0.5 rounded-full">
                  {bannerProposals.filter(b => b.status === 'pending' && b.submittedBy === user?.name).length}
                </span>
              )}
            </button>
          )}

          {isSuperAdmin && (
            <>
              <button 
                onClick={() => setActiveTab('banner_requests')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'banner_requests' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
              >
                <span className="flex items-center gap-3"><Megaphone size={16} /> Incoming Banner Requests</span>
                {pendingBannerCount > 0 && (
                  <span className="bg-gold text-maroon-dk text-[9px] font-bold px-2 py-0.5 rounded-full">{pendingBannerCount}</span>
                )}
              </button>
              <button 
                onClick={() => setActiveTab('finance')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'finance' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
              >
                <DollarSign size={16} /> Analytics & Finance
              </button>

              <button 
                onClick={() => setActiveTab('users')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'users' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
              >
                <span className="flex items-center gap-3"><Users size={16} /> Registered Users</span>
                {registeredUsers.filter(u => (u.is_blocked === 1 && u.role !== 'user') || (u.role === 'user' && u.purohit_specialization)).length > 0 && (
                  <span className="bg-gold text-maroon-dk text-[9px] font-bold px-2 py-0.5 rounded-full">
                    {registeredUsers.filter(u => (u.is_blocked === 1 && u.role !== 'user') || (u.role === 'user' && u.purohit_specialization)).length}
                  </span>
                )}
              </button>

              <button 
                onClick={() => setActiveTab('satsang')}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'satsang' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
              >
                <MessageSquare size={16} /> Satsang Audit
              </button>

              <button 
                onClick={() => setActiveTab('visitors')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'visitors' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
              >
                <span className="flex items-center gap-3"><Radio size={16} /> Visitor Live</span>
                <span className="bg-green-700 text-white text-[9px] font-bold px-2 py-0.5 rounded-sm animate-pulse">● {liveWatchersCount}</span>
              </button>

              <button 
                onClick={() => setActiveTab('config')}
                className={`w-full flex items-center justify-between px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase ${activeTab === 'config' ? 'bg-maroon text-gold-pale font-bold' : 'hover:bg-maroon/50'}`}
              >
                <span className="flex items-center gap-3"><Settings size={16} /> Hubs & Security</span>
                {notifications && notifications.filter(n => n.read === 0).length > 0 && (
                  <span className="bg-gold text-maroon-dk text-[9px] font-bold px-2 py-0.5 rounded-full font-mono">
                    {notifications.filter(n => n.read === 0).length}
                  </span>
                )}
              </button>
            </>
          )}
          
          <div className="mt-auto pt-8">
            <Link 
              to="/"
              className="w-full flex items-center gap-3 px-4 py-3 rounded transition-colors font-cinzel text-xs tracking-wider uppercase text-gold-pale hover:bg-maroon/50 border border-gold/20"
            >
              <ArrowLeft size={16} /> Exit Storefront
            </Link>
          </div>
        </nav>
      </div>

      {/* Main Content Dashboard */}
      <div className="flex-grow p-4 md:p-8 overflow-y-auto">
        
        {/* TOP QUICK INVOICE SEARCH BAR */}
        <div className="bg-white p-6 border border-gold/20 shadow-xs rounded-sm mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
          <div>
            <h3 className="font-cinzel font-bold text-sm text-maroon uppercase tracking-wider">Quick Invoice & Order Lookup</h3>
            <p className="text-[10px] text-gray-400 font-sans mt-0.5">Enter Invoice ID or Customer credentials to locate detailed receipts instantly.</p>
          </div>
          <div className="relative w-full max-w-md">
            <input 
              type="text" 
              placeholder="Enter Order Reference ID (e.g. ORD-123456)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-3 pr-20 py-2.5 border border-gray-300 rounded-sm text-xs bg-[#FCFBF8] focus:outline-none focus:ring-1 focus:ring-maroon font-mono font-bold"
            />
            {searchQuery ? (
              <button onClick={() => setSearchQuery('')} className="absolute right-14 top-3.5 text-xs text-maroon hover:text-gold uppercase tracking-wider font-bold">Clear</button>
            ) : null}
            <button 
              onClick={() => {
                // If search matches an order, open its details!
                const match = orders.find(o => o.id.toLowerCase() === searchQuery.trim().toLowerCase());
                if (match) {
                  setSelectedOrderDetails(match);
                } else {
                  alert("No matching active Order ID found.");
                }
              }} 
              className="absolute right-1.5 top-1.5 bg-maroon text-gold-pale px-3.5 py-1.5 font-cinzel text-[9px] font-bold uppercase tracking-wider rounded-sm hover:bg-maroon-md"
            >
              Search
            </button>
          </div>
        </div>

        {/* ✦ DYNAMIC STATISTICS TELEMETRY GRID (Super-Admin & Location Admins) ✦ */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 text-left">
          <div className="bg-[#5C0A20] text-cream p-4 border border-gold/30 rounded-xl shadow-md relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-gold/5 pointer-events-none group-hover:scale-150 transition-all duration-700"></div>
            <span className="text-[9px] text-gold-pale uppercase tracking-widest font-bold font-cinzel block">Total Devotees</span>
            <div className="text-xl md:text-2xl font-extrabold font-cinzel text-gold-pale mt-1">
              {registeredUsers.length > 0 ? registeredUsers.length : '9'} Registered
            </div>
            <span className="text-[8px] text-white/50 block mt-1.5 font-sans leading-relaxed">✦ Live database account registry</span>
          </div>

          <div className="bg-[#FAF8F5] text-gray-800 p-4 border border-gold/30 rounded-xl shadow-md relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-gold/5 pointer-events-none group-hover:scale-150 transition-all duration-700"></div>
            <span className="text-[9px] text-[#5C0A20] uppercase tracking-widest font-bold font-cinzel block">All Orders Placed</span>
            <div className="text-xl md:text-2xl font-extrabold font-cinzel text-maroon mt-1">
              {orders.length} Sacred Bids
            </div>
            <span className="text-[8px] text-gray-400 block mt-1.5 font-sans leading-relaxed">✦ Real-time Nimbuspost sync active</span>
          </div>

          <div className="bg-[#FAF8F5] text-gray-800 p-4 border border-gold/30 rounded-xl shadow-md relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-gold/5 pointer-events-none group-hover:scale-150 transition-all duration-700"></div>
            <span className="text-[9px] text-emerald-700 uppercase tracking-widest font-bold font-cinzel block">Gross Revenue</span>
            <div className="text-xl md:text-2xl font-extrabold font-cinzel text-emerald-800 mt-1">
              ₹{totalRevenue.toLocaleString()}
            </div>
            <span className="text-[8px] text-gray-400 block mt-1.5 font-sans leading-relaxed">✦ Secure Razorpay processed sales</span>
          </div>

          <div className="bg-[#FAF8F5] text-gray-800 p-4 border border-gold/30 rounded-xl shadow-md relative overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full bg-gold/5 pointer-events-none group-hover:scale-150 transition-all duration-700"></div>
            <span className="text-[9px] text-blue-700 uppercase tracking-widest font-bold font-cinzel block flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-ping"></span> Live Watchers
            </span>
            <div className="text-xl md:text-2xl font-extrabold font-cinzel text-blue-800 mt-1">
              {liveWatchersCount} Active
            </div>
            <span className="text-[8px] text-gray-400 block mt-1.5 font-sans leading-relaxed">✦ Multi-hub session analytics</span>
          </div>
        </div>
        
        {/* TOP SYSTEM WARNING BANNER */}
        {!isSuperAdmin && activeTab === 'inventory' && (
          <div className="bg-gold-pale/25 border-l-4 border-gold p-4 mb-6 rounded-sm flex items-start gap-3 shadow-xs">
            <ShieldAlert size={20} className="text-maroon mt-0.5" />
            <div className="text-xs text-maroon-dk font-sans leading-relaxed">
              <span className="font-bold">Location Admin Lockout Active: </span> 
              Your partner location is set as <span className="font-bold uppercase">{user.location}</span>. 
              Any product creations, deletions, or edits you submit are queued as a <span className="font-bold underline">Change Proposal</span> and must be reviewed and approved by the Super Admin before publication.
            </div>
          </div>
        )}

        {/* Dynamic Panels Content */}
        <div className="bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
          
          {/* STORE OWNER / ADMIN HOME BANNER OFFERS TAB PANEL */}
          {activeTab === 'home_banners' && (
            <div className="space-y-6">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-left">
                <div>
                  <h3 className="font-cinzel font-bold text-maroon uppercase tracking-wide flex items-center gap-2">
                    <Megaphone size={18} /> Store Offer & Banner Advertising Manager
                  </h3>
                  <p className="text-[10px] text-gray-500 font-garamond italic mt-0.5">
                    Propose promotional offer banners, store launch advertisements, or discount campaigns. Submissions are queued for Super Admin approval before publication.
                  </p>
                </div>
                <button
                  onClick={handleOpenBannerModal}
                  className="bg-maroon hover:bg-maroon-md text-gold-pale px-4 py-2.5 font-cinzel text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 shadow-sm rounded-sm shrink-0 cursor-pointer"
                >
                  <Plus size={16} /> Request New Store Banner
                </button>
              </div>

              {/* LIST OF SUBMITTED BANNER PROPOSALS */}
              <div className="p-6 space-y-6 text-left">
                <h4 className="font-cinzel text-xs font-bold text-gray-500 uppercase tracking-widest border-b pb-2">
                  ✦ My Store Advertising Campaigns & Proposals ({bannerProposals.length})
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {bannerProposals.map((banner) => (
                    <div
                      key={banner.id}
                      className="bg-white border-2 border-gold/30 rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div className="relative h-40 bg-black overflow-hidden">
                        <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover opacity-90" />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                        <span className="absolute top-3 left-3 bg-maroon text-gold border border-gold/40 text-[9px] font-mono font-bold px-2.5 py-0.5 rounded-full uppercase">
                          {banner.badge}
                        </span>
                        <span className={`absolute top-3 right-3 text-[9px] font-mono font-bold px-2 py-0.5 rounded-md uppercase border ${
                          banner.status === 'approved' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                          banner.status === 'rejected' ? 'bg-rose-100 text-rose-800 border-rose-300' :
                          'bg-amber-100 text-amber-900 border-amber-300'
                        }`}>
                          {banner.status === 'approved' ? '✓ Approved & Live' : banner.status === 'rejected' ? '✕ Rejected' : '⏳ Pending Super Admin Approval'}
                        </span>
                        <div className="absolute bottom-2 left-3 right-3 text-white">
                          <span className="text-[9px] font-mono text-gold font-bold block">{banner.storeName} (📍 {banner.storeLocation})</span>
                          <h5 className="font-cinzel font-bold text-sm text-white line-clamp-1">{banner.title}</h5>
                        </div>
                      </div>

                      <div className="p-4 space-y-2 text-xs flex-1 flex flex-col justify-between">
                        <div>
                          <span className="bg-amber-50 text-amber-900 border border-amber-200 text-[10px] font-mono font-bold px-2 py-0.5 rounded inline-block mb-1">
                            {banner.discountOffer}
                          </span>
                          <p className="text-gray-600 font-sans leading-relaxed">{banner.tagline}</p>
                        </div>

                        {banner.rejectionReason && (
                          <p className="text-[10px] text-rose-700 font-mono bg-rose-50 border border-rose-200 p-2 rounded">
                            <strong>Rejection Reason:</strong> {banner.rejectionReason}
                          </p>
                        )}

                        <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-[10px] font-mono text-gray-400">
                          <span>Target: {banner.targetLink}</span>
                          <span>{new Date(banner.submittedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* SUPER ADMIN INCOMING BANNER REQUESTS TAB PANEL */}
          {activeTab === 'banner_requests' && isSuperAdmin && (
            <div className="space-y-6">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center text-left">
                <div>
                  <h3 className="font-cinzel font-bold text-maroon uppercase tracking-wide flex items-center gap-2">
                    <Megaphone size={18} /> Super Admin Store Banner Approvals Desk
                  </h3>
                  <p className="text-[10px] text-gray-500 font-garamond italic mt-0.5">
                    Review and approve incoming store offer advertisements and banner campaign requests submitted by local store owners and hub admins.
                  </p>
                </div>
                <span className="bg-maroon text-gold-pale px-3 py-1 font-mono text-xs font-bold rounded-full">
                  Pending: {pendingBannerCount}
                </span>
              </div>

              {/* PENDING APPROVAL QUEUE */}
              <div className="p-6 space-y-6 text-left">
                <h4 className="font-cinzel text-xs font-bold text-amber-800 uppercase tracking-widest border-b border-amber-200 pb-2">
                  ⏳ Pending Store Advertising Proposals ({bannerProposals.filter(b => b.status === 'pending').length})
                </h4>

                {bannerProposals.filter(b => b.status === 'pending').length === 0 ? (
                  <div className="p-8 text-center text-gray-400 font-garamond italic border-2 border-dashed border-gray-200 rounded-xl">
                    No pending store offer banner requests. All advertising proposals are reviewed! ✦
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {bannerProposals.filter(b => b.status === 'pending').map((banner) => (
                      <div key={banner.id} className="bg-white border-2 border-amber-300 rounded-2xl overflow-hidden shadow-md space-y-3 flex flex-col justify-between">
                        <div>
                          <div className="relative h-44 bg-black overflow-hidden">
                            <img src={banner.imageUrl} alt={banner.title} className="w-full h-full object-cover opacity-90" />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
                            <span className="absolute top-3 left-3 bg-amber-500 text-maroon-dk font-mono font-extrabold text-[9px] px-2.5 py-0.5 rounded-full uppercase">
                              {banner.badge}
                            </span>
                            <span className="absolute top-3 right-3 bg-maroon text-gold font-mono font-bold text-[9px] px-2 py-0.5 rounded">
                              📍 {banner.storeLocation}
                            </span>
                            <div className="absolute bottom-2 left-3 right-3 text-white">
                              <span className="text-[10px] font-mono text-gold font-bold block">{banner.storeName}</span>
                              <h5 className="font-cinzel font-bold text-base text-white">{banner.title}</h5>
                            </div>
                          </div>

                          <div className="p-4 space-y-2 text-xs">
                            <div className="flex items-center justify-between text-[11px] font-mono text-gray-500">
                              <span>Proposer: <strong>{banner.submittedBy}</strong></span>
                              <span>{new Date(banner.submittedAt).toLocaleDateString()}</span>
                            </div>
                            <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-mono font-bold px-2 py-0.5 rounded inline-block">
                              {banner.discountOffer}
                            </span>
                            <p className="text-gray-700 font-sans">{banner.tagline}</p>
                          </div>
                        </div>

                        <div className="p-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-3">
                          <button
                            onClick={() => handleRejectBannerProposal(banner.id)}
                            className="w-1/2 bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-300 font-cinzel font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <X size={14} /> Reject Request
                          </button>
                          <button
                            onClick={() => handleApproveBannerProposal(banner.id)}
                            className="w-1/2 bg-emerald-700 hover:bg-emerald-600 text-white font-cinzel font-bold text-xs py-2.5 rounded-xl transition-all shadow flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Check size={14} /> Approve & Publish
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* ALL APPROVED & REJECTED PROPOSALS HISTORY */}
                <h4 className="font-cinzel text-xs font-bold text-gray-500 uppercase tracking-widest border-b pb-2 pt-6">
                  ✦ Published & Historical Store Ad Banners ({bannerProposals.filter(b => b.status !== 'pending').length})
                </h4>

                <div className="overflow-x-auto border border-gray-200 rounded-xl">
                  <table className="w-full text-left text-xs text-gray-700">
                    <thead className="bg-gray-100 text-[10px] font-mono uppercase font-bold text-gray-600 border-b">
                      <tr>
                        <th className="p-3">Store Name</th>
                        <th className="p-3">Banner Offer</th>
                        <th className="p-3">Location</th>
                        <th className="p-3">Discount</th>
                        <th className="p-3">Status</th>
                        <th className="p-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 font-sans">
                      {bannerProposals.filter(b => b.status !== 'pending').map((banner) => (
                        <tr key={banner.id} className="hover:bg-gray-50">
                          <td className="p-3 font-bold text-maroon">{banner.storeName}</td>
                          <td className="p-3 font-semibold">{banner.title}</td>
                          <td className="p-3 font-mono">{banner.storeLocation}</td>
                          <td className="p-3 font-mono font-bold text-amber-800">{banner.discountOffer}</td>
                          <td className="p-3">
                            <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                              banner.status === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {banner.status.toUpperCase()}
                            </span>
                          </td>
                          <td className="p-3">
                            {banner.status === 'approved' ? (
                              <button
                                onClick={() => handleRejectBannerProposal(banner.id)}
                                className="text-[10px] font-bold text-rose-700 hover:underline cursor-pointer"
                              >
                                Unpublish / Take Down
                              </button>
                            ) : (
                              <button
                                onClick={() => handleApproveBannerProposal(banner.id)}
                                className="text-[10px] font-bold text-emerald-700 hover:underline cursor-pointer"
                              >
                                Re-Approve
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
          
          {/* GURUKULAM SESSONAL TAB PANEL */}
          {activeTab === 'gurukulam' && (
            <div className="space-y-6">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center text-left">
                <div>
                  <h3 className="font-cinzel font-bold text-maroon uppercase tracking-wide">Vedic Gurukulam Sessions Control</h3>
                  <p className="text-[10px] text-gray-500 font-garamond italic mt-0.5">
                    {isSuperAdmin ? 'Review proposed sessional cohorts and approve them to go live.' : 'Manage and propose sessional cohorts for your Hub location.'}
                  </p>
                </div>
                <button 
                  onClick={openAddClassModal}
                  className="bg-maroon hover:bg-maroon-md text-gold-pale px-4 py-2 font-cinzel text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-sm rounded-sm"
                >
                  <Plus size={14} /> {isSuperAdmin ? 'Direct Create Cohort' : 'Propose Cohort Session'}
                </button>
              </div>

              {/* SECTION 1: Pending Approvals Pipeline (Admin / Super-Admin) */}
              {(isSuperAdmin || user.role === 'admin') && (
                <div className="p-6 border-b border-gold/10 bg-cream/5 space-y-6">
                  <h4 className="font-cinzel text-xs font-bold text-gray-500 uppercase tracking-widest border-b pb-2 text-left">
                    ✦ Pending Approvals Pipeline ({classProposals.length})
                  </h4>

                  {loadingClasses && classProposals.length === 0 ? (
                    <div className="text-center py-12">
                      <span className="text-xl animate-spin inline-block">❁</span>
                      <p className="text-xs text-gray-500 font-garamond italic mt-2">Loading sessional proposals... 🙏</p>
                    </div>
                  ) : classProposals.length === 0 ? (
                    <div className="text-center py-8 bg-[#FAF8F5] border border-gold/15 rounded-xl">
                      <GraduationCap className="mx-auto text-gray-300 w-12 h-12 mb-3" />
                      <p className="text-xs text-gray-500 font-garamond italic">No active partner training proposals pending. All cohorts are resolved. 🙏</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {classProposals.map(proposal => (
                        <div key={proposal.id} className="bg-[#FCFAF7] border border-gold/25 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between text-left p-5">
                          <div className="space-y-4">
                            <div className="flex justify-between items-start gap-4">
                              <span className="bg-gold/15 text-maroon text-[9px] px-2 py-0.5 rounded border border-gold/30 font-cinzel uppercase tracking-wider font-bold">
                                📍 Proposed by {proposal.proposer_name} ({proposal.proposer_location})
                              </span>
                              <span className="bg-yellow-50 text-yellow-700 text-[8px] font-bold px-2 py-0.5 rounded border border-yellow-200 uppercase tracking-widest font-sans animate-pulse">Pending Review</span>
                            </div>

                            <div className="flex gap-4">
                              {proposal.image && (
                                <img src={proposal.image} alt={proposal.title} className="w-20 h-20 object-cover rounded-lg border border-gold/30" />
                              )}
                              <div className="space-y-1 text-left">
                                <h4 className="font-cinzel text-sm font-bold text-maroon-dk leading-tight">{proposal.title}</h4>
                                <p className="text-[11px] text-gray-600 font-sans font-medium">Instructor: {proposal.instructor_name}</p>
                                <p className="text-[10px] text-gold font-bold font-sans">Time: {proposal.time}</p>
                              </div>
                            </div>

                            <p className="text-xs text-gray-600 font-garamond leading-relaxed italic border-t border-gold/10 pt-3 text-left">
                              "{proposal.description}"
                            </p>
                          </div>

                          <div className="flex gap-3 justify-end pt-5 border-t border-gold/10 mt-4">
                            <button
                              onClick={() => handleRejectClass(proposal.id)}
                              className="bg-transparent hover:bg-red-50 text-red-700 border border-red-200 font-cinzel font-bold text-[9px] uppercase tracking-widest px-4 py-2 rounded shadow-xs transition-all"
                            >
                              Reject & Delete
                            </button>
                            <button
                              onClick={() => handleApproveClass(proposal.id)}
                              className="bg-gradient-to-r from-green-600 to-green-700 hover:shadow-lg text-white font-cinzel font-bold text-[9px] uppercase tracking-widest px-5 py-2 rounded shadow transition-all"
                            >
                              Approve Cohort ✦
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* SECTION 2: Active Live Gurukulam Cohorts (Both Super-Admin & Standard Admins) */}
              <div className="p-6 space-y-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-gold/10 pb-3 gap-2">
                  <h4 className="font-cinzel text-xs font-bold text-gray-500 uppercase tracking-widest text-left">
                    ✦ Active Live Gurukulam Cohorts ({approvedClasses.length})
                  </h4>
                  {!isSuperAdmin && (
                    <span className="text-[10px] text-maroon font-garamond italic bg-gold-pale/35 border border-gold/20 px-3 py-1 rounded">
                      ✦ Note: Editing an approved cohort will place it into the pending review queue.
                    </span>
                  )}
                </div>

                {loadingClasses && approvedClasses.length === 0 ? (
                  <div className="text-center py-12">
                    <span className="text-xl animate-spin inline-block">❁</span>
                    <p className="text-xs text-gray-500 font-garamond italic mt-2">Loading active cohorts... 🙏</p>
                  </div>
                ) : approvedClasses.length === 0 ? (
                  <div className="text-center py-12 bg-cream/5 border border-gold/15 rounded-xl">
                    <GraduationCap className="mx-auto text-gray-300 w-16 h-16 mb-3" />
                    <p className="text-xs text-gray-500 font-garamond italic">No active live cohorts currently scheduled on the devotee calendar.</p>
                    {!isSuperAdmin && (
                      <button
                        onClick={openAddClassModal}
                        className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[9px] uppercase tracking-widest px-6 py-2 rounded-sm mt-3 transition-colors"
                      >
                        Propose First Cohort Now
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {approvedClasses.map(cls => (
                      <div key={cls.id} className="bg-[#FCFAF7] border border-gold/25 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between p-5 text-left">
                        <div className="space-y-4">
                          <div className="flex justify-between items-start gap-4">
                            <span className="bg-emerald-50 text-emerald-800 text-[8px] font-bold px-2 py-0.5 rounded border border-emerald-200 uppercase tracking-widest font-sans">
                              ✦ Active & Live
                            </span>
                            <span className="text-[8px] text-gray-400 font-mono">ID: {cls.id}</span>
                          </div>

                          <div className="flex gap-4">
                            {cls.image && (
                              <img src={cls.image} alt={cls.title} className="w-20 h-20 object-cover rounded-lg border border-gold/30" />
                            )}
                            <div className="space-y-1 text-left">
                              <h4 className="font-cinzel text-sm font-bold text-maroon-dk leading-tight">{cls.title}</h4>
                              <p className="text-[11px] text-gray-600 font-sans font-medium">Instructor: {cls.instructor_name}</p>
                              <p className="text-[10px] text-gold font-bold font-sans">Time: {cls.time}</p>
                            </div>
                          </div>

                          <p className="text-xs text-gray-600 font-garamond leading-relaxed italic border-t border-gold/10 pt-3 text-left">
                            "{cls.description}"
                          </p>
                        </div>

                        <div className="flex gap-3 justify-end pt-5 border-t border-gold/10 mt-4">
                          {isSuperAdmin && (
                            <button
                              onClick={() => handleUnapproveClass(cls.id)}
                              className="bg-transparent hover:bg-yellow-50 text-yellow-805 border border-yellow-305 font-cinzel font-bold text-[9px] uppercase tracking-widest px-4 py-2 rounded shadow-xs transition-all"
                            >
                              Unapprove
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteClass(cls.id)}
                            className="bg-transparent hover:bg-red-50 text-red-700 border border-red-200 font-cinzel font-bold text-[9px] uppercase tracking-widest px-4 py-2 rounded shadow-xs transition-all"
                          >
                            Delete
                          </button>
                          <button
                            onClick={() => openEditClassModal(cls)}
                            className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[9px] uppercase tracking-widest px-5 py-2 rounded shadow transition-all"
                          >
                            Edit Details
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* INVENTORY TAB PANEL (with Add, Edit, Delete Form provisions) */}
          {activeTab === 'inventory' && (
            <div>
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                <h3 className="font-cinzel font-bold text-maroon">Inventory & Catalog</h3>
                <button 
                  onClick={openAddProductModal}
                  className="bg-maroon hover:bg-maroon-md text-gold-pale px-3.5 py-2 font-cinzel text-[10px] font-bold uppercase tracking-widest flex items-center gap-1.5 shadow-sm rounded-sm"
                >
                  <Plus size={14} /> Add Product
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-600 font-cinzel uppercase tracking-wider border-b">
                    <tr>
                      <th className="px-6 py-3.5">Product ID</th>
                      <th className="px-6 py-3.5">Details</th>
                      <th className="px-6 py-3.5">Category</th>
                      <th className="px-6 py-3.5">Price</th>
                      <th className="px-6 py-3.5">Current Stock</th>
                      <th className="px-6 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {products.map(product => (
                      <tr key={product.id} className="hover:bg-gray-50/50">
                        <td className="px-6 py-4 font-mono font-bold text-gray-500">{product.id}</td>
                        <td className="px-6 py-4 flex items-center gap-3">
                          <img src={product.image} alt="" className="w-10 h-10 rounded-sm object-cover border border-gray-200 bg-gray-50" />
                          <div>
                            <span className="font-bold text-gray-800 block text-xs">{product.name}</span>
                            <span className="font-telugu text-[10px] text-gray-400">{product.nameTe}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 capitalize font-sans">{product.category}</td>
                        <td className="px-6 py-4 font-cinzel font-bold text-gray-900">
                          ₹{product.price}
                          {product.originalPrice && <span className="text-[10px] text-gray-400 line-through ml-1.5">₹{product.originalPrice}</span>}
                        </td>
                        <td className="px-6 py-4 font-sans">
                          {editingStock === product.id ? (
                            <input 
                              type="number" 
                              value={tempStock} 
                              onChange={(e) => setTempStock(parseInt(e.target.value) || 0)}
                              className="w-16 border border-gray-300 rounded-sm px-1.5 py-1 text-center font-bold text-maroon bg-cream/10"
                            />
                          ) : (
                            <span className={`px-2 py-1 font-bold rounded-sm text-[10px] uppercase tracking-wider ${product.stock < 10 ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-green-50 text-green-700 border border-green-200'}`}>
                              {product.stock} units
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex gap-2.5 justify-end items-center">
                            {editingStock === product.id ? (
                              <>
                                <button onClick={() => handleStockSave(product.id)} className="text-green-600 hover:text-green-800 p-1 border border-green-200 hover:bg-green-50 rounded-sm">
                                  <Check size={14} />
                                </button>
                                <button onClick={() => setEditingStock(null)} className="text-red-600 hover:text-red-800 p-1 border border-red-200 hover:bg-red-50 rounded-sm">
                                  <X size={14} />
                                </button>
                              </>
                            ) : (
                              <>
                                <button onClick={() => { setEditingStock(product.id); setTempStock(product.stock); }} className="text-gray-500 hover:text-maroon p-1 border border-gray-200 hover:bg-gray-50 rounded-sm" title="Quick Edit Stock">
                                  <Edit2 size={13} />
                                </button>
                                <button onClick={() => openEditProductModal(product)} className="text-maroon hover:text-gold border border-gold/30 hover:border-gold px-2.5 py-1 font-cinzel uppercase tracking-widest font-bold text-[9px] rounded-sm">
                                  Edit details
                                </button>
                                <button onClick={() => handleProductDelete(product.id)} className="text-red-400 hover:text-red-600 p-1 border border-red-150 hover:bg-red-50 rounded-sm" title="Delete Product">
                                  <Trash2 size={13} />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PROPOSALS TAB PANEL (Approvals side-by-side view) */}
          {activeTab === 'proposals' && (
            <div>
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="font-cinzel font-bold text-maroon">{isSuperAdmin ? 'Approvals & Request Queue' : 'My Change Proposal Actions'}</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-600 font-cinzel uppercase tracking-wider border-b">
                    <tr>
                      <th className="px-6 py-3.5">Proposer / Location</th>
                      <th className="px-6 py-3.5">Action Type</th>
                      <th className="px-6 py-3.5">Product Info</th>
                      <th className="px-6 py-3.5">Proposed Details</th>
                      <th className="px-6 py-3.5">Status</th>
                      {isSuperAdmin && <th className="px-6 py-3.5 text-right">Review Approval</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {proposals.length === 0 ? (
                      <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500 font-garamond italic">No active partner change proposals pending.</td></tr>
                    ) : (
                      proposals.map(proposal => {
                        const originalProduct = products.find(p => p.id === proposal.product_id);
                        return (
                          <tr key={proposal.id} className="hover:bg-gray-50/50">
                            <td className="px-6 py-4">
                              <span className="font-bold text-gray-800 block">{proposal.proposer_name}</span>
                              <span className="text-[10px] text-gold uppercase tracking-widest font-bold">📍 Hub: {proposal.proposer_location}</span>
                            </td>
                            <td className="px-6 py-4 font-bold text-maroon uppercase text-[9px] tracking-widest">
                              {proposal.action_type.replace('_', ' ')}
                            </td>
                             <td className="px-6 py-4 text-gray-500 font-mono">
                              {proposal.product_id}
                              <span className="text-gray-400 block text-[10px] font-sans">
                                {proposal.action_type === 'add_purohit' ? 'New Priest Registration' : (originalProduct?.name || 'New Item')}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              {proposal.action_type === 'edit_stock' ? (
                                <div className="text-[10px] leading-relaxed">
                                  <span className="block text-gray-400">Current Stock: <span className="font-bold text-gray-600">{originalProduct?.stock ?? 'N/A'}</span></span>
                                  <span className="block text-maroon font-bold font-sans">Proposed Stock: {proposal.details.stock} units</span>
                                </div>
                              ) : proposal.action_type === 'add_purohit' ? (
                                <div className="text-[10px] leading-relaxed max-w-xs space-y-0.5">
                                  <span className="font-bold block text-gray-800 font-sans">{proposal.details.name}</span>
                                  <span className="text-gray-500 block font-sans">Specialization: {proposal.details.specialization}</span>
                                  <span className="text-gray-500 block font-sans">Hub Location: {proposal.details.location} Hub</span>
                                </div>
                              ) : (
                                <div className="text-[10px] leading-relaxed max-w-xs space-y-0.5">
                                  <span className="font-bold block text-gray-800 font-sans">{proposal.details.name}</span>
                                  <span className="text-gray-500 block font-sans">Price: ₹{proposal.details.price} (Original: ₹{proposal.details.originalPrice || 'none'})</span>
                                  <span className="text-gray-500 block font-sans">Category: {proposal.details.category} | Stock: {proposal.details.stock}</span>
                                </div>
                              )}
                            </td>
                            <td className="px-6 py-4 font-sans">
                              <span className={`px-2.5 py-1 rounded-sm font-bold uppercase text-[9px] tracking-widest border ${
                                proposal.status === 'approved' ? 'bg-green-50 text-green-700 border-green-200' :
                                proposal.status === 'rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                                'bg-yellow-50 text-yellow-700 border-yellow-200'
                              }`}>
                                {proposal.status}
                              </span>
                            </td>
                            {isSuperAdmin && (
                              <td className="px-6 py-4 text-right font-sans">
                                {proposal.status === 'pending' ? (
                                  <div className="flex gap-2 justify-end">
                                    <button 
                                      onClick={() => handleApproveProposal(proposal.id)}
                                      className="bg-green-600 hover:bg-green-700 text-white font-cinzel font-bold text-[9px] tracking-wider px-3 py-1.5 uppercase rounded-sm shadow-xs"
                                    >
                                      Approve
                                    </button>
                                    <button 
                                      onClick={() => handleRejectProposal(proposal.id)}
                                      className="bg-red-600 hover:bg-red-700 text-white font-cinzel font-bold text-[9px] tracking-wider px-3 py-1.5 uppercase rounded-sm shadow-xs"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-cinzel">Closed</span>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ORDERS & LOGISTICS TAB PANEL (with Super Admin Invoice search ID support) */}
          {activeTab === 'orders' && (
            <div>
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-wrap justify-between items-center gap-4">
                <h3 className="font-cinzel font-bold text-maroon">Nimbuspost Logistics Order Synchronization</h3>
                
                {/* Invoice ID/AWB Search Bar */}
                <div className="relative w-full max-w-xs">
                  <input 
                    type="text" 
                    placeholder="Search by Invoice ID / Phone / Email..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-3 pr-8 py-2 border border-gray-300 rounded-sm text-xs bg-white focus:outline-none focus:ring-1 focus:ring-maroon"
                  />
                  {searchQuery && (
                    <button onClick={() => setSearchQuery('')} className="absolute right-2.5 top-2.5 text-gray-400 hover:text-maroon">✕</button>
                  )}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-600 font-cinzel uppercase tracking-wider border-b">
                    <tr>
                      <th className="px-6 py-3.5">Order ID / Date</th>
                      <th className="px-6 py-3.5">Customer & Phone</th>
                      <th className="px-6 py-3.5">Shipping Address</th>
                      <th className="px-6 py-3.5">Logistics AWB</th>
                      <th className="px-6 py-3.5">Payment</th>
                      <th className="px-6 py-3.5 text-right">Shipment Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filteredOrders.length === 0 ? (
                      <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500 font-garamond italic">No sync orders matched the search reference query.</td></tr>
                    ) : (
                      filteredOrders.map(order => (
                        <tr key={order.id} className="hover:bg-gray-50/50 font-sans cursor-pointer" onClick={() => setSelectedOrderDetails(order)}>
                          <td className="px-6 py-4">
                            <span className="font-bold text-maroon block font-cinzel">{order.id}</span>
                            <span className="text-[10px] text-gray-400 block">{new Date(order.date).toLocaleDateString()}</span>
                            <span className="text-[10px] text-gray-700 font-bold block">₹{order.total} total</span>
                          </td>
                          <td className="px-6 py-4">
                            <span className="font-bold text-gray-800 block">{isSuperAdmin ? order.customerName : maskName(order.customerName)}</span>
                            <span className="text-gray-500 font-mono text-[10px]">{isSuperAdmin ? order.customerPhone : maskPhone(order.customerPhone)}</span>
                          </td>
                          <td className="px-6 py-4 max-w-xs">
                            <div className="text-[10px] text-gray-600 leading-normal line-clamp-2">
                              {isSuperAdmin ? order.shippingAddress.street : maskStreet(order.shippingAddress.street)}, {order.shippingAddress.city}, {order.shippingAddress.state} - <span className="font-bold">{order.shippingAddress.pin_code}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4">
                            {order.shiprocketAwb ? (
                              <div className="text-[10px] leading-relaxed">
                                <span className="block text-gray-500">AWB: <span className="font-bold text-gray-700 font-mono">{order.shiprocketAwb}</span></span>
                                <span className="block text-gray-400">Carrier: Delhivery (Nimbuspost)</span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-red-500 italic block">Shipment creation pending</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-0.5 rounded-sm font-bold uppercase text-[9px] tracking-widest border ${order.paymentStatus === 'paid' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                              {order.paymentStatus}
                            </span>
                            <span className="text-[9px] text-gray-400 block mt-1">{order.paymentMethod}</span>
                          </td>
                          <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                            {isSuperAdmin ? (
                              updatingOrderStatus === order.id ? (
                                <select 
                                  value={order.status} 
                                  onChange={(e) => { handleUpdateOrderStatus(order.id, e.target.value); setUpdatingOrderStatus(null); }}
                                  onBlur={() => setUpdatingOrderStatus(null)}
                                  className="border border-gray-300 text-xs px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-maroon rounded-sm"
                                  autoFocus
                                >
                                  <option value="Processing">Processing</option>
                                  <option value="Shipped">Shipped</option>
                                  <option value="In Transit">In Transit</option>
                                  <option value="Delivered">Delivered</option>
                                  <option value="Cancellation Pending">Cancellation Pending</option>
                                  <option value="Cancelled">Cancelled</option>
                                </select>
                              ) : (
                                <button 
                                  onClick={() => setUpdatingOrderStatus(order.id)}
                                  className={`px-2.5 py-1 font-bold rounded-sm text-[9px] uppercase tracking-widest border transition-colors ${
                                    order.status === 'Delivered' ? 'bg-green-50 text-green-800 border-green-200' :
                                    order.status === 'Shipped' ? 'bg-blue-50 text-blue-800 border-blue-200' :
                                    order.status === 'In Transit' ? 'bg-purple-50 text-purple-800 border-purple-200' :
                                    order.status === 'Cancelled' ? 'bg-red-50 text-red-800 border-red-200' :
                                    order.status === 'Cancellation Pending' ? 'bg-orange-50 text-orange-850 border-orange-200 animate-pulse' :
                                    'bg-yellow-50 text-yellow-800 border-yellow-200'
                                  }`}
                                >
                                  {order.status} ✎
                                </button>
                              )
                            ) : (
                              <span className={`px-2 py-0.5 rounded-sm font-bold uppercase text-[9px] tracking-widest border ${
                                order.status === 'Delivered' ? 'bg-green-50 text-green-700 border-green-200' :
                                order.status === 'Cancelled' ? 'bg-red-50 text-red-750 border-red-250' :
                                order.status === 'Cancellation Pending' ? 'bg-orange-50 text-orange-800 border-orange-200' :
                                'bg-yellow-50 text-yellow-700 border-yellow-200'
                              }`}>
                                {order.status}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* BALANCE SHEET & ANALYTICS TAB PANEL */}
          {activeTab === 'finance' && (
            <div className="p-8 space-y-8 font-sans">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 pb-4">
                <div>
                  <h3 className="font-cinzel font-bold text-lg text-maroon uppercase tracking-wider">Revenue Statements & Analytics</h3>
                  <p className="text-xs text-gray-500 font-sans mt-0.5">Filter sales telemetry data by date range, hub location, and time of day.</p>
                </div>
                <button 
                  onClick={() => alert('Platform balance sheets generated successfully. ✦')} 
                  className="bg-maroon text-gold-pale px-4 py-2 text-xs font-cinzel font-bold uppercase tracking-wider rounded-sm hover:bg-maroon-md shadow-sm"
                >
                  Export PDF Report
                </button>
              </div>

              {/* Filters Block */}
              <div className="bg-white p-5 border border-gray-200 rounded-lg shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-sans">
                {/* 1. Date Range Filter */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-cinzel text-[10px] font-bold text-gold uppercase tracking-wider">Date Range</label>
                  <select 
                    value={dateRangeFilter} 
                    onChange={(e: any) => setDateRangeFilter(e.target.value)}
                    className="border border-gray-300 p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-maroon bg-[#FCFBF8] text-gray-700 font-bold"
                  >
                    <option value="all">All Time</option>
                    <option value="30days">Last 30 Days</option>
                    <option value="6months">Last 6 Months</option>
                    <option value="1year">Last 1 Year</option>
                    <option value="2years">Last 2 Years</option>
                  </select>
                </div>

                {/* 2. Hub Location Filter */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-cinzel text-[10px] font-bold text-gold uppercase tracking-wider">Hub Location</label>
                  <select 
                    value={locationFilter} 
                    onChange={(e) => setLocationFilter(e.target.value)}
                    disabled={!isSuperAdmin}
                    className="border border-gray-300 p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-maroon bg-[#FCFBF8] text-gray-700 disabled:bg-gray-100 disabled:cursor-not-allowed font-bold"
                  >
                    <option value="all">All Locations</option>
                    <option value="Hyderabad">Hyderabad Hub</option>
                    <option value="Bengaluru">Bengaluru Hub</option>
                    <option value="Chennai">Chennai Hub</option>
                  </select>
                </div>

                {/* 3. Time of Day Filter */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-cinzel text-[10px] font-bold text-gold uppercase tracking-wider">Time of Day (Sold Time)</label>
                  <select 
                    value={timeOfDayFilter} 
                    onChange={(e: any) => setTimeOfDayFilter(e.target.value)}
                    className="border border-gray-300 p-2.5 rounded focus:outline-none focus:ring-1 focus:ring-maroon bg-[#FCFBF8] text-gray-700 font-bold"
                  >
                    <option value="all">All Hours</option>
                    <option value="morning">Morning (6 AM - 12 PM)</option>
                    <option value="afternoon">Afternoon (12 PM - 5 PM)</option>
                    <option value="evening">Evening/Night (5 PM - 6 AM)</option>
                  </select>
                </div>
              </div>

              {/* Advanced HSL Graphs Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* 1. Bar chart: Orders Count Telemetry */}
                <div className="bg-gray-50 p-5 border border-gray-200 rounded-sm">
                  <h4 className="font-cinzel font-bold text-xs mb-4 text-gray-500 uppercase tracking-widest">Orders Count Telemetry (per day)</h4>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fontFamily: 'Cinzel'}} />
                        <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `${value} ord`} tick={{fontSize: 9}} />
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{fontFamily: 'EB Garamond', borderRadius: '2px'}} />
                        <Bar dataKey="ordersCount" fill="#5C0A20" radius={[2, 2, 0, 0]} name="Orders Count" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Bar chart: Gross Sales Value Telemetry */}
                <div className="bg-gray-50 p-5 border border-gray-200 rounded-sm">
                  <h4 className="font-cinzel font-bold text-xs mb-4 text-gray-500 uppercase tracking-widest">Gross Sales Value Telemetry</h4>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 9, fontFamily: 'Cinzel'}} />
                        <YAxis axisLine={false} tickLine={false} tickFormatter={(value) => `₹${value}`} tick={{fontSize: 9}} />
                        <Tooltip cursor={{fill: 'transparent'}} contentStyle={{fontFamily: 'EB Garamond', borderRadius: '2px'}} />
                        <Bar dataKey="revenue" fill="#C9943A" radius={[2, 2, 0, 0]} name="Revenue" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* 2. Pie charts: Location & Payments segregation */}
                <div className="bg-gray-50 p-5 border border-gray-200 rounded-sm grid grid-cols-1 md:grid-cols-2 gap-4">
                  
                  {/* Hub Locations Sales */}
                  <div className="flex flex-col items-center">
                    <h5 className="font-cinzel text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Sales by Location</h5>
                    <div className="h-40 w-full relative flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie 
                            data={locationChartData} 
                            cx="50%" cy="50%" 
                            innerRadius={35} outerRadius={55} 
                            paddingAngle={3} dataKey="value"
                          >
                            {locationChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="text-[9px] text-gray-500 space-y-1 mt-2 text-center">
                      {locationChartData.map((d, i) => (
                        <div key={i} className="flex items-center gap-1.5 justify-center">
                          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{backgroundColor: COLORS[i]}}></span>
                          <span>{d.name}: ₹{d.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Payment Modes Sales */}
                  <div className="flex flex-col items-center">
                    <h5 className="font-cinzel text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">Sales by Payment Mode</h5>
                    <div className="h-40 w-full relative flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie 
                            data={paymentChartData} 
                            cx="50%" cy="50%" 
                            innerRadius={35} outerRadius={55} 
                            paddingAngle={3} dataKey="value"
                          >
                            {paymentChartData.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                            ))}
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="text-[9px] text-gray-500 space-y-1 mt-2 text-center">
                      {paymentChartData.map((d, i) => (
                        <div key={i} className="flex items-center gap-1.5 justify-center">
                          <span className="w-2.5 h-2.5 rounded-full inline-block" style={{backgroundColor: COLORS[(i + 2) % COLORS.length]}}></span>
                          <span className="truncate max-w-[120px]">{d.name}: ₹{d.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>

              {/* Profit and Loss segment */}
              <div className="bg-[#FCFBF8] p-6 border border-gold/30 rounded-sm">
                <h4 className="font-cinzel font-bold text-sm mb-4 text-maroon uppercase tracking-wider">Audit Profit & Loss Balance Sheet</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs text-gray-700">
                  <div className="space-y-3.5 border-r border-gray-200 pr-6">
                    <div className="flex justify-between border-b pb-1.5"><span className="font-semibold text-gray-800">Gross Sales Revenue:</span> <span className="font-bold text-gray-900">₹{totalRevenue}</span></div>
                    <div className="pl-4 space-y-1.5 text-[11px] text-gray-500">
                      <div className="flex justify-between"><span>- Razorpay (Prepaid Cards/UPI):</span> <span>₹{revenueByPayment['Razorpay'] || 0}</span></div>
                      <div className="flex justify-between"><span>- Cash on Delivery (COD Pending):</span> <span>₹{revenueByPayment['Cash on Delivery'] || 0}</span></div>
                    </div>
                    <div className="flex justify-between border-b pb-1.5"><span className="font-semibold text-gray-850">Cost of Goods Sold (COGS - 40%):</span> <span className="font-bold text-red-600">-₹{(totalRevenue * 0.40).toFixed(2)}</span></div>
                    <div className="flex justify-between border-b pb-1.5"><span>Razorpay Card/UPI Fees (Simulated 2%):</span> <span className="font-bold text-red-600">-₹{(revenueByPayment['Razorpay'] ? revenueByPayment['Razorpay'] * 0.02 : 0).toFixed(2)}</span></div>
                    <div className="flex justify-between border-b pb-1.5"><span>Nimbuspost Shipping Fees (Estimated ₹35/order):</span> <span className="font-bold text-red-600">-₹{(orders.length * 35).toFixed(2)}</span></div>
                  </div>
                  <div className="space-y-4 pl-0 md:pl-6 flex flex-col justify-center">
                    <div className="bg-green-50/50 p-4 border border-green-200 rounded-sm">
                      <div className="flex justify-between font-cinzel font-bold text-lg text-green-700 uppercase tracking-wide">
                        <span>Net Audited Profit:</span> <span>₹{(totalRevenue - (totalRevenue * 0.40) - (revenueByPayment['Razorpay'] ? revenueByPayment['Razorpay'] * 0.02 : 0) - (orders.length * 35)).toFixed(2)}</span>
                      </div>
                      <p className="text-[10px] text-green-600 mt-2">
                        * All overheads, ingredients sourcing, and logistics freight have been deducted.
                      </p>
                    </div>
                    <p className="text-[10px] text-gray-400 italic leading-relaxed">
                      * COD order invoices represent pending status and are segregated separately. Stock levels decrement dynamically upon secure verified payment validation or COD book logging.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* REGISTERED USERS TAB PANEL (Super Admin Only) */}
          {activeTab === 'users' && isSuperAdmin && (
            <div>
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="font-cinzel font-bold text-maroon">Platform Customer & User Directory</h3>
              </div>

              {/* Pending Approvals ServiceNow Tree Queue */}
              {!loadingUsers && registeredUsers.filter(u => (u.is_blocked === 1 && u.role !== 'user') || (u.role === 'user' && u.purohit_specialization)).length > 0 && (
                <div className="m-6 p-6 border-2 border-gold/45 bg-[#FCFBF8] rounded-xl text-left animate-slide-up shadow-lg">
                  {/* Filigree gold top border accent */}
                  <div className="relative flex items-center justify-between border-b border-gold/25 pb-3 mb-6">
                    <h4 className="font-cinzel text-sm font-extrabold text-maroon uppercase tracking-widest flex items-center gap-2">
                      <ShieldAlert className="text-maroon animate-pulse" size={16} />
                      ServiceNow Tree Approvals Portal
                    </h4>
                    <span className="font-cinzel text-[9px] font-bold text-gold uppercase tracking-wider bg-maroon/10 border border-gold/35 px-3 py-1 rounded-sm">
                      ✦ Vetting Board Active ✦
                    </span>
                  </div>

                  <p className="text-[11px] text-gray-500 font-garamond italic mb-6 leading-relaxed">
                    Hari Om, Super-Admin! Under the platform's strict audit protocol, registration applications from priests, remote artisans, and location hub partners are held in a secure pending queue. Review their credential trees, verify their certificates, and select verdicts to activate their partner portals.
                  </p>

                  <div className="space-y-12">
                    {registeredUsers.filter(u => (u.is_blocked === 1 && u.role !== 'user') || (u.role === 'user' && u.purohit_specialization)).map(u => {
                      // Parsers
                      const parsePurohitSpecs = (specStr: string) => {
                        if (!specStr) return { specialization: 'Vaidik Rituals', exp: 'Vedic study', patasala: 'Veda Patasala', certDoc: '' };
                        const parts = specStr.split('|');
                        const specialization = parts[0]?.trim() || 'Vaidik Rituals';
                        let exp = 'Vedic study';
                        let patasala = 'Veda Patasala';
                        let certDoc = '';
                        parts.forEach(p => {
                          const trimP = p.trim();
                          if (trimP.startsWith('Exp:')) exp = trimP.replace('Exp:', '').trim();
                          else if (trimP.startsWith('Patasala:')) patasala = trimP.replace('Patasala:', '').trim();
                          else if (trimP.startsWith('Cert Doc:')) certDoc = trimP.replace('Cert Doc:', '').trim();
                        });
                        return { specialization, exp, patasala, certDoc };
                      };

                      const parseCottageAddress = (addrStr: string) => {
                        if (!addrStr) return { address: 'Artisan Hub Address', specialty: 'Handicrafts', purity: 'Natural Materials', productPic: '' };
                        const parts = addrStr.split('|');
                        const address = parts[0]?.trim() || 'Artisan Hub Address';
                        let specialty = 'Handicrafts';
                        let purity = 'Natural Materials';
                        let productPic = '';
                        parts.forEach(p => {
                          const trimP = p.trim();
                          if (trimP.startsWith('Specialty:')) specialty = trimP.replace('Specialty:', '').trim();
                          else if (trimP.startsWith('Materials & Purity:')) purity = trimP.replace('Materials & Purity:', '').trim();
                          else if (trimP.startsWith('Product Pic:')) productPic = trimP.replace('Product Pic:', '').trim();
                        });
                        return { address, specialty, purity, productPic };
                      };

                      const parseAdminLocation = (locStr: string) => {
                        if (!locStr) return { hub: 'Hyderabad', hours: '8:00 AM - 9:00 PM', capacity: '15 km', license: '' };
                        const parts = locStr.split('|');
                        const hub = parts[0]?.trim() || 'Hyderabad';
                        let hours = '8:00 AM - 9:00 PM';
                        let capacity = '15 km';
                        let license = '';
                        parts.forEach(p => {
                          const trimP = p.trim();
                          if (trimP.startsWith('Hours:')) hours = trimP.replace('Hours:', '').trim();
                          else if (trimP.startsWith('Delivery Capacity:')) capacity = trimP.replace('Delivery Capacity:', '').trim();
                          else if (trimP.startsWith('Partner ID Doc:')) license = trimP.replace('Partner ID Doc:', '').trim();
                        });
                        return { hub, hours, capacity, license };
                      };

                      const purohit = (u.role === 'purohit' || u.role === 'user') ? parsePurohitSpecs(u.purohit_specialization) : null;
                      const artisan = u.role === 'cottage_partner' ? parseCottageAddress(u.cottage_address) : null;
                      const hubAdmin = u.role === 'admin' ? parseAdminLocation(u.location) : null;
                      const dateStr = u.created_at ? new Date(u.created_at).toLocaleDateString('en-US', {
                        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit'
                      }) : 'Recently';

                      const serviceRequestID = `SR-${u.id.replace('usr-', '').toUpperCase()}`;

                      return (
                        <div key={u.id} className="relative bg-white border border-gold/25 p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between text-left">
                          {/* Ticket Header Banner */}
                          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-maroon via-gold to-maroon rounded-t-2xl"></div>
                          
                          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 mb-4 border-b border-gray-150 pb-3">
                            <div>
                              <span className="font-cinzel text-xs font-bold text-gold uppercase tracking-wider">✦ Pending Request: {serviceRequestID}</span>
                              <h5 className="font-cinzel text-md font-extrabold text-maroon tracking-wider uppercase mt-0.5">{u.name}</h5>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-[10px] text-gray-400 font-mono font-bold mr-2">{dateStr}</span>
                              <span className={`px-3 py-1 rounded-full font-cinzel font-bold text-[9px] uppercase tracking-wider border shadow-xs ${
                                (u.role === 'purohit' || (u.role === 'user' && u.purohit_specialization)) ? 'bg-gold/15 text-maroon border-gold/30' : 
                                u.role === 'cottage_partner' ? 'bg-indigo-50 text-indigo-700 border-indigo-200' :
                                'bg-maroon/10 text-maroon border-maroon/20'
                              }`}>
                                {u.role === 'user' && u.purohit_specialization ? '🕉️ Pending Acharya Upgrade' : u.role === 'purohit' ? '🕉️ Vaidik Acharya' : u.role === 'cottage_partner' ? '🎨 Cottage Artisan' : '🏢 Location Hub Partner'}
                              </span>
                            </div>
                          </div>

                          {/* Visual ServiceNow-Style Tree Connector Structure */}
                          <div className="relative pl-8 border-l-2 border-gold/20 ml-2 md:ml-4 space-y-6">
                            
                            {/* Branch 1: Node Root Intake */}
                            <div className="relative">
                              {/* Glowing tree node ring */}
                              <div className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-white border-2 border-gold flex items-center justify-center shadow-xs">
                                <div className="w-1.5 h-1.5 rounded-full bg-maroon animate-ping"></div>
                              </div>
                              <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block mb-1">
                                ✦ Node 1: Verification Intake Desk
                              </span>
                              <div className="bg-[#FAF7F2] p-3 rounded-lg border border-gold/20 text-xs text-gray-700 grid grid-cols-1 md:grid-cols-2 gap-3 leading-relaxed">
                                <p><strong>Email Address:</strong> <span className="text-maroon font-bold font-mono">{u.email}</span></p>
                                <p><strong>Registered Phone:</strong> <span className="text-maroon font-bold font-mono">{u.phone || 'None provided'}</span></p>
                                <p><strong>Identity Status:</strong> <span className="text-emerald-700 font-bold">✓ Devotee OTP Validated</span></p>
                                <p><strong>Intake Jurisdiction:</strong> <strong>{u.role === 'admin' && hubAdmin ? hubAdmin.hub : (u.location ? u.location.split('|')[0].trim() : 'Hyderabad')} Hub</strong></p>
                              </div>
                            </div>

                            {/* Branch 1.5: ₹11 Token Payment Audit */}
                            {u.role === 'purohit' && (
                              <div className="relative">
                                <div className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-white border-2 border-gold flex items-center justify-center shadow-xs">
                                  <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                                </div>
                                <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block mb-1">
                                  ✦ Node 1.5: ₹11 Token Payment Audit
                                </span>
                                <div className="bg-[#FAF7F2] p-3 rounded-lg border border-gold/20 text-xs text-gray-700 grid grid-cols-1 md:grid-cols-2 gap-3 leading-relaxed">
                                  <p><strong>Verification Dakshina:</strong> <span className="text-maroon font-bold">₹{u.payment_amount || '11.00'} Token</span></p>
                                  <p><strong>Transaction Reference ID:</strong> <span className="text-maroon font-bold font-mono">{u.payment_transaction_id || 'Not Provided'}</span></p>
                                  <p><strong>Payment Status:</strong> 
                                    <span className={`ml-1.5 px-2 py-0.5 rounded font-bold uppercase text-[9px] tracking-wider border ${
                                      u.payment_status === 'success'
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-amber-50 text-amber-705 border-amber-200 animate-pulse'
                                    }`}>
                                      {u.payment_status || 'Pending Verification'}
                                    </span>
                                  </p>
                                  <p><strong>Intake Direct Verification:</strong> Check matching UPI transaction ledger before approval.</p>
                                </div>
                              </div>
                            )}

                            {/* Branch 2: Credentials Audit */}
                            <div className="relative">
                              <div className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-white border-2 border-gold flex items-center justify-center shadow-xs">
                                <div className="w-1.5 h-1.5 rounded-full bg-gold"></div>
                              </div>
                              <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block mb-1">
                                ✦ Node 2: Credentials & Qualification Audit
                              </span>
                              
                              <div className="bg-[#FAF7F2] p-3 rounded-lg border border-gold/20 text-xs text-gray-700 space-y-3 leading-relaxed">
                                {u.role === 'purohit' && purohit && (
                                  <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      <p><strong>Ritual Specializations:</strong> {purohit.specialization}</p>
                                      <p><strong>Standard Dakshina:</strong> <span className="text-maroon font-bold">₹{u.purohit_fee || 3500} Dakshina</span></p>
                                      <p><strong>Veda Study Experience:</strong> {purohit.exp}</p>
                                      <p><strong>Veda Patasala Reference:</strong> {purohit.patasala}</p>
                                    </div>
                                    {purohit.certDoc && (
                                      <div className="pt-2 border-t border-gold/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <p><strong>Vedic Certificate Proof Document:</strong></p>
                                        <a 
                                          href={purohit.certDoc} 
                                          target="_blank" 
                                          rel="noreferrer" 
                                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-[9px] uppercase tracking-wider rounded-sm transition-colors shadow-xs"
                                        >
                                          <FileText size={10} /> View Certificate Link ↗
                                        </a>
                                      </div>
                                    )}
                                  </>
                                )}

                                {u.role === 'cottage_partner' && artisan && (
                                  <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      <p><strong>Artisan Specialty Category:</strong> {u.cottage_category || 'Dhoop & Agarbatti'}</p>
                                      <p><strong>Handicraft Expertise:</strong> {artisan.specialty}</p>
                                      <p><strong>Materials & Purity Metric:</strong> <span className="text-emerald-700 font-bold">{artisan.purity}</span></p>
                                      <p><strong>Monthly Sourcing Capacity:</strong> {u.cottage_capacity || '500 packs / month'}</p>
                                    </div>
                                    <p><strong>Artisan Production Unit Address:</strong> {artisan.address}</p>
                                    {artisan.productPic && (
                                      <div className="pt-2 border-t border-gold/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <p><strong>Product Sample Reference:</strong></p>
                                        <a 
                                          href={artisan.productPic} 
                                          target="_blank" 
                                          rel="noreferrer" 
                                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-[9px] uppercase tracking-wider rounded-sm transition-colors shadow-xs"
                                        >
                                          <FileText size={10} /> View Product Sample ↗
                                        </a>
                                      </div>
                                    )}
                                  </>
                                )}

                                {u.role === 'admin' && hubAdmin && (
                                  <>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                      <p><strong>Allocated Center Hub:</strong> <span className="font-bold text-maroon">{hubAdmin.hub} Hub Center</span></p>
                                      <p><strong>Operating Service Hours:</strong> {hubAdmin.hours}</p>
                                      <p><strong>Location Delivery Radius:</strong> {hubAdmin.capacity}</p>
                                    </div>
                                    {hubAdmin.license && (
                                      <div className="pt-2 border-t border-gold/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                        <p><strong>Hub Business License ID / Partner Doc:</strong></p>
                                        <a 
                                          href={hubAdmin.license} 
                                          target="_blank" 
                                          rel="noreferrer" 
                                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-[9px] uppercase tracking-wider rounded-sm transition-colors shadow-xs"
                                        >
                                          <FileText size={10} /> View License Proof ↗
                                        </a>
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>

                            {/* Branch 3: Partner Portal Dynamic Provisioning */}
                            <div className="relative">
                              <div className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-white border-2 border-gold flex items-center justify-center shadow-xs">
                                <div className="w-1.5 h-1.5 rounded-full bg-gold"></div>
                              </div>
                              <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block mb-1">
                                ✦ Node 3: System Cooperative Workspace Routing
                              </span>
                              <div className="bg-[#FAF7F2] p-3 rounded-lg border border-gold/20 text-xs text-gray-700 leading-relaxed space-y-1.5">
                                <p className="font-bold text-maroon">Auto-Provisioned Services upon Approval:</p>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-gray-650">
                                  <div className="bg-white p-2 border border-gold/10 rounded-sm">
                                    💰 <strong>Dakshina Ledger Desk:</strong> Provision active direct-dakshina settlement accounts.
                                  </div>
                                  <div className="bg-white p-2 border border-gold/10 rounded-sm">
                                    🏫 <strong>Virtual Room Desk:</strong> Establish automatic Google Meet video channels.
                                  </div>
                                  <div className="bg-white p-2 border border-gold/10 rounded-sm">
                                    📦 <strong>Logistics Routing:</strong> Enable direct fair-trade collection lists.
                                  </div>
                                </div>
                              </div>
                            </div>

                            {/* Branch 4: ServiceNow Workflow Steps */}
                            <div className="relative">
                              <div className="absolute -left-[41px] top-1 w-5 h-5 rounded-full bg-white border-2 border-gold flex items-center justify-center shadow-xs">
                                <div className="w-1.5 h-1.5 rounded-full bg-gold"></div>
                              </div>
                              <span className="text-[10px] font-cinzel font-bold text-gold tracking-widest uppercase block mb-1">
                                ✦ Node 4: ServiceNow Workflow Phase Stages
                              </span>
                              <div className="flex flex-wrap gap-3 font-cinzel text-[9px] font-bold uppercase tracking-wider">
                                <div className="bg-emerald-50 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-sm flex items-center gap-1 shadow-xs">
                                  <Check size={10} /> Step 1: ID Verified
                                </div>
                                <div className="bg-emerald-50 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-sm flex items-center gap-1 shadow-xs">
                                  <Check size={10} /> Step 2: Documents Vetted
                                </div>
                                <div className="bg-emerald-50 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-sm flex items-center gap-1 shadow-xs">
                                  <Check size={10} /> Step 3: Hub Allocated
                                </div>
                                <div className="bg-amber-50 text-amber-800 border border-amber-300 px-2.5 py-1 rounded-sm flex items-center gap-1 shadow-xs animate-pulse">
                                  ⌛ Step 4: Final Verdict Pending
                                </div>
                              </div>
                            </div>

                            {/* Branch 5: Super Admin Verdict Actions */}
                            <div className="relative pt-2">
                              <div className="absolute -left-[41px] top-3 w-5 h-5 rounded-full bg-maroon border-2 border-gold flex items-center justify-center shadow-xs">
                                <div className="w-1.5 h-1.5 rounded-full bg-gold-pale animate-ping"></div>
                              </div>
                              
                              <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                  onClick={() => handleApproveUser(u)}
                                  className="flex-1 bg-gradient-to-r from-maroon to-maroon-md hover:from-maroon-md hover:to-maroon text-gold-pale py-3 px-4 font-cinzel text-[10px] font-bold uppercase tracking-widest rounded-lg shadow-md transition-all active:scale-98 flex items-center justify-center gap-2 border border-gold/30"
                                >
                                  🌿 Approve & Provision Partner Account
                                </button>
                                <button
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="px-6 py-3 border border-red-300 hover:border-red-400 text-red-700 bg-red-50/50 hover:bg-red-50 font-cinzel text-[10px] font-bold uppercase tracking-widest rounded-lg shadow-sm transition-all active:scale-98 flex items-center justify-center gap-2"
                                >
                                  Declined (Wipe Record)
                                </button>
                              </div>
                            </div>

                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
              
              {loadingUsers ? (
                <div className="p-8 text-center text-xs text-gray-500 font-garamond italic">Fetching secure user directories...</div>
              ) : (
                <div className="overflow-x-auto font-sans">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50 text-gray-600 font-cinzel uppercase tracking-wider border-b">
                      <tr>
                        <th className="px-6 py-3.5">User Details</th>
                        <th className="px-6 py-3.5">Contact Email</th>
                        <th className="px-6 py-3.5">Contact Phone</th>
                        <th className="px-6 py-3.5">System Role</th>
                        <th className="px-6 py-3.5">Purity Location</th>
                        <th className="px-6 py-3.5">Account Status</th>
                        <th className="px-6 py-3.5 text-right">Moderation Lock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {registeredUsers.map(u => (
                        <tr key={u.id} className="hover:bg-gray-50/50">
                          <td className="px-6 py-4">
                            <span className="font-bold text-gray-800 block text-xs">{u.name}</span>
                            <span className="text-[9px] font-mono text-gray-400 block">{u.id}</span>
                          </td>
                          <td className="px-6 py-4 text-gray-600">{u.email}</td>
                          <td className="px-6 py-4 text-gray-600 font-mono">{u.phone || 'none'}</td>
                          <td className="px-6 py-4 text-gray-650">
                            {u.role === 'super_admin' ? (
                              <span className="capitalize font-bold text-maroon text-[10px] tracking-wider">Super Admin</span>
                            ) : (
                              <select
                                value={u.role}
                                onChange={async (e) => {
                                  const newRole = e.target.value;
                                  const newLoc = u.location || 'Hyderabad';
                                  await handleRoleUpdate(u.id, newRole, newLoc);
                                }}
                                className="bg-white border border-gray-300 rounded text-xs px-2 py-1 focus:outline-none focus:border-maroon font-sans font-bold text-maroon"
                              >
                                <option value="user">User (Customer)</option>
                                <option value="admin">Admin (Partner)</option>
                                <option value="purohit">Purohit (Acharya)</option>
                                <option value="cottage_partner">Artisan (Cottage)</option>
                              </select>
                            )}
                          </td>
                          <td className="px-6 py-4 text-gray-500">
                            {u.role === 'admin' ? (
                              <select
                                value={u.location || 'Hyderabad'}
                                onChange={async (e) => {
                                  await handleRoleUpdate(u.id, u.role, e.target.value);
                                }}
                                className="bg-white border border-gray-300 rounded text-xs px-2 py-1 focus:outline-none focus:border-maroon font-sans text-gray-700"
                              >
                                <option value="Hyderabad">Hyderabad Hub</option>
                                <option value="Bengaluru">Bengaluru Hub</option>
                                <option value="Chennai">Chennai Hub</option>
                              </select>
                            ) : (
                              <span>{u.location || 'Global/Customer'}</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-sm font-bold text-[9px] uppercase tracking-widest border ${u.is_blocked === 1 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                              {u.is_blocked === 1 ? 'Suspended' : 'Active'}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right flex items-center justify-end gap-2">
                            {u.role !== 'super_admin' ? (
                              <>
                                <button 
                                  onClick={() => handleToggleUserBlock(u.id, u.is_blocked !== 1)}
                                  className={`px-2.5 py-1 font-cinzel text-[9px] uppercase tracking-widest font-bold border rounded-sm ${u.is_blocked === 1 ? 'bg-green-50 text-green-700 border-green-200 hover:bg-green-100' : 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100'}`}
                                >
                                  {u.is_blocked === 1 ? 'Activate Account' : 'Suspend Account'}
                                </button>
                                <button 
                                  onClick={() => handleDeleteUser(u.id)}
                                  className="px-2.5 py-1 font-cinzel text-[9px] uppercase tracking-widest font-bold border border-red-300 text-red-600 bg-red-50 hover:bg-red-100 rounded-sm"
                                >
                                  Delete Account
                                </button>
                              </>
                            ) : (
                              <span className="text-[10px] text-gray-400 uppercase font-cinzel">Immune</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* VISITORS ANALYTICS TAB PANEL (Telemetry) */}
          {activeTab === 'visitors' && (
            <div className="p-8 space-y-8 font-sans">
              <div className="flex justify-between items-center border-b border-gray-200 pb-4">
                <h3 className="font-cinzel font-bold text-lg text-maroon uppercase tracking-wider flex items-center gap-2">
                  <Radio size={18} className="text-red-500 animate-pulse" /> Live visitor Traffic Telemetry (Who Watched)
                </h3>
                <span className="text-[10px] bg-red-50 text-red-700 px-3 py-1 font-bold border border-red-200 uppercase tracking-widest rounded-sm">Live Sessions: {liveWatchersCount} active</span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-50 p-5 border border-gray-150 rounded-sm text-center">
                  <h4 className="font-cinzel text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Hyderabad Segment</h4>
                  <div className="text-3xl font-bold font-cinzel text-maroon">{Math.floor(liveWatchersCount * 0.45)}</div>
                  <span className="text-[10px] text-gray-400 block mt-1">45% total visitors traffic</span>
                </div>
                <div className="bg-gray-50 p-5 border border-gray-150 rounded-sm text-center">
                  <h4 className="font-cinzel text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Bengaluru Segment</h4>
                  <div className="text-3xl font-bold font-cinzel text-maroon">{Math.floor(liveWatchersCount * 0.30)}</div>
                  <span className="text-[10px] text-gray-400 block mt-1">30% total visitors traffic</span>
                </div>
                <div className="bg-gray-50 p-5 border border-gray-150 rounded-sm text-center">
                  <h4 className="font-cinzel text-xs font-bold text-gray-400 uppercase tracking-widest mb-3">Chennai Segment</h4>
                  <div className="text-3xl font-bold font-cinzel text-maroon">{Math.floor(liveWatchersCount * 0.25)}</div>
                  <span className="text-[10px] text-gray-400 block mt-1">25% total visitors traffic</span>
                </div>
              </div>

              {/* Dynamic activity logger */}
              <div className="bg-gray-50 p-6 border border-gray-200 rounded-sm">
                <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest border-b pb-3 mb-4 flex items-center gap-2">
                  <Bell size={14} className="text-gold" /> Live Storefront Activity Feeds
                </h4>
                
                <div className="space-y-3 font-sans text-xs">
                  {telemetryLogs.map((log) => (
                    <div key={log.id} className="flex justify-between items-center bg-white p-3 border border-gray-100 rounded-sm">
                      <span className="font-bold text-gray-700">{log.event}</span>
                      <div className="flex gap-4 items-center">
                        <span className="text-[10px] text-gold font-bold bg-gold/15 px-2 py-0.5 rounded-sm">{log.location}</span>
                        <span className="text-[10px] text-gray-400">{log.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* CONFIGURATION & SECURITY SETTINGS */}
          {activeTab === 'config' && (
            <div className="p-8 space-y-6 font-sans">
              <h3 className="font-cinzel font-bold text-maroon border-b pb-3 uppercase tracking-wider">Logistics & Hub Configurations</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed text-gray-600">
                <div className="border p-5 rounded bg-gray-50 space-y-3">
                  <h4 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-widest mb-2">Razorpay Checkout Gateway</h4>
                  <p>Status: <span className="text-green-700 font-bold">ACTIVE (Pre-authorized sandbox)</span></p>
                  <p>Key ID Mapping: <span className="font-mono text-gray-800">{import.meta.env.VITE_RAZORPAY_KEY || 'rzp_test_mockkey'}</span></p>
                  <p className="text-[10px] text-gray-400 leading-normal mt-2">
                    * To change details, insert your `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` inside the `.env.local` file at `/backend/.env.local`.
                  </p>
                </div>

                <div className="border p-5 rounded bg-gray-50 space-y-3">
                  <h4 className="font-cinzel text-sm font-bold text-maroon uppercase tracking-widest mb-2">Nimbuspost Dispatch Operations</h4>
                  <p>Status: <span className="text-green-700 font-bold">ACTIVE (Delhivery APIs loaded)</span></p>
                  <p>Pickup Location Default: <span className="font-bold">Nizampet Main Hub, Hyderabad</span></p>
                  <p className="text-[10px] text-gray-400 leading-normal mt-2">
                    * Set credentials `NIMBUSPOST_EMAIL` and `NIMBUSPOST_PASSWORD` in the backend environment directory to activate live automated dispatch.
                  </p>
                </div>
              </div>

              {/* Platform Security Panel */}
              <div className="border p-6 rounded-lg bg-white shadow-sm border-gray-255">
                <h4 className="font-cinzel text-xs font-bold text-maroon mb-4 uppercase tracking-widest flex items-center gap-2">
                  <Shield size={16} />
                  <span>Platform Security Panel</span>
                </h4>
                {loadingSettings ? (
                  <p className="text-gray-400 italic text-center py-4">Loading security parameters...</p>
                ) : (
                  <form onSubmit={saveSettings} className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-gray-50 rounded border border-gray-150">
                      <div>
                        <span className="font-bold text-gray-800 text-xs block text-left">Enforce Two-Factor Authentication (MFA)</span>
                        <span className="text-[10px] text-gray-500 block text-left">Require all administrative and priest accounts to verify TOTP code.</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={mfaEnforced}
                          onChange={(e) => setMfaEnforced(e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-250 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-maroon"></div>
                      </label>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Administrative Session Timeout (Hours)</span>
                        <input
                          type="number"
                          min="1"
                          max="168"
                          value={sessionTimeout}
                          onChange={(e) => setSessionTimeout(e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm text-xs font-mono"
                          required
                        />
                      </div>
                      <div>
                        <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Max Login Attempts (Before Lockout)</span>
                        <input
                          type="number"
                          min="3"
                          max="20"
                          value={maxLoginAttempts}
                          onChange={(e) => setMaxLoginAttempts(e.target.value)}
                          className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm text-xs font-mono"
                          required
                        />
                      </div>
                    </div>

                    <div className="text-left">
                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-[10px] uppercase tracking-widest px-6 py-2.5 rounded shadow-sm transition-all duration-200"
                      >
                        {savingSettings ? 'Saving Settings...' : 'Save Configurations ✦'}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* Hub Locations Management */}
              <div className="border p-6 rounded-lg bg-white shadow-sm border-gray-255 space-y-4">
                <div className="flex justify-between items-center border-b pb-3 border-gray-150">
                  <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest flex items-center gap-2">
                    <Globe size={16} />
                    <span>Hub Locations Management</span>
                  </h4>
                  <button
                    onClick={() => {
                      setHubModalMode('add');
                      setHubName('');
                      setHubHours('');
                      setHubCoverage('');
                      setHubLicense('');
                      setShowHubModal(true);
                    }}
                    className="flex items-center gap-1.5 bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-[9px] uppercase tracking-wider px-3 py-1.5 rounded-sm transition-colors"
                  >
                    <Plus size={12} />
                    <span>Add Hub Office</span>
                  </button>
                </div>

                {loadingHubs ? (
                  <p className="text-gray-400 italic text-center py-4">Loading hub offices...</p>
                ) : hubs.length === 0 ? (
                  <p className="text-gray-400 italic text-center py-4">No regional hub offices registered.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {hubs.map((h) => (
                      <div key={h.id} className="border border-gray-150 p-4 rounded bg-gray-50 flex flex-col justify-between space-y-3 relative hover:shadow-xs transition-shadow text-left">
                        <div className="space-y-1">
                          <span className="font-mono text-[9px] text-gray-400 block font-bold">ID: {h.id}</span>
                          <h5 className="font-bold text-gray-800 text-xs font-cinzel">{h.name}</h5>
                          
                          <div className="flex items-center gap-1.5 text-gray-650 text-[10px] mt-2">
                            <Clock size={12} className="text-gold" />
                            <span>{h.hours || 'N/A'}</span>
                          </div>
                          
                          <div className="flex items-center gap-1.5 text-gray-650 text-[10px]">
                            <MapPin size={12} className="text-gold" />
                            <span>Coverage: {h.coverage || 'N/A'}</span>
                          </div>

                          {h.license && (
                            <div className="mt-2.5">
                              <span className="text-[8px] text-gray-400 block font-bold uppercase">License Documents:</span>
                              <a href={h.license} target="_blank" rel="noreferrer" className="text-[10px] text-maroon hover:underline block truncate font-mono">
                                View Uploaded Document 📄
                              </a>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 border-t pt-2.5 border-gray-200/60 mt-auto">
                          <button
                            onClick={() => {
                              setHubModalMode('edit');
                              setEditingHubId(h.id);
                              setHubName(h.name);
                              setHubHours(h.hours);
                              setHubCoverage(h.coverage);
                              setHubLicense(h.license);
                              setShowHubModal(true);
                            }}
                            className="flex items-center gap-1 text-[9px] font-bold text-maroon hover:text-gold uppercase tracking-wider"
                          >
                            <Edit2 size={10} />
                            <span>Edit</span>
                          </button>
                          <span className="text-gray-300">|</span>
                          <button
                            onClick={() => handleDeleteHub(h.id)}
                            className="flex items-center gap-1 text-[9px] font-bold text-red-650 hover:text-red-800 uppercase tracking-wider"
                          >
                            <Trash2 size={10} />
                            <span>Delete</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Administrative Notification feeds list */}
              <div className="border p-5 rounded bg-white">
                <h4 className="font-cinzel text-xs font-bold text-maroon mb-4 uppercase tracking-widest flex justify-between items-center">
                  <span>Administrative Logs</span>
                  {notifications && notifications.filter(n => n.read === 0).length > 0 && (
                    <span className="bg-gold/15 text-[#C9943A] text-[9px] font-bold px-2.5 py-1 uppercase tracking-widest border border-gold/30">
                      {notifications.filter(n => n.read === 0).length} New Alerts
                    </span>
                  )}
                </h4>
                <div className="space-y-3 font-sans text-xs max-h-96 overflow-y-auto pr-2">
                  {!notifications || notifications.length === 0 ? (
                    <p className="text-gray-400 italic text-center py-8">No administrative alerts recorded.</p>
                  ) : (
                    notifications.map(n => (
                      <div key={n.id} className={`p-3 border rounded-sm flex justify-between items-start gap-3 transition-all ${n.read === 1 ? 'bg-gray-50/50 border-gray-150 opacity-70' : 'bg-gold-pale/10 border-gold/30 shadow-xs'}`}>
                        <div className="flex items-start gap-3">
                          <Bell size={15} className={n.read === 1 ? 'text-gray-400 mt-0.5' : 'text-gold mt-0.5'} />
                          <div>
                            <p className={`font-bold ${n.read === 1 ? 'text-gray-650' : 'text-gray-900'}`}>{n.title}</p>
                            <p className="text-gray-650 mt-0.5 leading-normal">{n.desc}</p>
                            <span className="text-[8px] text-gray-400 block mt-1.5 font-mono">{new Date(n.created_at || Date.now()).toLocaleString()}</span>
                          </div>
                        </div>
                        {n.read === 0 && (
                          <button 
                            onClick={() => markNotificationRead(n.id)}
                            className="text-[9px] font-bold uppercase tracking-widest font-cinzel text-maroon hover:text-gold bg-white border border-maroon/20 hover:border-gold px-2.5 py-1 rounded-xs flex-shrink-0 transition-colors"
                          >
                            Mark Read
                          </button>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}



              {/* ✦ NEW: SUPER-ADMIN EXHAUSTIVE AUDIT LOGS ✦ */}
              {isSuperAdmin && (
                <div className="space-y-8 mt-10 pt-10 border-t border-gray-200 text-left">
                  
                  {/* Global Bookings Audit Ledger */}
                  <div className="space-y-4">
                    <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20">
                      <h4 className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
                        🛡️ Global Priest Bookings Audit Ledger (Super-Admin)
                      </h4>
                    </div>
                    
                    <div className="border border-gray-200 rounded overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[800px]">
                        <thead className="bg-gray-50 text-gray-600 font-cinzel uppercase tracking-wider border-b">
                          <tr>
                            <th className="px-6 py-3.5">Booking ID</th>
                            <th className="px-6 py-3.5">Ritual & Date</th>
                            <th className="px-6 py-3.5">Assigned Priest</th>
                            <th className="px-6 py-3.5">Devotee Contact</th>
                            <th className="px-6 py-3.5">Address</th>
                            <th className="px-6 py-3.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {adminBookings.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-8 text-center text-gray-400 italic">No bookings recorded on the platform yet.</td>
                            </tr>
                          ) : (
                            adminBookings.map(b => (
                              <tr key={b.id} className="hover:bg-gray-50/30">
                                <td className="px-6 py-4 font-mono font-bold text-gray-500">{b.id}</td>
                                <td className="px-6 py-4">
                                  <span className="font-bold text-gray-800 block">{b.pooja_type}</span>
                                  <span className="text-[10px] text-gray-400 block font-cinzel">{b.booking_date} | {b.time_slot}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="font-bold text-gray-700 block font-cinzel">{b.purohit_name}</span>
                                  <span className="text-[10px] text-gray-400 block uppercase tracking-widest">Hub: {b.purohit_location}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="font-bold text-gray-700 block">{b.user_name}</span>
                                  <span className="text-[10px] text-gray-500 font-mono block">{b.user_phone}</span>
                                </td>
                                <td className="px-6 py-4 max-w-xs">
                                  <p className="text-[10px] text-gray-600 font-garamond italic truncate" title={b.address}>{b.address}</p>
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <span className="px-2 py-0.5 rounded-sm font-bold text-[9px] uppercase tracking-wider bg-green-50 text-green-700 border border-green-200">
                                    {b.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Platform Quotes Exchange Tracker */}
                  <div className="space-y-4">
                    <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20">
                      <h4 className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
                        🛡️ Platform Ceremony Quotes Exchange Tracker (Super-Admin)
                      </h4>
                    </div>

                    <div className="border border-gray-200 rounded overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[800px]">
                        <thead className="bg-gray-50 text-gray-600 font-cinzel uppercase tracking-wider border-b">
                          <tr>
                            <th className="px-6 py-3.5">Quote ID</th>
                            <th className="px-6 py-3.5">Devotee Name</th>
                            <th className="px-6 py-3.5">Puja Ceremony</th>
                            <th className="px-6 py-3.5">Preferred Date</th>
                            <th className="px-6 py-3.5">Priest / Status</th>
                            <th className="px-6 py-3.5 text-right">Quote Bid Amount</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {adminQuotes.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-8 text-center text-gray-400 italic">No quotes exchange transactions recorded on the platform yet.</td>
                            </tr>
                          ) : (
                            adminQuotes.map(q => (
                              <tr key={q.id} className="hover:bg-gray-50/30">
                                <td className="px-6 py-4 font-mono font-bold text-gray-500">{q.id}</td>
                                <td className="px-6 py-4 font-bold text-gray-800">{q.user_name}</td>
                                <td className="px-6 py-4">
                                  <span className="font-bold text-gray-850 block">{q.puja_type}</span>
                                  <p className="text-[10px] text-gray-500 font-garamond italic truncate max-w-xs" title={q.details}>Details: {q.details}</p>
                                </td>
                                <td className="px-6 py-4 font-cinzel text-gray-500">{q.preferred_date}</td>
                                <td className="px-6 py-4">
                                  <span className="font-bold text-gray-700 block font-cinzel">{q.purohit_name || 'Hub Assigned'}</span>
                                  <span className={`px-2 py-0.5 rounded-sm font-bold text-[8px] uppercase tracking-widest border inline-block mt-0.5 ${
                                    q.status === 'Accepted' ? 'bg-green-50 text-green-700 border-green-200' :
                                    q.status === 'Rejected' ? 'bg-red-50 text-red-700 border-red-200' :
                                    q.status === 'Quote Sent' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                    'bg-yellow-50 text-yellow-700 border-yellow-200'
                                  }`}>
                                    {q.status}
                                  </span>
                                </td>
                                <td className="px-6 py-4 text-right font-cinzel font-bold text-maroon text-sm">
                                  {q.quote_amount > 0 ? `₹${q.quote_amount}` : <span className="text-gray-400 italic text-xs">Waiting bid</span>}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Global Horoscope Consultations Audit Ledger */}
                  <div className="space-y-4">
                    <div className="bg-maroon/5 p-4 rounded-xl border border-gold/20">
                      <h4 className="font-cinzel text-xs text-maroon font-bold tracking-widest uppercase">
                        🛡️ Global Horoscope Consultations Audit Ledger (Super-Admin)
                      </h4>
                    </div>

                    <div className="border border-gray-200 rounded overflow-x-auto">
                      <table className="w-full text-left text-xs min-w-[800px]">
                        <thead className="bg-gray-50 text-gray-600 font-cinzel uppercase tracking-wider border-b">
                          <tr>
                            <th className="px-6 py-3.5">Consultation ID</th>
                            <th className="px-6 py-3.5">Devotee Name</th>
                            <th className="px-6 py-3.5">Birth Coordinates (DOB/TOB/POB)</th>
                            <th className="px-6 py-3.5">Requested Slot</th>
                            <th className="px-6 py-3.5">Astrologer / Meeting Room</th>
                            <th className="px-6 py-3.5 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 bg-white">
                          {adminHoroscopes.length === 0 ? (
                            <tr>
                              <td colSpan={6} className="px-6 py-8 text-center text-gray-400 italic">No horoscope consultation sessions registered yet.</td>
                            </tr>
                          ) : (
                            adminHoroscopes.map(h => (
                              <tr key={h.id} className="hover:bg-gray-50/30">
                                <td className="px-6 py-4 font-mono font-bold text-gray-500">{h.id}</td>
                                <td className="px-6 py-4">
                                  <span className="font-bold text-gray-800 block">{h.name || h.user_name}</span>
                                  <span className="text-[10px] text-gray-500 font-mono block">{h.user_phone || 'N/A'}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="font-semibold text-gray-700 block">DOB: {h.dob}</span>
                                  <span className="text-[10px] text-gray-500 block">TOB: {h.tob} | POB: {h.pob}</span>
                                </td>
                                <td className="px-6 py-4 font-cinzel text-gray-650">
                                  <span className="font-bold block">{h.slot_date}</span>
                                  <span className="text-[10px] block">{h.slot_time}</span>
                                </td>
                                <td className="px-6 py-4">
                                  <span className="font-bold text-gray-700 block font-cinzel">{h.priest_name || 'Unassigned / Hub Pool'}</span>
                                  {h.google_meet_link ? (
                                    <a href={h.google_meet_link} target="_blank" rel="noreferrer" className="text-maroon font-bold hover:underline block text-[10px] mt-0.5">
                                      Join Video Meet 🎥
                                    </a>
                                  ) : (
                                    <span className="text-gray-400 italic text-[10px] block mt-0.5">Awaiting link</span>
                                  )}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <span className={`px-2 py-0.5 rounded-sm font-bold text-[8px] uppercase tracking-widest border inline-block ${
                                    h.status === 'Confirmed' ? 'bg-green-50 text-green-700 border-green-200' :
                                    h.status === 'Pending_Confirmation' ? 'bg-yellow-50 text-yellow-700 border-yellow-200 animate-pulse' :
                                    'bg-gray-50 text-gray-500 border-gray-200'
                                  }`}>
                                    {h.status}
                                  </span>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              )}

          {/* SATSANG AUDIT TAB PANEL */}
          {activeTab === 'satsang' && isSuperAdmin && (
            <div>
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-wrap justify-between items-center gap-4">
                <h3 className="font-cinzel font-bold text-maroon">🛡️ Satsang Q&A Forum Security Audit Ledger</h3>
                <span className="text-[10px] bg-gold/20 text-maroon border border-gold/30 px-2 py-0.5 rounded font-cinzel font-bold">Super-Admin Oversight</span>
              </div>

              <div className="p-6 space-y-6">
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded text-xs text-yellow-800 leading-relaxed">
                  <strong>🔒 Privacy Policy Oversight Desk</strong>: Private-mode spiritual questions asked by devotees are masked on the live storefront. Purohits are allowed to view and reply to them, but once answered, they are dynamically archived. This security ledger lists ALL questions, showing real devotee names, phone details, and exact reply histories for absolute auditing transparency and platform protection.
                </div>

                <div className="border border-gray-200 rounded overflow-x-auto">
                  <table className="w-full text-left text-xs min-w-[800px]">
                    <thead className="bg-gray-50 text-gray-600 font-cinzel uppercase tracking-wider border-b">
                      <tr>
                        <th className="px-6 py-3.5">Query ID</th>
                        <th className="px-6 py-3.5">Devotee Question</th>
                        <th className="px-6 py-3.5">Privacy & Status</th>
                        <th className="px-6 py-3.5">Replies & Edit Logs</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 bg-white">
                      {adminQueries.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="px-6 py-8 text-center text-gray-400 italic">No Satsang queries transactions recorded yet.</td>
                        </tr>
                      ) : (
                        adminQueries.map(q => (
                          <tr key={q.id} className="hover:bg-gray-50/30">
                            <td className="px-6 py-4 font-mono font-bold text-gray-500">{q.id}</td>
                            <td className="px-6 py-4">
                              <span className="font-bold text-gray-850 block">"{q.question}"</span>
                              <span className="text-[10px] text-gray-400 block font-cinzel">Category: {q.category}</span>
                              <span className="text-[10px] text-gray-500 font-mono block">Real Author: <strong>{q.user_name}</strong></span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-1">
                                <span className={`px-2 py-0.5 rounded-sm font-bold text-[8px] uppercase tracking-widest border inline-block text-center ${
                                  q.is_private === 1 ? 'bg-amber-50 text-amber-700 border-amber-200' : 'bg-gray-50 text-gray-500 border-gray-200'
                                }`}>
                                  {q.is_private === 1 ? '🔒 Private' : '🌐 Public'}
                                </span>
                                <span className={`px-2 py-0.5 rounded-sm font-bold text-[8px] uppercase tracking-widest border inline-block text-center ${
                                  q.is_deleted === 1 ? 'bg-red-50 text-red-700 border-red-200' : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                }`}>
                                  {q.is_deleted === 1 ? '🗑️ Deleted' : '✔️ Active'}
                                </span>
                                {q.deleted_by && (
                                  <span className="text-[8px] text-gray-400 font-mono">Deleted by: {q.deleted_by}</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 max-w-sm">
                              {q.replies.length === 0 ? (
                                <span className="text-gray-400 italic font-garamond">No responses offered yet.</span>
                              ) : (
                                <div className="space-y-2">
                                  {q.replies.map((r: any) => (
                                    <div key={r.id} className="border-l border-gold/30 pl-2 text-[10px] space-y-0.5">
                                      <div className="flex items-center gap-1 font-cinzel text-maroon font-bold">
                                        <span>{r.replier_name} ({r.replier_role})</span>
                                        {r.is_edited === 1 && <span className="text-[7px] text-amber-600 uppercase font-sans">(Edited)</span>}
                                      </div>
                                      <p className="text-gray-600 font-garamond leading-relaxed">Current: "{r.reply_content}"</p>
                                      {r.is_edited === 1 && r.original_content && (
                                        <p className="text-gray-400 font-garamond italic leading-relaxed text-[9px] border-t border-dashed border-gray-100 mt-1">
                                          Original: "{r.original_content}"
                                        </p>
                                      )}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 5. PRODUCT CRUD ADD/EDIT MODAL PROVISION */}
      {showProductModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <form 
            onSubmit={handleProductSubmit}
            className="bg-[#FCFBF8] border border-gold/30 shadow-2xl max-w-2xl w-full p-8 rounded-sm animate-slide-up space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex justify-between items-center border-b border-gold/20 pb-3">
              <h3 className="font-cinzel font-bold text-lg text-maroon uppercase tracking-widest">
                {modalMode === 'add' ? 'Add New Product Proposal' : 'Edit Product details'}
              </h3>
              <button 
                type="button" 
                onClick={() => setShowProductModal(false)}
                className="text-maroon hover:text-gold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Product SKU / ID *</span>
                <input 
                  type="text" 
                  required 
                  readOnly={modalMode === 'edit'}
                  value={formId} 
                  onChange={(e) => setFormId(e.target.value)} 
                  placeholder="e.g. p7"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Product Name *</span>
                <input 
                  type="text" 
                  required 
                  value={formName} 
                  onChange={(e) => setFormName(e.target.value)} 
                  placeholder="e.g. Pure Kumkum"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Telugu Translation Name</span>
                <input 
                  type="text" 
                  value={formNameTe} 
                  onChange={(e) => setFormNameTe(e.target.value)} 
                  placeholder="e.g. కుంకుమ"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm font-telugu"
                />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Category *</span>
                <select 
                  value={formCategory} 
                  onChange={(e) => setFormCategory(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                >
                  <option value="powder">Sacred Powders</option>
                  <option value="thread">Sacred Threads</option>
                  <option value="combo">Divine Combos</option>
                  <option value="accessories">Pooja Accessories</option>
                </select>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Store Price (₹) *</span>
                <input 
                  type="number" 
                  required 
                  value={formPrice} 
                  onChange={(e) => setFormPrice(Number(e.target.value) || 0)} 
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Original Price (Strikeout - Optional)</span>
                <input 
                  type="number" 
                  value={formOriginalPrice} 
                  onChange={(e) => setFormOriginalPrice(Number(e.target.value) || 0)} 
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Initial Stock Level *</span>
                <input 
                  type="number" 
                  required 
                  value={formStock} 
                  onChange={(e) => setFormStock(Number(e.target.value) || 0)} 
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>
              <div>
                <ImageUploadField
                  label="Product Photo *"
                  value={formImage}
                  onChange={setFormImage}
                  placeholder="Product image URL / Upload"
                />
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Promotion Tag Badge (e.g. New Batch)</span>
                <input 
                  type="text" 
                  value={formBadge} 
                  onChange={(e) => setFormBadge(e.target.value)} 
                  placeholder="Pure, Limited Edition, etc."
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>
              <div className="flex items-center pt-5">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-gray-600">
                  <input 
                    type="checkbox" 
                    checked={formIsOrganic} 
                    onChange={(e) => setFormIsOrganic(e.target.checked)}
                    className="text-maroon focus:ring-maroon h-4 w-4 border-gray-300"
                  />
                  <span>Is 100% Pure & Authentic?</span>
                </label>
              </div>
            </div>

            <div className="relative text-xs">
              <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Product Description *</span>
              <textarea 
                required 
                value={formDescription} 
                onChange={(e) => setFormDescription(e.target.value)} 
                rows={3}
                placeholder="Details of the product materials and Vedic preparation process..."
                className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
              />
            </div>

            <button 
              type="submit"
              className="w-full bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm shadow-md transition-colors"
            >
              {modalMode === 'add' ? 'Submit Proposal' : 'Commit Changes'}
            </button>
          </form>
        </div>
      )}

      {/* 6. DETAILED ORDER VIEW OVERLAY MODAL FOR SUPER ADMIN LOOKUP */}
      {selectedOrderDetails && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <div className="bg-[#FAF8F5] border border-gold/30 shadow-2xl max-w-2xl w-full p-8 rounded-sm animate-slide-up space-y-5 relative">
            <button 
              type="button" 
              onClick={() => setSelectedOrderDetails(null)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white hover:bg-maroon hover:text-gold-pale text-maroon flex items-center justify-center shadow-md transition-colors"
            >
              ✕
            </button>

            <div className="border-b border-gold/20 pb-3">
              <h3 className="font-cinzel font-bold text-maroon text-lg uppercase tracking-widest flex items-center gap-2">
                <ShoppingBag size={18} className="text-gold" /> Search Invoice Result
              </h3>
              <p className="text-[10px] text-gray-400 font-mono block mt-1">Unique Order Reference ID: {selectedOrderDetails.id}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1 font-cinzel tracking-wider">Customer / Contact</span>
                <p className="font-bold text-gray-800 text-sm">{isSuperAdmin ? selectedOrderDetails.customerName : maskName(selectedOrderDetails.customerName)}</p>
                <p className="text-gray-600 mt-1 font-mono">{isSuperAdmin ? selectedOrderDetails.customerPhone : maskPhone(selectedOrderDetails.customerPhone)}</p>
                <p className="text-gray-600">{isSuperAdmin ? selectedOrderDetails.customerEmail : maskEmail(selectedOrderDetails.customerEmail)}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1 font-cinzel tracking-wider">Shipping Address Book</span>
                <p className="text-gray-700 font-medium">{isSuperAdmin ? selectedOrderDetails.shippingAddress.street : maskStreet(selectedOrderDetails.shippingAddress.street)}</p>
                <p className="text-gray-600 mt-0.5">{selectedOrderDetails.shippingAddress.city}, {selectedOrderDetails.shippingAddress.state}</p>
                <p className="text-gray-800 font-bold mt-1">Pincode: {selectedOrderDetails.shippingAddress.pin_code}</p>
              </div>
            </div>

            <div className="h-[1px] bg-gradient-to-r from-gold/30 to-transparent w-full my-4"></div>

            <div className="text-xs">
              <span className="text-[10px] uppercase font-bold text-gray-400 block mb-2 font-cinzel tracking-wider">Purchased Store Items</span>
              <ul className="divide-y divide-gray-100 max-h-40 overflow-y-auto pr-2">
                {selectedOrderDetails.items.map((item: any, idx: number) => (
                  <li key={idx} className="py-2.5 flex justify-between items-center text-xs">
                    <div>
                      <span className="font-bold text-maroon block font-sans">{item.name}</span>
                      <span className="text-[10px] text-gray-400 font-sans block">Quantity Sourced: {item.quantity}</span>
                    </div>
                    <span className="font-cinzel font-bold text-gray-800">₹{item.price * item.quantity}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-cream/15 p-4 border border-gold/10 rounded-sm flex justify-between items-center text-xs">
              <div>
                <span className="text-[9px] uppercase font-bold text-gray-400 block font-cinzel">Payment Details</span>
                <span className="font-bold text-maroon text-sm font-cinzel">{selectedOrderDetails.paymentMethod}</span>
                <span className={`ml-2 px-2 py-0.5 rounded-sm font-bold text-[9px] uppercase tracking-widest border ${selectedOrderDetails.paymentStatus === 'paid' ? 'bg-green-50 text-green-700 border-green-200' : 'bg-yellow-50 text-yellow-700 border-yellow-200'}`}>
                  {selectedOrderDetails.paymentStatus}
                </span>
                {selectedOrderDetails.paymentMethod === 'Direct UPI (QR Code)' && selectedOrderDetails.razorpayPaymentId && (
                  <span className="block text-[10px] text-gray-650 mt-1 font-mono">
                    UTR: <strong>{selectedOrderDetails.razorpayPaymentId}</strong>
                  </span>
                )}
                {selectedOrderDetails.shiprocketAwb && (
                  <span className="block text-[10px] text-gray-650 mt-1 font-mono">
                    AWB Code: <strong>{selectedOrderDetails.shiprocketAwb}</strong> ({selectedOrderDetails.shiprocketShipmentId})
                  </span>
                )}
              </div>
              <div className="text-right">
                <span className="text-[9px] uppercase font-bold text-gray-400 block font-cinzel">Grand Total</span>
                <span className="font-cinzel font-bold text-maroon text-lg">₹{selectedOrderDetails.total}</span>
              </div>
            </div>

            {selectedOrderDetails.paymentStatus !== 'paid' && (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm('Verify that you have received payment for this order? ✦')) {
                      try {
                        const res = await fetch(`/api/orders/${selectedOrderDetails.id}/payment-status`, {
                          method: 'PUT',
                          headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}`
                          },
                          body: JSON.stringify({ paymentStatus: 'paid' })
                        });
                        if (res.ok) {
                          alert('Order marked as Paid successfully! ✦');
                          setSelectedOrderDetails((prev: any) => ({ ...prev, paymentStatus: 'paid' }));
                          loadOrders();
                        } else {
                          const data = await res.json();
                          alert(data.message || 'Failed to update payment status.');
                        }
                      } catch (err) {
                        alert('Connection to server failed.');
                      }
                    }
                  }}
                  className="flex-1 bg-green-700 text-white hover:bg-green-800 font-cinzel text-xs font-bold uppercase tracking-widest py-2.5 rounded-sm shadow-md transition-colors text-center"
                >
                  Mark Paid ✦
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const reason = prompt('Please enter the reason for rejection (unsuccessful payment):', 'Direct UPI payment verification failed (unsuccessful).');
                    if (reason === null) return;
                    try {
                      const res = await fetch(`/api/orders/${selectedOrderDetails.id}/status`, {
                        method: 'PUT',
                        headers: {
                          'Content-Type': 'application/json',
                          'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}`
                        },
                        body: JSON.stringify({ status: 'Cancelled', reason })
                      });
                      if (res.ok) {
                        alert('Order Cancelled & Payment Rejected successfully! Devotee notified. ✦');
                        setSelectedOrderDetails((prev: any) => ({ ...prev, status: 'Cancelled' }));
                        loadOrders();
                      } else {
                        const data = await res.json();
                        alert(data.message || 'Failed to cancel order.');
                      }
                    } catch (err) {
                      alert('Connection to server failed.');
                    }
                  }}
                  className="flex-1 bg-red-700 text-white hover:bg-red-800 font-cinzel text-xs font-bold uppercase tracking-widest py-2.5 rounded-sm shadow-md transition-colors text-center"
                >
                  Reject & Cancel ❌
                </button>
              </div>
            )}

            {!selectedOrderDetails.shiprocketAwb && selectedOrderDetails.status !== 'Cancelled' && (
              <div className="bg-white border-2 border-gold/30 rounded-lg p-4 space-y-3 mt-2 shadow-inner">
                <span className="text-[9px] uppercase font-extrabold text-[#5C0A20] block font-cinzel tracking-wider text-center">
                  ✦ Logistics Handover Desk ✦
                </span>
                <p className="text-[10px] text-gray-650 text-center leading-relaxed">
                  Decide fulfillment based on customer distance. Choose local self-delivery or dispatch via Shiprocket gateway.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      if (confirm('Fulfill this order via Local Self-Delivery? A Gurupadukam Sewak will personally hand over the items.')) {
                        try {
                          const res = await fetch(`/api/orders/${selectedOrderDetails.id}/handover`, {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}`
                            },
                            body: JSON.stringify({ type: 'self' })
                          });
                          const data = await res.json();
                          if (res.ok) {
                            alert(data.message || 'Self-delivery registered successfully! ✦');
                            setSelectedOrderDetails((prev: any) => ({ 
                              ...prev, 
                              shiprocketAwb: data.awb,
                              shiprocketShipmentId: 'Self-Delivery',
                              status: data.status 
                            }));
                            loadOrders();
                          } else {
                            alert(data.message || 'Failed to trigger self-delivery.');
                          }
                        } catch (err) {
                          alert('Server connection failed.');
                        }
                      }
                    }}
                    className="flex-1 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white text-[10px] font-cinzel font-bold uppercase tracking-wider py-2.5 rounded-sm transition-all shadow-sm text-center"
                  >
                    🚗 Personal Self-Delivery
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      if (confirm('Handover this shipment to the Shiprocket Logistics Gateway? This automatically generates the AWB.')) {
                        try {
                          const res = await fetch(`/api/orders/${selectedOrderDetails.id}/handover`, {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              'Authorization': `Bearer ${localStorage.getItem('gp_token') || token}`
                            },
                            body: JSON.stringify({ type: 'shiprocket' })
                          });
                          const data = await res.json();
                          if (res.ok) {
                            alert(data.message || 'Gateway shipment registered successfully! ✦');
                            setSelectedOrderDetails((prev: any) => ({ 
                              ...prev, 
                              shiprocketAwb: data.awb,
                              shiprocketShipmentId: 'Shiprocket',
                              status: data.status 
                            }));
                            loadOrders();
                          } else {
                            alert(data.message || 'Failed to trigger gateway shipment.');
                          }
                        } catch (err) {
                          alert('Server connection failed.');
                        }
                      }
                    }}
                    className="flex-1 bg-[#5C0A20] text-gold-pale hover:bg-[#4D0819] text-[10px] font-cinzel font-bold uppercase tracking-wider py-2.5 rounded-sm transition-all shadow-sm text-center border border-gold/30"
                  >
                    📦 Gateway Handover
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-4 pt-3">
              <Link 
                to="/invoice" 
                state={{ order: selectedOrderDetails }}
                onClick={() => setSelectedOrderDetails(null)}
                className="flex-1 bg-maroon text-gold-pale hover:bg-maroon-md text-center text-xs font-cinzel font-bold uppercase tracking-widest py-3 rounded-sm shadow-md transition-colors flex items-center justify-center gap-1.5"
              >
                <FileText size={14} /> Print Invoice
              </Link>
              <button 
                type="button" 
                onClick={() => setSelectedOrderDetails(null)}
                className="flex-1 bg-transparent border border-maroon/30 text-maroon hover:bg-gray-50 text-xs font-cinzel font-bold uppercase tracking-widest py-3 rounded-sm"
              >
                Close Search View
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 7. PUROHIT CRUD PROPOSAL MODAL */}
      {showPurohitModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <form 
            onSubmit={handlePurohitSubmit}
            className="bg-[#FCFBF8] border border-gold/30 shadow-2xl max-w-md w-full p-8 rounded-sm animate-slide-up space-y-4 text-left"
          >
            <div className="flex justify-between items-center border-b border-gold/20 pb-3">
              <h3 className="font-cinzel font-bold text-md text-maroon uppercase tracking-wider">
                Propose New Purohit
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setShowPurohitModal(false);
                  setPurohitName('');
                  setPurohitSpecialization('');
                  setPurohitLocation('Hyderabad');
                  setPurohitFee(3500);
                  setPurohitImage('');
                }}
                className="text-maroon hover:text-gold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-left">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Purohit Name *</span>
                <input 
                  type="text" 
                  required 
                  value={purohitName} 
                  onChange={(e) => setPurohitName(e.target.value)} 
                  placeholder="e.g. Shri Shastri Acharya"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Specialization *</span>
                <input 
                  type="text" 
                  required 
                  value={purohitSpecialization} 
                  onChange={(e) => setPurohitSpecialization(e.target.value)} 
                  placeholder="e.g. Satyanarayana Vratam, Upanayanam"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Hub Location *</span>
                <select 
                  value={purohitLocation} 
                  onChange={(e) => setPurohitLocation(e.target.value)}
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm cursor-pointer"
                >
                  <option value="Hyderabad">Hyderabad Hub</option>
                  <option value="Bengaluru">Bengaluru Hub</option>
                  <option value="Chennai">Chennai Hub</option>
                </select>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Standard Booking Dakshina (₹) *</span>
                <input 
                  type="number" 
                  required 
                  value={purohitFee} 
                  onChange={(e) => setPurohitFee(Number(e.target.value) || 0)} 
                  placeholder="3500"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
                <span className="text-[9px] text-gray-400 mt-1 block leading-relaxed">* Note: Dakshina amounts are hidden from devotee-facing booking forms. Platform allocates 10% PF based on this fee.</span>
              </div>

              <div>
                <ImageUploadField
                  label="Profile Photo (Optional)"
                  value={purohitImage}
                  onChange={setPurohitImage}
                  placeholder="Profile photo URL / Upload"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm shadow-md transition-colors"
            >
              Submit Registration Request
            </button>
          </form>
        </div>
      )}

      {/* 8. GURUKULAM CLASS PROPOSAL MODAL */}
      {showClassModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <form 
            onSubmit={handleProposeClass}
            className="bg-[#FCFBF8] border border-gold/30 shadow-2xl max-w-md w-full p-8 rounded-sm animate-slide-up space-y-4 text-left"
          >
            <div className="flex justify-between items-center border-b border-gold/20 pb-3">
              <h3 className="font-cinzel font-bold text-md text-maroon uppercase tracking-wider">
                {editingClass ? (isSuperAdmin ? 'Edit & Schedule Cohort ✦' : 'Propose Cohort Edit ✦') : (isSuperAdmin ? 'Create Approved Vedic Cohort' : 'Propose Vedic Cohort')}
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setShowClassModal(false);
                  setEditingClass(null);
                  setClassTitle('');
                  setClassInstructor('');
                  setClassTime('');
                  setClassImage('');
                  setClassDescription('');
                }}
                className="text-maroon hover:text-gold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-left">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Cohort / Class Title *</span>
                <input 
                  type="text" 
                  required 
                  value={classTitle} 
                  onChange={(e) => setClassTitle(e.target.value)} 
                  placeholder="e.g. Valmiki Ramayana & Shloka Recitation"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Instructor / Acharya Name *</span>
                <input 
                  type="text" 
                  required 
                  value={classInstructor} 
                  onChange={(e) => setClassInstructor(e.target.value)} 
                  placeholder="e.g. Shri Dwivedi Shastri"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Schedule / Session Time *</span>
                <input 
                  type="text" 
                  required 
                  value={classTime} 
                  onChange={(e) => setClassTime(e.target.value)} 
                  placeholder="e.g. Every Saturday, 6:00 PM IST"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>

              <div>
                <ImageUploadField
                  label="Cohort Cover Image *"
                  value={classImage}
                  onChange={setClassImage}
                  placeholder="Cover image URL / Upload"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Cohort Description *</span>
                <textarea 
                  required 
                  rows={4}
                  value={classDescription} 
                  onChange={(e) => setClassDescription(e.target.value)} 
                  placeholder="Provide syllabus, values, benefits..."
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm font-sans"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm shadow-md transition-colors"
            >
              {editingClass ? (isSuperAdmin ? 'Schedule Cohort Changes ✦' : 'Submit Propose Edit ✦') : (isSuperAdmin ? 'Direct Create Cohort ✦' : 'Submit Proposal Request ✦')}
            </button>
          </form>
        </div>
      )}

      {/* ✦ NEW: HUB OFFICE MANAGEMENT MODAL ✦ */}
      {showHubModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in font-sans">
          <form 
            onSubmit={handleHubSubmit}
            className="bg-[#FCFBF8] border border-gold/30 shadow-2xl max-w-md w-full p-8 rounded-sm animate-slide-up space-y-4 text-left"
          >
            <div className="flex justify-between items-center border-b border-gold/20 pb-3">
              <h3 className="font-cinzel font-bold text-md text-maroon uppercase tracking-wider">
                {hubModalMode === 'add' ? 'Add Hub Office' : 'Edit Hub Office'}
              </h3>
              <button 
                type="button" 
                onClick={() => {
                  setShowHubModal(false);
                  setHubName('');
                  setHubHours('');
                  setHubCoverage('');
                  setHubLicense('');
                }}
                className="text-maroon hover:text-gold text-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-left">
              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Hub Location Name *</span>
                <input 
                  type="text" 
                  required 
                  value={hubName} 
                  onChange={(e) => setHubName(e.target.value)} 
                  placeholder="e.g. Nizampet Main Hub, Hyderabad"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Operating Hours *</span>
                <input 
                  type="text" 
                  required 
                  value={hubHours} 
                  onChange={(e) => setHubHours(e.target.value)} 
                  placeholder="e.g. 09:00 AM - 06:00 PM"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Delivery Coverage regions *</span>
                <input 
                  type="text" 
                  required 
                  value={hubCoverage} 
                  onChange={(e) => setHubCoverage(e.target.value)} 
                  placeholder="e.g. Telangana, Andhra Pradesh"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-sm"
                />
              </div>

              <div>
                <ImageUploadField
                  label="Hub Operating License / ID Document"
                  value={hubLicense}
                  onChange={setHubLicense}
                  placeholder="Upload operating license document"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-sm shadow-md transition-colors"
            >
              {hubModalMode === 'add' ? 'Add Hub Office ✦' : 'Update Hub Office ✦'}
            </button>
          </form>
        </div>
      )}

      {/* STORE OWNER BANNER REQUEST FORM MODAL */}
      {showBannerModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form 
            onSubmit={handleSubmitBannerRequest} 
            className="bg-white border-2 border-gold rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl font-sans relative"
          >
            <div className="flex justify-between items-center border-b border-gray-100 pb-3">
              <h3 className="font-cinzel text-base font-bold text-maroon uppercase tracking-wide flex items-center gap-2">
                <Megaphone size={18} /> Request Store Offer Banner
              </h3>
              <button 
                type="button" 
                onClick={() => setShowBannerModal(false)} 
                className="text-gray-400 hover:text-maroon text-lg cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-left">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Store Name *</span>
                  <input 
                    type="text" 
                    required 
                    value={bannerStoreName} 
                    onChange={(e) => setBannerStoreName(e.target.value)} 
                    placeholder="e.g. Sri Srinivasa Samagri Stores"
                    className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-lg font-semibold"
                  />
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Store Location Hub *</span>
                  <select 
                    value={bannerStoreLocation} 
                    onChange={(e) => setBannerStoreLocation(e.target.value)} 
                    className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-lg font-semibold cursor-pointer"
                  >
                    <option value="Hyderabad">Hyderabad</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Chennai">Chennai</option>
                    <option value="Varanasi">Varanasi</option>
                    <option value="Tirupati">Tirupati</option>
                  </select>
                </div>
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Banner Offer Title *</span>
                <input 
                  type="text" 
                  required 
                  value={bannerTitle} 
                  onChange={(e) => setBannerTitle(e.target.value)} 
                  placeholder="e.g. Shravana Special Organic Pasupu-Kumkum Offer"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-lg font-semibold"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Offer Tagline / Details *</span>
                <input 
                  type="text" 
                  required 
                  value={bannerTagline} 
                  onChange={(e) => setBannerTagline(e.target.value)} 
                  placeholder="e.g. Flat 20% OFF on all Pure Cow Ghee & Consecrated Samagri Kits"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Discount Tag *</span>
                  <input 
                    type="text" 
                    required 
                    value={bannerDiscountOffer} 
                    onChange={(e) => setBannerDiscountOffer(e.target.value)} 
                    placeholder="e.g. FLAT 20% OFF / BUY 1 GET 1"
                    className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-lg font-mono font-bold"
                  />
                </div>

                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Offer Badge *</span>
                  <select 
                    value={bannerBadge} 
                    onChange={(e) => setBannerBadge(e.target.value)} 
                    className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-lg font-semibold cursor-pointer"
                  >
                    <option value="🔥 EXCLUSIVE STORE OFFER">🔥 EXCLUSIVE STORE OFFER</option>
                    <option value="✨ NEW STORE LAUNCH">✨ NEW STORE LAUNCH</option>
                    <option value="🌸 SHRAVANA DISCOUNT">🌸 SHRAVANA DISCOUNT</option>
                    <option value="🌱 ORGANIC SPECIAL">🌱 ORGANIC SPECIAL</option>
                  </select>
                </div>
              </div>

              <div>
                <ImageUploadField
                  label="Banner Promotional Image *"
                  value={bannerImageUrl}
                  onChange={setBannerImageUrl}
                  placeholder="Banner image URL or upload image"
                />
              </div>

              <div>
                <span className="text-[10px] uppercase font-bold text-gray-500 block mb-1">Target Link *</span>
                <input 
                  type="text" 
                  required 
                  value={bannerTargetLink} 
                  onChange={(e) => setBannerTargetLink(e.target.value)} 
                  placeholder="e.g. /marketplace?store=srinivasa"
                  className="block w-full px-3 py-2 border border-gray-200 text-gray-900 focus:outline-none focus:ring-1 focus:ring-maroon bg-white rounded-lg font-mono"
                />
              </div>
            </div>

            <button 
              type="submit"
              className="w-full bg-maroon text-gold-pale hover:bg-maroon-md font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl shadow-md transition-colors cursor-pointer"
            >
              Submit Proposal for Super Admin Review ✦
            </button>
          </form>
        </div>
      )}

    </div>
  );
};
