import React from 'react';
import { Truck, ShieldCheck, Clock, MapPin, AlertCircle } from 'lucide-react';

export const ShippingPolicy: React.FC = () => {
  return (
    <div className="py-12 bg-[#FCFBF8] min-h-screen font-sans text-left animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header Block */}
        <div className="text-center space-y-3 border-b border-[#C9943A]/20 pb-8">
          <h1 className="font-cinzel text-3xl md:text-4xl font-bold text-[#5C0A20] uppercase tracking-wider">Shipping & Handover Policy</h1>
          <p className="font-garamond text-gray-500 italic text-base">Handled with absolute purity, packed with devotion, delivered to your doorstep.</p>
          <div className="w-16 h-0.5 bg-[#C9943A]/50 mx-auto mt-2"></div>
        </div>

        {/* Highlight Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white border border-[#C9943A]/15 p-6 rounded-2xl shadow-xs space-y-2 flex flex-col items-center text-center">
            <Clock size={28} className="text-[#C9943A]" />
            <h3 className="font-cinzel text-xs font-bold text-[#5C0A20] uppercase tracking-widest">Dispatch Timeline</h3>
            <p className="text-xs text-gray-650 font-sans leading-relaxed">Orders are manifested and handed over to logistics partners within 24–48 hours of verification.</p>
          </div>
          <div className="bg-white border border-[#C9943A]/15 p-6 rounded-2xl shadow-xs space-y-2 flex flex-col items-center text-center">
            <Truck size={28} className="text-[#C9943A]" />
            <h3 className="font-cinzel text-xs font-bold text-[#5C0A20] uppercase tracking-widest">Free Shipping</h3>
            <p className="text-xs text-gray-650 font-sans leading-relaxed">Enjoy complimentary standard shipping on all sacred order values exceeding ₹499 within India.</p>
          </div>
          <div className="bg-white border border-[#C9943A]/15 p-6 rounded-2xl shadow-xs space-y-2 flex flex-col items-center text-center">
            <ShieldCheck size={28} className="text-[#C9943A]" />
            <h3 className="font-cinzel text-xs font-bold text-[#5C0A20] uppercase tracking-widest">Transit Security</h3>
            <p className="text-xs text-gray-650 font-sans leading-relaxed">Every dispatch is fully insured and packed in tamper-proof, food-grade eco containers.</p>
          </div>
        </div>

        {/* Detailed Sections */}
        <div className="bg-white border border-[#C9943A]/20 rounded-3xl p-6 sm:p-10 shadow-md space-y-8 text-gray-750">
          <div className="space-y-3">
            <h2 className="font-cinzel text-md font-bold text-[#5C0A20] uppercase tracking-widest flex items-center gap-2 border-b border-[#C9943A]/10 pb-2">
              <MapPin size={16} className="text-[#C9943A]" /> 1. Delivery Coverage & Logistics Partners
            </h2>
            <p className="font-sans text-xs leading-relaxed text-gray-600">
              We ship across all pin codes within India. Our logistics pipeline is integrated with premium carriers (Shiprocket and Nimbuspost), including Delhivery, Blue Dart, ExpressBees, and DTDC. 
              For local deliveries within metropolitan limits (e.g., Hyderabad), orders may be dispatched via our internal Gurupadukam Sewak network for same-day delivery.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-cinzel text-md font-bold text-[#5C0A20] uppercase tracking-widest flex items-center gap-2 border-b border-[#C9943A]/10 pb-2">
              <Clock size={16} className="text-[#C9943A]" /> 2. Expected Transit Durations
            </h2>
            <ul className="list-disc pl-5 font-sans text-xs text-gray-600 space-y-2">
              <li><strong>Metros & Capital Cities:</strong> 2 to 4 business days post-dispatch.</li>
              <li><strong>Tier 2 & Tier 3 Towns:</strong> 3 to 5 business days post-dispatch.</li>
              <li><strong>Northeast & Remote Regions:</strong> 5 to 7 business days post-dispatch.</li>
            </ul>
            <p className="font-sans text-xs text-gray-500 italic">
              * Note: Delays may occasionally arise due to adverse weather events, festivals, or local traffic restrictions.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-cinzel text-md font-bold text-[#5C0A20] uppercase tracking-widest flex items-center gap-2 border-b border-[#C9943A]/10 pb-2">
              <ShieldCheck size={16} className="text-[#C9943A]" /> 3. Packaging Purity Standard
            </h2>
            <p className="font-sans text-xs leading-relaxed text-gray-600">
              Keeping in line with ancient standards of purity (Madi/Suddha), our packaging area is maintained as a sacred zone. 
              Our organic turmeric (Pasupu), traditional kumkum, and homam vibhuti are sealed in air-tight, moisture-resistant packaging 
              to prevent environmental contamination and retain their complete spiritual potency.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="font-cinzel text-md font-bold text-[#5C0A20] uppercase tracking-widest flex items-center gap-2 border-b border-[#C9943A]/10 pb-2">
              <AlertCircle size={16} className="text-[#C9943A]" /> 4. Damages, Shortages & Transit Losses
            </h2>
            <p className="font-sans text-xs leading-relaxed text-gray-600">
              We take utmost care in securing your products. However, if you receive a package that is damaged or tampered with, 
              please take a photograph/video of the unopened box and contact our Support Desk immediately at <a href="mailto:reach@gurupadukam.com" className="text-[#5C0A20] font-bold underline">reach@gurupadukam.com</a>. 
              We will verify and arrange a replacement shipment within 24 hours at no extra cost.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
