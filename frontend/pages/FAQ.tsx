import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Sparkles, HelpCircle } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSection {
  title: string;
  items: FAQItem[];
}

export const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<string | null>(null);

  const toggleFAQ = (sectionIdx: number, itemIdx: number) => {
    const key = `${sectionIdx}-${itemIdx}`;
    setOpenIndex(openIndex === key ? null : key);
  };

  const faqData: FAQSection[] = [
    {
      title: "Purity & Sourcing Essentials",
      items: [
        {
          question: "How do you guarantee the purity of your Kumkum and Pasupu?",
          answer: "Our Kumkum is made traditionally using 100% natural ingredients. We grind organic turmeric sticks together with traditional Kumkum stone, avoiding all synthetic chemical pigments and skin irritants. Our turmeric is sourced directly from certified organic farms in Telangana and Andhra Pradesh, ground in slow stone-mills to protect its organic oils and color."
        },
        {
          question: "Is the Homa Vibhuti chemically treated?",
          answer: "Absolutely not. Our Vibhuti (sacred ash) is created by burning pure cow dung (obtained from protected local Gau-Shalas) along with sacred wood and medicinal herbs during traditional homams. It is completely organic, free from artificial binders, and holds its complete cooling and spiritual properties when applied as a Tripundra."
        },
        {
          question: "Are your products FSSAI certified?",
          answer: "Our edible products are currently under the FSSAI license approval process. Once the official license coordinates are registered, our complete range will be active for purchase with certifications listed."
        }
      ]
    },
    {
      title: "Vaidika Purohita Peetham & Bookings",
      items: [
        {
          question: "How can I book a priest for a home pooja?",
          answer: "To book a verified Acharya/Purohita, please download the Gurupadukam mobile app from the Google Play Store or Apple App Store. The web interface provides directory listings and app redirection links. Simply choose the priest, select your desired muhurtham date and gotra-sankalpam coordinates in the app, and complete the dakshina secure deposit."
        },
        {
          question: "What is the difference between an Acharya and a Purohita on your platform?",
          answer: "Our platform maintains strict role distinction. Acharyas are Vedic instructors and scholars who lead classes, training cohorts, and lectures in the Gurukulam Academy. Purohitas are ritual priests certified and vetted to perform family ceremonies, home poojas, gotra-sankalpams, and homams."
        },
        {
          question: "Is the dakshina secure deposit refundable?",
          answer: "Yes. If the ceremony is cancelled at least 24 hours prior to the muhurtham time, the entire dakshina secure deposit will be refunded to your source payment method. Cancellations requested within 24 hours are subject to a nominal rescheduling fee to compensate the priest's calendar."
        }
      ]
    },
    {
      title: "Gurukulam & Cohorts",
      items: [
        {
          question: "Are the Gurukulam classes live or pre-recorded?",
          answer: "Our Gurukulam classes consist of live interactive sessions (conducted over secured Google Meet rooms) combined with pre-recorded lecture archives. Registered students can access both live batch classes and recorded archives directly in their dashboard."
        },
        {
          question: "Who can register for Gurukulam courses?",
          answer: "Any devotee or seeker eager to learn Sanskrit chanting, Vedic phonetics, shloka recitations, and Vedic philosophy is welcome to register! We offer courses for absolute beginners as well as advanced training programs."
        }
      ]
    },
    {
      title: "Payments & Order Logistics",
      items: [
        {
          question: "How can I track my product delivery?",
          answer: "Once your order is handed over to our shipping hub, you will receive an SMS and WhatsApp alert with your Shiprocket or Nimbuspost AWB tracking number. You can track your order directly on our 'Track Order' page by inputting your Invoice ID and your phone number/email."
        },
        {
          question: "What payment methods do you accept?",
          answer: "We support secure checkouts via Razorpay, including all major Credit Cards, Debit Cards, NetBanking, and UPI. We also offer Cash on Delivery (COD) and Direct UPI (QR Code) options for verified accounts."
        }
      ]
    }
  ];

  return (
    <div className="py-12 bg-[#FCFBF8] min-h-screen font-sans text-left animate-fade-in">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Header Block */}
        <div className="text-center space-y-3 border-b border-[#C9943A]/20 pb-8">
          <HelpCircle size={36} className="text-[#C9943A] mx-auto animate-bounce-slow" />
          <h1 className="font-cinzel text-3xl md:text-4xl font-bold text-[#5C0A20] uppercase tracking-wider">Frequently Asked Questions</h1>
          <p className="font-garamond text-gray-500 italic text-base">Answers to queries about sourcing purity, booking processes, and classes.</p>
          <div className="w-16 h-0.5 bg-[#C9943A]/50 mx-auto mt-2"></div>
        </div>

        {/* FAQ Accordion List */}
        <div className="space-y-8">
          {faqData.map((section, sIdx) => (
            <div key={sIdx} className="space-y-4">
              <h2 className="font-cinzel text-sm font-bold text-[#5C0A20] tracking-widest uppercase flex items-center gap-2 pl-2">
                <Sparkles size={14} className="text-[#C9943A]" /> {section.title}
              </h2>
              
              <div className="bg-white border border-[#C9943A]/20 rounded-2xl overflow-hidden shadow-xs divide-y divide-gray-100">
                {section.items.map((item, iIdx) => {
                  const key = `${sIdx}-${iIdx}`;
                  const isOpen = openIndex === key;
                  return (
                    <div key={iIdx} className="transition-all duration-300">
                      <button
                        onClick={() => toggleFAQ(sIdx, iIdx)}
                        className="w-full px-6 py-4 flex justify-between items-center text-left hover:bg-gray-50/50 transition-colors"
                      >
                        <span className="font-sans text-xs sm:text-sm font-bold text-gray-800 leading-snug">
                          {item.question}
                        </span>
                        <span className="text-[#C9943A] ml-4">
                          {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                        </span>
                      </button>
                      
                      {isOpen && (
                        <div className="px-6 pb-5 pt-1 text-xs sm:text-sm font-garamond italic leading-relaxed text-gray-600 bg-cream/10 border-t border-dashed border-[#C9943A]/10 animate-fade-in">
                          {item.answer}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
