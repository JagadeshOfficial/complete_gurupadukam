import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, X, Sparkles, MessageCircle, Info, Maximize2, ArrowRight, PhoneCall, AlertCircle, FileCheck, Calendar as CalendarIcon, HeartHandshake, Trash2 } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { LANGUAGE_OPTIONS } from '../translations';

export const FloatingAIAssistant: React.FC = () => {
  const { language, setLanguage, user, aiMessages, setAiMessages } = useAppContext();
  const isPurohit = user?.role === 'purohit';
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const [languageSelected, setLanguageSelected] = useState<string | null>(null);
  
  const initialLanguagePrompt = 'Please select your preferred language / దయచేసి మీ భాషను ఎంచుకోండి / कृपया अपनी भाषा चुनें';

  const getBotGreeting = (lang: string) => {
    switch (lang) {
      case 'te': return 'నమస్కారం భక్తులారా! శ్రీ గురుపాదుకమ్‌కి స్వాగతం. నేను మీ పాదుక AI సహాయకుడిని. ఈరోజు నేను మీకు ఏ విధంగా సేవ చేయగలను?\n\n(భక్తులారా: నిశ్చింతగా ఉండండి, మీకు కావలసినవన్నీ గురుపాదుకం మీ చేతివేళ్ల వద్దకు అందిస్తుంది!)';
      case 'hi': return 'नमस्कार भक्तजन! श्री गुरुपादुकम में आपका स्वागत है। मैं आपका पादुका AI सहायक हूँ। आज मैं आपकी क्या सेवा कर सकता हूँ?\n\n(निश्चिंत रहें, आपकी सभी पूजा आवश्यकताओं को गुरुपादुकम आपकी उंगलियों तक पहुंचाएगा!)';
      case 'ta': return 'வணக்கம் பக்தர்களே! ஸ்ரீ குருபாதுகத்திற்கு வரவேற்கிறோம். நான் உங்கள் பாதுகா AI உதவியாளன்.';
      default: return isPurohit
        ? 'Namaskaram & Hari Om Acharya! How may Paduka AI assist your Peetham today?\n(Stay focused on sacred recitation, GuruPadukam brings verified bookings to your desk!)'
        : 'Namaskaram & Hari Om Devotee! Welcome to Sri GuruPadukam. I am your Paduka AI assistant. How may I serve you today?\n(Stay tension-free, GuruPadukam gets all required arrangements right to your fingertips!)';
    }
  };

  const [inputVal, setInputVal] = useState('');
  const [typing, setTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiMessages, typing]);

  const handleOptionClick = (option: string) => {
    const userMsg = { sender: 'user' as const, text: option };
    setAiMessages(prev => [...prev, userMsg]);
    setTyping(true);

    setTimeout(() => {
      let botResponse = '';
      let action: any = undefined;

      const matchedLang = LANGUAGE_OPTIONS.find(l => option.includes(l.label) || option.includes(l.nativeName));
      
      if (matchedLang) {
        setLanguageSelected(matchedLang.nativeName);
        setLanguage(matchedLang.code);
        botResponse = getBotGreeting(matchedLang.code);
      } 
      // Context Sensitive: Looking for Purohit -> ONLY show Purohit details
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
      else if (option.includes('Purohit Delayed / Not Arrived')) {
        const incId = `INC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        botResponse = language === 'te'
          ? `⚠️ **ఆటోమేటిక్ ఇన్సిడెంట్ టికెట్ సృష్టించబడింది**: **${incId}**\n\nమా హైదరాబాద్ రీజినల్ మేనేజర్‌కు అలర్ట్ పంపబడింది. అత్యవసర ఎంపికను ఎంచుకోండి:`
          : `⚠️ **Automatic Incident Ticket Created**: **${incId}**\n\nWe have dispatched an automated alert to our regional hub coordinator. Please select the specific emergency option below:`;
        action = { type: 'show_support_options', payload: { incId } };
      } 
      else if (option.includes('Marketplace Details')) {
        botResponse = language === 'te'
          ? 'మా పూజా సామాగ్రి మార్కెట్‌ప్లేస్‌లో తాజా పూలు, హోమ ద్రవ్యాలు మరియు పిత్తడి సామాగ్రి లభిస్తాయి. ఏ విభాగం కోసం చూస్తున్నారు?'
          : 'Our Sourced Spiritual Marketplace provides premium, priest-vetted supplies. Which category are you sourcing for?';
        action = { type: 'show_market_categories', payload: {} };
      } 
      else if (option.includes('Ask Shastra Query')) {
        botResponse = language === 'te'
          ? 'నమస్కారం! వేద శ్లోకాలు, ఆగమాలు, పంచాంగం లేదా పూజా విధిపై మీ ప్రశ్నను ఇక్కడ టైప్ చేయండి.'
          : 'Namaskaram! Please type your question about Agamas, sacred times (Panchangam), or ritual methods, and I will search the scriptures.';
      } 
      else if (option.includes('Manage Calendar')) {
        botResponse = language === 'te'
          ? '📅 **క్యాలెండర్ మరియు రిమైండర్లు**:\nమీ రాబోయే శ్రావణ పౌర్ణమి సత్యనారాయణ వ్రతం (సమయం: ఉదయం 07:30) మీ క్యాలెండర్‌కు జోడించవచ్చు.'
          : '📅 **Ritual Calendar & Reminders**:\nYour upcoming Satyanarayana Swamy Vratam (Auspicious Time: 07:30 AM) is synced to your calendar.';
        action = { type: 'add_to_calendar', payload: { puja: 'Satyanarayana Swamy Vratam', date: '2026-08-15', time: '07:30 AM' } };
      }
      else if (['Priest is delayed (>15 mins)', 'Purohit has not arrived', 'Refund / Escrow dispute', 'Rescheduling help'].includes(option)) {
        const incId = `INC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
        botResponse = `Emergency Incident Registered: **${incId}**.\n\nWe have notified our Hyderabad/regional hub manager immediately. You can reach the duty coordinator directly at +91 9988776655. We are also preparing a backup swap Purohit from nearby in case of delays.`;
        action = { type: 'whatsapp_ticket', payload: { ticketId: incId, issue: option } };
      }
      else if (['🌸 Pooja Samagri Kits', '🪙 Gold & Silver Gifting', '🌿 Fresh Torans & Flowers', '🎺 Traditional Nadaswaram'].includes(option)) {
        botResponse = `You can view all vetted items, prices, and side-by-side quotation comparison charts for ${option} on our Sourced Marketplace page.`;
        action = { type: 'link_marketplace', payload: {} };
      }
      else {
        botResponse = language === 'te' 
          ? 'నమస్కారం భక్తులారా! మీ సమాచారం నమోదు చేయబడింది. క్రింది శీఘ్ర ఎంపికలలో ఒకదాన్ని ఎంచుకోండి:'
          : 'Namaskaram Devotee! I have registered your input. Select from the quick options below:';
      }

      setAiMessages(prev => [...prev, { sender: 'bot' as const, text: botResponse, action }]);
      setTyping(false);
    }, 1200);
  };

  const handleCustomSend = async () => {
    if (!inputVal.trim()) return;
    const userQuery = inputVal;
    const userMsg = { sender: 'user' as const, text: userQuery };
    setAiMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setTyping(true);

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
      setTyping(false);
    } catch (err) {
      console.warn('API call failed in FloatingAIAssistant, falling back to static response:', err);
      // Fallback
      setTimeout(() => {
        let botResponse = '';
        let action: any = undefined;
        const lower = userQuery.toLowerCase();

        // 1. Gmail / Google Calendar / Email / WhatsApp Direct Sync Intent (Priority match)
        if (
          lower.includes('mail') || lower.includes('gmail') || lower.includes('calendar') || 
          lower.includes('whatsapp') || lower.includes('reminder') || lower.includes('send') || 
          lower.includes('sync') || lower.includes('event')
        ) {
          const isWhatsapp = lower.includes('whatsapp');
          if (isWhatsapp) {
            const waText = encodeURIComponent(`Hari Om GuruPadukam!\nActive Booking Pass: GPD-HYD-88492\nRitual: Satyanarayana Swamy Vratam\nAcharya: Pt. Veda Narayana Sastri (4.9 ★)\nMuhurtham: Shravana Purnima, 07:30 AM\nStatus: CONFIRMED & SCHEDULED\nPlatform Booking Fee Paid: ₹29 + GST (₹34.22)`);
            botResponse = language === 'te'
              ? `📲 **వాట్సాప్‌కు నివేదిక మరియు రిమైండర్ పంపబడింది**:\n\nమీ శ్రావణ పౌర్ణమి సత్యనారాయణ స్వామి వ్రతం (15 ఆగస్టు 2026, 07:30 AM) పాస్‌ను మీ వాట్సాప్‌కు పంపడానికి క్రింది బటన్ క్లిక్ చేయండి:`
              : `📲 **Dispatching Ritual Consecration Pass & Reminder to WhatsApp**:\n\nYour Satyanarayana Swamy Vratam (15 Aug 2026, 07:30 AM) pass details are ready. Click below to receive pass details directly on WhatsApp:`;
            action = {
              type: 'open_url',
              payload: { url: `https://wa.me/919949730175?text=${waText}`, label: '📲 Open WhatsApp & Receive Pass PDF' }
            };
          } else {
            const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Satyanarayana Swamy Vratam (GuruPadukam)')}&dates=20260815T020000Z/20260815T050000Z&details=${encodeURIComponent('Vedic Ritual Consecration Pass with Pt. Veda Narayana Sastri (GPD-HYD-88492). Platform Booking Fee ₹29 + GST Paid.')}&location=${encodeURIComponent('Jubilee Hills, Hyderabad')}`;
            botResponse = language === 'te'
              ? `📅 **గూగుల్ క్యాలెండర్ / Gmail సమకాలీకరణ నివేదిక**:\n\nమీ శ్రావణ పౌర్ణమి సత్యనారాయణ స్వామి వ్రతం (15 ఆగస్టు 2026, 07:30 AM) మీ Gmail Calendar కు జోడించడానికి మరియు ఇమెయిల్ రిమైండర్ సెట్ చేయడానికి క్రింది లింక్‌పై క్లిక్ చేయండి:`
              : `📅 **Direct Google Calendar & Gmail Sync Ready**:\n\nYour Satyanarayana Swamy Vratam (Date: 15 Aug 2026, 07:30 AM) is formatted for your Gmail account. Click the button below to save directly to Google Calendar & receive email notifications:`;
            action = {
              type: 'open_url',
              payload: { url: gcalUrl, label: '📅 Click to Add Directly to Google Calendar / Gmail' }
            };
          }
        }
        // 2. Current Booking Inquiry Intent (Displays ONLY Platform Booking Fee ₹29 + GST)
        else if (lower.includes('booking') || lower.includes('boking') || lower.includes('status') || lower.includes('pass')) {
          botResponse = language === 'te'
            ? `📜 **మీ ప్రస్తుత సత్యనారాయణ స్వామి వ్రతం బుకింగ్ వివరాలు (GPD-HYD-88492)**:\n\n` +
              `• **ఆచార్యులు**: శ్రీ వేద నారాయణ శాస్త్రి (4.9 ★)\n` +
              `• **ముహూర్తం**: శ్రావణ పౌర్ణమి, ఉదయం 07:30 AM\n` +
              `• **ప్లాట్‌ఫారమ్ చెల్లింపు రుసుము**: ₹29 + జిఎస్‌టి (మొత్తం ₹34.22 చెల్లించబడింది)\n` +
              `• **స్థితి**: ✅ CONFIRMED & SCHEDULED\n\n` +
              `మీ క్యాలెండర్‌కు లేదా వాట్సాప్‌కు ఈ ఈవెంట్‌ను జోడించడానికి క్రింది బటన్ నొక్కండి:`
            : `📜 **Your Active Ritual Consecration Pass (GPD-HYD-88492)**:\n\n` +
              `• **Acharya**: Pt. Veda Narayana Sastri (4.9 ★)\n` +
              `• **Muhurtham**: Shravana Purnima, 07:30 AM\n` +
              `• **Platform Booking Fee**: ₹29 + GST (PAID - ₹34.22)\n` +
              `• **Status**: ✅ CONFIRMED & SCHEDULED\n\n` +
              `Click below to sync with Google Calendar / device calendar or track samagri:`;
          action = { type: 'add_to_calendar', payload: { puja: 'Satyanarayana Swamy Vratam', date: '2026-08-15', time: '07:30 AM' } };
        }
        // 3. Samagri Order Tracking Intent
        else if (lower.includes('track') || lower.includes('tracking') || lower.includes('samagri') || lower.includes('where is') || lower.includes('delivery') || lower.includes('courier')) {
          botResponse = language === 'te'
            ? `📦 **పూజా సామాగ్రి ఆర్డర్ లైవ్ ట్రాకింగ్ (GPD-HYD-88492-STORE1)**:\n\n` +
              `• **స్టోర్ భండార్**: శ్రీ బాలాజీ పూజా భండార్ (జుబ్లీ హిల్స్)\n` +
              `• **స్థితి**: 🚚 DISPATCHED & IN TRANSIT\n` +
              `• **డెలివరీ OTP**: 🔑 **4920** (డెలివరీ ఏజెంట్‌కు ఇవ్వండి)\n` +
              `• **అంచనా సమయం**: 25 నిమిషాల్లో చేరుకుంటుంది\n\n` +
              `మీరు ఆర్డర్ స్థితిని నేరుగా మీ హోమ్‌పేజీ కార్డ్ ద్వారా కూడా చూడవచ్చు.`
            : `📦 **Pooja Samagri Live Order Tracking (GPD-HYD-88492-STORE1)**:\n\n` +
              `• **Store**: Sri Balaji Puja Bhandar (Jubilee Hills • 5% Fee)\n` +
              `• **Status**: 🚚 DISPATCHED & IN TRANSIT\n` +
              `• **Handover Delivery OTP**: 🔑 **4920** (Share with courier agent)\n` +
              `• **Estimated Arrival**: Within 25 Mins\n\n` +
              `You can also view real-time live map updates on the Devotee Home Tracker.`;
          action = { type: 'link_marketplace', payload: {} };
        }
        // 4. Emergency & No Show Intent
        else if (lower.includes('delayed') || lower.includes('not arrive') || lower.includes('late') || lower.includes('no show') || lower.includes('problem') || lower.includes('issue') || lower.includes('cancel')) {
          const incId = `INC-2026-${Math.floor(1000 + Math.random() * 9000)}`;
          botResponse = language === 'te'
            ? `⚠️ **ఆటోమేటిక్ ఇన్సిడెంట్ టికెట్ సృష్టించబడింది**: **${incId}**\n\nమా ప్రతినిధి 10 నిమిషాల్లో వాట్సాప్‌లో కనెక్ట్ అవుతారు.`
            : `⚠️ **Automatic Incident Ticket Created**: **${incId}**\n\nOur regional coordination peetham will contact you on your registered WhatsApp within 10 minutes. Support hotline: +91 9988776655.`;
          action = { type: 'whatsapp_ticket', payload: { ticketId: incId, issue: 'User Reported Incident Alert' } };
        }
        // 5. Arrangement Intent (Florist, Music)
        else if (lower.includes('arrange') || lower.includes('need') || lower.includes('require') || lower.includes('florist') || lower.includes('music')) {
          const srId = `SR-2026-${Math.floor(1000 + Math.random() * 9000)}`;
          botResponse = language === 'te'
            ? `✨ **ఆటోమేటెడ్ సర్వీస్ రిక్వెస్ట్ సృష్టించబడింది**: **${srId}**\n\n(నిశ్చింతగా ఉండండి, గురుపాదుకం అన్ని ఏర్పాట్లను మీ ముందు ఉంచుతుంది!)`
            : `✨ **Automated Service Request Created**: **${srId}**\n\n(Stay tension-free, GuruPadukam gets all required arrangements right to your fingertips!)`;
          action = { type: 'render_flowchart', payload: { srId } };
        }
        // 6. Natural Language Smart AI Engine
        else {
          const waText = encodeURIComponent(`Hari Om GuruPadukam! Requesting assistance for query: ${userQuery}`);
          botResponse = language === 'te'
            ? `నమస్కారం! మీ ప్రశ్న: "${userQuery}". మీ బుకింగ్ రిమైండర్‌ను గూగుల్ క్యాలెండర్‌కు జోడించాలనుకుంటున్నారా లేదా వాట్సాప్‌కు పంపమంటారా?`
            : `Namaskaram! Registered your request: "${userQuery}". I can help sync this reminder to your Google Calendar / Gmail or send the pass details to your WhatsApp immediately:`;
          action = {
            type: 'open_url',
            payload: { url: `https://wa.me/919949730175?text=${waText}`, label: '📲 Dispatch Details to WhatsApp' }
          };
        }

        setAiMessages(prev => [...prev, { sender: 'bot' as const, text: botResponse, action }]);
        setTyping(false);
      }, 1000);
    }
  };

  const handleEnlargeClick = () => {
    setIsOpen(false);
    navigate('/paduka-ai');
  };

  return (
    <>
      {/* Floating Logo Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 z-[100] w-16 h-16 rounded-full border-2 border-[#C9943A] bg-[#5C0A20] hover:scale-110 active:scale-95 transition-all duration-300 shadow-[0_4px_25px_rgba(92,10,32,0.45)] flex items-center justify-center overflow-hidden cursor-pointer"
        title="Paduka AI Assistant"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-[#C9943A]/30 via-transparent to-transparent animate-pulse rounded-full pointer-events-none"></div>
        <img
          src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIT_kjIEY8bJZh9BF-K8_goeeqqTFTGQJGNU3KRNie2g&s"
          alt="GuruPadukam Logo"
          className="w-12 h-12 object-contain rounded-full border border-white/20"
        />
        <span className="absolute top-1.5 right-1.5 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white animate-pulse"></span>
      </button>

      {/* Floating Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 z-[100] w-[360px] sm:w-[390px] h-[550px] bg-[#FAF4EE] border-2 border-[#C9943A] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-slide-up text-[#1F1815] font-sans">
          
          {/* Header */}
          <div className="bg-gradient-to-r from-[#5C0A20] to-[#7A1228] border-b border-[#C9943A]/30 p-4 flex items-center justify-between shrink-0 text-white">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full border border-[#C9943A]/40 bg-black/30 flex items-center justify-center p-1">
                <img
                  src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRIT_kjIEY8bJZh9BF-K8_goeeqqTFTGQJGNU3KRNie2g&s"
                  alt="GuruPadukam Logo"
                  className="w-full h-full object-contain rounded-full"
                />
              </div>
              <div className="text-left">
                <h3 className="font-cinzel text-xs font-bold text-[#E8C27A] uppercase tracking-wider block">Paduka AI Assistant</h3>
                <span className="text-[9px] text-white/80 font-mono flex items-center gap-1 uppercase">
                  <Sparkles size={8} className="animate-spin-slow text-[#E8C27A]" /> Shastra & Ritual Engine
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Top Header Voice Assistant Trigger */}
              <button
                onClick={() => {
                  if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
                    alert('Voice Speech Recognition is not supported on this browser. Please type your message.');
                    return;
                  }
                  const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                  const rec = new SpeechRec();
                  rec.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
                  rec.start();
                  setTyping(true);
                  rec.onresult = (evt: any) => {
                    const transcript = evt.results[0][0].transcript;
                    setInputVal(transcript);
                    setTyping(false);
                    if (transcript.toLowerCase().includes('purohit') || transcript.includes('పండితుడు') || transcript.includes('book')) {
                      handleOptionClick('Find a Purohit');
                    }
                  };
                  rec.onerror = () => setTyping(false);
                }}
                className="bg-red-600 hover:bg-red-500 text-white font-cinzel font-bold text-[9px] uppercase px-2.5 py-1 rounded-full shadow flex items-center gap-1 cursor-pointer animate-pulse"
                title="Launch Voice Assistant (Speak to Book)"
              >
                🎙️ Speak
              </button>

              <button
                onClick={() => {
                  setAiMessages([
                    { sender: 'bot', text: 'Please select your preferred language / దయచేసి మీ భాషను ఎంచుకోండి / कृपया अपनी भाषा चुनें', action: { type: 'show_languages', payload: {} } }
                  ]);
                }}
                className="text-white/80 hover:text-[#E8C27A] transition-colors p-1"
                title="Clear Chat History & Reset Session"
              >
                <Trash2 size={16} />
              </button>

              <button
                onClick={handleEnlargeClick}
                className="text-white/80 hover:text-white transition-colors p-1"
                title="Enlarge Chat Window"
              >
                <Maximize2 size={16} />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white transition-colors p-1"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Messages Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white/60 text-left scrollbar-thin scrollbar-thumb-[#C9943A]/30">
            {aiMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}>
                <div className={`max-w-[85%] rounded-2xl p-3.5 text-xs leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#C9943A] text-[#380311] font-semibold rounded-br-none shadow-md'
                    : 'bg-white border border-[#C9943A]/25 text-[#1F1815] rounded-bl-none shadow-md'
                }`}>
                  <span className="font-cinzel font-bold text-[8px] uppercase tracking-wider block mb-1 opacity-70">
                    {msg.sender === 'user' ? 'You' : 'Paduka AI Guru'}
                  </span>
                  <p className="whitespace-pre-line text-left">{msg.text}</p>

                  {/* Rendering Actions */}
                  {msg.action && (
                    <div className="mt-3 space-y-2">
                      
                      {msg.action.type === 'render_flowchart' && (
                        <div className="flex flex-col gap-2 pt-2">
                          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-1.5">
                            <button onClick={() => { setIsOpen(false); navigate('/vaidika-purohita-peetham'); }} className="flex-1 bg-[#5C0A20] text-[#E8C27A] border border-[#C9943A]/40 rounded-xl p-2 text-center text-[10px] font-cinzel font-bold hover:bg-[#7A1228]">1. Select Acharya</button>
                            <ArrowRight size={14} className="text-[#C9943A] self-center hidden sm:block" />
                            <button onClick={() => { setIsOpen(false); navigate('/marketplace'); }} className="flex-1 bg-white border border-[#C9943A]/40 text-[#5C0A20] rounded-xl p-2 text-center text-[10px] font-cinzel font-bold hover:bg-[#FAF6F0]">2. Sourced Store</button>
                            <ArrowRight size={14} className="text-[#C9943A] self-center hidden sm:block" />
                            <button onClick={() => { setIsOpen(false); navigate('/marketplace?cat=flowers'); }} className="flex-1 bg-white border border-[#C9943A]/40 text-[#5C0A20] rounded-xl p-2 text-center text-[10px] font-cinzel font-bold hover:bg-[#FAF6F0]">3. Floral Garland</button>
                            <ArrowRight size={14} className="text-[#C9943A] self-center hidden sm:block" />
                            <button onClick={() => { setIsOpen(false); navigate('/marketplace?cat=music'); }} className="flex-1 bg-white border border-[#C9943A]/40 text-[#5C0A20] rounded-xl p-2 text-center text-[10px] font-cinzel font-bold hover:bg-[#FAF6F0]">4. Nadaswaram</button>
                          </div>
                        </div>
                      )}

                      {msg.action.type === 'open_url' && (
                        <a
                          href={msg.action.payload.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] border border-[#C9943A]/40 font-cinzel font-bold text-[9px] uppercase py-2.5 rounded-lg text-center flex items-center justify-center gap-1.5 shadow cursor-pointer"
                        >
                          {msg.action.payload.label || '📅 Sync to Google Calendar / Gmail'}
                        </a>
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
                            <button
                              key={lang.code}
                              onClick={() => handleOptionClick(`${lang.nativeName} (${lang.label})`)}
                              className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] border border-[#C9943A]/30 text-[10px] uppercase font-cinzel font-bold px-3 py-1.5 rounded-lg transition-all"
                            >
                              {lang.nativeName}
                            </button>
                          ))}
                        </div>
                      )}

                      {msg.action.type === 'show_rituals' && (
                        <div className="flex flex-wrap gap-1.5 justify-start">
                          {['Rudrabhishekam', 'Satyanarayana Swamy Vratam', 'Namakaranam', 'Marriage (Pelli)', 'Aparam (Last Rites)', 'Other Custom Pooja'].map(rit => (
                            <button
                              key={rit}
                              onClick={() => handleOptionClick(rit)}
                              className="bg-[#5C0A20] hover:bg-[#7A1228] text-[#E8C27A] border border-[#C9943A]/30 text-[9px] uppercase font-cinzel font-bold px-2.5 py-1.5 rounded-lg transition-all"
                            >
                              {rit}
                            </button>
                          ))}
                        </div>
                      )}

                      {msg.action.type === 'ask_support_flow' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleOptionClick('Yes, arrange complete ritual')} className="bg-[#C9943A] text-[#380311] font-cinzel font-bold text-[9px] uppercase px-3 py-2 rounded-lg hover:bg-[#E8C27A]">Yes, Arrange Complete Flow</button>
                          <button onClick={() => handleOptionClick('No, just book Acharya')} className="bg-white border border-[#C9943A]/40 text-[#5C0A20] font-cinzel font-bold text-[9px] uppercase px-3 py-2 rounded-lg hover:bg-[#FAF6F0]">No, Just Book Acharya</button>
                        </div>
                      )}

                      {msg.action.type === 'link_purohit_directory' && (
                        <button onClick={() => { setIsOpen(false); navigate(`/vaidika-purohita-peetham?specialty=${encodeURIComponent(msg.action?.payload.specialty)}`); }} className="w-full bg-[#C9943A] text-[#380311] font-cinzel font-bold text-[9px] uppercase py-2 rounded-lg text-center hover:bg-[#E8C27A] cursor-pointer">
                          Book Selected Acharya Now 🕉️
                        </button>
                      )}

                      {msg.action.type === 'show_support_options' && (
                        <div className="flex flex-col gap-1.5 items-stretch text-left">
                          {['Priest is delayed (>15 mins)', 'Purohit has not arrived', 'Refund / Escrow dispute', 'Rescheduling help'].map(opt => (
                            <button key={opt} onClick={() => handleOptionClick(opt)} className="bg-[#5C0A20] text-[#E8C27A] border border-[#C9943A]/30 text-[9px] uppercase font-cinzel font-bold px-3 py-1.5 rounded-lg text-left">
                              ⚠️ {opt}
                            </button>
                          ))}
                        </div>
                      )}

                      {msg.action.type === 'trigger_voice_call_modal' && (
                        <button
                          onClick={() => {
                            setIsOpen(false);
                            navigate('/paduka-ai?triggerCall=true');
                          }}
                          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-cinzel font-bold text-[10px] uppercase py-2.5 rounded-xl text-center shadow cursor-pointer flex items-center justify-center gap-2"
                        >
                          <PhoneCall size={14} /> 🔊 Launch 12+ Language Voice Call Modal
                        </button>
                      )}

                      {msg.action.type === 'whatsapp_ticket' && (
                        <a href={`https://wa.me/919949730175?text=${encodeURIComponent(`Hari Om GuruPadukam Incident Desk!\nIncident ID: ${msg.action.payload.ticketId}\nIssue: ${msg.action.payload.issue}`)}`} target="_blank" rel="noopener noreferrer" className="w-full bg-[#25D366] text-white font-cinzel font-bold text-[9px] uppercase py-2 rounded-lg text-center block shadow">
                          📲 Dispatch Incident Ticket to WhatsApp (+91 9949730175)
                        </a>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {typing && (
              <div className="flex justify-start animate-pulse">
                <div className="bg-white border border-[#C9943A]/30 text-[#5C0A20] rounded-2xl rounded-bl-none p-3 text-[10px] font-mono tracking-widest">
                  Paduka AI is consulting agamas... ✦
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Quick-Prompt Navigation Bar (Full Options - Always Visible) */}
          <div className="px-3 py-2 border-t border-[#C9943A]/20 bg-white/90 flex gap-1.5 overflow-x-auto shrink-0 whitespace-nowrap scrollbar-none">
            {[
              '🎙️ Voice Assistant Mode',
              '📞 Test 12+ Language Voice Call',
              '🔍 Find a Purohit',
              '🌸 Marketplace Details',
              '📅 Manage Calendar',
              '⚠️ Purohit Delayed / Not Arrived'
            ].map(chip => (
              <button
                key={chip}
                onClick={() => {
                  if (chip.includes('Test 12+ Language Voice Call')) {
                    const callMsg = {
                      sender: 'bot' as const,
                      text: `📞 **12+ Language Voice Call Test Triggered**:\n\nIncoming automated reminder call for Satyanarayana Swamy Vratam with Pt. Veda Narayana Sastri. Click below to trigger the voice synthesis call modal:`,
                      action: { type: 'trigger_voice_call_modal', payload: {} }
                    };
                    setAiMessages(prev => [...prev, callMsg]);
                  } else {
                    handleOptionClick(chip);
                  }
                }}
                className="bg-[#FAF4EE] hover:bg-[#5C0A20] hover:text-[#E8C27A] border border-[#C9943A]/30 text-[9px] text-[#5C0A20] px-2.5 py-1 rounded-full font-cinzel font-bold tracking-wider transition-all cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Footer Input Bar with Voice Microphone (Always Visible) */}
          <div className="p-3 bg-white border-t border-[#C9943A]/25 flex gap-2 items-center shrink-0">
              {/* Mic Listening Button with Voice Booking & Speech Synthesis */}
              <button
                type="button"
                onClick={() => {
                  if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
                    alert('Voice Speech Recognition is not supported on this browser. Please type your message.');
                    return;
                  }
                  const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
                  const rec = new SpeechRec();
                  const langMap: Record<string, string> = {
                    te: 'te-IN', hi: 'hi-IN', ta: 'ta-IN', kn: 'kn-IN', ml: 'ml-IN', mr: 'mr-IN', gu: 'gu-IN', bn: 'bn-IN', pa: 'pa-IN', or: 'or-IN', en: 'en-IN'
                  };
                  rec.lang = langMap[language] || 'en-IN';
                  rec.start();
                  setTyping(true);

                  rec.onstart = () => setTyping(true);
                  rec.onresult = (evt: any) => {
                    const transcript = evt.results[0][0].transcript;
                    setInputVal(transcript);
                    setTyping(false);

                    // Multilingual Speech Synthesis Feedback
                    const speakResponse = (text: string) => {
                      if ('speechSynthesis' in window) {
                        window.speechSynthesis.cancel();
                        const utterance = new SpeechSynthesisUtterance(text);
                        utterance.lang = langMap[language] || 'en-IN';
                        utterance.rate = 0.95;
                        window.speechSynthesis.speak(utterance);
                      }
                    };

                    const lower = transcript.toLowerCase();

                    // Automatic Voice Booking Command (e.g. "hey guru book purohit", "book satyanarayana", "పూజారిని బుక్ చేయండి")
                    if (lower.includes('purohit') || lower.includes('priest') || lower.includes('book') || lower.includes('పూజారి') || lower.includes('పండితుడు') || lower.includes('1') || lower.includes('guru') || lower.includes('satyanarayana') || lower.includes('rudra')) {
                      const confirmText = language === 'te' 
                        ? 'నమస్కారం! మీ సమీపంలోని ఉత్తమ వేద పండితులను వెతుకుతున్నాను మరియు బుకింగ్ ప్రక్రియను ప్రారంభిస్తున్నాను.' 
                        : 'Namaskaram! Searching for the nearest verified Smarta Acharya and launching automated booking.';
                      speakResponse(confirmText);
                      
                      const userMsg = { sender: 'user' as const, text: `🎙️ Voice Command: "${transcript}"` };
                      setAiMessages(prev => [...prev, userMsg, {
                        sender: 'bot' as const,
                        text: language === 'te' 
                          ? `✨ **వాయిస్ కమాండ్ విజయవంతంగా గుర్తించబడింది**: "${transcript}"\n\nపండితుడు Pt. వేద నారాయణ శాస్త్రి (స్మార్త/వేదభాష్యం, 4.9 ★) ఎంపిక చేయబడింది.\nలాక్ చేసిన రుసుము: ₹29 + జిఎస్‌టి (మొత్తం ₹34.22).\n\nబుకింగ్ పూర్తి చేయడానికి క్రింది బటన్ నొక్కండి:`
                          : `✨ **Voice Command Successfully Recognized**: "${transcript}"\n\nNearest Smarta Acharya selected: Pt. Veda Narayana Sastri (4.9 ★).\nPlatform Convenience Fee Locked: ₹29 + GST (₹34.22).\n\nClick below to confirm booking:`,
                        action: { type: 'link_purohit_directory', payload: { specialty: 'Satyanarayana Swamy Vratam' } }
                      }]);
                    } else {
                      const userMsg = { sender: 'user' as const, text: `🎙️ Voice Speech: "${transcript}"` };
                      setAiMessages(prev => [...prev, userMsg]);
                      
                      setTimeout(() => {
                        let botResponse = '';
                        let action: any = undefined;

                        if (lower.includes('rudra') || lower.includes('రుద్రా') || lower.includes('అభిషేకం') || lower.includes('abhishekam') || lower.includes('satyanarayana') || lower.includes('vratam') || lower.includes('pooja') || lower.includes('puja') || lower.includes('పూజ')) {
                          botResponse = language === 'te'
                            ? `🕉️ **రుద్రాభిషేకం & విశేష పూజా సేవలు**:\n\n` +
                              `• శ్రీ వేద నారాయణ శాస్త్రి (4.9 ★) - దక్షణ: బుకింగ్ కార్డ్‌లో పండితులు నమోదు చేస్తారు\n` +
                              `• ప్లాట్‌ఫారమ్ కన్వీనియెన్స్ రుసుము: ₹29 + జిఎస్‌టి (మొత్తం ₹34.22)\n\n` +
                              `మీ పూజకు కావలసిన ఆచార్యులను ఎంచుకోవడానికి క్రింది బటన్‌పై క్లిక్ చేయండి:`
                            : `🕉️ **Rudrabhishekam & Sacred Pujas**:\n\n` +
                              `• Pt. Veda Narayana Sastri (4.9 ★) - Spec: Rudrabhishekam & Smartagamas\n` +
                              `• Platform Convenience Fee: ₹29 + GST (₹34.22)\n\n` +
                              `Click below to select your Acharya and finalize your booking:`;
                          action = { type: 'link_purohit_directory', payload: { specialty: 'Rudrabhishekam' } };
                        } else if (lower.includes('samagri') || lower.includes('store') || lower.includes('flower') || lower.includes('kit')) {
                          botResponse = language === 'te'
                            ? '🌸 **ఆర్గానిక్ పూజా సామాగ్రి కిట్‌లు**:\nమా ప్లాట్‌ఫారమ్ స్టోర్ ద్వారా 100% పవిత్రమైన పూజా సామాగ్రి, తాజా పూలు మరియు మంగళ వాయిద్యాలు అందుబాటులో ఉన్నాయి.'
                            : '🌸 **Authentic Puja Samagri Kits**:\n100% consecrated samagri kits, fresh garlands, and live Nadaswaram troupes are available for instant store dispatch.';
                          action = { type: 'link_marketplace', payload: {} };
                        } else if (lower.includes('varahi') || lower.includes('navaratri') || lower.includes('shravana')) {
                          botResponse = language === 'te'
                            ? '🕉️ **విశేష పండగల సమాచారం (పవిత్ర శ్రావణ మాసం)**:\nపవిత్ర శ్రావణ మాసం మరియు వరలక్ష్మీ వ్రతం, శ్రావణ సోమవార రుద్రాభిషేకం కోసం ముందస్తుగా ఆచార్యుల నియామకం (Pre-Booking) ప్రస్తుతం అందుబాటులో ఉంది.'
                            : '🕉️ **Auspicious Festival Highlight**:\nPavitra Shravana Masam & Varalakshmi Vratam pre-bookings are currently active. Pre-book your preferred Vedic Acharyas for Shravana Somavara Abhishekam now.';
                          action = { type: 'show_rituals', payload: {} };
                        } else {
                          botResponse = language === 'te'
                            ? `నమస్కారం! మీ వాయిస్ ప్రశ్న: "${transcript}". దయచేసి పూజా కేటగిరీని ఎంచుకోండి:`
                            : `Namaskaram! Registered voice query: "${transcript}". Please select a ritual category below to proceed with your booking:`;
                          action = { type: 'show_rituals', payload: {} };
                        }

                        speakResponse(botResponse.replace(/[*#]/g, ''));
                        setAiMessages(prev => [...prev, { sender: 'bot' as const, text: botResponse, action }]);
                      }, 1000);
                    }
                  };
                  rec.onerror = (errEvt: any) => {
                    setTyping(false);
                    console.warn('Speech recognition error:', errEvt.error);
                    if (errEvt.error === 'no-speech') {
                      alert('No speech was detected. Please try tapping the microphone button again and speak clearly.');
                    }
                  };
                }}
                className="w-9 h-9 rounded-xl bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow transition-all cursor-pointer animate-pulse"
                title="Voice Microphone (Speak 'Hey Guru book purohit' or select numbers)"
              >
                🎙️
              </button>

              <input
                type="text"
                placeholder={language === 'te' ? "మాట్లాడండి లేదా టైప్ చేయండి..." : "Speak or type to book Purohit..."}
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleCustomSend();
                }}
                className="flex-1 bg-[#FAF4EE] border border-[#C9943A]/30 focus:border-[#C9943A] rounded-xl px-3.5 py-2.5 text-xs text-[#1F1815] outline-none placeholder-[#1F1815]/40"
              />
              <button
                onClick={handleCustomSend}
                className="w-9 h-9 rounded-xl bg-[#C9943A] hover:bg-[#E8C27A] text-[#380311] flex items-center justify-center shadow transition-all cursor-pointer"
              >
                <Send size={14} />
              </button>
            </div>

        </div>
      )}
    </>
  );
};
