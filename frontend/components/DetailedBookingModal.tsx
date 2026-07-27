import React from 'react';
import { MapPin, Clock, User, Phone, CheckCircle2, XCircle, FileText, Check, AlertTriangle, ShieldCheck, X } from 'lucide-react';
import { calculatePanchangam } from '../utils/panchangam';

interface DetailedBookingModalProps {
  booking: any;
  onClose: () => void;
  onConfirm?: (bookingId: string) => void;
  onReject?: (bookingId: string) => void;
}

export const DetailedBookingModal: React.FC<DetailedBookingModalProps> = ({ booking, onClose, onConfirm, onReject }) => {
  if (!booking) return null;

  const dateStr = booking.scheduledDate || new Date().toISOString().split('T')[0];
  const pData = calculatePanchangam(dateStr, '09:00', 'Hyderabad');

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FAF4EE] border-2 border-[#C9943A] rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col text-left font-sans">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5C0A20] via-[#7A1228] to-[#5C0A20] text-white p-5 flex items-center justify-between border-b border-[#C9943A]/40">
          <div>
            <span className="text-[10px] font-mono bg-[#C9943A]/30 text-[#E8C27A] border border-[#C9943A]/50 px-2.5 py-0.5 rounded uppercase font-bold">
              CONSECRATION PASS • {booking.id || 'GP-BK-9982'}
            </span>
            <h2 className="font-cinzel text-xl font-extrabold text-[#E8C27A] mt-1">
              {booking.title || booking.ritualName || 'Satyanarayana Swamy Vratam'}
            </h2>
          </div>
          <button onClick={onClose} className="p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors">
            <X size={22} />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-gray-800">
          
          {/* Devotee Info & Timings */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-white border border-[#E8DCC4] rounded-2xl p-4 space-y-2">
              <span className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block">👤 Devotee Contact Details</span>
              <h4 className="font-bold text-sm text-[#5C0A20] font-cinzel">{booking.devoteeName || booking.customerName || 'Sri K. Sastry'}</h4>
              <p className="text-gray-600 flex items-center gap-1.5"><Phone size={14} className="text-[#C9943A]" /> {booking.devoteePhone || '+91 98765 43210'}</p>
              <p className="text-gray-600 text-[11px]">{booking.devoteeEmail || 'devotee@example.com'}</p>
            </div>

            <div className="bg-white border border-[#E8DCC4] rounded-2xl p-4 space-y-2">
              <span className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block">⏰ Muhurtham & Consecration Timing</span>
              <p className="font-bold text-sm text-[#5C0A20] flex items-center gap-1.5"><Clock size={15} className="text-[#C9943A]" /> {booking.scheduledTime || 'Today at 11:30 AM'}</p>
              <p className="text-gray-600 text-[11px]">Tithi: {pData.tithi.en} • Abhijit: {pData.abhijitMuhurtham}</p>
              <p className="text-emerald-700 font-bold text-[11px]">Dakshina: ₹3,500 + Instant On-Site Cash / UPI</p>
            </div>
          </div>

          {/* Full Address Card */}
          <div className="bg-white border border-[#E8DCC4] rounded-2xl p-4 space-y-2">
            <span className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block flex items-center gap-1">
              <MapPin size={14} className="text-[#C9943A]" /> Full Consecration Venue Address
            </span>
            <p className="font-semibold text-gray-800 text-xs leading-relaxed">
              {booking.venueAddress || 'Flat 402, Sai Residency, Road No 10, Jubilee Hills, Hyderabad, Telangana - 500033'}
            </p>
            <div className="pt-2 flex items-center gap-3">
              <a
                href={`https://maps.google.com/?q=${encodeURIComponent(booking.venueAddress || 'Jubilee Hills Hyderabad')}`}
                target="_blank"
                rel="noreferrer"
                className="bg-[#FAF6F0] hover:bg-[#C9943A]/20 text-[#5C0A20] border border-[#C9943A]/40 text-[11px] font-bold px-3 py-1.5 rounded-xl transition-colors inline-block"
              >
                📍 Open Google Maps Navigation
              </a>
            </div>
          </div>

          {/* Samagri Checklist */}
          <div className="bg-[#FAF6F0] border border-[#C9943A]/30 rounded-2xl p-4 space-y-2">
            <span className="text-[10px] font-mono text-[#5C0A20] uppercase font-bold block flex items-center gap-1">
              <FileText size={14} className="text-[#C9943A]" /> Ritual Samagri Checklist State
            </span>
            <p className="text-[11px] text-gray-700">
              ✓ Platform Pre-packed Organic Samagri Kit ordered by Devotee (Dispatched via GuruPadukam Express - OTP verified).
            </p>
          </div>

          {/* Action Center Buttons */}
          <div className="pt-4 border-t border-[#E8DCC4] flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="text-[10px] font-mono text-gray-500">
              Status: <span className="font-bold text-amber-700 uppercase">{booking.status || 'Pending Confirmation'}</span>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              {onReject && (
                <button
                  onClick={() => { onReject(booking.id); onClose(); }}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl border border-red-300 text-red-700 hover:bg-red-50 font-cinzel font-bold text-xs uppercase cursor-pointer"
                >
                  Decline Booking
                </button>
              )}
              {onConfirm && (
                <button
                  onClick={() => { onConfirm(booking.id); onClose(); }}
                  className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-cinzel font-bold text-xs uppercase shadow tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                >
                  <CheckCircle2 size={16} /> Confirm & Accept Booking
                </button>
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
