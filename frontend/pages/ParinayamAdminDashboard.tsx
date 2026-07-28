import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { Heart, Users, ShieldCheck, Trash2, ToggleLeft, ToggleRight, ArrowLeft } from 'lucide-react';

export const ParinayamAdminDashboard: React.FC = () => {
  const { user, token, isLoading: authLoading } = useAppContext();
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<any[]>([]);
  const [connections, setConnections] = useState<any[]>([]);
  const [tab, setTab] = useState<'profiles' | 'connections'>('profiles');
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'active' | 'inactive' | 'closed'>('all');

  useEffect(() => {
    if (!authLoading && (!user || !['admin', 'super_admin'].includes(user.role))) {
      navigate('/login');
    }
  }, [user, authLoading, navigate]);

  const fetchAll = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch('/api/admin/parinayam/profiles', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/parinayam/connections', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      if (pRes.ok) setProfiles(await pRes.json());
      if (cRes.ok) setConnections(await cRes.json());
    } catch (e) {
      console.error('Failed to load Parinayam admin data', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchAll(); }, [token]);

  const toggleActive = async (p: any) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/parinayam/profiles/${p.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ is_active: p.is_active ? 0 : 1 })
      });
      if (res.ok) fetchAll();
    } catch (e) { alert('Failed to update profile status.'); }
  };

  const deleteProfile = async (p: any) => {
    if (!token) return;
    if (!window.confirm(`Remove Parinayam profile "${p.name}"? This cannot be undone.`)) return;
    try {
      const res = await fetch(`/api/admin/parinayam/profiles/${p.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) fetchAll();
    } catch (e) { alert('Failed to delete profile.'); }
  };

  if (authLoading || !user) return null;

  const filteredProfiles = profiles.filter(p => {
    if (filter === 'all') return true;
    if (filter === 'closed') return !!p.is_closed;
    if (filter === 'active') return !!p.is_active && !p.is_closed;
    if (filter === 'inactive') return !p.is_active && !p.is_closed;
    return true;
  });

  return (
    <div className="min-h-[80vh] animate-fade-in space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-cinzel text-xl sm:text-2xl font-extrabold text-maroon uppercase tracking-wider flex items-center gap-2">
            <Heart size={22} className="text-gold" /> Parinayam Moderation Desk
          </h1>
          <p className="text-xs text-gray-500 font-garamond italic mt-1">Review matrimony profiles and match requests across the platform.</p>
        </div>
        <Link to="/admin" className="inline-flex items-center gap-1.5 text-[10px] font-cinzel font-bold text-maroon hover:text-gold uppercase tracking-wider border border-gold/30 px-3 py-2 rounded-lg">
          <ArrowLeft size={13} /> Back to Admin Portal
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2 max-w-sm p-1 bg-cream/45 border border-gold/25 rounded-xl text-xs font-bold font-cinzel shadow-inner">
        <button onClick={() => setTab('profiles')} className={`py-2.5 rounded-lg transition-all ${tab === 'profiles' ? 'bg-maroon text-gold-pale shadow-md' : 'text-gray-500 hover:text-maroon'}`}>
          Profiles ({profiles.length})
        </button>
        <button onClick={() => setTab('connections')} className={`py-2.5 rounded-lg transition-all ${tab === 'connections' ? 'bg-maroon text-gold-pale shadow-md' : 'text-gray-500 hover:text-maroon'}`}>
          Match Requests ({connections.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-16 text-xs font-cinzel text-gold uppercase tracking-widest animate-pulse">Loading Parinayam records...</div>
      ) : tab === 'profiles' ? (
        <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
          <div className="flex flex-wrap gap-2 mb-4">
            {(['all', 'active', 'inactive', 'closed'] as const).map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`text-[9px] font-cinzel font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border ${filter === f ? 'bg-maroon text-gold-pale border-maroon' : 'bg-white text-gray-600 border-gold/30 hover:border-gold'}`}
              >
                {f}
              </button>
            ))}
          </div>
          {filteredProfiles.length === 0 ? (
            <p className="text-[11px] text-gray-500 font-garamond italic py-6 text-center">No profiles match this filter.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[9px] uppercase tracking-wider text-gray-500 border-b border-gold/15">
                    <th className="py-2 pr-3">Name</th>
                    <th className="py-2 pr-3">Gender</th>
                    <th className="py-2 pr-3">Gothram / Rasi</th>
                    <th className="py-2 pr-3">Contact</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProfiles.map(p => (
                    <tr key={p.id} className="border-b border-gold/10 hover:bg-cream/20">
                      <td className="py-2.5 pr-3 font-cinzel font-bold text-maroon-dk">{p.name}</td>
                      <td className="py-2.5 pr-3 capitalize font-sans">{p.gender}</td>
                      <td className="py-2.5 pr-3 font-sans text-gray-600">{p.gothram || '—'} / {p.rasi || '—'}</td>
                      <td className="py-2.5 pr-3 font-sans text-gray-600">{p.contact_phone || p.contact_email || '—'}</td>
                      <td className="py-2.5 pr-3">
                        <span className={`text-[9px] font-cinzel font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${p.is_closed ? 'bg-gray-50 text-gray-500 border-gray-200' : p.is_active ? 'bg-green-50 text-green-700 border-green-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                          {p.is_closed ? 'Closed' : p.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="py-2.5 pr-3 text-right">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => toggleActive(p)} disabled={!!p.is_closed} title={p.is_active ? 'Deactivate' : 'Activate'} className="text-maroon hover:text-gold disabled:opacity-30">
                            {p.is_active ? <ToggleRight size={18} /> : <ToggleLeft size={18} />}
                          </button>
                          <button onClick={() => deleteProfile(p)} title="Remove profile" className="text-red-500 hover:text-red-700">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white border border-gold/25 rounded-xl p-5 shadow-sm">
          {connections.length === 0 ? (
            <p className="text-[11px] text-gray-500 font-garamond italic py-6 text-center">No match requests submitted yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="text-left text-[9px] uppercase tracking-wider text-gray-500 border-b border-gold/15">
                    <th className="py-2 pr-3">From</th>
                    <th className="py-2 pr-3">To</th>
                    <th className="py-2 pr-3">Status</th>
                    <th className="py-2 pr-3">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {connections.map(c => (
                    <tr key={c.id} className="border-b border-gold/10 hover:bg-cream/20">
                      <td className="py-2.5 pr-3 font-sans"><Users size={11} className="inline mr-1 text-gold" />{c.from_name || c.from_profile_id} <span className="text-gray-400 lowercase">({c.from_gender})</span></td>
                      <td className="py-2.5 pr-3 font-sans">{c.to_name || c.to_profile_id} <span className="text-gray-400 lowercase">({c.to_gender})</span></td>
                      <td className="py-2.5 pr-3">
                        <span className="text-[9px] font-cinzel font-bold uppercase tracking-wider px-2 py-0.5 rounded border bg-amber-50 text-amber-700 border-amber-200">{c.status}</span>
                      </td>
                      <td className="py-2.5 pr-3 text-gray-500 font-sans">{new Date(c.created_at).toLocaleDateString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <div className="flex items-center gap-2 text-[10px] text-gray-400 font-sans">
        <ShieldCheck size={12} /> Only Admin and Super Admin roles can access this moderation desk.
      </div>
    </div>
  );
};

export default ParinayamAdminDashboard;
