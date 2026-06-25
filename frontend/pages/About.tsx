import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { LOGO_URL } from '../constants';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Sun, HeartHandshake, Users, Heart, ArrowRight, BookOpen, Compass, Award } from 'lucide-react';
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
    metaDesc.setAttribute('content', language === 'te'
      ? "గురుపాదుకం గురించి తెలుసుకోండి - ఆధ్యాత్మిక స్పష్టత (సత్సంగం), సంపూర్ణ స్వచ్ఛత గల పూజా ద్రవ్యాలు, వైదిక ఆచార్య పీఠం, సురక్షితమైన పరిణయం వివాహ వేదిక, మరియు సాంప్రదాయ కళాకారుల సాధికారతకు అంకితమైన వేదిక."
      : "Learn about Gurupadukam, a sacred portal dedicated to absolute ritual purity, Vedic learning (Gurukulam), vetted Acharya services, secure Parinayam matrimony, and traditional artisan empowerment."
    );
  }, [language]);

  const pillars = [
    {
      id: "satsang",
      title: "Satsang",
      titleTe: "సత్సంగం",
      subtitle: "Spiritual Clarity",
      subtitleTe: "ఆధ్యాత్మిక స్పష్టత",
      desc: "Engage in profound spiritual discourses to dispel inner doubts. Connect seamlessly with revered scholars and enlightened guides to illuminate your divine path and attain enduring clarity.",
      descTe: "మీ సందేహాలన్నింటినీ నివృత్తి చేసుకోవడానికి లోతైన ఆధ్యాత్మిక చర్చలలో పాల్గొనండి. గౌరవనీయులైన పండితులు మరియు ఆధ్యాత్మిక మార్గదర్శకులతో కనెక్ట్ అవ్వండి.",
      icon: Users,
      link: "/satsang",
      btnText: "Explore Satsang ✦",
      btnTextTe: "సత్సంగం బ్రౌజ్ చేయండి ✦"
    },
    {
      id: "purity",
      title: "Purest of the Pure",
      titleTe: "సంపూర్ణ స్వచ్ఛత",
      subtitle: "Absolute Purity",
      subtitleTe: "స్వచ్ఛమైన సమర్పణ",
      desc: "We journey to the very roots of nature, collaborating directly with traditional farmers to handpick and rigorously grade our offerings. Experience the uncompromised, sacred purity delivered directly to your sanctum.",
      descTe: "ప్రకృతి మూలాల నుండి సేకరించబడిన అత్యంత స్వచ్ఛమైన మరియు పవిత్రమైన ఉత్పత్తులను మీ పూజా మందిరానికి నేరుగా అందించడమే మా లక్ష్యం.",
      icon: Sparkles,
      link: "/products",
      btnText: "Shop Pure Offerings ✦",
      btnTextTe: "పూజా ద్రవ్యాల కొనుగోలు ✦"
    },
    {
      id: "shine",
      title: "Shine",
      titleTe: "జ్ఞాన ప్రకాశం",
      subtitle: "Learnings & Wisdom",
      subtitleTe: "నేర్చుకోవడం & జ్ఞానం",
      desc: "Awaken your consciousness through the timeless wisdom of the Vedas, Ramayana, and Bhagavatham. Immerse yourself in ethical teachings that elevate the soul and illuminate the mind.",
      descTe: "వేదాలు, రామాయణం మరియు భాగవతం యొక్క కాలాతీత జ్ఞానం ద్వారా మీ స్పృహను మేల్కొల్పండి. ఆత్మను ఉద్ధరించే నైతిక బోధనలలో మునిగిపోండి.",
      icon: Sun,
      link: "/gurukulam",
      btnText: "Learn in Gurukulam ✦",
      btnTextTe: "గురుకులం తరగతులు ✦"
    },
    {
      id: "booking",
      title: "Vaidika Purohitha Peetham",
      titleTe: "వైదిక పురోహిత పీఠం",
      subtitle: "Sacred Spiritual Services",
      subtitleTe: "పవిత్ర ఆధ్యాత్మిక సేవలు",
      desc: "Our Vaidika Purohitha Peetham serves as a dedicated professional hub for esteemed Purohits. Devotees can browse professional pages showcasing Veda credentials, Government ID verified for absolute safety.",
      descTe: "పండితుల కోసం అంకితమైన ప్రొఫెషనల్ హబ్. ధ్రువీకరించబడిన వేద విద్యార్హతలు మరియు ప్రభుత్వ ఐడి ధృవీకరణలను ప్రదర్శించే ప్రొఫెషనల్ పేజీలను బ్రౌజ్ చేయండి.",
      icon: Flame,
      link: "/book-priest",
      btnText: "Book Vetted Priest ✦",
      btnTextTe: "పండితులను బుక్ చేయండి ✦"
    },
    {
      id: "parinayam",
      title: "Parinayam Vedic Matrimony",
      titleTe: "పరిణయం వైదిక వివాహ వేదిక",
      subtitle: "Sacred Alignment of Souls",
      subtitleTe: "ఆధ్యాత్మిక వివాహ బంధం",
      desc: "Our Parinayam matrimonial hub serves as a sacred pillar for finding life partners aligned with Vedic dharma. Register detailed profiles and calculate Guna compatibility scores, with secure, request-approved masking.",
      descTe: "గోత్రం, నక్షత్రం, రాశి ఆధారంగా మీ జీవిత భాగస్వామిని ఎంచుకోవడానికి అంకితమైన పవిత్ర వివాహ వేదిక. గుప్తంగా ఉంచబడిన ఫోటోలు మరియు పూర్తి సమాచారంతో గరిష్ట భద్రత.",
      icon: Heart,
      link: "/parinayam",
      btnText: "Search Matrimonials ✦",
      btnTextTe: "సంబంధాలు వెతకండి ✦"
    },
    {
      id: "empowerment",
      title: "Artisan Empowerment",
      titleTe: "కళాకారుల సాధికారత",
      subtitle: "Showcase Your Craft",
      subtitleTe: "మీ ప్రతిభను ప్రదర్శించండి",
      desc: "A thriving ecosystem dedicated to uplifting traditional artisans, weavers, and local creators. We empower you to showcase your ancestral crafts to the world, fostering direct distribution and sustainable prosperity.",
      descTe: "సాంప్రదాయ కళాకారులు, నేత కార్మికులు మరియు స్థానిక సృష్టికర్తలను ప్రోత్సహించడానికి అంకితమైన వేదిక. మీ ఉత్పత్తులను నేరుగా ప్రపంచానికి ప్రదర్శించి లబ్ధి పొందండి.",
      icon: HeartHandshake,
      link: "/register",
      btnText: "Register as Partner ✦",
      btnTextTe: "భాగస్వామిగా చేరండి ✦"
    }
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
              ? "మా పూర్వీకుల జ్ఞానాన్ని, సంస్కృతిని మరియు పవిత్రమైన వైదిక విలువలను కాపాడుతూ, సమాజానికి ఉత్తమ ఆధ్యాత్మిక మరియు హస్తకళల సేవలను అందించడమే మా సంకల్పం."
              : "A sacred sanctuary dedicated to the propagation of Vedic wisdom, absolute ritual purity, vetted priesthood services, secure matrimony, and ancestral artisan craft empowerment."}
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
                ? "గురుపాదుకం కేవలం ఒక వెబ్‌సైట్ కాదు; ఇది వైదిక వారసత్వాన్ని రక్షించడానికి మరియు పెంపొందించడానికి మొదలైన ఒక పవిత్ర ఉద్యమం."
                : "Gurupadukam is not merely a platform; it is a sacred conduit designed to bridge ancient Vedic scriptures and traditional practices with modern operational efficiency. We ensure absolute purity in pooja rituals, support the livelihoods of weavers and artisans, and bring clarity to spiritual seekers."}
            </p>
            <p className="font-sans text-xs sm:text-sm text-gray-600 leading-relaxed">
              {language === 'te'
                ? "సాంప్రదాయ ఆచారాలలో కల్తీ లేని స్వచ్ఛతను నింపడం, ధృవీకరించబడిన వేద పండితులను భక్తులకు చేర్చడం, మరియు పరిణయం వివాహ వేదిక ద్వారా ధార్మిక కుటుంబాలను కలపడం మా ముఖ్య లక్ష్యాలు."
                : "By collaborating directly with Vedic scholars, Goshala shelters, organic farmers, and handloom artisans, we eliminate unauthentic middle networks. Every offering is manually sorted, every priest is rigorously credential-vetted, and every matrimonial profile is secured with Request-Approved privacy masking."}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 border-l-4 border-gold border-y border-r border-gold/15 rounded-r-2xl shadow-md space-y-3">
              <div className="w-10 h-10 bg-cream rounded-full flex items-center justify-center text-maroon border border-gold/20 shrink-0">
                <BookOpen size={18} />
              </div>
              <h4 className="font-cinzel font-bold text-xs uppercase text-maroon tracking-wider">Vedic Pathasala</h4>
              <p className="font-garamond text-xs text-gray-500 italic">Preserving oral recitations of Rigveda, Yajurveda, and Samaveda through digital archives and live sessions.</p>
            </div>
            
            <div className="bg-white p-6 border-l-4 border-maroon border-y border-r border-gold/15 rounded-r-2xl shadow-md space-y-3">
              <div className="w-10 h-10 bg-cream rounded-full flex items-center justify-center text-maroon border border-gold/20 shrink-0">
                <Compass size={18} />
              </div>
              <h4 className="font-cinzel font-bold text-xs uppercase text-maroon tracking-wider">Dharmik Guidelines</h4>
              <p className="font-garamond text-xs text-gray-500 italic">Disseminating clear, verified guidelines on shastras, tithis, and rituals without commercial bias.</p>
            </div>

            <div className="bg-white p-6 border-l-4 border-maroon border-y border-r border-gold/15 rounded-r-2xl shadow-md space-y-3">
              <div className="w-10 h-10 bg-cream rounded-full flex items-center justify-center text-maroon border border-gold/20 shrink-0">
                <Award size={18} />
              </div>
              <h4 className="font-cinzel font-bold text-xs uppercase text-maroon tracking-wider">Credential Verification</h4>
              <p className="font-garamond text-xs text-gray-500 italic">Ensuring total devotee safety and authenticity through Government ID checks and Vedic educational background audits.</p>
            </div>

            <div className="bg-white p-6 border-l-4 border-gold border-y border-r border-gold/15 rounded-r-2xl shadow-md space-y-3">
              <div className="w-10 h-10 bg-cream rounded-full flex items-center justify-center text-maroon border border-gold/20 shrink-0">
                <Heart size={18} />
              </div>
              <h4 className="font-cinzel font-bold text-xs uppercase text-maroon tracking-wider">Goshala Support</h4>
              <p className="font-garamond text-xs text-gray-500 italic">Dedicating a portion of our revenues to local Goshalas and cow-welfare funds for cow urine distillate (Ark) and dung incense.</p>
            </div>
          </div>
        </div>
      </div>

      {/* 6 Pillars Grid Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <div className="text-center mb-16">
          <span className="bg-maroon/10 text-maroon text-[10px] px-3.5 py-1.5 rounded border border-maroon/20 font-cinzel uppercase tracking-widest font-black inline-block">
            {language === 'te' ? "మా ఆరు పునాదులు" : "Our Six Pillars"}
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

      {/* BRAND PHILOSOPHY & SOURCING HERITAGE */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <section className="py-16 px-8 sm:px-16 rounded-3xl border-2 border-gold/45 shadow-2xl relative overflow-hidden text-left bg-gradient-to-br from-[#210905] via-[#0A0201] to-[#1E0804] text-cream">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-gold/5 rounded-full pointer-events-none blur-3xl"></div>
          
          <div className="max-w-6xl mx-auto relative z-10 space-y-12">
            <div className="text-center space-y-4">
              <span className="bg-gold/15 text-gold-pale text-[9px] px-3 py-1.5 rounded border border-gold/30 font-cinzel uppercase tracking-widest font-black inline-block font-sans">
                ✦ {language === 'te' ? 'మా వైదిక విధానం' : 'Our Sacred Sourcing Mission'} ✦
              </span>
              <h2 className="font-cinzel text-2xl sm:text-4xl text-gold font-bold uppercase tracking-widest leading-tight">
                {t('brandPhilosophyTitle')}
              </h2>
              <div className="w-20 h-0.5 bg-gold/50 mx-auto mt-2"></div>
              <p className="font-garamond text-base sm:text-lg text-cream/80 max-w-3xl mx-auto italic leading-relaxed text-center font-medium">
                {t('brandPhilosophySubtitle')}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: t('philosophyCard1Title'),
                  desc: t('philosophyCard1Desc'),
                  icon: "🌿",
                  color: "border-red-950/20 bg-red-950/10 hover:bg-red-950/20"
                },
                {
                  title: t('philosophyCard2Title'),
                  desc: t('philosophyCard2Desc'),
                  icon: "🟡",
                  color: "border-yellow-950/20 bg-yellow-950/5 hover:bg-yellow-950/10"
                },
                {
                  title: t('philosophyCard3Title'),
                  desc: t('philosophyCard3Desc'),
                  icon: "🐄",
                  color: "border-orange-950/20 bg-orange-950/5 hover:bg-orange-950/10"
                }
              ].map((card, i) => (
                <div key={i} className={`p-8 border border-gold/30 rounded-2xl ${card.color} backdrop-blur-md shadow-lg space-y-5 hover:border-gold transition-all duration-300 transform hover:-translate-y-1`}>
                  <div className="text-4xl">{card.icon}</div>
                  <h3 className="font-cinzel text-xs sm:text-sm text-gold font-bold uppercase tracking-widest border-b border-gold/15 pb-2.5">
                    {card.title}
                  </h3>
                  <p className="font-garamond text-xs sm:text-sm text-cream/70 leading-relaxed italic">
                    {card.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* ACHARYA RECRUITMENT & INVITATION SECTION */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24">
        <section className="py-14 px-8 sm:px-14 rounded-3xl border border-gold/30 shadow-xl relative overflow-hidden text-center bg-cream/40 backdrop-blur-sm">
          <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full pointer-events-none blur-3xl"></div>
          <div className="max-w-3xl mx-auto space-y-6 relative z-10">
            <span className="bg-maroon/10 text-maroon text-[9px] px-3 py-1 rounded border border-maroon/20 font-cinzel uppercase tracking-widest font-bold inline-block">
              ✦ {language === 'te' ? 'ఆచార్య ఆహ్వానము' : 'Academic Call to Scholars'} ✦
            </span>
            <h2 className="font-cinzel text-xl sm:text-3xl text-maroon font-bold uppercase tracking-wider leading-tight">
              {language === 'te' 
                ? 'ధార్మిక విజ్ఞాన ప్రచారం — ఆచార్యులకు ఆహ్వానం' 
                : 'Host Traditional & Dharmik Topics in Gurukulam'}
            </h2>
            <p className="font-garamond text-sm sm:text-base text-gray-700 leading-relaxed max-w-2xl mx-auto">
              {language === 'te'
                ? 'మా సంస్కృతి మరియు సాంప్రదాయ విలువలను తరువాతి తరాలకు అందించడానికి వేదిక. వైదిక పండితులు, ఆచార్యులు, మరియు కళాకారులు తమ జ్ఞానాన్ని పంచుకోవడానికి మరియు ఆన్‌లైన్ బ్యాచ్‌లను నిర్వహించడానికి రిజిస్టర్ చేసుకోండి.'
                : 'Are you a traditional scholar, Vaidik Purohit, stotra chanting teacher, or traditional arts guru? We invite you to propagate our ancestral wisdom by hosting sessional cohorts. Propose classes on Veda recitations, Bhagavad Gita slokas, Upanishad studies, or traditional crafts.'}
            </p>
            <div className="pt-2">
              <Link 
                to="/register" 
                state={{ role: 'purohit' }}
                id="about-btn-join-class"
                className="inline-block bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest px-8 py-3.5 rounded-xl shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
              >
                {language === 'te' ? 'ఆచార్యుడిగా నమోదు చేసుకోండి ✦' : 'Register & Host a Class ✦'}
              </Link>
            </div>
          </div>
        </section>
      </div>

    </div>
  );
};
