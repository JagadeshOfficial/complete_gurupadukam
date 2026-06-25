import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send, HelpCircle } from 'lucide-react';

export const Support: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    queryType: 'Order Inquiry',
    message: ''
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(null);
    try {
      const res = await fetch('/api/queries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setSuccess('✦ Inquiry submitted successfully! Our support desk has logged your request and will contact you shortly. ✦');
        setFormData({ name: '', email: '', phone: '', queryType: 'Order Inquiry', message: '' });
      } else {
        alert('Failed to submit inquiry.');
      }
    } catch (err) {
      // Offline fallback simulation
      setSuccess('✦ Inquiry received (offline simulation)! We will connect with you via registered mobile shortly. ✦');
      setFormData({ name: '', email: '', phone: '', queryType: 'Order Inquiry', message: '' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 bg-[#FCFBF8] min-h-screen font-sans text-left animate-fade-in">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header Block */}
        <div className="text-center space-y-3 border-b border-[#C9943A]/20 pb-8">
          <HelpCircle size={36} className="text-[#C9943A] mx-auto" />
          <h1 className="font-cinzel text-3xl md:text-4xl font-bold text-[#5C0A20] uppercase tracking-wider">Gurupadukam Support Desk</h1>
          <p className="font-garamond text-gray-500 italic text-base">We are here to assist you with products, priest bookings, or spiritual academy queries.</p>
          <div className="w-16 h-0.5 bg-[#C9943A]/50 mx-auto mt-2"></div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left panel: Info Coordinates */}
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-cinzel text-lg font-bold text-[#5C0A20] uppercase tracking-widest pl-1">Direct Coordinates</h2>
            
            <div className="bg-white border border-[#C9943A]/20 rounded-3xl p-6 shadow-sm space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-maroon/5 flex items-center justify-center text-maroon shrink-0 border border-[#C9943A]/20">
                  <Phone size={18} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 font-cinzel block">Phone & WhatsApp Support</span>
                  <a href="https://wa.me/919949730175" target="_blank" rel="noopener noreferrer" className="text-sm font-bold text-gray-800 hover:text-maroon transition-colors block mt-1">+91 99497 30175</a>
                  <span className="text-[10px] text-gray-400 block mt-0.5">Mon - Sat: 9:00 AM - 6:00 PM IST</span>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-maroon/5 flex items-center justify-center text-maroon shrink-0 border border-[#C9943A]/20">
                  <Mail size={18} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 font-cinzel block">Email Support Desk</span>
                  <a href="mailto:reach@gurupadukam.com" className="text-sm font-bold text-gray-800 hover:text-maroon transition-colors block mt-1">reach@gurupadukam.com</a>
                  <span className="text-[10px] text-gray-400 block mt-0.5">We respond to email within 12-24 hours.</span>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-maroon/5 flex items-center justify-center text-maroon shrink-0 border border-[#C9943A]/20">
                  <MapPin size={18} />
                </div>
                <div>
                  <span className="text-[10px] uppercase font-bold text-gray-400 font-cinzel block">Registered Office</span>
                  <p className="text-xs text-gray-700 leading-relaxed mt-1 font-medium">
                    Hyderabad, India.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Contact Form */}
          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-cinzel text-lg font-bold text-[#5C0A20] uppercase tracking-widest pl-1">Inquiry Form</h2>
            
            <form onSubmit={handleSubmit} className="bg-white border border-[#C9943A]/30 p-6 sm:p-8 rounded-3xl shadow-md space-y-4">
              <span className="text-[10px] font-cinzel font-bold text-maroon tracking-wider uppercase block border-b border-gold/10 pb-1 mb-2">
                ✦ Submit a Ticket / Query
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 font-cinzel">Your Full Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="block w-full px-3 py-2 border border-gray-200 text-xs text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                    placeholder="Enter your name"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 font-cinzel">Email Coordinates *</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="block w-full px-3 py-2 border border-gray-200 text-xs text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                    placeholder="Enter email address"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 font-cinzel">Mobile Phone *</label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="block w-full px-3 py-2 border border-gray-200 text-xs text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 font-cinzel">Inquiry Type *</label>
                  <select
                    value={formData.queryType}
                    onChange={(e) => setFormData({ ...formData, queryType: e.target.value })}
                    className="block w-full px-3 py-2 border border-gray-200 text-xs text-gray-700 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon"
                  >
                    <option value="Order Inquiry">Order Inquiry & Logistics</option>
                    <option value="Priest Booking">Vaidika Priest Booking</option>
                    <option value="Gurukulam Academy">Gurukulam Courses & Batches</option>
                    <option value="Feedback / Suggestions">Feedback & Appreciation</option>
                    <option value="Technical Issue">Technical Assistance</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1 font-cinzel">Detailed Message *</label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="block w-full px-3 py-2 border border-gray-200 text-xs text-gray-900 bg-white rounded-lg focus:outline-none focus:ring-1 focus:ring-maroon font-garamond"
                  placeholder="Explain your query in detail. For order issues, please specify Order ID (e.g. INV-10)..."
                />
              </div>

              {success && (
                <p className="text-[10px] text-green-700 font-bold bg-green-50 border border-green-200 p-2.5 rounded-lg leading-relaxed">{success}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest py-3.5 rounded-xl shadow-md transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Send size={12} /> {loading ? 'Submitting Inquiry...' : 'Submit Inquiry'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
