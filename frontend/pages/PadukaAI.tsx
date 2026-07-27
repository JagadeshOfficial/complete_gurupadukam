import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, MessageSquare, Send, ArrowRight, CheckCircle2, Calendar as CalendarIcon, PhoneCall, PhoneOff, ShieldCheck, HeartHandshake } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../translations';

export const PadukaAI: React.FC = () => {
  const { language, setLanguage, user, aiMessages, setAiMessages } = useAppContext();
  const navigate = useNavigate();
  const isPurohit = user?.role === 'purohit';

  const [aiInput, setAiInput] = useState('');
  const [aiTyping, setAiTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Call simulator state
  const [showCallModal, setShowCallModal] = useState(false);
  const [callState, setCallState] = useState<'incoming' | 'connected' | 'ended'>('incoming');
  const [activeCallRole, setActiveCallRole] = useState<'devotee' | 'purohit'>('devotee');

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiMessages, aiTyping]);

  const handleOptionClick = (option: string) => {
    const userMsg = { sender: 'user' as const, text: option };
    setAiMessages(prev => [...prev, userMsg]);
    setAiTyping(true);

    setTimeout(() => {
      let botResponse = '';
      let action: any = undefined;

      const matchedLang = LANGUAGE_OPTIONS.find(l => option.includes(l.label) || option.includes(l.nativeName));
      
      if (matchedLang) {
        setLanguage(matchedLang.code);
        botResponse = matchedLang.code === 'te' 
          ? 'నమస్కారం భక్తులారా! శ్రీ గురుపాదుకమ్‌కి స్వాగతం. నేను మీ పాదుక AI సహాయకుడిని. ఈరోజు నేను మీకు ఏ విధంగా సేవ చేయగలను?\n\n(భక్తులారా: నిశ్చింతగా ఉండండి, మీకు కావలసినవన్నీ గురుపాదుకం మీ చేతివేళ్ల వద్దకు అందిస్తుంది!)'
          : `Namaskaram & Hari Om Devotee! Language set to ${matchedLang.label}. How may I serve your sacred ritual today?`;
      } 
      else if (option.includes('Find a Purohit') || option.includes('Plan Sacred Event')) {
        botResponse = language === 'te' 
          ? 'నమస్కారం! మీరు ఏ పూజ లేదా దైవిక కార్యాన్ని నిర్వహించాలనుకుంటున్నారు? దయచేసి ఒక కేటగిరీని ఎంచుకోండి:'
          : 'Namaskaram! Which sacred ceremony are you planning to perform? Please select a ritual category:';
        action = { type: 'show_rituals', payload: {} };
      } 
      else if (['Rudrabhishekam', 'Satyanarayana Swamy Vratam', 'Namakaranam', 'Marriage (Pelli)', 'Aparam (Last Rites)', 'Other Custom Pooja'].includes(option)) {
        const isAparam = option.includes('Aparam') || option.includes('Last Rites');
        if (isAparam) {
          botResponse = language === 'te'
            ? `🕊️ **అపర కర్మ ప్రాధాన్యత సేవ (${option})**:\nమా హృదయపూర్వక సానుభూతి. మీ కుటుంబానికి అత్యంత పవిత్రత మరియు మర్యాదతో అపర కర్మ పండితులను సమకూరుస్తాము.`
            : `🕊️ **Compassionate Care for ${option}**:\nOur deepest condolences. We handle last rites with absolute dignity and quiet care. Verified Smarta Aparam Acharyas are available immediately.`;
        } else {
          botResponse = language === 'te'
            ? `🕉️ **${option} కోసం సిఫార్సు చేయబడిన ఆచార్యులు**:\n\n` +
              `• శ్రీ వేద నారాయణ శాస్త్రి (4.9 ★) - దక్షణ: బుకింగ్ కార్డ్‌లో పండితులు నమోదు చేస్తారు\n` +
              `• ప్లాట్‌ఫారమ్ కన్వీనియెన్స్ రుసుము: ₹29 + జిఎస్‌టి (మొత్తం ₹34.22)\n\n` +
              `మీ పూజకు కావలసిన సామాగ్రి, పూలు మరియు మంగళ వాయిద్యాల బాధ్యతను కూడా మేము నిర్వహించాలా?`
            : `🕉️ **Acharya Recommendation for ${option}**:\n\n` +
              `• Pt. Veda Narayana Sastri (4.9 ★) - Spec: ${option} - Dakshina: Specified by Acharya on Pass\n` +
              `• Platform Convenience Fee: ₹29 + GST (₹34.22)\n\n` +
              `Would you like our support to arrange all other requirements (Samagri, Florist, Nadaswaram) for your ritual?`;
        }
        action = { type: 'ask_support_flow', payload: { specialty: option } };
      }
      else if (option === 'Yes, arrange complete ritual') {
        const srNumber = `SR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        botResponse = language === 'te'
          ? `✨ **ఆటోమేటెడ్ సర్వీస్ రిక్వెస్ట్ సృష్టించబడింది**: **${srNumber}**\n\n(భక్తులారా: నిశ్చింతగా ఉండండి, గురుపాదుకం అన్ని ఏర్పాట్లను మీ ముందుకు తీసుకువస్తుంది!)\n\nక్రింది ఫ్లో చార్ట్‌లో ఏదైనా యూనిట్‌పై క్లిక్ చేయండి:`
          : `✨ **Automated Service Request Created**: **${srNumber}**\n\n(Stay tension-free, GuruPadukam gets all required arrangements right to your fingertips!)\n\nClick any unit in the flow diagram below:`;
        action = { type: 'render_flowchart', payload: { srId: srNumber } };
      }
      else if (option === 'No, just book Acharya') {
        botResponse = language === 'te' ? 'సరే! ఆచార్యుల ప్రొఫైల్ ద్వారా నేరుగా స్లాట్ బుక్ చేసుకోండి.' : 'Understood! Click below to book the Acharya directly.';
        action = { type: 'link_purohit_directory', payload: { specialty: 'Satyanarayana Swamy Vratam' } };
      }
      else if (option.includes('Manage Calendar')) {
        botResponse = language === 'te'
          ? '📅 **రక్షిత క్యాలెండర్ నిర్వహణ**:\nమీ రాబోయే శ్రావణ పౌర్ణమి సత్యనారాయణ వ్రతం (తేదీ: 15 ఆగస్టు 2026, సమయం: ఉదయం 07:30) మీ క్యాలెండర్‌కు జోడించబడింది.'
          : '📅 **Ritual Calendar & Synchronization**:\nYour upcoming Satyanarayana Swamy Vratam (Date: 15 Aug 2026, Muhurtham: 07:30 AM) is synced to your device calendar.';
        action = { type: 'add_to_calendar', payload: { puja: 'Satyanarayana Swamy Vratam', date: '2026-08-15', time: '07:30 AM' } };
      }
      else if (option.includes('Ask Shastra Query')) {
        botResponse = language === 'te'
          ? 'నమస్కారం! వేద శ్లోకాలు, ఆగమాలు, పంచాంగం లేదా పూజా విధిపై మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి.'
          : 'Namaskaram! Please type your question about Agamas, sacred times (Panchangam), or ritual methods, and I will search the scriptures.';
      }
      else {
        botResponse = language === 'te' 
          ? 'నమస్కారం భక్తులారా! మీ సమాచారం నమోదు చేయబడింది. సహాయం కోసం క్రింది ఎంపికలను ఎంచుకోండి:'
          : 'Namaskaram Devotee! I have registered your input. Select from the actions below:';
      }

      setAiMessages(prev => [...prev, { sender: 'bot' as const, text: botResponse, action }]);
      setAiTyping(false);
    }, 1200);
  };

  const handleSendAiMsg = async () => {
    if (!aiInput.trim()) return;
    const userQuery = aiInput;
    const userMsg = { sender: 'user' as const, text: userQuery };
    setAiMessages(prev => [...prev, userMsg]);
    setAiInput('');
    setAiTyping(true);

    try {
      const formattedHistory = aiMessages.slice(-6).map(msg => `${msg.sender === 'user' ? 'Devotee' : 'Paduka AI Guru'}: ${msg.text}`).join('\n');
      
      const systemInstruction = `You are "Paduka AI Guru", a Vedic spiritual guide and assistant on the Gurupadukam platform.
Your tone is respectful, devotional, wise, and warm. Use spiritual greetings like "Hari Om!" or "Namaskaram Devotee!".
You possess deep knowledge of Vedic scriptures, Agamas, Hindu rituals (such as Satyanarayana Swamy Vratam, Rudrabhishekam, Namakaranam, Marriage/Pelli, Aparam/Last Rites), and auspicious Muhurtham calculations.

Crucial instructions:
1. Keep your responses structured, clear, and relatively concise.
2. If the user asks about booking a priest, recommend booking Pt. Veda Narayana Sastri (4.9 ★) or visiting our Vaidika Purohita Peetham.
3. If they ask about puja materials, recommend purchasing 100% pure organic samagri, fresh garlands, and booking catering or Nadaswaram on the Gurupadukam Marketplace.
4. You can trigger UI actions by appending special tags at the very end of your response text (do not show them in the main readable paragraph, just append them on a new line).
Choose at most one action tag:
- If the user wants to book an Acharya/priest, append: [ACTION: link_purohit_directory]
- If the user wants to see categories of rituals, append: [ACTION: show_rituals]
- If the user wants a complete ritual setup (including flowers, samagri, music, priest), append: [ACTION: render_flowchart]
- If the user wants to schedule or add an event to their calendar, append: [ACTION: add_to_calendar]

Current conversation history:
${formattedHistory}
Devotee: ${userQuery}
Paduka AI Guru:`;

      const response = await fetch('https://aiplatform.googleapis.com/v1/publishers/google/models/gemini-1.5-flash:generateContent', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: systemInstruction }]
            }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`AI API status: ${response.status}`);
      }

      const data = await response.json();
      let botResponse = data.candidates?.[0]?.content?.parts?.[0]?.text || '';
      let action: any = undefined;

      if (botResponse.includes('[ACTION: link_purohit_directory]')) {
        botResponse = botResponse.replace('[ACTION: link_purohit_directory]', '').trim();
        action = { type: 'link_purohit_directory', payload: { specialty: 'Satyanarayana Swamy Vratam' } };
      } else if (botResponse.includes('[ACTION: show_rituals]')) {
        botResponse = botResponse.replace('[ACTION: show_rituals]', '').trim();
        action = { type: 'show_rituals', payload: {} };
      } else if (botResponse.includes('[ACTION: render_flowchart]')) {
        botResponse = botResponse.replace('[ACTION: render_flowchart]', '').trim();
        const srNumber = `SR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        action = { type: 'render_flowchart', payload: { srId: srNumber } };
      } else if (botResponse.includes('[ACTION: add_to_calendar]')) {
        botResponse = botResponse.replace('[ACTION: add_to_calendar]', '').trim();
        action = { type: 'add_to_calendar', payload: { puja: 'Satyanarayana Swamy Vratam', date: '2026-08-15', time: '07:30 AM' } };
      }

      setAiMessages(prev => [...prev, { sender: 'bot' as const, text: botResponse, action }]);
      setAiTyping(false);
    } catch (err) {
      console.warn('API call failed, falling back to static response:', err);
      // Fallback
      setTimeout(() => {
        let botResponse = language === 'te'
          ? "నమస్కారం భక్తులారా! వేద శాస్త్రాల ప్రకారం మీ ప్రశ్నను విశ్లేషించాను."
          : "Namaskaram Devotee! I have compiled your query against the sacred Agamas.";
        let action: any = undefined;

        const lower = userQuery.toLowerCase();
        if (lower.includes('health') || lower.includes('well')) {
          botResponse = "Namaskaram! For physical and spiritual health, we recommend performing 'Sri Rudrabhishekam' or 'Maha Mrityunjaya Homam'.";
          action = { type: 'link_purohit_directory', payload: { specialty: 'Rudrabhishekam' } };
        } else if (lower.includes('book') || lower.includes('priest') || lower.includes('purohit') || lower.includes('find')) {
          botResponse = "Namaskaram! Choose a ritual category below to filter our verified directory:";
          action = { type: 'show_rituals', payload: {} };
        } else {
          botResponse = language === 'te'
            ? "నమస్కారం! మీ ప్రశ్నను సమీక్షిస్తున్నాను. క్రింది ఎంపికలలో ఒకదాన్ని ఎంచుకోండి:"
            : "Namaskaram! I am analyzing your query. For personalized bookings or marketplace details, use these quick options:";
        }

        setAiMessages(prev => [...prev, { sender: 'bot' as const, text: botResponse, action }]);
        setAiTyping(false);
      }, 1000);
    }
  };

  const triggerCallSimulator = (role: 'devotee' | 'purohit') => {
    setActiveCallRole(role);
    setShowCallModal(true);
    setCallState('incoming');
  };

  const handleAcceptCall = () => {
    setCallState('connected');

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      let text = '';
      if (activeCallRole === 'devotee') {
        text = `Namaskaram Devotee! Pandit Veda Narayana Sastri calling. I have started from Hyderabad Peetham and am reaching your venue by seven fifteen AM. Stay tension free, GuruPadukam gets all required arrangements right at your fingertips!`;
      } else {
        text = `Namaskaram Acharya Swami! Devotee Sri Anjaneyulu calling for tomorrow's Satyanarayana Vratam at seven thirty AM. Could you confirm your estimated arrival time? Stay focused on sacred mantra recitation, GuruPadukam brings verified bookings to your desk!`;
      }

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleEndCall = () => {
    window.speechSynthesis.cancel();
    setCallState('ended');
    setShowCallModal(false);
    
    const actionText = activeCallRole === 'devotee'
      ? 'Devotee confirmed attendance via Acharya pre-ritual call simulator.'
      : 'Acharya confirmed arrival schedule via Devotee pre-ritual call simulator.';

    setAiMessages(prev => [...prev, {
      sender: 'bot',
      text: `📞 **Call Simulator Completed**: ${actionText}`
    }]);
  };

  return (
    <div className="max-w-4xl mx-auto py-12 px-4 animate-fade-in bg-[#FAF4EE] font-sans text-left pt-28">
      
      {/* Page Header */}
      <div className="text-center mb-8">
        <MessageSquare className="mx-auto text-[#C9943A] w-14 h-14 mb-2" />
        <h1 className="font-cinzel text-3xl md:text-4xl text-[#5C0A20] font-bold tracking-wider uppercase">
          Paduka AI Sacred Assistant
        </h1>
        <p className="font-telugu text-[#C9943A] text-base mt-1 font-bold">
          {language === 'te' ? 'వైదిక కృత్రిమ మేధస్సు సలహాదారు (తెలుగు)' : 'Vedic Intelligence & Role-Based Pre-Ritual Call Engine'}
        </p>
        <p className="font-garamond text-sm text-[#1F1815]/70 max-w-2xl mx-auto italic mt-2 leading-relaxed">
          Ask questions regarding Agamas, manage your ritual calendar, or simulate automated pre-ritual reminder calls.
        </p>
        <div className="w-20 h-0.5 bg-[#C9943A]/40 mx-auto mt-4"></div>
      </div>

      {/* Call Simulator Quick Trigger Bar */}
      <div className="bg-white border border-[#E8DCC4] rounded-2xl p-4 mb-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="text-xs">
          <span className="font-cinzel font-bold text-[#5C0A20] block uppercase">Pre-Ritual Role Call Simulator:</span>
          <span className="text-[#1F1815]/70">Simulate Indian voice reminder calls for Devotee & Acharya.</span>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => triggerCallSimulator('devotee')}
            className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] text-xs font-cinzel font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
          >
            <PhoneCall size={14} /> Call Devotee (Purohit Calling)
          </button>
          <button
            onClick={() => triggerCallSimulator('purohit')}
            className="bg-emerald-700 hover:bg-emerald-600 text-white text-xs font-cinzel font-bold px-4 py-2 rounded-xl flex items-center gap-1.5 shadow cursor-pointer"
          >
            <PhoneCall size={14} /> Call Acharya (Devotee Calling)
          </button>
        </div>
      </div>

      <div className="bg-white border-2 border-[#C9943A] rounded-3xl p-6 md:p-8 shadow-xl text-[#1F1815]">
        
        <div className="border-b border-[#E8DCC4] pb-4 mb-6 text-center space-y-1">
          <Sparkles className="mx-auto text-[#C9943A] w-7 h-7 animate-pulse" />
          <h2 className="font-cinzel text-base text-[#5C0A20] font-bold uppercase tracking-wider">Paduka AI Guru Assistant</h2>
          <p className="text-[10px] text-[#1F1815]/60 font-cinzel uppercase tracking-widest">Shastra & Ritual Knowledge-base</p>
        </div>

        {/* Chat message thread container */}
        <div className="bg-[#FAF6F0] border border-[#E8DCC4] rounded-2xl p-4 h-[440px] overflow-y-auto mb-4 space-y-4 shadow-inner scrollbar-thin scrollbar-thumb-[#C9943A]/30">
          {aiMessages.map((msg, index) => (
            <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
              <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                msg.sender === 'user' 
                  ? 'bg-[#C9943A] text-[#380311] font-semibold rounded-br-none shadow-md' 
                  : 'bg-white border border-[#E8DCC4] text-[#1F1815] rounded-bl-none shadow-md'
              }`}>
                <span className="font-cinzel font-bold text-[8px] uppercase tracking-wider block mb-1 opacity-75">
                  {msg.sender === 'user' ? 'You' : 'Paduka AI Guru'}
                </span>
                <p className="whitespace-pre-line font-sans">{msg.text}</p>

                {/* Actions */}
                {msg.action && (
                  <div className="mt-3 space-y-2">
                    
                    {msg.action.type === 'render_flowchart' && (
                      <div className="flex flex-col gap-2 pt-2">
                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
                          <button onClick={() => navigate('/vaidika-purohita-peetham')} className="flex-1 bg-[#5C0A20] text-[#E8C27A] border border-[#C9943A]/40 rounded-xl p-2.5 text-center text-[10px] font-cinzel font-bold hover:bg-[#7A1228]">1. Select Acharya</button>
                          <ArrowRight size={16} className="text-[#C9943A] self-center hidden sm:block" />
                          <button onClick={() => navigate('/marketplace')} className="flex-1 bg-white border border-[#C9943A]/40 text-[#5C0A20] rounded-xl p-2.5 text-center text-[10px] font-cinzel font-bold hover:bg-[#FAF6F0]">2. Sourced Store</button>
                          <ArrowRight size={16} className="text-[#C9943A] self-center hidden sm:block" />
                          <button onClick={() => navigate('/marketplace?cat=flowers')} className="flex-1 bg-white border border-[#C9943A]/40 text-[#5C0A20] rounded-xl p-2.5 text-center text-[10px] font-cinzel font-bold hover:bg-[#FAF6F0]">3. Floral Garland</button>
                          <ArrowRight size={16} className="text-[#C9943A] self-center hidden sm:block" />
                          <button onClick={() => navigate('/marketplace?cat=music')} className="flex-1 bg-white border border-[#C9943A]/40 text-[#5C0A20] rounded-xl p-2.5 text-center text-[10px] font-cinzel font-bold hover:bg-[#FAF6F0]">4. Nadaswaram</button>
                        </div>
                      </div>
                    )}

                    {msg.action.type === 'add_to_calendar' && (
                      <a
                        href={`data:text/calendar;charset=utf8,BEGIN:VCALENDAR%0AVERSION:2.0%0ABEGIN:VEVENT%0ASUMMARY:Satyanarayana Swamy Vratam (GuruPadukam)%0ADESCRIPTION:Vedic Ritual with Pt. Veda Narayana Sastri%0ALOCATION:Jubilee Hills, Hyderabad%0AEND:VEVENT%0AEND:VCALENDAR`}
                        download="GuruPadukam_Ritual.ics"
                        className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-[9px] uppercase py-2 rounded-lg text-center flex items-center justify-center gap-1.5 shadow"
                      >
                        <CalendarIcon size={12} /> Sync Event to Device Calendar (.ics)
                      </a>
                    )}

                    {msg.action.type === 'show_languages' && (
                      <div className="flex flex-wrap gap-1.5 justify-start">
                        {LANGUAGE_OPTIONS.map(lang => (
                          <button key={lang.code} onClick={() => handleOptionClick(`${lang.nativeName} (${lang.label})`)} className="bg-[#5C0A20] text-[#E8C27A] text-[10px] uppercase font-cinzel font-bold px-3 py-1.5 rounded-lg hover:bg-[#7A1228]">
                            {lang.nativeName}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.action.type === 'show_rituals' && (
                      <div className="flex flex-wrap gap-1.5 justify-start">
                        {['Rudrabhishekam', 'Satyanarayana Swamy Vratam', 'Namakaranam', 'Marriage (Pelli)', 'Aparam (Last Rites)', 'Other Custom Pooja'].map(rit => (
                          <button key={rit} onClick={() => handleOptionClick(rit)} className="bg-[#5C0A20] text-[#E8C27A] text-[9px] uppercase font-cinzel font-bold px-2.5 py-1.5 rounded-lg hover:bg-[#7A1228]">
                            {rit}
                          </button>
                        ))}
                      </div>
                    )}

                    {msg.action.type === 'ask_support_flow' && (
                      <div className="flex gap-2">
                        <button onClick={() => handleOptionClick('Yes, arrange complete ritual')} className="bg-[#C9943A] text-[#380311] font-cinzel font-bold text-[9px] uppercase px-3.5 py-2 rounded-lg hover:bg-[#E8C27A]">Yes, Arrange Complete Flow</button>
                        <button onClick={() => handleOptionClick('No, just book Acharya')} className="bg-white border border-[#C9943A]/40 text-[#5C0A20] font-cinzel font-bold text-[9px] uppercase px-3.5 py-2 rounded-lg hover:bg-[#FAF6F0]">No, Just Book Acharya</button>
                      </div>
                    )}

                    {msg.action.type === 'link_purohit_directory' && (
                      <button onClick={() => navigate(`/vaidika-purohita-peetham?specialty=${encodeURIComponent(msg.action?.payload.specialty)}`)} className="bg-[#C9943A] text-[#380311] font-cinzel font-bold text-[9px] uppercase px-4 py-2 rounded-lg hover:bg-[#E8C27A]">
                        Book Selected Acharya Now 🕉️
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}

          {aiTyping && (
            <div className="flex justify-start animate-pulse">
              <div className="bg-white border border-[#E8DCC4] text-[#5C0A20] rounded-2xl rounded-bl-none p-3 text-[10px] font-mono tracking-widest">
                Paduka AI is consulting agamas... ✦
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Action Prompt Chips Bar (Full Options) */}
        <div className="pb-3 flex gap-2 overflow-x-auto scrollbar-none whitespace-nowrap">
          {[
            '🔍 Find a Purohit',
            '🌸 Marketplace Details',
            '📅 Manage Calendar',
            '⚠️ Purohit Delayed / Not Arrived',
            '📖 Ask Shastra Query'
          ].map(chip => (
            <button
              key={chip}
              onClick={() => handleOptionClick(chip)}
              className="bg-[#FAF4EE] hover:bg-[#5C0A20] hover:text-[#E8C27A] border border-[#C9943A]/30 text-xs text-[#5C0A20] px-3 py-1.5 rounded-full font-cinzel font-bold tracking-wider transition-all"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="flex gap-2">
          <input
            type="text"
            placeholder={language === 'te' ? "ప్రశ్నను ఇక్కడ టైప్ చేయండి..." : "Ask Paduka AI about rituals, shastras, or purohits..."}
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendAiMsg();
            }}
            className="flex-1 bg-[#FAF4EE] border border-[#E8DCC4] focus:border-[#C9943A] rounded-xl px-4 py-3 text-xs text-[#1F1815] outline-none"
          />
          <button
            onClick={handleSendAiMsg}
            className="bg-[#5C0A20] hover:bg-[#7A1228] text-white font-cinzel font-bold text-xs px-6 py-3 rounded-xl transition-all cursor-pointer flex items-center gap-2"
          >
            <span>Send</span> <Send size={14} />
          </button>
        </div>

      </div>

      {/* --- Multilingual Automated Voice Call Simulator Modal --- */}
      {showCallModal && (
        <div className="fixed inset-0 z-[999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#1C0803] border-2 border-[#C9943A] rounded-3xl p-6 max-w-md w-full space-y-5 text-center shadow-2xl animate-fade-in text-[#FDF8EE]">
            <div className="w-16 h-16 rounded-full bg-[#5C0A20] border-2 border-[#C9943A] mx-auto flex items-center justify-center p-1 relative">
              <img
                src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIT_kjIEY8bJZh9BF-K8_goeeqqTFTGQJGNU3KRNie2g&s"
                alt="Logo"
                className="w-full h-full object-contain rounded-full"
              />
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-black animate-ping"></span>
            </div>

            <div>
              <h3 className="font-cinzel text-lg font-bold text-[#E8C27A]">
                PADUKA AI AUTOMATED REMINDER CALL
              </h3>
              <p className="text-xs text-[#FDF8EE]/70 font-mono">Incoming Voice Call • 12+ Languages Multilingual Engine</p>
            </div>

            {callState === 'incoming' && (
              <div className="space-y-4 pt-2">
                <p className="text-xs text-[#E8C27A] animate-pulse">🔔 Ringing... Press Answer to listen in your selected language ({language.toUpperCase()}).</p>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => {
                    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                    setShowCallModal(false);
                  }} className="flex-1 bg-red-800 hover:bg-red-700 text-white font-cinzel font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 cursor-pointer">
                    <PhoneOff size={16} /> Decline
                  </button>
                  <button onClick={() => {
                    setCallState('connected');
                    // 12-Language Multilingual SpeechSynthesis Trigger
                    if ('speechSynthesis' in window) {
                      window.speechSynthesis.cancel();
                      const reminderMap: Record<string, { text: string; langCode: string }> = {
                        te: { text: "హరి ఓం శ్రీ అంజనేయులు గారికి నమస్కారం! రేపు ఉదయం 07:30 గంటలకు పండిట్ వేద నారాయణ శాస్త్రి గారి ఆధ్వర్యంలో జరగబోయే శ్రీ సత్యనారాయణ స్వామి వ్రతం కోసం గురుపాదుకం ఆటోమేటెడ్ రిమైండర్ కాల్... నిశ్చింతగా ఉండండి, మీకు కావలసిన ఏర్పాట్లన్నీ గురుపాదుకం మీ చేతివేళ్ల వద్దకు అందిస్తుంది!", langCode: 'te-IN' },
                        hi: { text: "हरि ओम श्री आंजनेयुलु जी को नमस्कार! यह कल सुबह 07:30 बजे पंडित वेद नारायण शास्त्री जी के साथ आयोजित होने वाले आपके श्री सत्यनारायण स्वामी व्रत के लिए गुरुपादुकम स्वचालित रिमाइंडर कॉल है... निश्चिंत रहें, आपकी सभी पूजा आवश्यकताओं को गुरुपादुकम आपकी उंगलियों तक पहुंचाएगा!", langCode: 'hi-IN' },
                        ta: { text: "ஹரி ஓம் ஸ்ரீ ஆஞ்சநேயுலு அவர்களுக்கு வணக்கம்! நாளை காலை 07:30 மணிக்கு பண்டிட் வேத நாராயண சாஸ்திரி தலைமையில் நடைபெறவிருக்கும் ஸ்ரீ சத்யநாராயண சுவாமி விரதத்திற்கான குருபாதுகம் தானியங்கி நினைவூட்டல் அழைப்பு...", langCode: 'ta-IN' },
                        kn: { text: "ಹರಿ ಓಂ ಶ್ರೀ ಆಂಜನೇಯುಲು ಅವರಿಗೆ ನಮಸ್ಕಾರ! ನಾಳೆ ಬೆಳಿಗ್ಗೆ 07:30 ಕ್ಕೆ ಪಂಡಿತ್ ವೇದ ನಾರಾಯಣ ಶಾಸ್ತ್ರಿ ಅವರೊಂದಿಗೆ ನಡೆಯಲಿರುವ ಶ್ರೀ ಸತ್ಯನಾರಾಯಣ ಸ್ವಾಮಿ ವ್ರತಕ್ಕಾಗಿ ಗುರುಪಾದುಕಮ್ ಸ್ವಯಂಚಾಲಿತ ನೆನಪಿನ ಕರೆ...", langCode: 'kn-IN' },
                        ml: { text: "ഹരി ഓം ശ്രീ ആഞ്ജനേയലുവിന് നമസ്കാരം! നാളെ രാവിലെ 07:30 ന് പണ്ഡിറ്റ് വേദ നാരായണ ശാസ്ത്രിയുടെ നേതൃത്വത്തിൽ നടക്കുന്ന ശ്രീ സത്യനാരായണ സ്വാമി വ്രതത്തിനായുള്ള ഗുരുപാദുകം ഓട്ടോമേറ്റഡ് റിമൈൻഡർ കോൾ...", langCode: 'ml-IN' },
                        mr: { text: "हरी ओम श्री आंजनेयुलु यांना नमस्कार! उद्या सकाळी ०७:३० वाजता पंडित वेद नारायण शास्त्री यांच्यासोबत होणाऱ्या तुमच्या श्री सत्यनारायण स्वामी व्रतासाठी गुरुपादुकम स्वयंचलित रिमाइंडर कॉल...", langCode: 'mr-IN' },
                        gu: { text: "હરિ ઓમ શ્રી આંજનૈયુલુ ને નમસ્કાર! આવતીકાલે સવારે ૦૭:૩૦ વાગ્યે પંડિત વેદ નારાયણ શાસ્ત્રી સાથે આયોજિત તમારા શ્રી સત્યનારાયણ સ્વામી વ્રત માટે ગુરુપાદુકમ સ્વચાલિત રિમાઇન્ડર કોલ...", langCode: 'gu-IN' },
                        bn: { text: "হরি ওম শ্রী আঞ্জনেয়ুলু মহোদয়কে নমস্কার! আগামীকাল সকাল ০৭:৩০ টায় পন্ডিত বেদ নারায়ণ শাস্ত্রীর সাথে আপনার শ্রী সত্যনারায়ণ স্বামী ব্রতের গুরুপাদুকম স্বয়ংক্রিয় রিমাইন্ডার কল...", langCode: 'bn-IN' },
                        pa: { text: "ਹਰੀ ਓਮ ਸ਼੍ਰੀ ਆਂਜਨੇਯੁਲੂ ਜੀ ਨੂੰ ਨਮਸਕਾਰ! ਇਹ ਕੱਲ੍ਹ ਸਵੇਰੇ 07:30 ਵਜੇ ਪੰਡਿਤ ਵੇਦ ਨਾਰਾਇਣ ਸ਼ਾਸਤਰੀ ਜੀ ਨਾਲ ਤੁਹਾਡੇ ਸ਼੍ਰੀ ਸਤਿਆਨਾਰਾਇਣ ਸਵਾਮੀ ਵਰਤ ਲਈ ਗੁਰੂਪਾਦੁਕਮ ਆਟੋਮੇਟਿਡ ਰੀਮਾਈਂਡਰ ਕਾਲ ਹੈ...", langCode: 'pa-IN' },
                        or: { text: "ହରି ଓମ୍ ଶ୍ରୀ ଆଞ୍ଜନେୟୁଲୁଙ୍କୁ ନମସ୍କାର! ଆସନ୍ତାକାଲି ସକାଳ ୦୭:୩୦ ରେ ପଣ୍ଡିତ ବେଦ ନାରାୟଣ ଶାସ୍ତ୍ରୀଙ୍କ ସହ ଆୟୋଜିତ ଆପଣଙ୍କ ଶ୍ରୀ ସତ୍ୟନାରାୟଣ ସ୍ୱାମୀ ବ୍ରତ ପାଇଁ ଗୁରୁପାଦୁକମ ସ୍ୱୟଂଚାଳିତ ରିମାଇଣ୍ଡର କଲ...", langCode: 'or-IN' },
                        sa: { text: "हरि ओम् श्री आञ्जनेयुलु वर्याय नमः! श्वः प्रातः ०७:३० वादने पंडित वेद नारायण शास्त्रिणा सह आयोज्यमानस्य श्री सत्यनारायण स्वामि व्रतस्य कृते गुरुपादुकम् स्वयंचलितं स्मरणं...", langCode: 'hi-IN' },
                        en: { text: "Hari Om Sri Anjaneyulu! This is your automated Paduka AI reminder call for your upcoming Satyanarayana Swamy Vratam scheduled with Pt. Veda Narayana Sastri tomorrow at 07:30 AM... Stay tension-free, GuruPadukam gets all required arrangements right to your fingertips!", langCode: 'en-IN' }
                      };
                      const curr = reminderMap[language] || reminderMap['en'];
                      const utterance = new SpeechSynthesisUtterance(curr.text);
                      utterance.lang = curr.langCode;
                      utterance.rate = 0.95;
                      window.speechSynthesis.speak(utterance);
                    }
                  }} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-cinzel font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 shadow-lg cursor-pointer">
                    <PhoneCall size={16} /> 🔊 Answer & Listen Out Loud
                  </button>
                </div>
              </div>
            )}

            {callState === 'connected' && (
              <div className="space-y-4 pt-2">
                <div className="bg-black/80 border border-[#C9943A]/40 p-4 rounded-2xl text-left text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-cinzel font-bold text-[#E8C27A] text-[10px] uppercase block">
                      🎙️ VOICE SYNTHESIS ACTIVE ({language.toUpperCase()}):
                    </span>
                    <span className="text-[9px] text-emerald-400 font-mono flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span> Speaking...
                    </span>
                  </div>
                  <p className="text-[#FDF8EE] italic leading-snug bg-white/5 p-3 rounded-xl border border-white/10">
                    {language === 'te' && `"హరి ఓం శ్రీ అంజనేయులు గారికి నమస్కారం! రేపు ఉదయం 07:30 గంటలకు పండిట్ వేద నారాయణ శాస్త్రి గారి ఆధ్వర్యంలో జరగబోయే శ్రీ సత్యనారాయణ స్వామి వ్రతం కోసం గురుపాదుకం ఆటోమేటెడ్ రిమైండర్ కాల్... నిశ్చింతగా ఉండండి!"`}
                    {language === 'hi' && `"हरि ओम श्री आंजनेयुलु जी को नमस्कार! यह कल सुबह 07:30 बजे पंडित वेद नारायण शास्त्री जी के साथ आयोजित होने वाले आपके श्री सत्यनारायण स्वामी व्रत के लिए गुरुपादुकम स्वचालित रिमाइंडर कॉल है..."`}
                    {language !== 'te' && language !== 'hi' && `"Hari Om Sri Anjaneyulu! This is your automated Paduka AI reminder call for your upcoming Satyanarayana Swamy Vratam scheduled with Pt. Veda Narayana Sastri tomorrow at 07:30 AM... Stay tension-free, GuruPadukam gets all required arrangements right to your fingertips!"`}
                  </p>
                </div>

                <button onClick={() => {
                  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
                  setShowCallModal(false);
                  setCallState('incoming');
                }} className="w-full bg-[#C9943A] hover:bg-[#E8C27A] text-[#380311] font-cinzel font-bold text-xs py-3 rounded-xl shadow-lg cursor-pointer uppercase tracking-wider">
                  ✓ Confirm Attendance & Lock Sankalpam
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
};
