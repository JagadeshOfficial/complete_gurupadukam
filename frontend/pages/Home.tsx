import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, RefreshCw, Lock, Sparkles, ArrowRight, Music, Volume2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

export const Home: React.FC = () => {
  const { user, t, language } = useAppContext();
  
  const isPurohit = user?.role === 'purohit';
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin';

  // Puja Sourcing Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);





  const carouselMaterials = [
    {
      id: 'kumkum',
      name: language === 'te' ? 'పవిత్ర సంప్రదాయ కుంకుమ' : 'Pure Traditional Kumkum',
      nameTe: 'పవిత్ర కుంకుమ',
      shloka: language === 'te' 
        ? 'లక్ష్మీ శ్రేష్ఠాం సతీం దేవీం సర్వ మంగళ దాయినీమ్।కుంకుమేనార్చయామ్యద్య త్వాం నమామి హరిప్రియే॥' 
        : 'लक्ष्मीं श्रेष्ठाम् सतीं देवीं सर्वमङ्गलदायिनीम्। कुङ्कुमेनार्चयाम्यद्य त्वां नमामि हरिप्रिये॥',
      meaning: language === 'te'
        ? '• లక్ష్మీ శ్రేష్ఠాం సతీం దేవీం: దేవేరులలో శ్రేష్ఠురాలైన, పరమ పతివ్రత అయిన ఓ లక్ష్మీదేవి!\n• సర్వ మంగళ దాయినీమ్: సమస్త శుభాలను, మంగళాలను ప్రసాదించే తల్లి!\n• కుంకుమేనార్చయామ్యద్య: ఈ పవిత్రమైన కుంకుమతో నిన్ను పూజిస్తూ (నా నుదుట) ధరిస్తున్నాను.\n• త్వాం నమామి హరిప్రియే: శ్రీమహావిష్ణువుకు అత్యంత ప్రియమైన ఓ జననీ! నీకు నమస్కరిస్తున్నాను.'
        : '• Lakshmi Shrestham Satim Devim: Oh Goddess Lakshmi, the most virtuous and supreme among all divine consorts!\n• Sarva Mangala Dayinim: You who bestow all auspiciousness, wellness, and prosperity!\n• Kumkumenarchayamyadya: Today, I worship You with this sacred Kumkum and place it upon my forehead.\n• Tvam Namami Haripriye: Oh beloved of Lord Hari, I bow down to You in deep reverence.',
      importance: language === 'te' 
        ? 'తెలంగాణ నుండి సేకరించబడింది. సాంప్రదాయ పద్ధతిలో తయారు చేయబడినది: ఎటువంటి రసాయనాలు లేకుండా 100% స్వచ్ఛమైన కుంకుమ రాళ్లను పసుపు కొమ్ములతో కలిపి గ్రైండ్ చేయడం ద్వారా తయారు చేయబడింది. ఆజ్ఞా చక్రంపై ధరించడం వల్ల మానసిక ప్రశాంతత లభిస్తుంది మరియు ప్రతికూల శక్తులు నశిస్తాయి.'
        : 'Sourced from Telangana. This is purely made from turmeric sticks and Kumkum Stone grounded together, forming a natural kumkuma which is also good for the skin.',
      image: '/images/products/kumkum.png',
      link: '/products'
    },
    {
      id: 'pasupu',
      name: language === 'te' ? 'శుద్ధమైన రాతి గ్రైండ్ పసుపు' : 'Pure Stone-Ground Turmeric',
      nameTe: 'శుద్ధమైన పసుపు',
      shloka: language === 'te'
        ? 'హరిద్రాం ధారయేద్దేవీం సంపదం సౌభాగ్య దాయినీమ్।సర్వ దారిద్ర్య నాశినీం గౌరీం త్వాం నమామ్యహమ్॥'
        : 'हरिद्रां धारयेद्देवीं सम्पदं सौभाग्यदायिनीम्। सर्वदारिद्र्यनाशिनीं गौरीं त्वां नमाम्यहम्॥',
      meaning: language === 'te'
        ? '• హరిద్రాం ధారయేద్దేవీం: ఐశ్వర్యప్రదాత, దేవి స్వరూపమైన ఈ పసుపును ధరిస్తున్నాను.\n• సంపదం సౌభాగ్య దాయినీమ్: సంపదలను, దీర్ఘసుమంగళీత్వాన్ని (సౌభాగ్యాన్ని) ప్రసాదించే తల్లి.\n• సర్వ దారిద్ర్య నాశినీం: సమస్త ఆర్థిక, మానసిక దారిద్ర్యాలను/కష్టాలను నశింపజేసేది.\n• గౌరీం త్వాం నమామ్యహమ్: అటువంటి మంగళప్రదరాలైన గౌరీ దేవికి నేను నమస్కరిస్తున్నాను.'
        : '• Haridram Dharayeddevim: I apply this sacred Turmeric, the physical embodiment of the Goddess.\n• Sampadam Saubhagya Dayinim: She who blesses her devotees with wealth, good fortune, and long married life.\n• Sarva Daridrya Nashinim: She who destroys all forms of poverty, physical suffering, and mental distress.\n• Gaurim Tvam Namamyaham: Unto that auspicious Goddess Gauri, I offer my humble prayers.',
      importance: language === 'te'
        ? 'FSSAI లైసెన్స్ ప్రక్రియలో ఉంది, త్వరలోనే లభిస్తుంది. సహజ సిద్ధమైన నూనెలు మరియు రంగులు కోల్పోకుండా సాంప్రదాయ రాతి గ్రైండర్ల సహాయంతో చేత్తో రుబ్బబడింది. గృహ గుమ్మాలకు మరియు పూజలకు అత్యంత పవిత్రమైనది.'
        : 'Awaiting for FSSAI license, post which we will be back. Traditionally hand-ground with stone cylinders to retain all natural oils and colors, safe and highly sacred for home thresholds and pujas.',
      image: '/images/products/pasupu.png',
      link: '/products'
    },
    {
      id: 'vibhuti',
      name: language === 'te' ? 'హోమ భస్మ పవిత్ర విభూతి' : 'Homa-Burned Sacred Vibhuti',
      nameTe: 'పవిత్ర విభూతి (భస్మం)',
      shloka: language === 'te'
        ? 'ఐశ్వర్యమస్తు భయనాశనమస్తు నిత్యంఆరోగ్యమస్తు సకలార్థ లాభమస్తు।జ్ఞానాభివృద్దిరస్తు శత్రుక్షయమస్తు నిత్యంభస్మధారణాత్ సర్వసౌఖ్యమస్తు॥'
        : 'ऐश्वर्यमस्तु भयनाशनमस्तु नित्यं आरोग्यमस्तु सकलार्थलाभमस्तु। ज्ञानाभिवृद्धिरस्तु शत्रुक्षयमस्तु नित्यं भस्मधारणात् सर्वसौख्यमस्तु॥',
      meaning: language === 'te'
        ? '• ఐశ్వర్యమస్తు భయనాశనమస్తు నిత్యం: ఈ భస్మాన్ని ధరించడం వల్ల నాకు నిరంతరం ఐశ్వర్యం లభించుగాక, సమస్త భయాలు నశించుగాక.\n• आरोग्यమస్తు సకలార్థ లాభమస్తు: నిండు ఆరోగ్యం చేకూరుగాక, నేను చేసే పనులన్నింటిలో లాభం (విజయం) కలుగుగాక.\n• జ్ఞానాభివృద్దిరస్తు శత్రుక్షయమస్తు నిత్యం: నాలో జ్ఞానం వృద్ధి చెందుగాక, నాలోని అంతర్గత శత్రువులు (కామ, క్రోధ, లోభాలు) మరియు బాహ్య శత్రువులు నశించుగాక.\n• భస్మధారణాత్ సర్వసౌఖ్యమస్తు: ఈ పవిత్ర భస్మ ధారణ వల్ల నాకు సర్వసౌఖ్యాలు, ప్రశాంతత లభించుగాక.'
        : '• Aishwaryamastu Bhayanashanamastu Nityam: By applying this sacred ash, may I be blessed with prosperity and be freed from all fear.\n• Aarogyamastu Sakalarthalabhamastu: May it bring sound health and success in all virtuous endeavors.\n• Gnanabhivriddhirastu Shatrukhayamastu: May divine wisdom grow within me, and may inner and outer obstacles be dissolved.\n• Bhasmadharanat Sarvasaukhyamastu: Through the wearing of this holy Vibhuti, may peace and complete well-being prevail.',
      importance: language === 'te'
        ? 'నుదుట మూడు అడ్డ గీతలుగా (త్రిపుండ్రం) ధరిస్తారు. మూలికలతో కూడిన ఆవు పేడను దహనం చేయడం ద్వారా ఈ పవిత్ర విభూతి తయారవుతుంది. ఇది నుదుటి భాగాన్ని చల్లబరుస్తుంది, నరాల వ్యవస్థను ప్రశాంతపరుస్తుంది మరియు భగవంతునికి సంపూర్ణ శరణాగతికి ప్రతీక.'
        : 'Applied as three horizontal lines (Tripundra) on the forehead. Burning pure cow dung with herbs creates a sacred ash that physically cools the forehead and sinuses, subdues hyper-activity, settles the nervous system, and symbolizes absolute surrender to the formless Divine.',
      image: '/images/products/vibhuti.png',
      link: '/products'
    },
    {
      id: 'gandham',
      name: language === 'te' ? 'ప్రీమియం శుద్ధ చందనం' : 'Premium Pure Sandalwood (Gandham)',
      nameTe: 'సుగంధ చందన లేపనం',
      shloka: language === 'te'
        ? 'చందనస్య మహత్పుణ్యం పవిత్రం పాపనాశనమ్ । తాప-త్రయ-హరం నిత్యం శాంతి-సౌఖ్య-ప్రదాయకమ్ ॥'
        : 'चन्दनस्य महत्पुण्यां पवित्रं पापनाशनम्। तापत्रयहरं नित्यं शान्तिसौख्यप्रदायकम्॥',
      meaning: language === 'te'
        ? 'చందన లేపనం నుదుట ధరించడం వల్ల మెదడు ప్రశాంతతను పొందుతుంది. ఇది తీవ్రమైన తాపాన్ని, కోపాన్ని అణచివేసే అత్యుత్తమ ద్రవ్యం.'
        : 'Sandalwood is highly meritorious, deeply pure, and spiritually elevating. It constantly relieves the three-fold miseries (physical, mental, and spiritual), bestowing lasting peace, tranquility, and happiness.',
      importance: language === 'te'
        ? 'పూజ సమయంలో ఆజ్ఞా చక్రం వద్ద లేదా చాతిపై ధరిస్తారు. అసలైన చందనం అద్భుతమైన చలువదనాన్ని ఇస్తుంది, రక్తపోటును నియంత్రిస్తుంది, కోపాన్ని అణచివేస్తుంది మరియు మానసిక ప్రశాంతతను మరియు ఆధ్యాత్మిక పవిత్రతను కలిగిస్తుంది.'
        : 'Applied to the third eye center or chest during prayers. Authentic sandalwood paste possesses powerful cooling and anti-inflammatory properties, physically subduing blood pressure, pacifying irritability, and providing profound mental clarity and spiritual tranquility.',
      image: '/images/products/gandham.png',
      link: '/products'
    }
  ];

  return (
    <div className="animate-fade-in space-y-16">
      {/* 1. HERO SECTION WITH VARANASI VIDEO */}
      <section className="relative h-screen min-h-[600px] overflow-hidden flex flex-col justify-center items-center bg-black">
        {/* Background Video */}
        <div className="absolute inset-0 z-0 overflow-hidden bg-black">
          <video 
            autoPlay 
            loop 
            muted
            playsInline
            className="absolute inset-0 w-full h-full object-cover opacity-80"
          >
            <source src="https://www.pexels.com/download/video/20143625/" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-transparent to-black/90"></div>
        </div>
        
        {/* Tranquility Center Content */}
        <div className="relative z-20 text-center flex flex-col items-center space-y-8 px-4">
          <h1 className={`font-cinzel text-3xl sm:text-5xl md:text-7xl lg:text-8xl text-white font-light uppercase drop-shadow-2xl select-none ${language === 'te' ? 'tracking-[0.05em] font-telugu' : 'tracking-[0.25em]'}`}>
            {language === 'te' ? 'దివ్య ప్రశాంతత' : 'Tranquility'}
          </h1>
          <button 
            onClick={() => {
              const cardSection = document.getElementById('sacred-materials-card');
              if (cardSection) {
                cardSection.scrollIntoView({ behavior: 'smooth' });
              }
            }}
            className="bg-white text-[#2F0A03] hover:bg-cream font-sans font-bold uppercase tracking-[0.2em] text-[10px] md:text-xs px-10 py-4 shadow-xl transition-all duration-300 rounded-full hover:scale-105 active:scale-95 cursor-pointer border border-white"
          >
            Explore
          </button>
        </div>
      </section>

      {/* 1.5 SACRED PUJA MATERIALS CARD SECTION */}
      <section id="sacred-materials-card" className="relative py-12 md:py-16 bg-[#FCFBF8] text-left scroll-mt-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="relative w-full bg-[#2F0A03]/90 backdrop-blur-md border border-[#C9943A]/40 rounded-3xl overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.8)] p-6 sm:p-10 md:p-14 text-left">
            {/* Watermark of Hanuman Paduka on the right */}
            <div className="absolute right-0 top-0 bottom-0 w-full md:w-[55%] pointer-events-none select-none z-0 opacity-20">
              <img 
                src="/images/hanuman_paduka.jpg" 
                alt="Hanuman Paduka Watermark" 
                className="w-full h-full object-cover object-right mix-blend-luminosity" 
              />
            </div>
            
            {/* Gradient blend to hide edges of the watermark image */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#2F0A03] via-[#2F0A03]/95 to-transparent z-1 pointer-events-none"></div>

            {/* Inner Content */}
            <div className="relative z-10 max-w-2xl space-y-6">
              <div className="space-y-1">
                <div className="font-cinzel text-gold-pale tracking-[0.35em] uppercase text-[10px] md:text-xs font-bold">✦ Sri Guru Padukam ✦</div>
                <div className="flex items-center gap-2">
                  <Sparkles size={14} className="text-gold animate-pulse" />
                  <span className="font-cinzel text-gold tracking-[0.2em] uppercase text-[10px] md:text-xs font-bold">
                    {language === 'te' ? 'శుద్ధమైన మూలాలు & వైదిక వారసత్వం' : 'Pure Sourcing & Vedic Heritage'}
                  </span>
                </div>
              </div>
              
              <h1 className="font-cinzel text-3xl sm:text-4xl md:text-5xl lg:text-6xl text-cream font-bold leading-[1.15] uppercase tracking-wider drop-shadow-2xl">
                {language === 'te' ? (
                  <>
                    ప్రకృతి ప్రసాదిత <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C9943A] via-[#E2B765] to-[#C9943A] font-extrabold">
                      పవిత్ర పూజా ద్రవ్యాలు
                    </span>
                  </>
                ) : (
                  <>
                    Sacred Puja<br /> Materials, <br />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#C9943A] via-[#E2B765] to-[#C9943A] font-extrabold">
                      Blessed by Nature
                    </span>
                  </>
                )}
              </h1>
              
              <div className="font-telugu text-xs sm:text-sm md:text-base text-cream border border-white/40 px-6 py-2 bg-[#42120C]/80 backdrop-blur-sm rounded-full inline-block shadow-md">
                {language === 'te' ? 'శుద్ధమైన పూజా సామగ్రి — గురుపాదుకం వైదిక పీఠం' : 'శుద్ధమైన పూజా సామగ్రి — గురుపాదుకం వైదిక పీఠము'}
              </div>
              
              <p className="font-garamond text-sm sm:text-base md:text-lg text-cream/90 italic leading-relaxed max-w-xl">
                {t('heroDesc')}
              </p>
              
              <div className="flex flex-wrap gap-4 pt-4">
                <Link 
                  to="/products" 
                  className="bg-gradient-to-r from-[#C9943A] via-[#E2B765] to-[#C9943A] text-[#2F0A03] font-cinzel font-bold uppercase tracking-widest px-8 py-4 text-[10px] md:text-xs hover:shadow-[0_0_30px_rgba(201,148,58,0.6)] transition-all duration-300 transform hover:-translate-y-0.5 rounded-full flex items-center gap-1.5"
                >
                  {t('shopCollection')} ✦
                </Link>
                <Link 
                  to="/vaidika-purohita-peetham" 
                  className="bg-transparent border border-[#C9943A] text-[#C9943A] hover:bg-[#C9943A]/10 font-cinzel font-bold uppercase tracking-widest px-8 py-4 text-[10px] md:text-xs transition-all duration-300 transform hover:-translate-y-0.5 rounded-full"
                >
                  {t('bookAcharya')}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PREMIUM TRUST BANNER */}
      <section className="bg-[#FAF8F5] py-8 rounded-2xl border border-gold/15 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-around gap-8 text-left">
          {[
            { icon: <ShieldCheck className="text-gold w-6 h-6 shrink-0" />, title: t('trustOrganic'), desc: t('trustOrganicDesc') },
            { icon: <Truck className="text-gold w-6 h-6 shrink-0" />, title: t('trustShipping'), desc: t('trustShippingDesc') },
            { icon: <RefreshCw className="text-gold w-6 h-6 shrink-0" />, title: t('trustSupport'), desc: t('trustSupportDesc') },
            { icon: <Lock className="text-gold w-6 h-6 shrink-0" />, title: t('trustPayment'), desc: t('trustPaymentDesc') },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-3">
              {item.icon}
              <div>
                <div className="font-cinzel text-[10px] tracking-widest uppercase text-maroon font-bold">{item.title}</div>
                <div className="text-xs text-gray-500 font-garamond">{item.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 2. DYNAMIC WORKSPACE QUICK PANEL FOR PRIESTS */}
      {isPurohit && (
        <section className="bg-gradient-to-r from-maroon-dk via-maroon to-maroon-dk text-cream p-8 rounded-2xl border border-gold/40 shadow-xl relative overflow-hidden text-left font-sans">
          <div className="absolute top-0 right-0 w-48 h-48 bg-gold/5 rounded-full pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="space-y-3">
              <span className="bg-gold/15 text-gold-pale text-[9px] px-2.5 py-1 rounded border border-gold/30 font-cinzel uppercase tracking-widest font-bold inline-block">
                {t('priestPortalActive')}
              </span>
              <h2 className="font-cinzel text-xl md:text-2xl text-gold font-bold uppercase tracking-wider">
                {language === 'te' ? `ప్రణామం, శ్రీ ${user?.name}! ✦` : `Pranam, Shri ${user?.name}! ✦`}
              </h2>
              <p className="font-garamond text-sm text-cream/80 max-w-2xl italic leading-relaxed">
                {t('priestPortalWelcome')}
              </p>
            </div>
            <Link 
              to="/priest" 
              className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-[10px] uppercase tracking-widest px-6 py-3.5 hover:shadow-lg transition-all rounded-sm shrink-0"
            >
              {t('priestDashboardBtn')}
            </Link>
          </div>
        </section>
      )}

      {/* 3. DYNAMIC COMMAND QUICK PANEL FOR ADMINS */}
      {isAdmin && (
        <section className="bg-gradient-to-r from-[#1A0500] via-maroon-dk to-[#1A0500] text-cream p-8 rounded-2xl border border-gold/45 shadow-xl relative overflow-hidden text-left font-sans">
          <div className="absolute top-0 right-0 w-48 h-48 bg-gold/5 rounded-full pointer-events-none"></div>
          <div className="relative z-10 flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="space-y-3">
              <span className="bg-gold/15 text-gold-pale text-[9px] px-2.5 py-1 rounded border border-gold/30 font-cinzel uppercase tracking-widest font-bold inline-block">
                {t('adminPortalActive')}
              </span>
              <h2 className="font-cinzel text-xl md:text-2xl text-gold font-bold uppercase tracking-wider">
                {language === 'te' ? `నమస్తే, ${user?.name}! ✦` : `Namaste, ${user?.name}! ✦`}
              </h2>
              <p className="font-garamond text-sm text-cream/80 max-w-2xl italic leading-relaxed">
                {t('adminPortalWelcome')}
              </p>
            </div>
            <Link 
              to="/admin" 
              className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-[10px] uppercase tracking-widest px-6 py-3.5 hover:shadow-lg transition-all rounded-sm shrink-0"
            >
              {t('adminDashboardBtn')}
            </Link>
          </div>
        </section>
      )}

      {/* 5. FEATURED SHOWCASE */}
      <section className="py-12 text-left">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="font-cinzel text-2xl md:text-3xl font-bold text-maroon-dk tracking-wide uppercase">{t('featuredTitle')}</h2>
            <p className="font-telugu text-gold text-xs font-bold mt-0.5">
              {language === 'te' ? 'మనోజ్ఞ వైదిక శ్రేణి — ఆలయ ప్రాశస్త్య పూజా ద్రవ్యాలు' : 'Divine Vedic Series — Temple Grade Puja Samagri'}
            </p>
            <div className="w-12 h-0.5 bg-gold/50 mx-auto mt-3"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: language === 'te' ? t('featuredPasupuTitle') : 'Pure Turmeric (Pasupu)',
                titleTe: t('featuredPasupuSub'),
                image: '/images/products/pasupu.png',
                desc: language === 'te' ? t('featuredPasupuDesc') : 'Pure turmeric powder, hand-ground using traditional stone grinding. No artificial colour or chemicals.',
                link: '/products'
              },
              {
                title: language === 'te' ? t('featuredKumkumTitle') : 'Pure Kumkum (Traditional)',
                titleTe: t('featuredKumkumSub'),
                image: '/images/products/kumkum.png',
                desc: language === 'te' ? t('featuredKumkumDesc') : 'This is purely made from turmeric sticks and Kumkum Stone grounded together, forming a natural kumkuma which is also good for the skin.',
                link: '/products'
              },
              {
                title: language === 'te' ? t('featuredKitTitle') : 'Premium 5-in-1 Combo Kit',
                titleTe: t('featuredKitSub'),
                image: '/images/products/combo_kit.png',
                desc: language === 'te' ? t('featuredKitDesc') : 'All five sacred pure materials beautifully packed in a traditional gift box. Perfect for festivals.',
                link: '/products'
              }
            ].map((prod, idx) => (
              <div key={idx} className="bg-white border border-gold/15 rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between">
                <div>
                  <img src={prod.image} alt={prod.title} className="w-full aspect-[4/3] object-cover border-b border-gray-100" />
                  <div className="p-6 space-y-2">
                    <h3 className="font-cinzel text-md text-maroon-dk font-bold uppercase tracking-wide">{prod.title}</h3>
                    {language !== 'te' && <span className="font-telugu text-[10px] text-gold font-bold block">{prod.titleTe}</span>}
                    <p className="font-garamond text-sm text-gray-500 leading-relaxed mt-2">{prod.desc}</p>
                  </div>
                </div>
                <div className="p-6 pt-0">
                  <Link to={prod.link} className="inline-flex items-center gap-1.5 font-cinzel text-[10px] text-maroon font-bold uppercase tracking-wider hover:text-gold transition-colors">
                    {t('comboLinkText')} <ArrowRight size={12} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5.5 SOURCING SIGNIFICANCE CAROUSEL */}


      {/* 6. AN EXQUISITE JOURNEY CTA CARD */}
      <section className="py-12 text-left">
        <div className="max-w-7xl mx-auto px-4">
          <div className="bg-gradient-to-br from-maroon-dk to-maroon text-cream border-2 border-gold/45 p-8 md:p-12 rounded-3xl relative overflow-hidden shadow-2xl flex flex-col md:flex-row justify-between items-center gap-8">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,rgba(201,148,58,0.15)_0%,transparent_60%)] pointer-events-none"></div>
            
            <div className="space-y-4 max-w-2xl">
              <span className="bg-gold/15 text-gold-pale text-[9px] px-2.5 py-1 rounded border border-gold/30 font-cinzel uppercase tracking-widest font-bold inline-block">
                {t('sacredJourneySub')}
              </span>
              <h2 className="font-cinzel text-xl md:text-3xl text-gold font-bold uppercase tracking-wider">
                {t('sacredJourneyTitle')}
              </h2>
              <p className="font-garamond text-base text-cream/90 leading-relaxed italic">
                {t('sacredJourneyDesc')}
              </p>
            </div>
            
            <Link 
              to="/about"
              className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase tracking-widest px-8 py-4 hover:shadow-[0_0_20px_rgba(201,148,58,0.5)] transition-all rounded-sm shrink-0"
            >
              {t('exploreStory')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
