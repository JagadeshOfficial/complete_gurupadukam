import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, User, CheckCircle2, ChevronLeft, ChevronRight, X, AlertCircle } from 'lucide-react';
import { calculatePanchangam } from '../utils/panchangam';

interface PurohitCalendarProps {
  onClose?: () => void;
}

export const PurohitCalendarModal: React.FC<PurohitCalendarProps> = ({ onClose }) => {
  const [currentMonth, setCurrentMonth] = useState('July 2026');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);

  const activePanchangam = calculatePanchangam(selectedDate, '09:00', 'Hyderabad');

  const scheduledEvents: Record<string, Array<{ time: string; title: string; client: string; location: string; status: string; dakshina: string }>> = {
    '2026-07-22': [
      { time: '09:00 AM - 11:30 AM', title: 'Varahi Kumkumarchana', client: 'Sri V. Sharma', location: 'Banjara Hills, Hyderabad', status: 'Completed', dakshina: '₹2,500' }
    ],
    '2026-07-25': [
      { time: '08:30 AM - 11:45 AM', title: 'Satyanarayana Swamy Vratam', client: 'Sri K. Sastry', location: 'Jubilee Hills, Hyderabad', status: 'Confirmed', dakshina: '₹3,500' },
      { time: '05:00 PM - 07:00 PM', title: 'Griha Shanti Parayanam', client: 'Smt. Ananya Rao', location: 'Madhapur, Hyderabad', status: 'Upcoming', dakshina: '₹2,000' }
    ],
    '2026-07-28': [
      { time: '06:00 AM - 09:30 AM', title: 'Maha Rudrabhishekam', client: 'Sri R. V. Rao', location: 'Kukatpally, Hyderabad', status: 'Confirmed', dakshina: '₹4,000' }
    ],
    '2026-08-07': [
      { time: '08:00 AM - 01:00 PM', title: 'Varalakshmi Vratam (Shravana Special)', client: 'Sri N. Murthy', location: 'Gachibowli, Hyderabad', status: 'Confirmed (Shravana)', dakshina: '₹5,500' }
    ]
  };

  const daysInJuly = Array.from({ length: 31 }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = `2026-07-${dayNum < 10 ? '0' + dayNum : dayNum}`;
    const events = scheduledEvents[dateStr] || [];
    return { dayNum, dateStr, events };
  });

  const activeEvents = scheduledEvents[selectedDate] || [];

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FAF4EE] border-2 border-[#C9943A] rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col text-left">
        
        {/* Header */}
        <div className="bg-gradient-to-r from-[#5C0A20] via-[#7A1228] to-[#5C0A20] text-white p-5 flex items-center justify-between border-b border-[#C9943A]/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#C9943A]/20 border border-[#C9943A] flex items-center justify-center text-[#E8C27A]">
              <CalendarIcon size={20} />
            </div>
            <div>
              <h2 className="font-cinzel text-lg font-bold text-[#E8C27A]">Acharya Ritual & Panchangam Calendar</h2>
              <p className="text-[11px] text-white/80 font-mono">View Assigned Consecrations, Available Muhurthams & Festival Tithis</p>
            </div>
          </div>
          {onClose && (
            <button onClick={onClose} className="p-2 text-white/80 hover:text-white rounded-full hover:bg-white/10 transition-colors">
              <X size={22} />
            </button>
          )}
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Calendar Grid Left Side */}
          <div className="md:col-span-7 bg-white border border-[#E8DCC4] rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-3">
              <h3 className="font-cinzel text-base font-bold text-[#5C0A20] flex items-center gap-2">
                <span>{currentMonth}</span>
                <span className="text-[10px] font-mono bg-[#FAF6F0] text-[#5C0A20] border border-[#C9943A]/30 px-2 py-0.5 rounded">
                  Ashada / Shravana Masam
                </span>
              </h3>
              <div className="flex items-center gap-1">
                <button className="p-1 rounded hover:bg-gray-100 text-[#5C0A20]"><ChevronLeft size={18} /></button>
                <button className="p-1 rounded hover:bg-gray-100 text-[#5C0A20]"><ChevronRight size={18} /></button>
              </div>
            </div>

            {/* Days Header */}
            <div className="grid grid-cols-7 text-center font-mono text-[10px] font-bold text-[#5C0A20] uppercase tracking-wider">
              <span>Sun</span><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span>
            </div>

            {/* July Dates */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-xs font-semibold">
              {/* Padding offset for July 1 (Wednesday) */}
              <div className="h-10"></div>
              <div className="h-10"></div>
              
              {daysInJuly.map(({ dayNum, dateStr, events }) => {
                const isSelected = selectedDate === dateStr;
                const hasEvents = events.length > 0;
                return (
                  <button
                    key={dateStr}
                    onClick={() => setSelectedDate(dateStr)}
                    className={`h-10 rounded-xl flex flex-col items-center justify-center relative transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#5C0A20] text-[#E8C27A] shadow-md ring-2 ring-[#C9943A]'
                        : hasEvents
                        ? 'bg-amber-100 text-amber-900 border border-amber-300 font-bold'
                        : 'bg-[#FAF6F0] text-gray-700 hover:bg-amber-50'
                    }`}
                  >
                    <span>{dayNum}</span>
                    {hasEvents && (
                      <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-[#E8C27A]' : 'bg-[#5C0A20]'}`} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Legend */}
            <div className="flex items-center gap-4 text-[10px] text-gray-600 font-mono pt-2 border-t border-gray-100">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-[#5C0A20]"></span> Selected</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-amber-300"></span> Booking Scheduled</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-full bg-gray-200"></span> Available Slot</span>
            </div>
          </div>

          {/* Schedule Detail Right Side */}
          <div className="md:col-span-5 space-y-4">
            <div className="bg-white border border-[#E8DCC4] rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between border-b border-[#E8DCC4] pb-2">
                <span className="font-cinzel text-xs font-bold text-[#5C0A20] uppercase tracking-wider">
                  Details for {selectedDate}
                </span>
                <span className="text-[10px] font-mono bg-emerald-50 text-emerald-800 border border-emerald-300 px-2 py-0.5 rounded font-bold">
                  {activeEvents.length} Ritual(s)
                </span>
              </div>

              {activeEvents.length === 0 ? (
                <div className="text-center py-8 space-y-2">
                  <Clock size={28} className="mx-auto text-gray-400" />
                  <p className="text-xs text-gray-500 font-garamond italic">No bookings scheduled on this date. You are open for incoming devotee requests!</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeEvents.map((evt, idx) => (
                    <div key={idx} className="bg-[#FAF6F0] border border-[#C9943A]/40 rounded-xl p-3.5 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#5C0A20] font-cinzel">{evt.title}</span>
                        <span className="font-mono text-[10px] text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded font-bold">{evt.dakshina}</span>
                      </div>
                      <div className="space-y-1 text-[11px] text-gray-700">
                        <div className="flex items-center gap-1.5"><Clock size={13} className="text-[#C9943A]" /> <span>{evt.time}</span></div>
                        <div className="flex items-center gap-1.5"><User size={13} className="text-[#C9943A]" /> <span>{evt.client}</span></div>
                        <div className="flex items-center gap-1.5"><MapPin size={13} className="text-[#C9943A]" /> <span>{evt.location}</span></div>
                      </div>
                      <div className="pt-1 flex items-center justify-between border-t border-[#E8DCC4]/60 text-[10px]">
                        <span className="text-emerald-700 font-bold flex items-center gap-1"><CheckCircle2 size={12} /> {evt.status}</span>
                        <button className="text-[#5C0A20] font-bold hover:underline">View Address Pass →</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quick Panchangam Highlight Box */}
            <div className="bg-[#FAF6F0] border border-[#C9943A]/40 rounded-2xl p-4 text-xs space-y-1.5 text-[#5C0A20] shadow-sm">
              <span className="font-bold font-cinzel flex items-center justify-between text-[#5C0A20] uppercase text-[10px] tracking-wider">
                <span>🕉️ Live Panchangam Tithi Alert</span>
                <span className="bg-[#C9943A]/20 px-2 py-0.5 rounded text-[9px] font-mono text-[#5C0A20] font-bold">{activePanchangam.masam.en}</span>
              </span>
              <p className="text-[11px] leading-relaxed font-sans text-gray-800 font-medium">
                <strong>Tithi:</strong> {activePanchangam.tithi.en} • <strong>Nakshatram:</strong> {activePanchangam.nakshatram.en}. <br />
                <strong>Abhijit Muhurtham:</strong> {activePanchangam.abhijitMuhurtham} • <strong>Rahu Kalam:</strong> {activePanchangam.rahukalam}.
              </p>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
