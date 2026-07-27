import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { BookOpen, User, Clock, ShieldAlert, CheckCircle, ListPlus, GraduationCap, Users, Volume2, Star, MapPin, Award, Plus } from 'lucide-react';

interface ClassItem {
  id: string;
  title: string;
  instructor_name: string;
  time: string;
  fee: number;
  image: string;
  description: string;
}

interface RegistrationItem {
  id: string;
  class_id: string;
  user_id: string;
  user_name: string;
  user_email: string;
  date: string;
}

interface Instructor {
  name: string;
  image: string;
  specialization: string;
  rating: number;
  location: string;
  credentials: string;
  bio: string;
}

export const Gurukulam: React.FC = () => {
  const { user, token } = useAppContext();
  const navigate = useNavigate();
  const isInstructor = !!user && (user.role === 'admin' || user.role === 'super_admin' || user.role === 'purohit');
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [visibleCount, setVisibleCount] = useState<number>(6);
  const [registrations, setRegistrations] = useState<RegistrationItem[]>([]);
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedInstructor, setSelectedInstructor] = useState<Instructor | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [msg, setMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Tab Navigation State
  const [activeTab, setActiveTab] = useState<'live' | 'instructors' | 'kids-books'>('live');

  const getInstructorsList = () => {
    if (purohits && purohits.length > 0) {
      return purohits.map(p => ({
        id: p.id,
        name: p.name,
        specialization: p.specialization,
        bio: p.bio || 'Vetted Gurupadukam Acharya serving Vedic rituals and courses.',
        credentials: p.credentials || 'Certified Vedic Priest',
        image: p.image || '/images/vedic_acharya.png',
        location: p.location,
        rating: typeof p.rating === 'number' ? p.rating : Number(p.rating || 5.0),
        bookings_count: typeof p.bookings_count === 'number' ? p.bookings_count : Number(p.bookings_count || 0)
      }));
    }

    const staticInstructors = [
      {
        id: 'acharya_2',
        name: 'Shri Dwivedi Shastri Acharya',
        specialization: 'Yajurveda, Rigveda Recitation & Karma Kanda',
        bio: 'Shri Dwivedi Shastri is a revered Vedic scholar with over 20 years of experience teaching recitation at traditional Veda Pathashalas. He specializes in Upanishad chanting and temple worship protocols.',
        credentials: 'M.A. in Sanskrit, Gold Medalist, Varanasi Veda Sabha',
        image: '/images/vedic_acharya.png',
        location: 'Hyderabad',
        rating: 4.9,
        bookings_count: 145
      },
      {
        id: 'acharya_3',
        name: 'Shri Sharma Shastri',
        specialization: 'Vyakarna, Sanskrit Literature & Upanishads',
        bio: 'Shri Sharma Shastri is an expert in Sanskrit grammar and classical Upanishadic commentaries. He has trained hundreds of students in the traditional Gurukulam method.',
        credentials: 'Sanskrit Shiromani, Tirupati Sanskrit Vidyapeeth',
        image: '/images/vedic_acharya.png',
        location: 'Bengaluru',
        rating: 4.8,
        bookings_count: 98
      },
      {
        id: 'acharya_4',
        name: 'Shri Acharya Ramulu',
        specialization: 'Sanskrit Chanting, Bhagavad Gita & Astro-sciences',
        bio: 'Shri Acharya Ramulu teaches Sanskrit chanting and Gita application in daily life. His sessions focus on precise pronunciation and phonetics.',
        credentials: 'Veda Vibhushana, Andhra Pradesh Veda Peetam',
        image: '/images/vedic_acharya.png',
        location: 'Chennai',
        rating: 5.0,
        bookings_count: 210
      },
      {
        id: 'acharya_5',
        name: 'Shri Srinivasa Acharya',
        specialization: 'Agama Shastras, Temple Pujas & Prabandha Chanting',
        bio: 'Shri Srinivasa Acharya is an expert in temple liturgy and Dravida Veda chanting. He specializes in Vaishnava rituals and festival coordination.',
        credentials: 'Pancharatra Agama Praveena, Srirangam Pathashala',
        image: '/images/vedic_acharya.png',
        location: 'Hyderabad',
        rating: 4.9,
        bookings_count: 167
      }
    ];

    return staticInstructors;
  };
  
  // Interactive Kids Book States
  const [selectedBook, setSelectedBook] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);
  const [isFlipping, setIsFlipping] = useState<boolean>(false);

  // Play Shloka vocal pronunciation with traditional temple bell effect
  const playShlokaVocal = (shlokaText: string) => {
    setIsPlayingAudio(true);
    // Traditional ringing temple bell audio effect
    const bell = new Audio('https://ia800108.us.archive.org/30/items/sound-effect-pack/bell.mp3');
    bell.volume = 0.35;
    bell.play().catch(() => {});

    setTimeout(() => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(shlokaText);
        utterance.lang = 'sa-IN'; // Sanskrit accent locale
        utterance.rate = 0.72; // slow pace for children learning recitation
        utterance.pitch = 1.05; // bright, pleasant tone
        
        utterance.onend = () => setIsPlayingAudio(false);
        utterance.onerror = () => setIsPlayingAudio(false);
        
        window.speechSynthesis.speak(utterance);
      } else {
        setIsPlayingAudio(false);
      }
    }, 850);
  };

  // Synthetic Web Audio page-turning sound generator for immediate offline response
  const playPageTurnSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(350, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(700, audioCtx.currentTime + 0.12);
      
      gainNode.gain.setValueAtTime(0.06, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.12);
      
      osc.connect(gainNode);
      gainNode.connect(audioCtx.destination);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {
      console.warn("Web Audio page turn failed", e);
    }
  };

  // Coordinates the 3D page flip transition flow
  const triggerPageTurn = (targetPage: number) => {
    setIsFlipping(true);
    playPageTurnSound();
    setTimeout(() => {
      setCurrentPage(targetPage);
      setIsFlipping(false);
    }, 250);
  };

  const kidsBooks: Record<string, { title: string; subtitle: string; pages: Array<{ image: string; heading: string; story: string; shloka: string; shlokaEn: string }> }> = {
    ramayana: {
      title: 'Valmiki Balakanda (చాగంటి రామాయణ సుధా)',
      subtitle: 'Sacred Kids Manuscript based on Brahmasri Chaganti Koteswara Rao Discourses',
      pages: [
        {
          image: '/images/ramayana_family.png',
          heading: 'Chapter 1: Samkshepa Ramayanam (సంక్షిప్త రామాయణము)',
          story: 'వాల్మీకి మహర్షి నారద మహర్షిని అడిగారు - "ఈ లోకంలో సర్వగుణ సంపన్నుడైన ఉత్తమ పురుషుడు ఎవరు?" నారదుడు సంతోషంతో, శ్రీరాముని కళ్యాణ గుణములను వర్ణిస్తూ సంక్షిప్త రామాయణమును ఉపదేశించారు. శ్రీ చాగంటి వారు చెప్పినట్లు, రామ నామ స్మరణ సమస్త మంగళములను చేకూరుస్తుంది.',
          shloka: 'తపఃస్వాధ్యాయనిరతం తపస్వీ వాగ్విదాం వరమ్ । నారదం పరిపప్రచ్ఛ వాల్మీకిర్మునిపుంగవమ్ ॥',
          shlokaEn: 'Tapah svadhyaya niratam tapasvi vagvidam varam | Naradam paripapraccha valmikir munipungavam ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 2: The Birth of Shloka (శ్లోక జన్మ - మా నిషాద)',
          story: 'క్రౌంచ పక్షి మరణానికి కలత చెందిన వాల్మీకి మహర్షి నోటి నుండి వెలువడిన తీవ్ర శోకమే అనుష్టుప్ శ్లోక రూపం దాల్చింది. బ్రహ్మదేవుని దివ్య ఆజ్ఞతో వాల్మీకి శ్రీరాముని చరిత్రను దివ్య కావ్యంగా రాయడం ప్రారంభించారు. ఇది పరమ పావనమైన రామాయణ మహాకావ్యానికి శ్రీకారం.',
          shloka: 'మా నిషాద ప్రతిష్ఠాం త్వమగమః శాశ్వతీః సమాః । యత్క్రౌంచమిథునాదేకమవధీః కామమోహితమ్ ॥',
          shlokaEn: 'Ma Nishada Pratishtham Tvamagamah Sasvatih Samah | Yat Krauncha Mithunad Ekam Avadhih Kama Mohitam ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 3: Putrakameshti Yajna (పుత్రకామేష్టి యాగం)',
          story: 'దశరథ మహారాజు సంతానం కోసం ఋష్యశృంగ మహర్షి నేతృత్వంలో పుత్రకామేష్టి యాగం చేశారు. యజ్ఞ గుండం నుండి ప్రాభవించిన దివ్య పాయస ప్రసాదం వల్ల కౌసల్య, కైకేయి, సుమిత్రలకు భగవత్ తేజస్సు లభించింది.',
          shloka: 'తోష్యేహమశ్వమేధేన సమిద్ధం జాతవేదసమ్ । తస్య పుత్రార్థినో రాజన్ పుత్రకామేష్టియాజనమ్ ॥',
          shlokaEn: 'Toshyehamasvamedhena samiddham jatavedasam | Tasya putrarthino rajan putrakameshtiyajanam ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1617042375876-a13e36732a04?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 4: Sri Rama Avatara (శ్రీరామ అవతారము - జననము)',
          story: 'చైత్ర శుద్ధ నవమి తిథి యందు, కౌసల్యాదేవి జగత్ రక్షకుడైన శ్రీరామచంద్రుడికి జన్మనిచ్చింది. సర్వ శుభ లక్షణాలు కలవాడు, భరత లక్ష్మణ శత్రుఘ్నులతో కూడినవాడైన శ్రీరాముని జననంతో అయోధ్య ఆనందమయమైంది.',
          shloka: 'కౌసల్యాజనయద్రామం సర్వలక్షణసంయుతమ్ । విష్ణోరర్ధం మహాభాగం పుత్రమిక్ష్వాకువర్ధనమ్ ॥',
          shlokaEn: 'Kausalyajanayadrbackground ramam sarvalakshanasamyutam | Vishnorardham mahabhagam putramikshvakuvarrdhanam ||'
        },
        {
          image: '/images/gita_cohort.png',
          heading: 'Chapter 5: Sage Viswamitras Arrival (విశ్వామిత్ర మహర్షి ఆగమనము)',
          story: 'విశ్వామిత్ర మహర్షి తన యాగ సంరక్షణ కోసం దశరథుడిని శ్రీరామలక్ష్మణులను పంపమని అడిగారు. వసిష్ఠుల వారి హితబోధతో దశరథుడు రాముని విశ్వామిత్రునికి అప్పగించారు. ఇది దుష్ట శిక్షణకు తొలి అడుగు.',
          shloka: 'అహం వేద్మి మహాత్మానం రామం సత్యపరాక్రమమ్ । వసిష్ఠోపి మహా తేజా యే చేమే తపసి స్థితాః ॥',
          shlokaEn: 'Aham vedmi mahatmanam ramam satyaparakramam | Vasishthopi maha teja ye cheme tapasi sthitah ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1599849594747-d1a3b82a5acc?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 6: Tataka Vadha (తాటక వధ - దుష్ట శిక్షణ)',
          story: 'విశ్వామిత్రుల ఆశ్రమ మార్గంలో విరుచుకుపడిన భయంకర రాక్షసి తాటకను శ్రీరామచంద్రుడు తన గురుదేవుల ఆజ్ఞ మేరకు ఒకే ఒక్క బాణంతో సంహరించి లోకానికి రక్షణ కల్పించారు.',
          shloka: 'తాటకాం ఘోరసంకాశాం రాఘవః సత్యవిక్రమః । శరేణైకేన పాతయామాస వక్షసి ॥',
          shlokaEn: 'Tatakan ghorasamkasham raghavah satyavikramah | Sharenaikena patayamasa vakshasi ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 7: Siddhashrama Protection (సిద్ధాశ్రమ యాగ సంరక్షణ)',
          story: 'సిద్ధాశ్రమంలో విశ్వామిత్రుని యాగాన్ని రాక్షసులైన మారీచ సుబాహుల నుండి రక్షించారు రాముడు. మానవాస్త్రంతో మారీచుడిని సముద్రంలో పడేలా కొట్టి, సుబాహుడిని సంహరించి యాగాన్ని సఫలం చేశారు.',
          shloka: 'మారీచం తు మహేష్వాసో మానవేన సమారయన్ । సుబాహుం చ ప్రమథనం హత్వా యజ్ఞమపాలయత్ ॥',
          shlokaEn: 'Maricham tu maheshvaso manavena samarayen | Subahum cha pramathanam hatva yagnamapalayat ||'
        },
        {
          image: 'https://t4.ftcdn.net/jpg/04/83/67/61/360_F_483676144_8XDkDIhdzlCkwrMGKquArnzrTgJRixh3.jpg',
          heading: 'Chapter 8: Ahalya Shapavimochanam (అహల్యా శాపవిమోచనము)',
          story: 'మిథిలా మార్గంలో గౌతమ మహర్షి ఆశ్రమంలో రాయిగా పడి ఉన్న అహల్య శ్రీరాముని పవిత్ర పాదధూళి సోకగానే శాపవిమోచనం పొంది దివ్యరూపాన్ని ధరించింది. రామ పాద మహిమ అద్భుతమైనది.',
          shloka: 'పాదస్పర్శాత్ సముద్ధూతా రజసా ధన్యకారిణీ । గౌతమస్య ప్రియా దేవీ అహల్యా శాపముక్తవతీ ॥',
          shlokaEn: 'Padasparshat samuddhuta rajasa dhanyakarini | Gautamasya priya devi ahalya shapamuktavati ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 9: Shiva Dhanurbhangam (శివ ధనుర్భంగం - మిథిల)',
          story: 'జనక మహారాజు సభలో శ్రీరాముడు శివ మహాధనుస్సును ఎక్కుపెట్టారు. ఆయన స్పర్శతో ఆ విల్లు లీలగా విరిగిపోయింది, జనకుని ప్రతిజ్ఞ ప్రకారం సీతాదేవి కళ్యాణానికి దారితీసింది.',
          shloka: 'లీలయా స ధనుర్మధ్యే జగ్రాహ వచనాన్మునేః । ఆరోపయిత్వా సగుణం పూరయామాస తద్ధనుః ॥',
          shlokaEn: 'Leelaya sa dhanurmadhye jagraha vachananmuneh | Aropayitva sagunam poorayamasa taddhanuh ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 10: Sita Rama Kalyanam (జగత్కల్యాణ వైభవము)',
          story: 'జనక మహారాజు తన కుమార్తె అయిన సీతాదేవి చేతిని శ్రీరామచంద్రుని చేతిలో ఉంచి, "ఈమె నా పుత్రిక సీత, నీ సహధర్మచారిణి" అని వివాహ కర్మను అత్యంత వైభవంగా పూర్తి చేశారు.',
          shloka: 'ఇయం సీతా మమ సుతా సహధర్మచరీ తవ । ప్రతీచ్ఛ చైనాం భద్రం తే పాణిం గృహ్ణీష్వ పాణినా ॥',
          shlokaEn: 'Iyam sita mama suta sahadharmachari tava | Prateeccha chainam bhadram te panim grihnishva panina ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1617042375876-a13e36732a04?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 11: Parashurama Garvabhangam (పరశురామ గర్వభంగం)',
          story: 'మిథిల నుండి తిరుగు ప్రయాణంలో కోపోద్రిక్తుడైన పరశురాముడు ఎదురై వైష్ణవ ధనుస్సును ఎక్కుపెట్టమన్నారు. రాముడు శాంత స్వరూపుడై లీలగా ఆ విల్లును సంధించి పరశురాముని గర్వాన్ని భంగం చేశారు.',
          shloka: 'దేవధనుషి సంధాయ శరం పరపురంజయః । నిరాయుధం చ కారైనాం వైష్ణవం బలముత్తమమ్ ॥',
          shlokaEn: 'Devadhanushi sandhaya sharam parapuramjayah | Nirayudham cha karainam vaishnavam balamuttamam ||'
        },
        {
          image: '/images/ramayana_family.png',
          heading: 'Chapter 12: Golden Return to Ayodhya (అయోధ్యా ప్రవేశము)',
          story: 'వివాహ మహోత్సవం ముగిసిన తర్వాత శ్రీరామచంద్రుడు సీతాదేవితో కలిసి అత్యంత వైభవంగా అయోధ్యా నగరానికి చేరుకున్నారు. ప్రజలందరూ ఆనందంతో ఉప్పొంగిపోయారు, లోక రక్షకుడు సత్యపాలనకు నాంది పలికారు.',
          shloka: 'రామోపి సీతయా సార్ధం విజహార బహూనృతూన్ । మనస్వీ తద్గతమనాః ప్రీత్యా ప్రీతో మహాప్రభుః ॥',
          shlokaEn: 'Ramopi sitaya sardham vijahara bahoonritoon | Manasvi tadgatamanah preetya preeto mahaprabhuh ||'
        }
      ]
    },
    gita: {
      title: 'Bhagavad Gita for Kids (బాల గీతామృతం)',
      subtitle: 'Complete Gentle Wisdom and Dharmic Duties from Sri Krishna',
      pages: [
        {
          image: 'https://wallpapercave.com/wp/wp2768264.jpg',
          heading: 'Chapter 1: Arjuna\'s Doubt on the Battlefield',
          story: 'In the middle of the big battlefield of Kurukshetra, Prince Arjuna felt very scared, sad, and confused. He dropped his bow and cried. Lord Sri Krishna became Arjuna\'s guide, smiled gently, and held his hand, promising to teach him the secrets of peace and duty.',
          shloka: 'ధర్మక్షేత్రే కురుక్షేత్రే సమవేతా యుయుత్సవః ।',
          shlokaEn: 'Dharmakshetre Kurukshetre Samaveta Yuyutsavah |'
        },
        {
          image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 2: The Secret of the Soul (Atma)',
          story: 'Sri Krishna taught Arjuna a beautiful secret: just like we change old clothes for new ones, the soul (atma) never dies! It is eternal, pure, and shines like a tiny star inside everyone. Knowing this, we should never be afraid of challenges or losses.',
          shloka: 'న జాయతే మ్రియతే వా కదాచిన్ నాయం భూత్వా భవితా వా న భూయః ।',
          shlokaEn: 'Na Jayate Mriyate Va Kadachin Nayam Bhutva Bhavita Va Na Bhuyah ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 3: Karma Yoga - Do Your Best!',
          story: 'Krishna told Arjuna: "Focus on doing your absolute best with happy and pure intentions. Do not cry or worry about success, failures, or rewards." Focus on your actions with a big smile, and let the Divine handle the results. This is called Karma Yoga!',
          shloka: 'కర్మణ్యేవాధికారస్తే మా ఫలేషు కదాచన । మా కర్మఫలహేతుర్భూర్మా తే సంగోస్త్వకర్మణి ॥',
          shlokaEn: 'Karmany Evadhikaraste Ma Phaleshu Kadachana | Ma Karmaphalahetur Bhur Ma Te Sango\'stvakarmani ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 4: Bhakti Yoga - Power of Love',
          story: 'Krishna explained that whoever offers him even a single leaf, flower, fruit, or a drop of water with pure love and devotion, he will happily accept it and protect them forever. Loving and helping everyone around us is the truest form of devotion!',
          shloka: 'పత్రం పుష్పం ఫలం తోయం యో మే భక్త్యా ప్రయచ్ఛతి । తదహం భక్త్యుపహృతమశ్నామి ప్రయతాత్మనః ॥',
          shlokaEn: 'Patram Pushpam Phalam Toyam Yo Me Bhaktya Prayachchati | Tadaham Bhaktyupahritam Asnami Prayatatmanah ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1561839561-b13bcfe9168a?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 5: The Grand Viswaroopam Cosmic Form',
          story: 'To give Arjuna ultimate strength, Krishna showed him his majestic cosmic form (Viswaroopam). Arjuna saw millions of stars, suns, oceans, and galaxies all swirling beautifully inside Krishna! Arjuna bowed in absolute awe, realizing the entire universe is one connected family.',
          shloka: 'దివి సూర్యసహస్రస్య భవేద్యుగపదుత్థితా । యది భాః సదృశీ సా స్యాద్భాసస్తస్య మహాత్మనః ॥',
          shlokaEn: 'Divi Suryasahasrasya Bhaved Yugapad Utthita | Yadi Bhah Sadrishi Sa Syad Bhasas Tasya Mahatmanah ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1608976328267-e673d3ec06ce?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 6: Stand Up, Act & Triumph!',
          story: 'At the end of this beautiful dialogue, Arjuna\'s doubts cleared completely. He picked up his bow and arrows, stood up tall, and did his duty with courage. Krishna teaches us that when we do our duties righteously and selflessly, we will always win peace and victory!',
          shloka: 'యత్ర యోగేశ్వరః కృష్ణో యత్ర పార్థో ధనుర్ధరః । తత్ర శ్రీర్విజయో భూతిర్ధ్రువా నీతిర్మతిర్మమ ॥',
          shlokaEn: 'Yatra Yogesvarah Krishno Yatra Partho Dhanurdharah | Tatra Srir Vijayo Bhutir Dhruva Nitir Matir Mama ||'
        }
      ]
    },
    bharatham: {
      title: 'Mahabharata for Kids (మహాభారత కథలు)',
      subtitle: 'Complete Stories of Courage, Unity, and Dharmic Focus',
      pages: [
        {
          image: 'https://t4.ftcdn.net/jpg/04/83/67/61/360_F_483676144_8XDkDIhdzlCkwrMGKquArnzrTgJRixh3.jpg',
          heading: 'Chapter 1: The Five Pandava Brothers',
          story: 'The Mahabharata is the epic story of the five Pandava princes. They loved truth, respected their elders, and stayed united together through every thick and thin challenge. Their unity gave them ultimate strength to overcome all troubles!',
          shloka: 'యతో ధర్మస్తతో జయః ॥',
          shlokaEn: 'Yato Dharmas Tato Jayah ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 2: The Wax Palace Escape',
          story: 'The greedy Kauravas tried to hurt the Pandavas by trapping them in a palace made of wax. But the clever brothers stuck together, dug a secret tunnel, and escaped safely in the dark night! They teach us that alert unity is our greatest shield.',
          shloka: 'అనేకతా నిరోధాయ ఏకత్వ-బలముత్తమమ్ ।',
          shlokaEn: 'Anekata Nirodhaya Ekatva Balamu ttamamy ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 3: Arjuna\'s Focused Arrow Aim',
          story: 'Sage Dronacharya asked the princes to shoot a wooden bird on a tree. While others saw branches, leaves, and sky, Arjuna replied: "Guru dev, I see only the bird\'s eye." Arjuna shot the arrow perfectly. He teaches us that complete, undivided focus brings ultimate success!',
          shloka: 'ఉత్తిష్ఠత జాగ్రత ప్రాప్య వరాన్నిబోధత ॥',
          shlokaEn: 'Uttishthata Jagrata Prapya Varannibodhata ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1617042375876-a13e36732a04?auto=format&fit=crop&q=80&w=800',
          heading: "Chapter 4: Lord Krishna's Peace Mission",
          story: "Before any war could start, Lord Sri Krishna went to Hastinapura as a messenger of peace. He gently requested the Kauravas to give the Pandavas their fair share of land, pleading to avoid fighting. Krishna teaches us that we should always try our best to solve conflicts peacefully and choose friendship over fights!",
          shloka: 'అహింసా పరమో ధర్మః ధర్మహింసా తథైవ చ ॥',
          shlokaEn: 'Ahimsa Paramo Dharmah Dharmahimsa Tathaiva Cha ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1599849594747-d1a3b82a5acc?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 5: The Kurukshetra War',
          story: "When peace talks failed, a huge battle took place at Kurukshetra. The Pandavas, guided by Lord Krishna, fought bravely for justice. Krishna served as Arjuna's charioteer, keeping him safe and teaching him the Bhagavad Gita. This teaches us that even when the struggle is huge, we must stand up and fight for what is right!",
          shloka: 'ధర్మో రక్షతి రక్షితః ॥',
          shlokaEn: 'Dharmo Rakshati Rakshitah ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 6: Righteousness Wins!',
          story: "Thanks to their deep unity, courage, and Lord Krishna's divine guidance, the Pandavas won the war. King Yudhishthira was crowned as the righteous ruler of Hastinapura. The people celebrated the return of truth and justice! This teaches us that truth and good character will always win over bad behavior.",
          shloka: 'యతో ధర్మస్తతో జయః ॥',
          shlokaEn: 'Yato Dharmas Tato Jayah ||'
        },
        {
          image: 'https://images.unsplash.com/photo-1561839561-b13bcfe9168a?auto=format&fit=crop&q=80&w=800',
          heading: 'Chapter 7: Journey to Heaven & The Faithful Dog',
          story: "At the end of their beautiful lives, the Pandavas walked up the snowy Himalayas to reach heaven. Along the way, a loyal dog joined Yudhishthira. At heaven's gate, Yudhishthira refused to enter without his faithful dog, showing ultimate compassion. The dog was actually Lord Dharma! This teaches us that we must be kind to all living beings, especially animals.",
          shloka: 'సత్యం వద ధర్మం చర ॥',
          shlokaEn: 'Satyam Vada Dharmam Chara ||'
        }
      ]
    }
  };

  // New Class Form State (for Instructors)
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newClass, setNewClass] = useState({
    title: '',
    instructor_name: '',
    time: '',
    fee: 0,
    image: '',
    description: ''
  });

const INITIAL_CLASSES: ClassItem[] = [
  {
    id: 'cls-1',
    title: 'Epic Ramayana & Vedic Values',
    instructor_name: 'Shri Dwivedi Shastri Acharya',
    time: 'Every Saturday, 6:00 PM IST',
    fee: 0,
    image: '/images/ramayana_family.png',
    description: 'A divine immersion into the Valmiki Ramayana. Learn shloka recitation, Telugu meanings, and timeless moral values from the life of Maryada Purushottama Sri Rama.'
  },
  {
    id: 'cls-2',
    title: 'Bhagavad Gita Sloka Chanting',
    instructor_name: 'Shri Sharma Shastri',
    time: 'Every Sunday, 5:00 PM IST',
    fee: 0,
    image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&q=80&w=800',
    description: 'Master the accurate Sanskrit pronunciation, sandhi rules, and absolute word-by-word meanings of the 700 Bhagavad Gita shlokas to align your actions with Dharma.'
  },
  {
    id: 'cls-3',
    title: 'Mahabharata (Bharatham) Epic Study',
    instructor_name: 'Shri Acharya Ramulu',
    time: 'Mon - Wed, 6:30 AM IST',
    fee: 0,
    image: 'https://t4.ftcdn.net/jpg/04/83/67/61/360_F_483676144_8XDkDIhdzlCkwrMGKquArnzrTgJRixh3.jpg',
    description: 'Explore the grandeur of Vyasa Mahabharata (Bharatham). Dive deep into the philosophical discourses, the stories of ancient kings, and the lessons of truth and karma.'
  },
  {
    id: 'cls-4',
    title: 'Soundarya Lahari Hymns Recitation',
    instructor_name: 'Shri Srinivasa Acharya',
    time: 'Every Thursday, 6:30 PM IST',
    fee: 0,
    image: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9?auto=format&fit=crop&q=80&w=800',
    description: 'Learn to recite Adi Shankaracharyas Soundarya Lahari. Experience the acoustic beauty and spiritual power of these 100 hymns glorifying the Divine Mother.'
  }
];

  const [proposedClasses, setProposedClasses] = useState<any[]>([]);
  const [purohits, setPurohits] = useState<any[]>([]);

  const fetchPurohits = async () => {
    try {
      const res = await fetch('/api/purohits');
      if (res.ok) {
        const data = await res.json();
        setPurohits(data);
      }
    } catch (e) {
      console.error('Error fetching purohits for instructor profiles:', e);
    }
  };

  const handleInstructorClick = (name: string) => {
    const list = getInstructorsList();
    const matched = list.find(p => p.name.toLowerCase() === name.toLowerCase());
    if (matched) {
      navigate(`/acharya/${matched.id}?from=gurukulam`);
    }
  };

  const fetchProposedClasses = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/classes/proposed', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setProposedClasses(data);
      }
    } catch (e) {
      console.error('Error fetching proposed classes:', e);
    }
  };

  const fetchClasses = async () => {
    try {
      const res = await fetch('/api/classes');
      if (res.ok) {
        const data = await res.json();
        setClasses(data);
      } else {
        setClasses(INITIAL_CLASSES);
      }
    } catch (e) {
      console.error('Error fetching classes, using static fallback:', e);
      setClasses(INITIAL_CLASSES);
    }
  };

  const fetchRegistrations = async (classId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/classes/${classId}/registrations`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setRegistrations(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchPurohits();
  }, []);

  useEffect(() => {
    if (token && isInstructor) {
      fetchProposedClasses();
    }
  }, [token, isInstructor]);

  useEffect(() => {
    if (user) {
      setNewClass(prev => ({
        ...prev,
        instructor_name: user.role === 'purohit' ? user.name : prev.instructor_name || '',
        image: prev.image || 'https://images.unsplash.com/photo-1545128485-c400e7702796?q=80&w=800'
      }));
    }
  }, [user]);

  useEffect(() => {
    if (selectedClassId) {
      fetchRegistrations(selectedClassId);
    } else {
      setRegistrations([]);
    }
  }, [selectedClassId]);

  // Detailed Registration Form State
  const [showRegModal, setShowRegModal] = useState<boolean>(false);
  const [regClassId, setRegClassId] = useState<string>('');
  const [regStudentName, setRegStudentName] = useState<string>('');
  const [regStudentAge, setRegStudentAge] = useState<string>('');
  const [regParentPhone, setRegParentPhone] = useState<string>('');
  const [regExperience, setRegExperience] = useState<string>('');

  const openRegModal = (classId: string) => {
    if (!user) {
      setMsg({ type: 'error', text: 'You must log in to register for Gurukulam classes. 🙏' });
      return;
    }
    setRegClassId(classId);
    setShowRegModal(true);
    setMsg(null);
  };

  const submitRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regStudentName || !regStudentAge || !regParentPhone || !regExperience) {
      alert('Please fill in all coordinates. 🙏');
      return;
    }
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/classes/${regClassId}/register`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          student_name: regStudentName,
          student_age: Number(regStudentAge),
          parent_phone: regParentPhone,
          experience_level: regExperience
        })
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: data.message || 'Successfully registered!' });
        setShowRegModal(false);
        setRegStudentName('');
        setRegStudentAge('');
        setRegParentPhone('');
        setRegExperience('');
      } else {
        setMsg({ type: 'error', text: data.message || 'Registration failed.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Network connection error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setLoading(true);
    setMsg(null);
    try {
      const res = await fetch('/api/classes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(newClass)
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: 'success', text: data.message || 'New Gurukulam training cohort added successfully!' });
        setNewClass({ title: '', instructor_name: user?.role === 'purohit' ? user.name : '', time: '', fee: 0, image: 'https://images.unsplash.com/photo-1545128485-c400e7702796?q=80&w=800', description: '' });
        setShowAddForm(false);
        fetchClasses();
        if (isInstructor) {
          fetchProposedClasses();
        }
      } else {
        setMsg({ type: 'error', text: data.message || 'Failed to add batch.' });
      }
    } catch (e) {
      setMsg({ type: 'error', text: 'Connection failed.' });
    } finally {
      setLoading(false);
    }
  };

  const trackableClasses = user?.role === 'super_admin' || user?.role === 'admin' 
    ? classes 
    : proposedClasses.filter(c => c.status === 'approved');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 animate-fade-in bg-cream/70 backdrop-blur-md rounded-3xl border border-gold/20 shadow-xl">
      {/* Gurukulam Banner */}
      <div className="text-center mb-12 animate-slide-up">
        <GraduationCap className="mx-auto text-gold w-16 h-16 mb-2" />
        <h1 className="font-cinzel text-4xl md:text-5xl text-maroon font-bold tracking-wide uppercase">
          Gurukulam Training Center
        </h1>
        <p className="font-telugu text-gold text-lg mt-1 font-bold">
          శ్రీ గురుపాదుకం వైదిక శిక్షణాలయము
        </p>
        
        {/* Gate coming soon notice */}
        <div className="max-w-3xl mx-auto bg-maroon-dk text-cream border-2 border-gold/40 p-6 rounded-xl shadow-lg mt-6 relative overflow-hidden">
          <div className="absolute -top-10 -right-10 w-24 h-24 rounded-full border border-gold/10 pointer-events-none"></div>
          <span className="bg-gold text-maroon-dk font-cinzel text-[10px] font-bold uppercase tracking-widest px-3 py-1 border border-gold/25 rounded">Coming Soon & Enrolling</span>
          <h2 className="font-cinzel text-lg text-gold font-bold uppercase tracking-wider mt-3">Vedic Academy Coming Soon — July 2026 Batch</h2>
          <p className="font-garamond text-sm text-cream/80 max-w-xl mx-auto italic mt-2 leading-relaxed">
            The Gurukulam portal is in pre-launch mode. Cohort courses are scheduled to begin in July 2026. You can review the curriculum below and pre-register your interest to reserve an astral seat slot.
          </p>
        </div>
      </div>

      {/* GURUKULAM INTERACTIVE TABS */}
      <div className="flex justify-center gap-3 border-b border-gold/25 pb-4 mb-8">
        <button
          onClick={() => { setActiveTab('live'); setSelectedBook(null); }}
          className={`font-cinzel text-xs font-bold uppercase tracking-widest px-6 py-3.5 transition-all duration-300 border-b-2 rounded-t-lg ${
            activeTab === 'live'
              ? 'border-maroon text-maroon bg-maroon/5 shadow-[0_0_15px_rgba(128,0,0,0.05)] font-extrabold'
              : 'border-transparent text-gray-500 hover:text-maroon'
          }`}
        >
          ✦ Live Cohort Sessions
        </button>
        <button
          onClick={() => { setActiveTab('instructors'); setSelectedBook(null); }}
          className={`font-cinzel text-xs font-bold uppercase tracking-widest px-6 py-3.5 transition-all duration-300 border-b-2 rounded-t-lg ${
            activeTab === 'instructors'
              ? 'border-maroon text-maroon bg-maroon/5 shadow-[0_0_15px_rgba(128,0,0,0.05)] font-extrabold'
              : 'border-transparent text-gray-500 hover:text-maroon'
          }`}
        >
          ✦ Scholar Instructors
        </button>
        <button
          onClick={() => { setActiveTab('kids-books'); }}
          className={`font-cinzel text-xs font-bold uppercase tracking-widest px-6 py-3.5 transition-all duration-300 border-b-2 rounded-t-lg ${
            activeTab === 'kids-books'
              ? 'border-maroon text-maroon bg-maroon/5 shadow-[0_0_15px_rgba(128,0,0,0.05)] font-extrabold'
              : 'border-transparent text-gray-500 hover:text-maroon'
          }`}
        >
          ✦ Kids Illustrated Books
        </button>
      </div>

      {/* Message Banner */}
      {msg && (
        <div className={`max-w-3xl mx-auto p-4 mb-8 rounded-xl border flex items-center gap-3 shadow-md ${
          msg.type === 'success' ? 'bg-green-50 border-green-200 text-green-800' : 'bg-red-50 border-red-200 text-red-800'
        }`}>
          {msg.type === 'success' ? <CheckCircle size={20} className="text-green-600" /> : <ShieldAlert size={20} className="text-red-600" />}
          <span className="font-cinzel text-xs font-semibold tracking-wide">{msg.text}</span>
        </div>
      )}

      {/* TAB PANEL 1: LIVE SESSIONS & BATCHES */}
      {activeTab === 'live' && (
        <div className="space-y-12 animate-fade-in">
          {/* Instructor Console Panel */}
          {isInstructor && (
            <div className="bg-maroon-dk text-cream border-2 border-gold/40 rounded-2xl p-6 md:p-8 shadow-xl mb-12 relative overflow-hidden text-left">
              <div className="absolute -top-10 -left-10 w-32 h-32 rounded-full border border-gold/10 pointer-events-none"></div>
              
              <div className="flex flex-wrap justify-between items-center border-b border-gold/20 pb-4 mb-6">
                <div>
                  <h2 className="font-cinzel text-2xl text-gold font-bold uppercase tracking-wider flex items-center gap-2">
                    <GraduationCap /> Instructor Desk
                  </h2>
                  <p className="text-xs text-gold-pale italic">Hello, {user.name}. Manage Vedic batches and student logs.</p>
                </div>
                <div className="flex gap-3 mt-3 sm:mt-0">
                  <button
                    onClick={() => setShowAddForm(!showAddForm)}
                    className="bg-gold text-maroon-dk font-cinzel font-bold text-xs uppercase px-4 py-2 hover:bg-gold-lt transition-colors flex items-center gap-1.5"
                  >
                    <ListPlus size={14} /> {showAddForm ? 'Close Class Form' : 'Create New Cohort'}
                  </button>
                </div>
              </div>

              {/* Form to create class */}
              {showAddForm && (
                <form onSubmit={handleCreateClass} className="bg-maroon/30 border border-gold/20 p-6 rounded-xl space-y-4 mb-6">
                  <h3 className="font-cinzel text-sm text-gold-pale font-bold uppercase tracking-widest border-b border-gold/10 pb-2 mb-4">
                    ✦ Add Training Batch Details
                  </h3>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex flex-col">
                      <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Class Title</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Ramayana Values Cohort"
                        value={newClass.title}
                        onChange={(e) => setNewClass({ ...newClass, title: e.target.value })}
                        className="bg-maroon-dk/80 border border-gold/20 rounded px-3 py-2 text-sm text-cream placeholder-cream/40 focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Instructor Name</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Shri Dwivedi Acharya"
                        value={newClass.instructor_name}
                        onChange={(e) => setNewClass({ ...newClass, instructor_name: e.target.value })}
                        className="bg-maroon-dk/80 border border-gold/20 rounded px-3 py-2 text-sm text-cream placeholder-cream/40 focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="flex flex-col">
                      <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Schedule / Time</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Every Saturday, 6:00 PM IST"
                        value={newClass.time}
                        onChange={(e) => setNewClass({ ...newClass, time: e.target.value })}
                        className="bg-maroon-dk/80 border border-gold/20 rounded px-3 py-2 text-sm text-cream placeholder-cream/40 focus:outline-none focus:border-gold"
                      />
                    </div>
                    {/* Fee omitted to ensure 100% free spiritual gurukulam */}
                    <div className="flex flex-col md:col-span-2">
                      <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Cohort Image URL</label>
                      <input
                        type="text"
                        required
                        placeholder="https://..."
                        value={newClass.image}
                        onChange={(e) => setNewClass({ ...newClass, image: e.target.value })}
                        className="bg-maroon-dk/80 border border-gold/20 rounded px-3 py-2 text-sm text-cream placeholder-cream/40 focus:outline-none focus:border-gold"
                      />
                    </div>
                    <div className="flex flex-col md:col-span-2">
                      <label className="text-xs text-gold-pale font-cinzel uppercase tracking-wider mb-1">Detailed Description</label>
                      <textarea
                        required
                        rows={3}
                        placeholder="Provide full description of syllabus, guidelines, and benefits..."
                        value={newClass.description}
                        onChange={(e) => setNewClass({ ...newClass, description: e.target.value })}
                        className="bg-maroon-dk/80 border border-gold/20 rounded px-3 py-2 text-sm text-cream placeholder-cream/40 focus:outline-none focus:border-gold font-garamond"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={loading}
                      className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-xs uppercase px-6 py-2.5 hover:shadow-[0_0_15px_rgba(201,148,58,0.4)] transition-all"
                    >
                      {loading ? 'Adding...' : 'Publish Vedic Batch'}
                    </button>
                  </div>
                </form>
              )}

              {/* My Proposed Classes List */}
              <div className="bg-maroon/20 border border-gold/20 p-5 rounded-xl mb-6">
                <h3 className="font-cinzel text-sm text-gold-pale font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  ✦ My Proposed Classes & Batches
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-gold/20 font-cinzel text-gold-pale tracking-wider uppercase">
                        <th className="py-2 px-3">Class Title</th>
                        <th className="py-2 px-3">Schedule / Time</th>
                        <th className="py-2 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {proposedClasses.length === 0 ? (
                        <tr>
                          <td colSpan={3} className="py-4 text-center text-cream/60 font-garamond italic">You have not proposed any training batches yet.</td>
                        </tr>
                      ) : (
                        proposedClasses.map(c => (
                          <tr key={c.id} className="border-b border-gold/5 hover:bg-maroon/20">
                            <td className="py-2 px-3 font-semibold">{c.title}</td>
                            <td className="py-2 px-3">{c.time}</td>
                            <td className="py-2 px-3">
                              <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                                c.status === 'approved' 
                                  ? 'bg-green-900/50 text-green-200 border border-green-700/50' 
                                  : 'bg-yellow-900/50 text-yellow-200 border border-yellow-700/50'
                              }`}>
                                {c.status}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Student Logs Search Console */}
              <div className="bg-maroon/20 border border-gold/20 p-5 rounded-xl">
                <h3 className="font-cinzel text-sm text-gold-pale font-bold uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Users size={16} /> Student Registrations Tracker
                </h3>
                
                <div className="flex flex-wrap gap-4 items-center mb-4">
                  <span className="text-xs text-cream/70 font-cinzel uppercase">Select Active Batch:</span>
                  <select
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                    className="bg-maroon-dk border border-gold/30 rounded px-3 py-1.5 text-xs text-gold font-cinzel focus:outline-none"
                  >
                    <option value="">-- Choose Cohort --</option>
                    {trackableClasses.map(c => (
                      <option key={c.id} value={c.id}>{c.title}</option>
                    ))}
                  </select>
                </div>

                {selectedClassId && (
                  <div className="overflow-x-auto max-h-[300px] overflow-y-auto mt-2">
                    <table className="w-full text-left border-collapse text-xs">
                      <thead>
                        <tr className="border-b border-gold/20 font-cinzel text-gold-pale tracking-wider uppercase">
                          <th className="py-2 px-3">Student Name</th>
                          <th className="py-2 px-3">Student Email</th>
                          <th className="py-2 px-3">Registration Date</th>
                        </tr>
                      </thead>
                      <tbody>
                        {registrations.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="py-4 text-center text-cream/60 font-garamond italic">No students registered in this batch yet.</td>
                          </tr>
                        ) : (
                          registrations.map(r => (
                            <tr key={r.id} className="border-b border-gold/5 hover:bg-maroon/20">
                              <td className="py-2 px-3 font-semibold">{r.user_name}</td>
                              <td className="py-2 px-3 text-cream/80">{r.user_email}</td>
                              <td className="py-2 px-3 font-cinzel">{new Date(r.date).toLocaleDateString()}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Visual Training & Sessions Calendar */}
          <div className="bg-white border-2 border-gold/30 rounded-2xl p-6 shadow-md text-left">
            <h3 className="font-cinzel text-lg font-bold text-maroon mb-4 border-b border-gold/15 pb-2 flex items-center gap-2">
              📅 Training & Recitation Sessions Calendar
            </h3>
            <p className="font-garamond text-xs text-gray-500 mb-6 italic leading-relaxed">
              Below is the weekly sessional layout of upcoming approved recitation and study classes. Reserve your interest for any slot by clicking "Pre-Register Interest" in the cards below.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-7 gap-4 text-center">
              {[
                { day: 'Monday', classes: classes.filter(c => c.time.toLowerCase().includes('mon')) },
                { day: 'Tuesday', classes: classes.filter(c => c.time.toLowerCase().includes('tue')) },
                { day: 'Wednesday', classes: classes.filter(c => c.time.toLowerCase().includes('wed')) },
                { day: 'Thursday', classes: classes.filter(c => c.time.toLowerCase().includes('thu')) },
                { day: 'Friday', classes: classes.filter(c => c.time.toLowerCase().includes('fri')) },
                { day: 'Saturday', classes: classes.filter(c => c.time.toLowerCase().includes('sat')) },
                { day: 'Sunday', classes: classes.filter(c => c.time.toLowerCase().includes('sun')) }
              ].map(d => (
                <div key={d.day} className="bg-cream/35 border border-gold/15 rounded-xl p-3 flex flex-col min-h-[140px] justify-between">
                  <div className="font-cinzel text-[10px] font-bold text-maroon uppercase tracking-wider border-b border-gold/10 pb-1.5 mb-2">
                    {d.day}
                  </div>
                  <div className="flex-1 space-y-2">
                    {d.classes.length === 0 ? (
                      <span className="text-[10px] text-gray-400 font-garamond italic block mt-4">No Sessions</span>
                    ) : (
                      d.classes.map(c => (
                        <div key={c.id} className="bg-white border border-gold/30 rounded-lg p-2 text-left space-y-1 shadow-sm hover:shadow transition-shadow">
                          <span className="font-cinzel text-[9px] font-bold text-maroon block leading-tight truncate">{c.title}</span>
                          <span 
                            onClick={() => handleInstructorClick(c.instructor_name)}
                            className="text-[8px] text-gray-500 block truncate cursor-pointer hover:text-maroon hover:underline font-medium"
                          >
                            👤 {c.instructor_name}
                          </span>
                          <span className="text-[8px] text-gold font-bold block truncate">🕒 {c.time.split(',')[1] || c.time}</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Classes Display List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {classes.length === 0 ? (
              <div className="col-span-full text-center py-12 text-gray-500 font-garamond italic">
                No training batches currently scheduled. Please check back soon.
              </div>
            ) : (
              classes.map(c => {
                // Dynamically assign high-fidelity spiritual images based on course type
                let classImg = c.image;
                if (c.title.toLowerCase().includes('ramayana')) {
                  classImg = '/images/ramayana_family.png'; 
                } else if (c.title.toLowerCase().includes('gita') || c.title.toLowerCase().includes('githa')) {
                  classImg = '/images/gita_cohort.png'; 
                } else if (c.title.toLowerCase().includes('mahabharata') || c.title.toLowerCase().includes('bharatham')) {
                  classImg = '/images/mahabharata_cohort.png'; 
                } else if (c.title.toLowerCase().includes('lahari') || c.title.toLowerCase().includes('soundarya')) {
                  classImg = '/images/soundaryalahari_cohort.png'; 
                } else if (c.title.toLowerCase().includes('sandhyavandanam')) {
                  classImg = '/images/devotional_purity.png';
                }

                return (
                  <div key={c.id} className="bg-cream border border-gold/30 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 flex flex-col justify-between text-left">
                    {/* Class Header Image */}
                    <div className="h-48 overflow-hidden relative">
                      <img src={classImg} alt={c.title} className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500" />
                      <div className="absolute top-3 right-3 bg-maroon text-gold font-cinzel text-[9px] font-bold uppercase px-3 py-1 rounded shadow border border-gold/20 tracking-wider">
                        ✦ Dharma Initiative ✦
                      </div>
                    </div>

                    {/* Class Description */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-cinzel text-lg text-maroon-dk font-bold mb-2 tracking-wide leading-tight">
                          {c.title}
                        </h3>
                        
                        <div className="flex flex-col gap-2 mb-4 text-xs font-cinzel text-gray-600">
                          <span className="flex items-center gap-1.5">
                            <User size={14} className="text-gold" /> Acharya: 
                            <span 
                              onClick={() => handleInstructorClick(c.instructor_name)}
                              className="text-maroon underline cursor-pointer hover:text-gold font-bold transition-colors"
                            >
                              {c.instructor_name}
                            </span>
                          </span>
                          <span className="flex items-center gap-1.5"><Clock size={14} className="text-gold" /> Schedule: {c.time}</span>
                        </div>

                        <p className="font-garamond text-sm text-gray-700 leading-relaxed mb-6">
                          {c.description}
                        </p>
                      </div>

                      <div>
                        <button
                          onClick={() => openRegModal(c.id)}
                          disabled={loading}
                          className="w-full bg-gradient-to-r from-maroon to-maroon-md text-gold-pale font-cinzel font-bold text-xs uppercase tracking-widest py-3 hover:shadow-lg transition-all flex items-center justify-center gap-2 rounded-lg"
                        >
                          <BookOpen size={14} /> Pre-Register Interest
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB PANEL 3: SCHOLAR INSTRUCTORS */}
      {activeTab === 'instructors' && (
        <div className="space-y-8 animate-fade-in text-left">
          <div className="border-b border-gold/25 pb-2 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-maroon inline-block"></span>
            <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest">
              Verified Gurukulam Acharyas & Instructors
            </h4>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {getInstructorsList().slice(0, visibleCount).map(p => (
              <div key={p.id} className="bg-white/90 backdrop-blur-md border border-gold/10 rounded-2xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.05)] hover:shadow-[0_8px_30px_rgba(201,148,58,0.15)] transition-all duration-300 flex flex-col sm:flex-row gap-4 items-center sm:items-start relative overflow-hidden text-center sm:text-left">
                {/* Subtle top decoration */}
                <div className="absolute top-0 right-0 w-24 h-1 bg-gradient-to-l from-gold/30 to-transparent"></div>
                
                <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-gold/40 flex-shrink-0 bg-maroon flex items-center justify-center text-gold-pale shadow-inner mx-auto sm:mx-0">
                  {p.image ? (
                    <img src={p.image} alt={p.name || 'Instructor'} className="w-full h-full object-cover" loading="lazy" />
                  ) : (
                    <span className="font-cinzel text-xl font-bold uppercase tracking-wider">{p.name ? p.name.split(' ').filter((word: string) => word && !['Shri', 'Sri'].includes(word)).map((n: string) => n && n[0] ? n[0] : '').join('').slice(0, 2) : 'VA'}</span>
                  )}
                </div>
                
                <div className="flex-1 min-w-0 space-y-2 text-left w-full font-sans">
                  <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between flex-wrap gap-1">
                    <h3 className="font-cinzel text-md text-maroon-dk font-bold tracking-wide text-center sm:text-left">
                      {p.name || 'Vaidik Scholar'}
                    </h3>
                    <span className="flex items-center gap-0.5 text-xs font-bold text-yellow-600 bg-yellow-50 px-1.5 py-0.5 rounded border border-yellow-200">
                      <Star size={12} className="fill-yellow-500 text-yellow-500" /> {typeof p.rating === 'number' ? p.rating.toFixed(1) : '5.0'}
                    </span>
                  </div>

                  <div className="flex flex-wrap justify-center sm:justify-start gap-x-3 gap-y-1 text-[10px] text-gray-500 font-cinzel">
                    <span className="flex items-center gap-1"><MapPin size={11} className="text-gold" /> {p.location} Hub</span>
                    <span className="flex items-center gap-1"><Award size={11} className="text-gold" /> {p.bookings_count} Classes</span>
                  </div>

                  <p className="text-xs text-gray-700 italic font-garamond line-clamp-2 text-center sm:text-left">
                    Specialized: {p.specialization}
                  </p>

                  <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2 pt-2 border-t border-gold/10 w-full">
                    <button
                      onClick={() => navigate(`/acharya/${p.id}?from=gurukulam`)}
                      className="border border-maroon hover:bg-maroon/10 text-maroon font-cinzel font-bold text-[10px] uppercase tracking-wider px-3 py-1.5 rounded transition-colors shadow-sm"
                    >
                      View Bio & Credentials 🕉️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {getInstructorsList().length > visibleCount && (
            <div className="flex justify-center pt-6">
              <button
                type="button"
                onClick={() => setVisibleCount(prev => prev + 6)}
                className="px-6 py-2.5 border border-gold hover:bg-gold/15 text-maroon font-cinzel font-bold text-xs uppercase tracking-wider rounded-xl transition-all duration-300 shadow-md flex items-center gap-2"
              >
                Show More Instructors <Plus size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB PANEL 2: INTERACTIVE KIDS DIGITAL BOOKS LIBRARY */}
      {activeTab === 'kids-books' && (
        <div className="space-y-8 animate-fade-in text-left">
          
          {/* Main Book Library Grid */}
          {!selectedBook ? (
            <div className="space-y-6">
              <div className="text-center max-w-xl mx-auto">
                <span className="bg-gold/15 text-maroon text-[9px] px-2.5 py-1 rounded border border-gold/30 font-cinzel uppercase tracking-widest font-bold inline-block mb-2">
                  ✦ Aiming at Young Generations
                </span>
                <h2 className="font-cinzel text-xl md:text-2xl text-maroon font-bold uppercase tracking-wider">
                  Interactive Shloka & Story Books
                </h2>
                <p className="font-garamond text-sm text-gray-500 italic mt-1 leading-relaxed">
                  Open a sacred digital book below. Let your kids turn illustrated pages, read simple moral stories, and listen to correct Sanskrit shloka recitations!
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4">
                {Object.entries(kidsBooks).map(([key, book]) => (
                  <div 
                    key={key}
                    onClick={() => { setSelectedBook(key); setCurrentPage(0); playPageTurnSound(); }}
                    className="bg-white border-2 border-gold/15 hover:border-gold/50 rounded-3xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 flex flex-col justify-between cursor-pointer transform hover:-translate-y-1.5"
                  >
                    <div>
                      <div className="h-44 overflow-hidden relative">
                        <img 
                          src={book.pages[0].image} 
                          alt={book.title} 
                          className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-500" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                        <div className="absolute bottom-4 left-4 text-cream font-cinzel font-bold text-xs uppercase tracking-widest">
                          Interactive Kids Book
                        </div>
                      </div>
                      <div className="p-6 space-y-2">
                        <h3 className="font-cinzel text-md text-maroon-dk font-bold uppercase tracking-wide">{book.title}</h3>
                        <p className="font-garamond text-xs text-gray-500 leading-relaxed italic">{book.subtitle}</p>
                      </div>
                    </div>
                    <div className="p-6 pt-0 border-t border-gold/5 mt-4 bg-gold-pale/5 flex justify-between items-center">
                      <span className="font-cinzel text-[10px] text-maroon font-bold uppercase tracking-wider">Start Reading Book →</span>
                      <span className="bg-gold/10 text-gold-pale text-[9px] px-2 py-0.5 rounded font-mono font-bold uppercase">{book.pages.length} Pages</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto bg-[#2F1A0A] border-4 border-[#1F0A00] rounded-3xl p-4 md:p-8 shadow-2xl relative">
              <div className="absolute top-4 right-4 z-30">
                <button
                  onClick={() => setSelectedBook(null)}
                  className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[10px] uppercase tracking-widest px-4 py-2 rounded shadow border border-gold/30 active:scale-95"
                >
                  ← Close Book
                </button>
              </div>

              {/* ✦ HIGH-FIDELITY OPEN DOUBLE-PAGE MANUSCRIPT PLAYER ✦ */}
              {(() => {
                const book = kidsBooks[selectedBook];
                const page = book.pages[currentPage];
                return (
                  <div className="relative text-left mt-8">
                    
                    {/* Realistic Open Book Spine & stacked pages border shadow */}
                    <div 
                      className={`bg-[#FCFBF8] border-2 border-gold/45 rounded-2xl relative shadow-[-6px_6px_25px_rgba(0,0,0,0.35),6px_6px_25px_rgba(0,0,0,0.35),-12px_12px_0_#FFF,12px_12px_0_#FFF,-18px_18px_0_#FAF7F0,18px_18px_0_#FAF7F0] p-6 md:p-10 min-h-[500px] flex flex-col md:flex-row gap-8 md:gap-12 relative overflow-hidden transition-all duration-300 ${
                        isFlipping ? 'opacity-40 [transform:rotateY(-15deg)_scale(0.99)] duration-200' : 'opacity-100 [transform:rotateY(0deg)_scale(1)] duration-300'
                      }`}
                      style={{ transformStyle: 'preserve-3d', perspective: '1000px' }}
                    >
                      {/* Central Spine Binding Gutter Gradient Shadow */}
                      <div className="hidden md:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-8 bg-gradient-to-r from-black/20 via-black/5 to-black/20 z-20 pointer-events-none border-x border-dashed border-gold/10"></div>
                      
                      {/* Left Page Corner Filigrees */}
                      <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-gold/30 pointer-events-none"></div>
                      <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-gold/30 pointer-events-none"></div>
                      
                      {/* Right Page Corner Filigrees */}
                      <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-gold/30 pointer-events-none"></div>
                      <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-gold/30 pointer-events-none"></div>

                      {/* LEFT PAGE: Illustrated story narrative */}
                      <div className="flex-1 space-y-6 md:pr-6 relative z-10 flex flex-col justify-between">
                        <div className="space-y-4">
                          <span className="bg-gold/15 text-maroon text-[9px] px-2.5 py-1 rounded border border-gold/35 font-cinzel uppercase tracking-widest font-extrabold inline-block">
                            📖 {page.heading.split(':')[0]}
                          </span>
                          
                          {/* 4K High-Fidelity visual slot */}
                          <div className="w-full aspect-[16/10] rounded-xl overflow-hidden border-2 border-gold/45 shadow-md relative group">
                            <div className="absolute inset-0 bg-gradient-to-t from-black/35 to-transparent z-10 pointer-events-none"></div>
                            <img 
                              src={page.image} 
                              alt={page.heading} 
                              className="w-full h-full object-cover transform scale-100 group-hover:scale-103 transition-transform duration-700 ease-out" 
                            />
                          </div>

                          <h3 className="font-cinzel text-md md:text-lg text-maroon-dk font-bold tracking-wide uppercase leading-tight border-b border-gold/15 pb-2">
                            {page.heading.split(':')[1]?.trim() || page.heading}
                          </h3>

                          <p className="font-garamond text-base md:text-[17px] text-gray-700 leading-relaxed italic pr-2">
                            "{page.story}"
                          </p>
                        </div>
                        
                        <div className="text-[9px] text-gray-400 font-sans tracking-wide uppercase pt-4 border-t border-gold/10">
                          🌿 gurupadukam.com Child Pedagogy Sourcing
                        </div>
                      </div>

                      {/* RIGHT PAGE: Consecrated Sanskrit Shlokas & reciter */}
                      <div className="flex-1 space-y-6 md:pl-6 relative z-10 flex flex-col justify-between border-t border-dashed border-gold/20 md:border-t-0 pt-6 md:pt-0">
                        <div className="space-y-6">
                          <span className="bg-maroon/10 text-maroon text-[9px] px-2.5 py-1 rounded border border-gold/35 font-cinzel uppercase tracking-widest font-extrabold inline-block">
                            ✦ Consecrated Shloka Recitation
                          </span>

                          {/* Traditional Manuscript paper layout */}
                          <div className="bg-[#FAF6ED] border-2 border-gold/25 p-5 md:p-6 rounded-2xl shadow-inner space-y-4 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-24 h-24 bg-gold/5 rounded-full pointer-events-none"></div>
                            
                            <div className="space-y-3 pt-2">
                              <p className="font-telugu text-md md:text-xl text-maroon font-bold leading-loose text-center drop-shadow-xs">
                                {page.shloka}
                              </p>
                              <div className="w-16 h-0.5 bg-gold/40 mx-auto"></div>
                              <p className="font-sans text-[11px] md:text-xs text-gray-600 font-medium text-center leading-relaxed max-w-sm mx-auto">
                                {page.shlokaEn}
                              </p>
                            </div>
                          </div>

                          <p className="font-garamond text-xs md:text-sm text-gray-500 leading-relaxed italic text-center px-4">
                            Recite each line slowly with devotion. Click below to hear the correct Vedic chanting pronunciation with temple bell resonance.
                          </p>
                        </div>

                        {/* Recitation play controls */}
                        <div className="flex flex-col items-center gap-3">
                          <button
                            onClick={() => playShlokaVocal(page.shloka)}
                            className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk hover:shadow-[0_0_20px_rgba(201,148,58,0.5)] transition-all font-cinzel font-bold text-xs uppercase px-8 py-3.5 rounded-full flex items-center justify-center gap-2 active:scale-95 shadow-md"
                          >
                            <Volume2 size={16} className={isPlayingAudio ? 'animate-bounce' : ''} />
                            {isPlayingAudio ? 'Reciting Sanskrit Chanting...' : 'Listen Sanskrit Chanting'}
                          </button>
                          
                          <span className="text-[10px] text-gray-400 font-cinzel uppercase tracking-widest">
                            {isPlayingAudio ? '✦ Chanting Recitation active ✦' : '✦ Click to listen ✦'}
                          </span>
                        </div>
                      </div>

                    </div>

                    {/* Book Page Turner Controls */}
                    <div className="flex justify-between items-center border-t border-gold/25 pt-6 mt-8">
                      <button
                        disabled={currentPage === 0 || isFlipping}
                        onClick={() => triggerPageTurn(currentPage - 1)}
                        className="bg-white hover:bg-gold/5 text-maroon border border-gold/30 disabled:opacity-30 disabled:pointer-events-none font-cinzel font-bold text-[10px] uppercase tracking-widest px-5 py-3 rounded shadow-sm transition-all"
                      >
                        ← Back Page
                      </button>
                      
                      <span className="font-cinzel text-xs text-gray-500 font-bold">
                        Page {currentPage + 1} of {book.pages.length}
                      </span>

                      {currentPage < book.pages.length - 1 ? (
                        <button
                          onClick={() => { setCurrentPage(prev => prev + 1); playPageTurnSound(); }}
                          className="bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[10px] uppercase tracking-widest px-4 py-2.5 rounded transition-all shadow-md"
                        >
                          Next Page →
                        </button>
                      ) : (
                        <button
                          onClick={() => { setSelectedBook(null); playPageTurnSound(); }}
                          className="bg-gradient-to-r from-gold to-gold-lt text-maroon-dk font-cinzel font-bold text-[10px] uppercase tracking-widest px-4 py-2.5 rounded hover:shadow-lg transition-all animate-pulse"
                        >
                          Finish Book! ✦
                        </button>
                      )}
                    </div>

                  </div>
                );
              })()}
            </div>
          )}
        </div>
      )}

      {/* ✦ HIGH-FIDELITY GURUKULAM REGISTRATION MODAL ✦ */}
      {showRegModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-cream border-2 border-gold rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl relative transform scale-100 transition-all duration-300">
            {/* Modal Corner Filigrees */}
            <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-gold/30 pointer-events-none"></div>
            <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-gold/30 pointer-events-none"></div>
            <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-gold/30 pointer-events-none"></div>
            <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-gold/30 pointer-events-none"></div>

            <div className="p-6 md:p-8 space-y-6">
              <div className="text-center relative">
                <span className="bg-gold/15 text-maroon text-[9px] px-2.5 py-1 rounded border border-gold/30 font-cinzel uppercase tracking-widest font-bold inline-block mb-2">
                  ✦ Pre-Register Interest ✦
                </span>
                <h3 className="font-cinzel text-xl md:text-2xl text-maroon font-bold uppercase tracking-wider">
                  Vedic Cohort Registration
                </h3>
                <p className="font-garamond text-xs text-gray-500 italic mt-1">
                  Complete the coordinates below to secure your child's Vedic study seat.
                </p>
                <button
                  onClick={() => setShowRegModal(false)}
                  className="absolute top-0 right-0 text-gray-400 hover:text-maroon text-lg font-bold p-1"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={submitRegistration} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-cinzel uppercase tracking-wider text-maroon font-bold">
                    Student Full Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter student's full name"
                    value={regStudentName}
                    onChange={(e) => setRegStudentName(e.target.value)}
                    className="w-full bg-white border border-gold/45 rounded-xl px-4 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon font-garamond"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-cinzel uppercase tracking-wider text-maroon font-bold">
                      Student Age
                    </label>
                    <input
                      type="number"
                      required
                      min="4"
                      max="100"
                      placeholder="e.g. 12"
                      value={regStudentAge}
                      onChange={(e) => setRegStudentAge(e.target.value)}
                      className="w-full bg-white border border-gold/45 rounded-xl px-4 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon font-garamond"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-cinzel uppercase tracking-wider text-maroon font-bold">
                      Parent Contact Phone
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +91 98765 43210"
                      value={regParentPhone}
                      onChange={(e) => setRegParentPhone(e.target.value)}
                      className="w-full bg-white border border-gold/45 rounded-xl px-4 py-2 text-sm text-gray-800 placeholder-gray-400 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon font-garamond"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-cinzel uppercase tracking-wider text-maroon font-bold">
                    Prior Chanting / Vedic Experience
                  </label>
                  <select
                    value={regExperience}
                    onChange={(e) => setRegExperience(e.target.value)}
                    required
                    className="w-full bg-white border border-gold/45 rounded-xl px-4 py-2 text-sm text-gray-800 focus:outline-none focus:border-maroon focus:ring-1 focus:ring-maroon font-garamond"
                  >
                    <option value="">-- Choose Experience Level --</option>
                    <option value="None / Absolute Beginner">None / Absolute Beginner (No prior chanting background)</option>
                    <option value="Basic (Knows small shlokas)">Basic (Knows small prayers or basic shlokas)</option>
                    <option value="Intermediate (Familiar with Sanskrit sound rules)">Intermediate (Familiar with Sanskrit sounds or sandhi rules)</option>
                    <option value="Advanced (Can recite large suktams)">Advanced (Can recite large suktams, Stotrams or Vedic chapters)</option>
                  </select>
                </div>

                <div className="pt-4 flex gap-4">
                  <button
                    type="button"
                    onClick={() => setShowRegModal(false)}
                    className="flex-1 bg-white hover:bg-gray-50 text-gray-700 border border-gold/40 font-cinzel font-bold text-xs uppercase tracking-widest py-3 rounded-xl transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-gradient-to-r from-maroon to-maroon-md text-gold-pale hover:shadow-lg transition-all font-cinzel font-bold text-xs uppercase tracking-widest py-3 rounded-xl"
                  >
                    {loading ? 'Submitting...' : 'Register Devotee ✦'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}


    </div>
  );
};
