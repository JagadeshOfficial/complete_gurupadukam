import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Truck, MapPin, Clock, Package, CheckCircle, Send } from 'lucide-react';

export const HubDashboard: React.FC = () => {
  const { user, token, isLoading: authLoading } = useAppContext();
  const navigate = useNavigate();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);

  useEffect(() => {
    if (!authLoading && (!user || !['hub_manager', 'admin', 'super_admin'].includes(user.role))) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const fetchDashboard = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await fetch('/api/hub/dashboard', { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        setData(await res.json());
      } else {
        const err = await res.json();
        setData({ error: err.message });
      }
    } catch (e) {
      console.error('Failed to load hub dashboard', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, [token]);

  const handleHandover = async (orderId: string, type: 'self' | 'shiprocket') => {
    if (!token) return;
    setProcessingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/handover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ type })
      });
      if (res.ok) {
        alert('Order handed over successfully.');
        fetchDashboard();
      } else {
        const err = await res.json();
        alert(err.message || 'Handover failed.');
      }
    } catch (e) {
      alert('Network error while processing handover.');
    } finally {
      setProcessingId(null);
    }
  };

  if (authLoading || !user) return null;

  return (
    <div className="min-h-[80vh] animate-fade-in space-y-8">
      <div>
        <h1 className="font-cinzel text-xl sm:text-2xl font-extrabold text-maroon uppercase tracking-wider flex items-center gap-2">
          <Truck size={22} className="text-gold" /> Hub Operations Dashboard
        </h1>
        <p className="text-xs text-gray-500 font-garamond italic mt-1">Manage local handovers and fulfilment for your regional hub.</p>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs font-cinzel text-gold uppercase tracking-widest animate-pulse">Loading hub queue...</div>
      ) : data?.error ? (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs font-sans p-5 rounded-xl text-center">
          {data.error}
        </div>
      ) : (
        <>
          <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-cinzel text-sm font-bold text-maroon-dk flex items-center gap-1.5"><MapPin size={14} className="text-gold" /> {data?.hub?.name}</h2>
              <p className="text-[10px] text-gray-500 font-sans mt-1">Hours: {data?.hub?.hours} • Coverage: {data?.hub?.coverage}</p>
            </div>
            <div className="flex gap-4 text-center">
              <div>
                <div className="font-cinzel text-lg font-extrabold text-maroon">{data?.pendingHandover?.length || 0}</div>
                <div className="text-[9px] uppercase tracking-wider text-gray-500">Pending</div>
              </div>
              <div>
                <div className="font-cinzel text-lg font-extrabold text-maroon">{data?.recentHandovers?.length || 0}</div>
                <div className="text-[9px] uppercase tracking-wider text-gray-500">Recent</div>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
            <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-gold/15 pb-2">
              <Package size={14} /> Pending Handover Queue
            </h3>
            {(!data?.pendingHandover || data.pendingHandover.length === 0) ? (
              <p className="text-[11px] text-gray-500 font-garamond italic py-6 text-center">No orders currently waiting for handover at this hub. 🌿</p>
            ) : (
              <div className="space-y-3">
                {data.pendingHandover.map((o: any) => {
                  let addr = o.shipping_address;
                  try { addr = typeof addr === 'string' ? JSON.parse(addr) : addr; } catch (e) {}
                  return (
                    <div key={o.id} className="border border-gold/15 bg-cream/25 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-[11px] text-maroon-dk">{o.id}</span>
                          <span className="text-[9px] font-cinzel font-bold uppercase tracking-wider px-2 py-0.5 rounded border bg-amber-50 text-amber-700 border-amber-200">{o.status}</span>
                        </div>
                        <div className="text-[11px] font-sans text-gray-700"><strong>{o.customer_name}</strong> • {o.customer_phone}</div>
                        <div className="text-[10px] text-gray-500 font-sans flex items-center gap-1"><Clock size={10} /> {new Date(o.date).toLocaleString('en-IN')} • ₹{Number(o.total).toLocaleString('en-IN')}</div>
                        {addr && typeof addr === 'object' && (
                          <div className="text-[10px] text-gray-500 font-sans">{addr.street || addr.address}, {addr.city}, {addr.state} - {addr.pin_code || addr.pincode}</div>
                        )}
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleHandover(o.id, 'self')}
                          disabled={processingId === o.id}
                          className="bg-maroon hover:bg-maroon-md text-gold-pale px-3 py-2 font-cinzel text-[9px] font-bold uppercase tracking-wider rounded-lg shadow-sm disabled:opacity-50 flex items-center gap-1"
                        >
                          <Send size={11} /> {processingId === o.id ? 'Processing...' : 'Self Delivery'}
                        </button>
                        <button
                          onClick={() => handleHandover(o.id, 'shiprocket')}
                          disabled={processingId === o.id}
                          className="bg-white border border-gold/40 hover:bg-gold/10 text-maroon px-3 py-2 font-cinzel text-[9px] font-bold uppercase tracking-wider rounded-lg shadow-sm disabled:opacity-50 flex items-center gap-1"
                        >
                          <Truck size={11} /> Shiprocket
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
            <h3 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-gold/15 pb-2">
              <CheckCircle size={14} /> Recent Handovers
            </h3>
            {(!data?.recentHandovers || data.recentHandovers.length === 0) ? (
              <p className="text-[11px] text-gray-500 font-garamond italic py-4 text-center">No recent handovers logged from this hub yet.</p>
            ) : (
              <div className="space-y-2">
                {data.recentHandovers.map((o: any) => (
                  <div key={o.id} className="flex items-center justify-between text-xs bg-cream/25 border border-gold/10 rounded-lg px-3 py-2.5">
                    <div>
                      <div className="font-mono font-bold text-[10px] text-maroon-dk">{o.id}</div>
                      <div className="text-[9px] text-gray-500 font-sans">{o.customer_name} • AWB {o.shiprocket_awb}</div>
                    </div>
                    <span className="text-[9px] font-cinzel font-bold uppercase tracking-wider px-2 py-0.5 rounded border bg-blue-50 text-blue-700 border-blue-200">{o.status}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default HubDashboard;
