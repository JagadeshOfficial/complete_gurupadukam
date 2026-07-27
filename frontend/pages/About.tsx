import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LOGO_URL } from '../constants';
import { motion } from 'framer-motion';
import { Sparkles, Users, Heart, ArrowRight, BookOpen, Compass, ShieldCheck, ShoppingBag, Clock } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const About: React.FC = () => {
  const { language, t } = useAppContext();

  useEffect(() => {
    document.title = language === 'te' 
      ? "మా గురించి | గురుపాదుకం - వైదిక వారసత్వ వేదిక" 
      : "About Us | Gurupadukam - Preserving Vedic Heritage";
    
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content',
      language === 'te'
        ? "గురుపాదుకం గురించి తెలుసుకోండి - 30-60 నిమిషాల్లో పురోహిత్, ఈవెంట్ ట్రాకర్, పూజా ద్రవ్యాలు, పరిణయం మరియు పాదుకా AI."
        : "Learn about Gurupadukam – 30-60 min Express Purohit, Sacred Event Tracker, Multi-Store Samagri, Parinayam Matrimony, and Paduka AI.");
  }, [language]);

  const pillars = [
    {
      id: "GPD-express-purohit",
      title: language === 'te' ? '30‑60 నిమిషాల్లో పురోహిత్' : 'Express Purohit (30‑60 Mins)',
      titleTe: "30‑60 నిమిషాల్లో పురోహిత్",
      subtitle: language === 'te' ? 'తక్షణ సేవ' : 'Doorstep Dispatch in 30‑60 mins',
      subtitleTe: "తక్షణ సేవ",
      desc: "Book a verified Vedic purohit instantly and have them at your venue within 30‑60 minutes. Ideal for shop pooja, office openings, or urgent ceremonies.",
      descTe: "తక్షణంగా ధృవీకరించిన వైదిక పురోహిత్‌ను 30‑60 నిమిషాల్లో మీ నివాసం లేదా షాప్ పూజకు బుక్ చేయండి.",
      icon: Clock,
      link: "/vaidika-purohita-peetham",
      btnText: "Book in Minutes ✦",
      btnTextTe: "తక్షణ బుకింగ్ ✦",
    },
    {
      id: "GPD-event-tracker",
      title: language === 'te' ? 'సాక్రెడ్ ఈవెంట్ & మ్యారేజ్ ట్రాకర్' : 'Sacred Event & Marriage Tracker',
      titleTe: "సాక్రెడ్ ఈవెంట్ & మ్యారేజ్ ట్రాకర్",
      subtitle: language === 'te' ? '₹149 లో పూర్తి పారదర్శకత' : 'Full Transparency for ₹149',
      subtitleTe: "₹149 లో పూర్తి పారదర్శకత",
      desc: "Manage big events stress-free with GPD-IDs for all sub-tasks. Unlock transparent vendor contact details with a one-time ₹149 token fee, complete with OTP verification & ratings.",
      descTe: "GPD-IDs తో ప్రతి పూజా దశ, లాజిస్టిక్స్, విక్రేత సేవలను ట్రాక్ చేయండి. ₹149 టోకెన్‌తో విక్రేత సంప్రదింపులను అన్లాక్ చేయండి, OTP-వెరిఫైడ్ పూర్తి పొందుతారు.",
      icon: Compass,
      link: "/track-order",
      btnText: "Launch Tracker ➔",
      btnTextTe: "ట్రాకర్ ప్రారంభించండి ➔",
    },
    {
      id: "GPD-purity",
      title: language === 'te' ? "బహుళ స్టోర్ల పూజా సామాగ్రి" : "Multi-Store Samagri",
      titleTe: "బహుళ స్టోర్ల పూజా సామాగ్రి",
      subtitle: language === 'te' ? "మల్టీ-వెండర్ స్టోర్" : "Multi-Vendor Store",
      subtitleTe: "మల్టీ-వెండర్ స్టోర్",
      desc: "Order 100% pure samagri, fresh garlands, and traditional Nadaswaram directly from verified local stores with transparent 5% platform fee and doorstep delivery.",
      descTe: "ధృవీకరించిన స్థానిక స్టోర్ల నుండి పూజా సామాగ్రి, పూల మాలలు, నాదస్వరంలను ఆర్డర్ చేయండి. 5% ప్లాట్‌ఫారమ్ రుసుముతో doorstep డెలివరీ.",
      icon: ShoppingBag,
      link: "/marketplace",
      btnText: "Explore Samagri ✦",
      btnTextTe: "సామాగ్రి చూడండి ✦",
    },
    {
      id: "GPD-parinayam",
      title: language === 'te' ? "పరిణయం వైదిక వివాహ వేదిక" : "Parinayam Vedic Matrimony",
      titleTe: "పరిణయం వైదిక వివాహ వేదిక",
      subtitle: language === 'te' ? "ఆత్మల పరిపూర్ణ సమన్వయం" : "Soul Alignment",
      subtitleTe: "ఆత్మల పరిపూర్ణ సమన్వయం",
      desc: "Find life partners aligned with Vedic dharma. Verified profiles with Guna compatibility scores and request-approved privacy masking.",
      descTe: "వేద ధర్మంతో అనుసంధానమైన జీవన భాగస్వాములను కనుగొనండి. సురక్షిత ప్రొఫైళ్లు, గుణా స్కోరు, గోప్యతా మాస్కింగ్.",
      icon: Heart,
      link: "/parinayam",
      btnText: "Search Matrimonials ✦",
      btnTextTe: "సంబంధాలు వెతకండి ✦",
    },
    {
      id: "GPD-paduka-ai",
      title: language === 'te' ? 'పాదుకా AI స్పిరిచువల్ గైడెన్స్' : 'Paduka AI Spiritual Guidance',
      titleTe: "పాదుకా AI స్పిరిచువల్ గైడెన్స్",
      subtitle: language === 'te' ? '24/7 AI + WhatsApp' : '24/7 AI + WhatsApp',
      subtitleTe: "24/7 AI + WhatsApp",
      desc: "Chat with Paduka AI for instant Vedic advice, mahurat calculations, or ceremony planning. Seamlessly integrated with WhatsApp.",
      descTe: "వేద సలహాలు, ముహూర్త సమాచారం, పూజ ప్రశ్నల కోసం Paduka AIని ఉపయోగించండి. WhatsAppతో సజావుగా కనెక్ట్.",
      icon: Sparkles,
      link: "/paduka-ai",
      btnText: "Chat Now ✦",
      btnTextTe: "ఇప్పుడే చాట్ ✦",
    },
    {
      id: "GPD-satsang",
      title: language === 'te' ? "సత్సంగం" : "Satsang",
      titleTe: "సత్సంగం",
      subtitle: language === 'te' ? "ఆధ్యాత్మిక స్పష్టత" : "Spiritual Clarity",
      subtitleTe: "ఆధ్యాత్మిక స్పష్టత",
      desc: "Engage in profound spiritual discourses, connect with authentic Vedic scholars, and illuminate your spiritual journey.",
      descTe: "గౌరవనీయ పండితులతో లోతైన చర్చలలో పాల్గొని, మీ దివ్య మార్గాన్ని వెలిగించుకోండి.",
      icon: Users,
      link: "/satsang",
      btnText: "Explore Satsang ✦",
      btnTextTe: "సత్సంగం బ్రౌజ్ చేయండి ✦",
    },
  ];

  return (
    <div className="bg-[#FAF8F5] min-h-screen font-sans selection:bg-maroon selection:text-white pb-24 relative overflow-hidden">
      
      {/* Decorative floral backgrounds */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-gold/10 rounded-full blur-3xl"></div>
        <div className="absolute top-1/3 -left-40 w-[500px] h-[500px] bg-maroon/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-0 w-[700px] h-[700px] bg-gold/5 rounded-full blur-3xl"></div>
      </div>

      {/* Hero Header Banner */}
      <div className="relative py-20 px-4 sm:px-6 lg:px-8 border-b border-gold/15 bg-gradient-to-b from-cream/60 via-cream/10 to-transparent">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8 }}
            className="inline-block relative"
          >
            <div className="absolute -inset-1.5 bg-gradient-to-r from-gold to-maroon rounded-full blur opacity-45"></div>
            <img 
              src={LOGO_URL} 
              alt="Gurupadukam Logo" 
              className="relative w-28 h-28 rounded-full border-2 border-gold/50 shadow-lg mx-auto bg-white p-1" 
            />
          </motion.div>
          
          <div className="space-y-2">
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black font-cinzel text-maroon tracking-widest uppercase bg-gradient-to-r from-maroon via-gold-pale to-maroon bg-clip-text text-transparent">
              Gurupadukam
            </h1>
            <p className="font-cinzel text-gold text-lg sm:text-2xl font-bold tracking-widest">
              శ్రీ గురుపాదుకం వైదిక ధర్మ వేదిక
            </p>
          </div>
          
          <div className="w-24 h-0.5 bg-gradient-to-r from-transparent via-gold to-transparent mx-auto"></div>
          
          <p className="text-base sm:text-lg font-garamond text-gray-700 max-w-3xl mx-auto leading-relaxed italic font-semibold">
            {language === 'te'
              ? "మా పూర్వీకుల జ్ఞానాన్ని, పవిత్రమైన వైదిక విలువలను కాపాడుతూ, 30-60 నిమిషాల్లో పురోహిత్ సేవలు, పారదర్శక ఈవెంట్ ట్రాకింగ్ మరియు స్వచ్ఛమైన పూజా సామాగ్రిని భక్తులకు అందించడమే మా సంకల్పం."
              : "A sacred sanctuary dedicated to the propagation of Vedic wisdom, 30-60 minute priest dispatches, stress-free event tracking, pure samagri sourcing, and verified matrimonial connections."}
          </p>
        </div>
      </div>

      {/* Our Narrative / Story Segment */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20 font-sans">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6 text-left">
            <span className="bg-maroon/10 text-maroon text-[10px] px-3.5 py-1.5 rounded border border-maroon/20 font-cinzel uppercase tracking-widest font-black inline-block">
              {language === 'te' ? "మా ప్రస్థానం" : "Our Heritage & Lineage"}
            </span>
            <h2 className="font-cinzel text-2xl sm:text-3xl text-maroon font-bold uppercase tracking-wider leading-tight">
              {language === 'te' ? "వైదిక సంస్కృతి పునరుజ్జీవనం" : "Reviving the Sacred Thread of Sanatana Dharma"}
            </h2>
            <p className="font-garamond text-base text-gray-700 leading-relaxed italic">
              {language === 'te' 
                ? "గురుపాదుకం కేవలం ఒక వెబ్‌సైట్ కాదు; ఇది వైదిక వారసత్వాన్ని రక్షించడానికి మరియు పెంపొందించడానికి మొదలైన ఒక పవిత్ర వేదిక."
                : "Gurupadukam is a sacred platform designed to bridge ancient Vedic tradition with modern operational efficiency. We ensure absolute purity in pooja rituals, fast 30-60 min priest dispatch, transparent event tracking, and bring clarity to spiritual seekers."}
            </p>
            <p className="font-sans text-xs sm:text-sm text-gray-600 leading-relaxed">
              {language === 'te'
                ? "సాంప్రదాయ ఆచారాలలో కల్తీ లేని స్వచ్ఛతను నింపడం, ధృవీకరించబడిన వేద పండితులను భక్తులకు చేర్చడం, మరియు పరిణయం వివాహ వేదిక ద్వారా ధార్మిక కుటుంబాలను కలపడం మా ముఖ్య లక్ష్యాలు."
                : "By collaborating directly with verified Vedic scholars, Goshalas, and trusted local samagri vendors, we eliminate unauthentic middle networks. Every offering is quality-vetted, every priest is credential-verified, and every matrimonial profile is secured with Request-Approved privacy masking."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 border-l-4 border-gold border-y border-r border-gold/15 rounded-r-2xl shadow-md space-y-3">
              <div className="w-10 h-10 bg-cream rounded-full flex items-center justify-center text-maroon border border-gold/20 shrink-0">
                <Clock size={18} />
              </div>
              <h4 className="font-cinzel font-bold text-xs uppercase text-maroon tracking-wider">30-60 Min Express Priest</h4>
              <p className="font-garamond text-xs text-gray-500 italic">Instant doorstep dispatch for urgent shop poojas, office ceremonies, or homams.</p>
            </div>
            
            <div className="bg-white p-6 border-l-4 border-maroon border-y border-r border-gold/15 rounded-r-2xl shadow-md space-y-3">
              <div className="w-10 h-10 bg-cream rounded-full flex items-center justify-center text-maroon border border-gold/20 shrink-0">
                <Compass size={18} />
              </div>
              <h4 className="font-cinzel font-bold text-xs uppercase text-maroon tracking-wider">Sacred Event Tracker</h4>
              <p className="font-garamond text-xs text-gray-500 italic">Full transparency with GPD-IDs, vendor unlocking for ₹149, and OTP completion.</p>
            </div>

            <div className="bg-white p-6 border-l-4 border-maroon border-y border-r border-gold/15 rounded-r-2xl shadow-md space-y-3">
              <div className="w-10 h-10 bg-cream rounded-full flex items-center justify-center text-maroon border border-gold/20 shrink-0">
                <ShieldCheck size={18} />
              </div>
              <h4 className="font-cinzel font-bold text-xs uppercase text-maroon tracking-wider">Credential Verification</h4>
              <p className="font-garamond text-xs text-gray-500 italic">100% background audits and Vedic educational qualification checks for every priest.</p>
            </div>

            <div className="bg-white p-6 border-l-4 border-gold border-y border-r border-gold/15 rounded-r-2xl shadow-md space-y-3">
              <div className="w-10 h-10 bg-cream rounded-full flex items-center justify-center text-maroon border border-gold/20 shrink-0">
                <Heart size={18} />
              </div>
              <h4 className="font-cinzel font-bold text-xs uppercase text-maroon tracking-wider">Goshala & Dharma Welfare</h4>
              <p className="font-garamond text-xs text-gray-500 italic">Dedicating a portion of our revenues to local Goshalas and authentic cow welfare funds.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Core Pillars Grid Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="text-center mb-16">
          <span className="bg-maroon/10 text-maroon text-[10px] px-3.5 py-1.5 rounded border border-maroon/20 font-cinzel uppercase tracking-widest font-black inline-block">
            {language === 'te' ? "మా ఆరు పునాదులు" : "Our Six Core Pillars"}
          </span>
          <h2 className="font-cinzel text-3xl sm:text-4xl text-maroon font-bold uppercase tracking-widest mt-3">
            {language === 'te' ? "ధర్మ రక్షణ - సమాజ సేవ" : "Dharma Protection & Community Welfare"}
          </h2>
          <div className="w-16 h-0.5 bg-gold mx-auto mt-4"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {pillars.map((p) => {
            const IconComponent = p.icon;
            return (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="bg-white hover:bg-[#FCFBF8] border-2 border-gold/20 hover:border-gold hover:shadow-2xl rounded-2xl p-8 flex flex-col justify-between transition-all duration-300 group relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full blur-xl pointer-events-none group-hover:bg-gold/10 transition-colors"></div>
                
                <div className="space-y-5 relative z-10">
                  {/* Icon */}
                  <div className="w-12 h-12 bg-gradient-to-br from-maroon to-[#3D0311] rounded-xl flex items-center justify-center text-gold-pale shadow-md border border-gold/30 shrink-0 transform group-hover:scale-105 transition-transform">
                    <IconComponent size={22} className="text-gold" />
                  </div>
                  
                  {/* Headers */}
                  <div>
                    <span className="text-[10px] text-gold font-cinzel uppercase tracking-widest font-bold block">
                      {language === 'te' ? p.subtitleTe : p.subtitle}
                    </span>
                    <h3 className="font-cinzel text-lg font-black text-maroon group-hover:text-maroon-dk transition-colors uppercase tracking-wider mt-1">
                      {language === 'te' ? p.titleTe : p.title}
                    </h3>
                  </div>

                  {/* Description */}
                  <p className={`text-xs sm:text-sm text-gray-650 leading-relaxed font-sans ${language === 'te' ? 'font-telugu' : 'font-garamond italic'}`}>
                    {language === 'te' ? p.descTe : p.desc}
                  </p>
                </div>

                {/* Explore Link */}
                <div className="pt-6 border-t border-gold/10 mt-8 relative z-10">
                  <Link
                    to={p.link}
                    id={`about-pillar-link-${p.id}`}
                    className="inline-flex items-center gap-2 text-xs font-cinzel font-bold text-maroon hover:text-gold uppercase tracking-widest transition-all"
                  >
                    <span>{language === 'te' ? p.btnTextTe : p.btnText}</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1.5 transition-transform" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

    </div>
  );
};

