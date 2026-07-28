import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Package, Heart, Calendar, BookOpen, MessageCircle, Sparkles, ShoppingBag, ArrowRight, Users } from 'lucide-react';

const StatCard: React.FC<{ icon: React.ReactNode; label: string; value: string | number; accent?: string }> = ({ icon, label, value, accent }) => (
  <div className="bg-white border border-gold/25 rounded-xl p-4 shadow-sm flex items-center gap-3">
    <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${accent || 'bg-maroon/10 text-maroon'}`}>{icon}</div>
    <div>
      <div className="text-lg font-cinzel font-extrabold text-maroon leading-none">{value}</div>
      <div className="text-[10px] uppercase tracking-wider text-gray-500 font-sans mt-1">{label}</div>
    </div>
  </div>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const map: Record<string, string> = {
    Delivered: 'bg-green-50 text-green-700 border-green-200',
    Shipped: 'bg-blue-50 text-blue-700 border-blue-200',
    'In Transit': 'bg-blue-50 text-blue-700 border-blue-200',
    'Out for Delivery': 'bg-indigo-50 text-indigo-700 border-indigo-200',
    Processing: 'bg-amber-50 text-amber-700 border-amber-200',
    Cancelled: 'bg-red-50 text-red-700 border-red-200',
    'Cancellation Pending': 'bg-red-50 text-red-700 border-red-200'
  };
  return (
    <span className={`text-[9px] font-cinzel font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${map[status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>
      {status}
    </span>
  );
};

export const CustomerDashboard: React.FC = () => {
  const { user, token, isLoading: authLoading } = useAppContext();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!token) return;
      setLoading(true);
      try {
        const res = await fetch('/api/customer/dashboard', { headers: { Authorization: `Bearer ${token}` } });
        if (res.ok) setData(await res.json());
      } catch (e) {
        console.error('Failed to load dashboard', e);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [token]);

  if (authLoading || !user) return null;

  const totalOrders = data?.orderStats?.reduce((s: number, o: any) => s + o.count, 0) || 0;
  const totalSpent = data?.orderStats?.reduce((s: number, o: any) => s + Number(o.total || 0), 0) || 0;

  return (
    <div className="min-h-[80vh] animate-fade-in space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-cinzel text-xl sm:text-2xl font-extrabold text-maroon uppercase tracking-wider">My Devotee Dashboard</h1>
          <p className="text-xs text-gray-500 font-garamond italic mt-1">Hari Om, {user.name}! Here is your activity across Gurupadukam.</p>
        </div>
        <Link to="/products" className="inline-flex items-center gap-1.5 bg-maroon hover:bg-maroon-md text-gold-pale px-4 py-2.5 rounded-lg font-cinzel text-[10px] font-bold uppercase tracking-wider shadow-sm shrink-0">
          <ShoppingBag size={14} /> Continue Shopping
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs font-cinzel text-gold uppercase tracking-widest animate-pulse">Loading your sacred activity...</div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <StatCard icon={<Package size={18} />} label="Total Orders" value={totalOrders} />
            <StatCard icon={<Sparkles size={18} />} label="Total Spent" value={`₹${totalSpent.toLocaleString('en-IN')}`} accent="bg-gold/15 text-gold" />
            <StatCard icon={<Heart size={18} />} label="Wishlist Items" value={data?.wishlistCount || 0} accent="bg-red-50 text-red-500" />
            <StatCard icon={<Calendar size={18} />} label="Priest Bookings" value={data?.priestBookings?.length || 0} accent="bg-emerald-50 text-emerald-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Recent Orders */}
            <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-3 border-b border-gold/15 pb-2">
                <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider flex items-center gap-1.5"><Package size={14} /> Recent Orders</h3>
                <Link to="/track-order" className="text-[9px] font-cinzel font-bold text-gold hover:text-maroon uppercase flex items-center gap-1">View All <ArrowRight size={10} /></Link>
              </div>
              {(!data?.recentOrders || data.recentOrders.length === 0) ? (
                <p className="text-[11px] text-gray-500 font-garamond italic py-4 text-center">No orders yet. Visit the shop to place your first order.</p>
              ) : (
                <div className="space-y-2">
                  {data.recentOrders.map((o: any) => (
                    <div key={o.id} className="flex items-center justify-between text-xs bg-cream/30 border border-gold/10 rounded-lg px-3 py-2.5">
                      <div>
                        <div className="font-mono font-bold text-maroon-dk text-[10px]">{o.id}</div>
                        <div className="text-[9px] text-gray-500 font-sans">{new Date(o.date).toLocaleDateString('en-IN')}</div>
                      </div>
                      <div className="text-right space-y-1">
                        <div className="font-bold font-sans">₹{Number(o.total).toLocaleString('en-IN')}</div>
                        <StatusBadge status={o.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Priest Bookings */}
            <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-3 border-b border-gold/15 pb-2">
                <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider flex items-center gap-1.5"><Calendar size={14} /> Priest Bookings</h3>
                <Link to="/book-priest" className="text-[9px] font-cinzel font-bold text-gold hover:text-maroon uppercase flex items-center gap-1">Book More <ArrowRight size={10} /></Link>
              </div>
              {(!data?.priestBookings || data.priestBookings.length === 0) ? (
                <p className="text-[11px] text-gray-500 font-garamond italic py-4 text-center">No ceremony bookings yet.</p>
              ) : (
                <div className="space-y-2">
                  {data.priestBookings.map((b: any) => (
                    <div key={b.id} className="flex items-center justify-between text-xs bg-cream/30 border border-gold/10 rounded-lg px-3 py-2.5">
                      <div>
                        <div className="font-cinzel font-bold text-maroon-dk text-[10px]">{b.pooja_type}</div>
                        <div className="text-[9px] text-gray-500 font-sans">with {b.purohit_name} • {b.booking_date}</div>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Gurukulam Classes */}
            <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-3 border-b border-gold/15 pb-2">
                <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider flex items-center gap-1.5"><BookOpen size={14} /> Gurukulam Cohorts</h3>
                <Link to="/gurukulam" className="text-[9px] font-cinzel font-bold text-gold hover:text-maroon uppercase flex items-center gap-1">Explore <ArrowRight size={10} /></Link>
              </div>
              {(!data?.classRegistrations || data.classRegistrations.length === 0) ? (
                <p className="text-[11px] text-gray-500 font-garamond italic py-4 text-center">No classes registered yet.</p>
              ) : (
                <div className="space-y-2">
                  {data.classRegistrations.map((c: any) => (
                    <div key={c.id} className="text-xs bg-cream/30 border border-gold/10 rounded-lg px-3 py-2.5">
                      <div className="font-cinzel font-bold text-maroon-dk text-[10px]">{c.title}</div>
                      <div className="text-[9px] text-gray-500 font-sans">{c.instructor_name} • {c.time}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Horoscope & Quotes */}
            <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-3 border-b border-gold/15 pb-2">
                <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider flex items-center gap-1.5"><Sparkles size={14} /> Horoscope & Quotes</h3>
              </div>
              {(!data?.horoscopeBookings?.length && !data?.pujaQuotes?.length) ? (
                <p className="text-[11px] text-gray-500 font-garamond italic py-4 text-center">No horoscope sessions or ceremony quote requests yet.</p>
              ) : (
                <div className="space-y-2">
                  {data?.horoscopeBookings?.map((h: any) => (
                    <div key={h.id} className="flex items-center justify-between text-xs bg-cream/30 border border-gold/10 rounded-lg px-3 py-2.5">
                      <div className="font-sans text-[10px]">Horoscope: <strong>{h.name}</strong> • {h.slot_date}</div>
                      <StatusBadge status={h.status} />
                    </div>
                  ))}
                  {data?.pujaQuotes?.map((q: any) => (
                    <div key={q.id} className="flex items-center justify-between text-xs bg-cream/30 border border-gold/10 rounded-lg px-3 py-2.5">
                      <div className="font-sans text-[10px]">{q.puja_type} quote • {q.preferred_date}</div>
                      <StatusBadge status={q.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Wishlist */}
          <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-center mb-3 border-b border-gold/15 pb-2">
              <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider flex items-center gap-1.5"><Heart size={14} /> My Wishlist</h3>
              <Link to="/products" className="text-[9px] font-cinzel font-bold text-gold hover:text-maroon uppercase flex items-center gap-1">Browse Shop <ArrowRight size={10} /></Link>
            </div>
            {(!data?.wishlistCount) ? (
              <p className="text-[11px] text-gray-500 font-garamond italic py-4 text-center">No saved products yet. Tap the heart icon on any product to save it here.</p>
            ) : (
              <p className="text-[11px] text-gray-500 font-garamond italic">You have {data.wishlistCount} item(s) saved. Visit the Shop and open the wishlist panel to view them.</p>
            )}
          </div>

          {/* Recent Queries */}
          {data?.recentQueries?.length > 0 && (
            <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
              <div className="flex justify-between items-center mb-3 border-b border-gold/15 pb-2">
                <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider flex items-center gap-1.5"><MessageCircle size={14} /> My Spiritual Queries</h3>
                <Link to="/satsang" className="text-[9px] font-cinzel font-bold text-gold hover:text-maroon uppercase flex items-center gap-1">Satsang <ArrowRight size={10} /></Link>
              </div>
              <div className="space-y-2">
                {data.recentQueries.map((q: any) => (
                  <div key={q.id} className="text-xs bg-cream/30 border border-gold/10 rounded-lg px-3 py-2.5 font-garamond italic text-gray-700">
                    "{q.question}" <span className="text-[9px] text-gray-400 not-italic font-sans">— {q.category}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data?.parinayamProfile && (
            <div className="bg-gradient-to-r from-cream via-white to-cream border border-gold/25 rounded-xl p-5 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-maroon" />
                <span className="text-xs font-cinzel font-bold text-maroon uppercase tracking-wider">Parinayam Profile Status</span>
              </div>
              <span className={`text-[9px] font-cinzel font-bold uppercase tracking-wider px-2 py-1 rounded border ${data.parinayamProfile.is_closed ? 'bg-gray-50 text-gray-500 border-gray-200' : data.parinayamProfile.is_active ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                {data.parinayamProfile.is_closed ? 'Closed' : data.parinayamProfile.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default CustomerDashboard;
