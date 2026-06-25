import React, { useEffect } from 'react';
import { LOGO_URL } from '../constants';

interface PaymentStampProps {
  onComplete: () => void;
  paymentMethod: string;
}

export const PaymentStamp: React.FC<PaymentStampProps> = ({ onComplete, paymentMethod }) => {
  const isPending = paymentMethod?.toLowerCase().includes('cod') || 
                    paymentMethod?.toLowerCase().includes('cash') || 
                    paymentMethod?.toLowerCase().includes('delivery') || 
                    paymentMethod?.toLowerCase().includes('upi') || 
                    paymentMethod === 'Direct UPI (QR Code)' ||
                    paymentMethod === 'Cash on Delivery';

  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 3000); // Show stamp for 3 seconds
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-maroon-dk/95 backdrop-blur-md">
      <div className="flex flex-col items-center animate-stamp">
        
        <div className={`w-48 h-48 rounded-full border-4 bg-white p-4 shadow-2xl relative flex items-center justify-center ${isPending ? 'border-amber-500 shadow-amber-500/25' : 'border-gold shadow-gold/25'}`}>
          <img src={LOGO_URL} alt="Stamp" className="w-36 h-36 object-contain" />
          
          {/* Decorative rotating ring */}
          <div className={`absolute inset-0 rounded-full border-[1.5px] border-dashed m-2 animate-[spin_15s_linear_infinite] ${isPending ? 'border-amber-600' : 'border-maroon'}`}></div>
        </div>

        <h2 className={`mt-8 font-cinzel text-3xl font-bold tracking-widest uppercase text-center drop-shadow-md ${isPending ? 'text-amber-400' : 'text-gold-pale'}`}>
          {isPending ? 'ORDER PLACED (PAYMENT PENDING)' : 'Payment Successful'}
        </h2>
        
        <p className="mt-3 font-garamond text-cream/90 italic text-lg text-center max-w-md px-4 leading-relaxed">
          {paymentMethod === 'Direct UPI (QR Code)'
            ? 'Direct UPI payment registered. Your order has been placed. Fulfilling order starts post-payment receipt validation.'
            : isPending 
            ? 'Cash on Delivery (COD) registered successfully. Your sacred order has been blessed and confirmed. Payment is pending upon doorstep delivery.' 
            : 'Your payment is cryptographically verified. Your order has been blessed and confirmed.'}
        </p>
        
        <div className="mt-8 flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-gold animate-ping"></span>
          <span className="font-cinzel text-[10px] text-cream/50 uppercase tracking-[0.2em]">Rolling out invoice...</span>
        </div>

      </div>
    </div>
  );
};
export default PaymentStamp;
