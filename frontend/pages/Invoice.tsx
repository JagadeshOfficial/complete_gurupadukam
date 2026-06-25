import React from 'react';
import { useLocation, Navigate, Link } from 'react-router-dom';
import { LOGO_URL } from '../constants';
import { Printer, Package, ArrowLeft } from 'lucide-react';
import { Order } from '../types';
import { useAppContext } from '../context/AppContext';

export const Invoice: React.FC = () => {
  const { user } = useAppContext();
  const location = useLocation();
  const order = location.state?.order as Order;

  // Masking utilities to protect customer personal privacy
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

  if (!order) {
    return <Navigate to="/track-order" />;
  }

  const isSuper = user?.role === 'super_admin';
  const displayName = isSuper ? order.customerName : maskName(order.customerName);
  const displayPhone = isSuper ? order.customerPhone : maskPhone(order.customerPhone);
  const displayEmail = isSuper ? order.customerEmail : maskEmail(order.customerEmail);
  const displayStreet = isSuper ? order.shippingAddress.street : maskStreet(order.shippingAddress.street);

  const itemsSubtotal = order.items?.reduce((sum, item) => sum + (item.price * item.quantity), 0) || order.total;
  const totalJars = order.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;
  
  let shippingFee = 0;
  if (order.total < 499 && totalJars > 0) {
    if (totalJars <= 2) {
      shippingFee = 25;
    } else if (totalJars <= 4) {
      shippingFee = 45;
    } else {
      shippingFee = 65;
    }
  }
  
  const cartValuation = order.total - shippingFee;
  const discountAmount = Math.max(0, itemsSubtotal - cartValuation);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-[#F0ECE3] py-12 px-4 sm:px-6 lg:px-8 flex flex-col justify-center animate-fade-in print:bg-white print:py-0">
      
      {/* Inline styles for custom premium POS roll-out receipt animation and serrated cuts */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes rollReceipt {
          0% {
            max-height: 0px;
            transform: translateY(-80px);
            box-shadow: 0 0 0 rgba(0,0,0,0);
          }
          100% {
            max-height: 2500px;
            transform: translateY(0);
            box-shadow: 0 25px 50px -12px rgba(92,10,32,0.15);
          }
        }
        .pos-receipt-roll {
          animation: rollReceipt 2.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
          transform-origin: top;
          overflow: hidden;
        }
        .pos-slot-line {
          width: 100%;
          height: 12px;
          background: #1A0500;
          border-radius: 8px 8px 0 0;
          box-shadow: inset 0 -4px 8px rgba(0,0,0,0.6);
        }
        .serrated-bottom-edge {
          position: relative;
          background: #ffffff;
        }
        .serrated-bottom-edge::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: -10px;
          width: 100%;
          height: 10px;
          background-image: 
            linear-gradient(135deg, #ffffff 4px, transparent 0),
            linear-gradient(225deg, #ffffff 4px, transparent 0);
          background-size: 8px 10px;
          background-position: left bottom;
          background-repeat: repeat-x;
        }
        @media print {
          body, .min-h-screen {
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .print-hidden {
            display: none !important;
          }
          .pos-receipt-roll {
            animation: none !important;
            max-height: none !important;
            transform: none !important;
            box-shadow: none !important;
            border: none !important;
          }
          .pos-slot-line {
            display: none !important;
          }
          .serrated-bottom-edge::after {
            display: none !important;
          }
        }
      `}} />

      {/* Action Buttons Summary Bar (Hidden during print) */}
      <div className="max-w-2xl mx-auto w-full mb-6 flex justify-between items-center print-hidden">
        <Link to="/track-order" className="flex items-center gap-2 text-maroon hover:text-gold transition-colors font-cinzel font-bold text-xs uppercase tracking-wider">
          <ArrowLeft size={16} /> Back to Orders
        </Link>
        <div className="flex gap-3">
          <button 
            onClick={handlePrint}
            className="flex items-center gap-1.5 bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-sm shadow-sm hover:bg-gray-50 transition-colors font-cinzel text-xs font-bold uppercase tracking-wider"
          >
            <Printer size={15} /> Print Invoice
          </button>
          <Link 
            to="/track-order"
            className="flex items-center gap-1.5 bg-maroon text-gold-pale px-4 py-2 rounded-sm shadow-sm hover:bg-maroon-md transition-colors font-cinzel text-xs font-bold uppercase tracking-wider"
          >
            <Package size={15} /> Track Delivery
          </Link>
        </div>
      </div>

      {/* POS Receipt Slot representation (Hidden during print) */}
      <div className="max-w-2xl mx-auto w-full print-hidden">
        <div className="pos-slot-line"></div>
      </div>

      {/* POS Receipt Scroll Paper Container */}
      <div className="max-w-2xl mx-auto w-full bg-white border-x border-gray-200 pos-receipt-roll serrated-bottom-edge relative">
        
        {/* Conditional Stamp Overlay */}
        <div className="absolute top-1/3 left-1/2 transform -translate-x-1/2 -translate-y-1/2 -rotate-12 pointer-events-none z-10 opacity-15 flex items-center justify-center">
          {order.paymentStatus === 'paid' ? (
            <div className="border-8 border-green-700 rounded-xl p-6 flex items-center gap-6">
              <img src={LOGO_URL} alt="Logo" className="w-24 h-24 grayscale" style={{ filter: 'sepia(1) hue-rotate(100deg) saturate(300%)' }} />
              <div className="font-cinzel font-black text-8xl text-green-700 tracking-widest uppercase">PAID</div>
            </div>
          ) : (
            <div className="border-8 border-orange-600 rounded-xl p-6 flex items-center gap-6">
              <img src={LOGO_URL} alt="Logo" className="w-24 h-24 grayscale" style={{ filter: 'sepia(1) hue-rotate(15deg) saturate(300%)' }} />
              <div className="font-cinzel font-black text-5xl text-orange-600 tracking-widest uppercase">COD PENDING</div>
            </div>
          )}
        </div>

        <div className="p-8 sm:p-12 relative z-0">
          
          {/* Invoice Header */}
          <div className="flex flex-col sm:flex-row justify-between items-center sm:items-start border-b-2 border-dashed border-gold/40 pb-6 mb-6 gap-4 text-center sm:text-left">
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <img src={LOGO_URL} alt="gurupadukam.com" className="w-16 h-16 object-contain border border-gold/30 rounded-full p-0.5 bg-white" />
              <div>
                <h1 className="font-decorative text-2xl font-bold text-maroon">gurupadukam.com</h1>
                <p className="font-telugu text-xs text-gold">గురు పాదుకం</p>
                <p className="text-[10px] text-gray-500 font-sans mt-0.5 font-bold uppercase tracking-wider">Pure Pooja essentials</p>
              </div>
            </div>
            <div className="sm:text-right">
              <h2 className="font-cinzel text-3xl font-bold text-gray-200 uppercase tracking-wider">Invoice</h2>
              <p className="text-xs text-gray-600 mt-2 font-bold font-mono">ID: <span className="text-maroon font-sans">{order.id}</span></p>
              <p className="text-xs text-gray-500 font-sans mt-0.5">{new Date(order.date).toLocaleDateString()}</p>
            </div>
          </div>

          {/* Customer & Shipping Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 mb-8 text-xs font-sans">
            <div>
              <h3 className="font-cinzel text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Billed Delivery To:</h3>
              <p className="font-bold text-gray-800">{displayName}</p>
              <p className="text-gray-500 mt-0.5 font-mono">{displayPhone}</p>
              <p className="text-gray-500">{displayEmail}</p>
            </div>
            <div className="sm:text-right">
              <h3 className="font-cinzel text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1.5">Shipping Destination:</h3>
              <p className="font-medium text-gray-700 leading-normal">
                {displayStreet}<br />
                {order.shippingAddress.city}, {order.shippingAddress.state} - <span className="font-bold font-mono">{order.shippingAddress.pin_code}</span>
              </p>
            </div>
          </div>

          {/* Table list of Items purchased */}
          <table className="w-full mb-8 text-xs font-sans">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-2 font-cinzel text-[10px] font-bold text-gray-600 uppercase tracking-widest">Item details</th>
                <th className="text-center py-2 font-cinzel text-[10px] font-bold text-gray-600 uppercase tracking-widest">Qty</th>
                <th className="text-right py-2 font-cinzel text-[10px] font-bold text-gray-600 uppercase tracking-widest">Price</th>
                <th className="text-right py-2 font-cinzel text-[10px] font-bold text-gray-600 uppercase tracking-widest">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {order.items.map((item, index) => (
                <tr key={index}>
                  <td className="py-3">
                    <p className="font-bold text-maroon font-sans">{item.name}</p>
                    {item.nameTe && <p className="text-[10px] text-gray-400 font-telugu mt-0.5">{item.nameTe}</p>}
                  </td>
                  <td className="py-3 text-center text-gray-700 font-mono">{item.quantity}</td>
                  <td className="py-3 text-right text-gray-600 font-mono">₹{item.price}</td>
                  <td className="py-3 text-right font-bold text-gray-800 font-mono">₹{item.price * item.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Invoice Summary Totals */}
          <div className="flex justify-end border-t border-dashed border-gold/40 pt-4">
            <div className="w-full sm:w-1/2 font-sans">
              <div className="flex justify-between py-1 text-xs text-gray-500">
                <span>Cart Subtotal:</span>
                <span className="font-mono">₹{itemsSubtotal}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between py-1 text-xs text-gold font-bold">
                  <span>Puja Booking Discount:</span>
                  <span className="font-mono">-₹{discountAmount}</span>
                </div>
              )}
              <div className="flex justify-between py-1 text-xs text-gray-500 border-b border-gray-200 pb-2">
                <span>Nimbuspost logistics:</span>
                <span className={shippingFee === 0 ? "text-green-600 font-bold uppercase text-[9px] tracking-wider" : "font-mono"}>
                  {shippingFee === 0 ? "Free" : `₹${shippingFee}`}
                </span>
              </div>
              <div className="flex justify-between py-3 font-cinzel font-bold text-lg text-maroon">
                <span>Grand Total:</span>
                <span>₹{order.total}</span>
              </div>
            </div>
          </div>

          {/* Footer Receipt terms */}
          <div className="mt-12 pt-6 border-t border-dashed border-gray-200 text-center font-sans">
            <p className="font-garamond italic text-gray-500 text-xs">"Thank you for your sacred trust and devotion in gurupadukam.com."</p>
            <p className="font-cinzel text-[10px] text-gold mt-2 tracking-[0.2em] uppercase font-bold">May divine blessings guide your journey.</p>
          </div>

        </div>
      </div>
      
    </div>
  );
};
export default Invoice;
