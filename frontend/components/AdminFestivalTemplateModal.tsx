import React, { useState } from 'react';
import { Sparkles, Plus, Image, Calendar, MapPin, Check, X, ShieldAlert } from 'lucide-react';
import { FestivalTemplate } from '../constants';

interface AdminFestivalTemplateModalProps {
  templates: FestivalTemplate[];
  onSave: (template: FestivalTemplate) => void;
  onClose: () => void;
}

export const AdminFestivalTemplateModal: React.FC<AdminFestivalTemplateModalProps> = ({ templates, onSave, onClose }) => {
  const [name, setName] = useState('');
  const [nameTe, setNameTe] = useState('');
  const [tagline, setTagline] = useState('');
  const [status, setStatus] = useState<'active' | 'upcoming' | 'seasonal'>('active');
  const [dateRange, setDateRange] = useState('');
  const [description, setDescription] = useState('');
  const [image, setImage] = useState('');
  const [badge, setBadge] = useState('SPECIAL HIGHLIGHT');
  const [ctaText, setCtaText] = useState('Book Ceremony 🕉️');
  const [ctaLink, setCtaLink] = useState('/vaidika-purohita-peetham');
  const [kshetras, setKshetras] = useState('Varanasi, Rajahmundry, Gokarna');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !description) {
      alert('Please provide a festival title and description.');
      return;
    }
    const newTemplate: FestivalTemplate = {
      id: `fest-${Date.now()}`,
      name,
      nameTe,
      tagline,
      status,
      dateRange: dateRange || 'Upcoming Season 2026',
      description,
      image: image || 'https://images.unsplash.com/photo-1609137144813-98285514f08e?q=80&w=1200',
      badge: badge.toUpperCase(),
      ctaText,
      ctaLink,
      specialKshetras: kshetras.split(',').map(s => s.trim())
    };
    onSave(newTemplate);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FAF4EE] border-2 border-[#C9943A] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col text-left font-sans">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5C0A20] via-[#7A1228] to-[#5C0A20] text-white p-5 flex items-center justify-between border-b border-[#C9943A]/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#C9943A]/20 border border-[#C9943A] flex items-center justify-center text-[#E8C27A]">
              <Sparkles size={20} />
            </div>
            <div>
              <h2 className="font-cinzel text-lg font-bold text-[#E8C27A]">Admin Festival Banner & Template Desk</h2>
              <p className="text-[11px] text-white/80 font-mono">Upload Varahi Navaratri, Shravana Masam, Pushkaralu & Pitru Paksha Highlights</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors">
            <X size={22} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-xs">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Festival Title (English)</label>
              <input
                type="text"
                placeholder="e.g. Varahi Ashada Navaratri 2026"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none font-semibold"
                required
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Festival Title (Telugu)</label>
              <input
                type="text"
                placeholder="e.g. వారాహి ఆషాఢ నవరాత్రులు"
                value={nameTe}
                onChange={(e) => setNameTe(e.target.value)}
                className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Banner Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as any)}
                className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none font-bold text-[#5C0A20]"
              >
                <option value="active">● Active / Ongoing (Featured Top)</option>
                <option value="upcoming">⏳ Upcoming Season</option>
                <option value="seasonal">🌊 Kshetra / River Festival</option>
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Date Range</label>
              <input
                type="text"
                placeholder="e.g. July 15 - July 24, 2026"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none"
              />
            </div>

            <div>
              <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Badge Tag</label>
              <input
                type="text"
                placeholder="e.g. ONGOING FESTIVAL"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Tagline & Subtitle</label>
            <input
              type="text"
              placeholder="e.g. Divine Protection & Victory Kumkumarchana Alankaram"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none"
            />
          </div>

          <div>
            <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Festival Description & Spiritual Significance</label>
            <textarea
              rows={3}
              placeholder="Describe ritual benefits, recommended Acharyas, and samagri requirements..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none font-garamond text-sm"
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Banner Image URL</label>
              <input
                type="text"
                placeholder="https://images.unsplash.com/..."
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none font-mono text-[11px]"
              />
            </div>
            <div>
              <label className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block mb-1">Featured Kshetras (Comma Separated)</label>
              <input
                type="text"
                placeholder="e.g. Varanasi, Gaya, Gokarna, Rajahmundry"
                value={kshetras}
                onChange={(e) => setKshetras(e.target.value)}
                className="w-full bg-white border border-[#E8DCC4] rounded-xl p-2.5 outline-none"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-[#E8DCC4] flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-gray-300 font-cinzel text-xs font-bold uppercase text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel text-xs font-bold uppercase shadow tracking-wider flex items-center gap-2 cursor-pointer"
            >
              <Plus size={16} /> Publish Banner Template
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
