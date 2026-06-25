import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/AppContext';
import { MessageSquare, Send, Award, Calendar, HelpCircle, ShieldAlert, CheckCircle, Trash2, Edit3, Save, X, Plus, List, ShieldCheck } from 'lucide-react';

interface Reply {
  id: string;
  query_id: string;
  replier_name: string;
  replier_role: string;
  reply_content: string;
  date: string;
  is_edited?: number;
  original_content?: string;
}

interface Query {
  id: string;
  user_name: string;
  question: string;
  category: string;
  date: string;
  replies: Reply[];
  is_private?: number;
  is_deleted?: number;
  is_owner?: number;
}

export const Satsang: React.FC = () => {
  const { user, token } = useAppContext();
  const isPriest = !!user && (user.role === 'admin' || user.role === 'super_admin' || user.role === 'purohit');
  const [queries, setQueries] = useState<Query[]>([]);
  const [newQuestion, setNewQuestion] = useState<string>('');
  const [category, setCategory] = useState<string>('General Spiritual');
  const [repliesText, setRepliesText] = useState<{ [queryId: string]: string }>({});

  const [activeSubTab, setActiveSubTab] = useState<'qa' | 'events'>('qa');
  const [events, setEvents] = useState<any[]>([]);
  const [pendingEvents, setPendingEvents] = useState<any[]>([]);
  const [showEventForm, setShowEventForm] = useState<boolean>(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    category: 'Pravachanam',
    description: '',
    date_time: '',
    location: '',
    organizer_name: ''
  });

  const [loading, setLoading] = useState<boolean>(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Edit Reply states
  const [editingReplyId, setEditingReplyId] = useState<string | null>(null);
  const [editingReplyText, setEditingReplyText] = useState<string>('');

  // Private Mode and Disappearing posts states
  const [isPrivate, setIsPrivate] = useState<boolean>(false);
  const [dismissedQueries, setDismissedQueries] = useState<string[]>([]);

  useEffect(() => {
    const dismissed = localStorage.getItem('gp_dismissed_queries');
    if (dismissed) {
      try {
        setDismissedQueries(JSON.parse(dismissed));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleDismissQuery = (queryId: string) => {
    const updated = [...dismissedQueries, queryId];
    setDismissedQueries(updated);
    localStorage.setItem('gp_dismissed_queries', JSON.stringify(updated));
  };

  const fetchQueries = async () => {
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch('/api/queries', { headers });
      if (res.ok) {
        const data = await res.json();
        setQueries(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchEvents = async () => {
    try {
      const res = await fetch('/api/events');
      if (res.ok) {
        const data = await res.json();
        setEvents(data);
      }
    } catch (e) {
      console.error('Error fetching events:', e);
    }
  };

  const fetchPendingEvents = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/admin/events/pending', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setPendingEvents(data);
      }
    } catch (e) {
      console.error('Error fetching pending events:', e);
    }
  };

  const handlePostEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) {
      setMsg({ type: 'error', text: 'You must log in to propose an event. 🙏' });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newEvent)
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: data.message });
        setNewEvent({
          title: '',
          category: 'Pravachanam',
          description: '',
          date_time: '',
          location: '',
          organizer_name: user?.name || ''
        });
        setShowEventForm(false);
        fetchEvents();
        if (isPriest) {
          fetchPendingEvents();
        }
      } else {
        setMsg({ type: 'error', text: data.message || 'Failed to submit event.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleApproveEvent = async (id: string) => {
    if (!token) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/events/${id}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: data.message });
        fetchEvents();
        fetchPendingEvents();
      } else {
        setMsg({ type: 'error', text: data.message || 'Failed to approve event.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleRejectEvent = async (id: string) => {
    if (!token) return;
    if (!window.confirm("Are you sure you wish to reject and delete this event proposal?")) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/events/${id}/reject`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: data.message });
        fetchPendingEvents();
      } else {
        setMsg({ type: 'error', text: data.message || 'Failed to reject event.' });
      }
    } catch (err) {
      setMsg({ type: 'error', text: 'Connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueries();
    fetchEvents();
    if (token && isPriest) {
      fetchPendingEvents();
    }
  }, [token, isPriest]);

  useEffect(() => {
    if (user) {
      setNewEvent(prev => ({
        ...prev,
        organizer_name: prev.organizer_name || user.name
      }));
    }
  }, [user]);

  const handlePostQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setMsg({ type: 'error', text: 'You must be logged in to post a spiritual query.' });
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/queries', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ question: newQuestion, category, isPrivate })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: isPrivate ? 'Your private query has been logged securely! Verified Purohits will respond shortly.' : 'Your spiritual question has been posted to the Satsang forum!' });
        setNewQuestion('');
        setIsPrivate(false);
        fetchQueries();
      } else {
        setMsg({ type: 'error', text: data.message || 'Failed to post question.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Network connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handlePostReply = async (queryId: string) => {
    const replyText = repliesText[queryId];
    if (!replyText || !replyText.trim()) return;
    if (!user) {
      setMsg({ type: 'error', text: 'Please log in to submit a reply.' });
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/queries/${queryId}/replies`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ replyContent: replyText })
      });
      if (res.ok) {
        setRepliesText({ ...repliesText, [queryId]: '' });
        fetchQueries();
      } else {
        const data = await res.json();
        setMsg({ type: 'error', text: data.message || 'Failed to submit reply.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Network error.' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuery = async (queryId: string) => {
    if (!window.confirm("Are you sure you wish to delete this spiritual query thread?")) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/queries/${queryId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        setMsg({ type: 'success', text: 'Spiritual query removed successfully from Satsang UI but preserved securely backend.' });
        fetchQueries();
      } else {
        const data = await res.json();
        setMsg({ type: 'error', text: data.message || 'Failed to remove query.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Network connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const handleEditReply = async (replyId: string, updatedContent: string) => {
    if (!updatedContent || !updatedContent.trim()) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/queries/replies/${replyId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ replyContent: updatedContent })
      });
      if (res.ok) {
        setEditingReplyId(null);
        setEditingReplyText('');
        fetchQueries();
      } else {
        const data = await res.json();
        setMsg({ type: 'error', text: data.message || 'Failed to modify reply.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Network connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  // Determine if current logged in user is a verified replier (Admin, SuperAdmin or Priest)

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in bg-cream/70 backdrop-blur-md rounded-3xl border border-gold/20 shadow-xl">
      {/* Page Header */}
      <div className="text-center mb-12">
        <MessageSquare className="mx-auto text-gold w-16 h-16 mb-2" />
        <h1 className="font-cinzel text-4xl md:text-5xl text-maroon font-bold tracking-wide uppercase">
          Satsang Spiritual Q&A
        </h1>
        <p className="font-telugu text-gold text-lg mt-1 font-bold">
          శ్రీ గురుపాదుకం ఆధ్యాత్మిక సత్సంగ చర్చా వేదిక
        </p>
        <p className="font-garamond text-md text-gray-600 max-w-2xl mx-auto italic mt-2 leading-relaxed">
          Ask questions regarding Vedic processes, kumkum ritual purity, yagna methodologies, daily pujas, or temple codes. Verified Purohits offer scriptural guidance.
        </p>
      </div>

      {msg && (
        <div className={`max-w-3xl mx-auto p-4 mb-8 rounded-xl border flex items-center gap-3 shadow-md ${
          msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {msg.type === 'success' ? <CheckCircle size={20} className="text-green-600" /> : <ShieldAlert size={20} className="text-red-600" />}
          <span className="font-cinzel text-xs font-semibold tracking-wide">{msg.text}</span>
        </div>
      )}

      {/* GURUKULAM INTERACTIVE SUB-TABS */}
      <div className="flex justify-center gap-3 border-b border-gold/25 pb-4 mb-8">
        <button
          onClick={() => { setActiveSubTab('qa'); }}
          className={`font-cinzel text-xs font-bold uppercase tracking-widest px-6 py-3.5 transition-all duration-300 border-b-2 rounded-t-lg ${
            activeSubTab === 'qa'
              ? 'border-maroon text-maroon bg-maroon/5 shadow-[0_0_15px_rgba(128,0,0,0.05)] font-extrabold'
              : 'border-transparent text-gray-500 hover:text-maroon'
          }`}
        >
          ✦ Q&A Forum
        </button>
        <button
          onClick={() => { setActiveSubTab('events'); }}
          className={`font-cinzel text-xs font-bold uppercase tracking-widest px-6 py-3.5 transition-all duration-300 border-b-2 rounded-t-lg ${
            activeSubTab === 'events'
              ? 'border-maroon text-maroon bg-maroon/5 shadow-[0_0_15px_rgba(128,0,0,0.05)] font-extrabold'
              : 'border-transparent text-gray-500 hover:text-maroon'
          }`}
        >
          ✦ Live Events & Announcements
        </button>
      </div>

      {activeSubTab === 'qa' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Post Query Form (4 Cols) */}
        <div className="lg:col-span-4 bg-maroon-dk text-cream border-2 border-gold/40 rounded-2xl p-6 shadow-xl relative overflow-hidden">
          <div className="absolute -top-10 -left-10 w-24 h-24 rounded-full border border-gold/10 pointer-events-none"></div>
          
          <h2 className="font-cinzel text-lg text-gold font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5 border-b border-gold/10 pb-2">
            <HelpCircle size={18} /> Ask a Query
          </h2>

          <form onSubmit={handlePostQuestion} className="space-y-4">
            <div className="flex flex-col">
              <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Select Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold cursor-pointer"
              >
                <option value="Ritual Purity">Ritual Purity (శుద్ధి)</option>
                <option value="Vedas & Upanishads">Vedas & Upanishads (వేదములు)</option>
                <option value="Puja Guidelines">Puja Guidelines (పూజా విధానాలు)</option>
                <option value="General Spiritual">General Spiritual (ఆధ్యాత్మికం)</option>
              </select>
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Your Question</label>
              <textarea
                required
                rows={4}
                placeholder="What is your query? Be specific regarding rituals, mantras or sacred items..."
                value={newQuestion}
                onChange={(e) => setNewQuestion(e.target.value)}
                className="bg-maroon border border-gold/20 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold font-garamond"
              />
            </div>

            <div className="flex items-center gap-2 py-1 select-none">
              <input
                id="is-private-checkbox"
                type="checkbox"
                checked={isPrivate}
                onChange={(e) => setIsPrivate(e.target.checked)}
                className="w-4 h-4 rounded text-maroon bg-maroon border-gold/40 focus:ring-gold cursor-pointer"
              />
              <label htmlFor="is-private-checkbox" className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider cursor-pointer">
                ✦ Ask in Private Mode
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase tracking-widest py-3 hover:shadow-lg transition-all flex items-center justify-center gap-1.5"
            >
              <Send size={12} /> {loading ? 'Posting...' : 'Submit to Satsang'}
            </button>
          </form>
        </div>

        {/* Thread Questions Feed (8 Cols) */}
        <div className="lg:col-span-8 space-y-6">
          {queries.filter(q => !dismissedQueries.includes(q.id)).length === 0 ? (
            <div className="text-center py-12 bg-maroon/5 border border-gold/20 rounded-2xl italic text-gray-500 font-garamond">
              No spiritual threads currently active. Start the first thread by posting a query!
            </div>
          ) : (
            queries.filter(q => !dismissedQueries.includes(q.id)).map(q => (
              <div key={q.id} className="bg-cream border border-gold/30 rounded-2xl p-5 shadow-lg hover:shadow-xl transition-all duration-300 space-y-4">
                {/* Devotee Question Header */}
                <div className="border-b border-gold/10 pb-3 flex justify-between items-start flex-wrap gap-2">
                  <div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="bg-maroon/10 text-maroon font-cinzel text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-maroon/20">
                        {q.category}
                      </span>
                      {q.is_private === 1 && (
                        <span className="bg-amber-50 text-amber-800 font-cinzel text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border border-amber-300 animate-pulse">
                          🔒 Private Mode
                        </span>
                      )}
                    </div>
                    <h3 className="font-garamond text-md md:text-lg text-gray-800 font-semibold leading-relaxed mt-2 italic">
                      "{q.question}"
                    </h3>
                  </div>
                  <div className="text-[10px] text-gray-500 font-cinzel flex flex-col items-end gap-1">
                    <div className="flex items-center gap-2">
                      <span>Asked by <strong className="text-maroon">{q.user_name}</strong></span>
                      {(user && (q.is_owner === 1 || user.role === 'admin' || user.role === 'super_admin')) && (
                        <button
                          onClick={() => handleDeleteQuery(q.id)}
                          className="text-red-500 hover:text-red-700 transition-colors p-1"
                          title="Delete spiritual query"
                        >
                          <Trash2 size={12} />
                        </button>
                      )}
                    </div>
                    <span className="flex items-center gap-1 mt-0.5"><Calendar size={10} /> {new Date(q.date).toLocaleDateString()}</span>
                  </div>
                </div>

                {/* Answers / Replies Thread */}
                <div className="pl-4 md:pl-6 border-l-2 border-gold/30 space-y-4">
                  {q.replies.length === 0 ? (
                    <div className="text-xs text-gray-500 font-garamond italic">
                      Awaiting response from verified Purohits...
                    </div>
                  ) : (
                    q.replies.map(r => {
                      const isReplyOwner = user && (r.replier_name === user.name || user.role === 'admin' || user.role === 'super_admin');
                      const isEditing = editingReplyId === r.id;

                      return (
                        <div key={r.id} className="bg-maroon/5 p-3 rounded-lg border border-gold/10 space-y-1 relative group">
                          <div className="flex items-center justify-between flex-wrap gap-1">
                            <span className="font-cinzel text-xs font-bold text-maroon flex items-center gap-1">
                              <Award size={12} className="text-gold" /> {r.replier_name}
                              {r.is_edited === 1 && (
                                <span className="text-[8px] text-gray-400 font-sans italic font-normal ml-1">
                                  (Edited)
                                </span>
                              )}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="bg-gold/20 text-maroon font-cinzel text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-gold/30">
                                {r.replier_role}
                              </span>
                              {isReplyOwner && !isEditing && (
                                <button
                                  onClick={() => {
                                    setEditingReplyId(r.id);
                                    setEditingReplyText(r.reply_content);
                                  }}
                                  className="text-gray-400 hover:text-gold transition-colors opacity-0 group-hover:opacity-100 p-0.5"
                                  title="Edit reply"
                                >
                                  <Edit3 size={11} />
                                </button>
                              )}
                            </div>
                          </div>

                          {isEditing ? (
                            <div className="space-y-2 pt-1.5">
                              <textarea
                                value={editingReplyText}
                                onChange={(e) => setEditingReplyText(e.target.value)}
                                className="w-full bg-white border border-gold/45 rounded px-2.5 py-1.5 text-xs text-gray-800 focus:outline-none"
                                rows={2}
                              />
                              <div className="flex justify-end gap-1.5">
                                <button
                                  onClick={() => {
                                    setEditingReplyId(null);
                                    setEditingReplyText('');
                                  }}
                                  className="px-2.5 py-1 rounded bg-gray-100 hover:bg-gray-250 text-gray-600 font-cinzel text-[9px] uppercase tracking-wider flex items-center gap-1"
                                >
                                  <X size={10} /> Cancel
                                </button>
                                <button
                                  onClick={() => handleEditReply(r.id, editingReplyText)}
                                  className="px-2.5 py-1 rounded bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel text-[9px] uppercase tracking-wider flex items-center gap-1"
                                >
                                  <Save size={10} /> Save
                                </button>
                              </div>
                            </div>
                          ) : (
                            <p className="font-garamond text-xs text-gray-700 leading-relaxed pt-1">
                              {r.reply_content}
                            </p>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Reply Form for Priests / Admins */}
                {isPriest && (
                  <div className="pt-2 pl-4 md:pl-6">
                    <div className="flex gap-2 items-stretch">
                      <input
                        type="text"
                        placeholder="Offer verified scriptural reply to this query..."
                        value={repliesText[q.id] || ''}
                        onChange={(e) => setRepliesText({ ...repliesText, [q.id]: e.target.value })}
                        className="flex-1 bg-cream border border-gold/30 rounded px-3 py-1.5 text-xs text-gray-800 focus:outline-none focus:border-gold"
                      />
                      <button
                        onClick={() => handlePostReply(q.id)}
                        disabled={loading}
                        className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[10px] uppercase tracking-wider px-4 py-1.5 rounded transition-all flex items-center gap-1 shrink-0"
                      >
                        Reply
                      </button>
                    </div>
                  </div>
                )}

                {/* Disappearing post button coordinates for private queries */}
                {q.is_private === 1 && (
                  <div className="border-t border-gold/10 pt-3 flex justify-end">
                    <button
                      onClick={() => handleDismissQuery(q.id)}
                      className="bg-transparent hover:bg-gold/10 border border-gold/45 text-maroon font-cinzel text-[9px] font-bold uppercase tracking-widest px-4 py-2 rounded transition-all shadow-xs"
                    >
                      Acknowledge & Disappear Post ✦
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    )}

      {activeSubTab === 'events' && (
        <div className="space-y-8 animate-fade-in">
          {/* Operator verification console */}
          {isPriest && (
            <div className="bg-maroon-dk text-cream border-2 border-gold/40 rounded-2xl p-6 md:p-8 shadow-xl text-left relative overflow-hidden">
              <div className="absolute -top-10 -left-10 w-32 h-32 rounded-full border border-gold/10 pointer-events-none"></div>
              
              <h2 className="font-cinzel text-xl text-gold font-bold uppercase tracking-wider mb-4 flex items-center gap-2 border-b border-gold/25 pb-3">
                <ShieldCheck /> Events Verification Console (Archakas & Admins)
              </h2>
              <p className="text-xs text-gold-pale italic mb-6">Review proposed events such as Homas, Pravachanas, or Traditional Competitions. Approved events are immediately posted and devotees are notified via Email/SMS. ✦</p>

              <div className="space-y-4">
                {pendingEvents.length === 0 ? (
                  <p className="text-sm text-cream/70 font-garamond italic">No event proposals pending verification.</p>
                ) : (
                  pendingEvents.map(e => (
                    <div key={e.id} className="border border-gold/25 bg-maroon/30 rounded-xl p-5 space-y-3">
                      <div className="flex justify-between items-start flex-wrap gap-2">
                        <div>
                          <span className="bg-gold text-maroon-dk font-cinzel text-[9px] font-bold uppercase px-2 py-0.5 rounded mr-2 inline-block">
                            {e.category}
                          </span>
                          <strong className="text-gold font-cinzel text-md uppercase">{e.title}</strong>
                        </div>
                        <span className="text-xs text-gold-pale font-cinzel">{e.date_time}</span>
                      </div>
                      <p className="font-garamond text-sm text-cream/80">{e.description}</p>
                      <div className="text-xs text-cream/60 flex flex-wrap gap-x-6 gap-y-1">
                        <span><strong>Venue / Link:</strong> {e.location}</span>
                        <span><strong>Organizer:</strong> {e.organizer_name}</span>
                      </div>
                      <div className="flex gap-2 justify-end pt-2">
                        <button
                          onClick={() => handleRejectEvent(e.id)}
                          className="bg-transparent hover:bg-red-500/10 border border-red-500 text-red-400 font-cinzel font-bold text-[10px] uppercase px-4 py-1.5 rounded transition-all"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleApproveEvent(e.id)}
                          className="bg-gold hover:bg-gold-lt text-maroon-dk font-cinzel font-bold text-[10px] uppercase px-4 py-1.5 rounded transition-all"
                        >
                          Verify & Publish Live ✦
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* Public Events Section */}
          <div className="bg-white border-2 border-gold/30 rounded-2xl p-6 shadow-md text-left">
            <div className="flex flex-wrap justify-between items-center border-b border-gold/15 pb-4 mb-6">
              <div>
                <h3 className="font-cinzel text-lg font-bold text-maroon flex items-center gap-2">
                  📅 Timeless Events & Pravachana Cohorts
                </h3>
                <p className="font-garamond text-xs text-gray-500 italic leading-relaxed mt-1">
                  Participate in live Vedic ceremonies, stotra chantings, scriptural discourses, and cultural competitions.
                </p>
              </div>
              <button
                onClick={() => setShowEventForm(!showEventForm)}
                className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase px-5 py-2.5 rounded shadow transition-all flex items-center gap-1.5"
              >
                {showEventForm ? 'Close Form' : 'Propose Live Event'}
              </button>
            </div>

            {/* Propose Event Form */}
            {showEventForm && (
              <form onSubmit={handlePostEvent} className="bg-cream/45 border border-gold/20 p-6 rounded-xl space-y-4 mb-8 animate-slide-up">
                <h4 className="font-cinzel text-sm text-maroon font-bold uppercase tracking-widest border-b border-gold/10 pb-2 mb-4">
                  ✦ Propose Live Spiritual Event
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col">
                    <label className="text-xs text-gray-600 font-cinzel uppercase tracking-wider mb-1">Event Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Mahabhishek & Pravachanam"
                      value={newEvent.title}
                      onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                      className="border border-gold/35 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-maroon bg-[#FCFBF8]"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="text-xs text-gray-600 font-cinzel uppercase tracking-wider mb-1">Category</label>
                    <select
                      value={newEvent.category}
                      onChange={(e) => setNewEvent({ ...newEvent, category: e.target.value })}
                      className="border border-gold/35 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-maroon bg-[#FCFBF8] cursor-pointer"
                    >
                      <option value="Homa">Homa (హోమం)</option>
                      <option value="Pravachanam">Pravachanam (ప్రవచనం)</option>
                      <option value="Classical Dance">Classical Dance (శాస్త్రీయ నృత్యం)</option>
                      <option value="Competition">Competition (పోటీలు)</option>
                      <option value="Cultural">Cultural Event (సాంస్కృతిక సభ)</option>
                    </select>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-xs text-gray-600 font-cinzel uppercase tracking-wider mb-1">Date & Time</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. June 25, 2026, 6:00 PM IST"
                      value={newEvent.date_time}
                      onChange={(e) => setNewEvent({ ...newEvent, date_time: e.target.value })}
                      className="border border-gold/35 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-maroon bg-[#FCFBF8]"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="text-xs text-gray-600 font-cinzel uppercase tracking-wider mb-1">Venue / Online Link</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Temple Hall / Zoom Link"
                      value={newEvent.location}
                      onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })}
                      className="border border-gold/35 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-maroon bg-[#FCFBF8]"
                    />
                  </div>

                  <div className="flex flex-col">
                    <label className="text-xs text-gray-600 font-cinzel uppercase tracking-wider mb-1">Organizer / Acharya Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Shri Acharya Dwivedi"
                      value={newEvent.organizer_name}
                      onChange={(e) => setNewEvent({ ...newEvent, organizer_name: e.target.value })}
                      className="border border-gold/35 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-maroon bg-[#FCFBF8]"
                    />
                  </div>

                  <div className="flex flex-col md:col-span-2">
                    <label className="text-xs text-gray-600 font-cinzel uppercase tracking-wider mb-1">Detailed Description</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Describe the significance of this homa/event, syllabus, timings, and instructions for devotees..."
                      value={newEvent.description}
                      onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                      className="border border-gold/35 rounded px-3 py-2 text-sm text-gray-800 focus:outline-none focus:border-maroon bg-[#FCFBF8] font-garamond"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase px-6 py-2.5 transition-all"
                  >
                    {loading ? 'Submitting...' : 'Submit Event Request ✦'}
                  </button>
                </div>
              </form>
            )}

            {/* Public Events List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {events.length === 0 ? (
                <p className="col-span-2 text-center text-gray-400 font-garamond italic py-8">No live events scheduled at this time. Check back later! 🙏</p>
              ) : (
                events.map(e => (
                  <div key={e.id} className="border border-gold/25 bg-cream/25 rounded-2xl p-6 shadow hover:shadow-md hover:border-gold/50 transition-all flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-start gap-2 flex-wrap">
                        <span className="bg-maroon/10 text-maroon font-cinzel text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border border-maroon/20">
                          {e.category}
                        </span>
                        <span className="text-[10px] text-gray-500 font-cinzel">{e.date_time}</span>
                      </div>
                      <h4 className="font-cinzel text-md text-maroon font-bold uppercase tracking-wide leading-snug">{e.title}</h4>
                      <p className="font-garamond text-sm text-gray-700 leading-relaxed italic">"{e.description}"</p>
                    </div>

                    <div className="border-t border-gold/10 pt-3 text-[11px] text-gray-600 font-sans space-y-1">
                      <div><strong>Venue:</strong> {e.location}</div>
                      <div><strong>Hosted by:</strong> {e.organizer_name}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
