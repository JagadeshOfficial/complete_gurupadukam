import React, { useState, useEffect } from 'react';
import { Compass, User, Calendar, MapPin, Award, CheckCircle, Copy, Printer, FileText, Clock } from 'lucide-react';

export const Sankalpam: React.FC = () => {
  const [devoteeName, setDevoteeName] = useState('');
  const [gothram, setGothram] = useState('');
  const [familyMembers, setFamilyMembers] = useState('');
  const [location, setLocation] = useState('Hyderabad');
  const [occasion, setOccasion] = useState('Ganesh Pooja');
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [selectedTime, setSelectedTime] = useState('09:00');
  const [sankalpaResult, setSankalpaResult] = useState<any>(null);
  const [copied, setCopied] = useState(false);

  // Maps for Sanskrit astronomical terms
  const sTithis = [
    { name: 'Prathama', teSkt: 'ప్రథమాయాం తిథౌ', enSkt: 'Prathamayaam Tithau', paksha: 'Shukla' },
    { name: 'Dwitiya', teSkt: 'ద్వితీయాం తిథౌ', enSkt: 'Dwitiyayaam Tithau', paksha: 'Shukla' },
    { name: 'Tritiya', teSkt: 'తృతీయాం తిథౌ', enSkt: 'Tritiyayaam Tithau', paksha: 'Shukla' },
    { name: 'Chaturthi', teSkt: 'చతుర్థ్యాం తిథౌ', enSkt: 'Chaturthyaam Tithau', paksha: 'Shukla' },
    { name: 'Panchami', teSkt: 'పంచమ్యాం తిథౌ', enSkt: 'Panchamyaam Tithau', paksha: 'Shukla' },
    { name: 'Shashti', teSkt: 'షష్ఠ్యాం తిథౌ', enSkt: 'Shashthyaam Tithau', paksha: 'Shukla' },
    { name: 'Saptami', teSkt: 'సప్తమ్యాం తిథౌ', enSkt: 'Saptamyaam Tithau', paksha: 'Shukla' },
    { name: 'Ashtami', teSkt: 'అష్టమ్యాం తిథౌ', enSkt: 'Ashtamyaam Tithau', paksha: 'Shukla' },
    { name: 'Navami', teSkt: 'నవమ్యాం తిథౌ', enSkt: 'Navamyaam Tithau', paksha: 'Shukla' },
    { name: 'Dashami', teSkt: 'దశమ్యాం తిథౌ', enSkt: 'Dashamyaam Tithau', paksha: 'Shukla' },
    { name: 'Ekadashi', teSkt: 'ఏకాదశ్యాం తిథౌ', enSkt: 'Ekadashyaam Tithau', paksha: 'Shukla' },
    { name: 'Dwadashi', teSkt: 'ద్వాదశ్యాం తిథౌ', enSkt: 'Dwadashyaam Tithau', paksha: 'Shukla' },
    { name: 'Trayodashi', teSkt: 'త్రయోదశ్యాం తిథౌ', enSkt: 'Trayodashyaam Tithau', paksha: 'Shukla' },
    { name: 'Chaturdashi', teSkt: 'చతుర్దశ్యాం తిథౌ', enSkt: 'Chaturdashyaam Tithau', paksha: 'Shukla' },
    { name: 'Pournami', teSkt: 'పౌర్ణమాస్యాం తిథౌ', enSkt: 'Pournamasyaam Tithau', paksha: 'Shukla' },
    { name: 'Prathama', teSkt: 'ప్రథమాయాం తిథౌ', enSkt: 'Prathamayaam Tithau', paksha: 'Krishna' },
    { name: 'Dwitiya', teSkt: 'ద్వితీయాం తిథౌ', enSkt: 'Dwitiyayaam Tithau', paksha: 'Krishna' },
    { name: 'Tritiya', teSkt: 'తృతీయాం తిథౌ', enSkt: 'Tritiyayaam Tithau', paksha: 'Krishna' },
    { name: 'Chaturthi', teSkt: 'చతుర్థ్యాం తిథౌ', enSkt: 'Chaturthyaam Tithau', paksha: 'Krishna' },
    { name: 'Panchami', teSkt: 'పంచమ్యాం తిథౌ', enSkt: 'Panchamyaam Tithau', paksha: 'Krishna' },
    { name: 'Shashti', teSkt: 'షష్ఠ్యాం తిథౌ', enSkt: 'Shashthyaam Tithau', paksha: 'Krishna' },
    { name: 'Saptami', teSkt: 'సప్తమ్యాం తిథౌ', enSkt: 'Saptamyaam Tithau', paksha: 'Krishna' },
    { name: 'Ashtami', teSkt: 'అష్టమ్యాం తిథౌ', enSkt: 'Ashtamyaam Tithau', paksha: 'Krishna' },
    { name: 'Navami', teSkt: 'నవమ్యాం తిథౌ', enSkt: 'Navamyaam Tithau', paksha: 'Krishna' },
    { name: 'Dashami', teSkt: 'దశమ్యాం తిథౌ', enSkt: 'Dashamyaam Tithau', paksha: 'Krishna' },
    { name: 'Ekadashi', teSkt: 'ఏకాదశ్యాం తిథౌ', enSkt: 'Ekadashyaam Tithau', paksha: 'Krishna' },
    { name: 'Dwadashi', teSkt: 'ద్వాదశ్యాం తిథౌ', enSkt: 'Dwadashyaam Tithau', paksha: 'Krishna' },
    { name: 'Trayodashi', teSkt: 'త్రయోదశ్యాం తిథౌ', enSkt: 'Trayodashyaam Tithau', paksha: 'Krishna' },
    { name: 'Chaturdashi', teSkt: 'చతుర్దశ్యాం తిథౌ', enSkt: 'Chaturdashyaam Tithau', paksha: 'Krishna' },
    { name: 'Amavasya', teSkt: 'అమావాస్యాయాం తిథౌ', enSkt: 'Amavasyaam Tithau', paksha: 'Krishna' }
  ];

  const sVarams = [
    { name: 'Adivaram', teSkt: 'భానువాసరే', enSkt: 'Bhanu Vaasare' },
    { name: 'Somavaram', teSkt: 'సోమవాసరే', enSkt: 'Soma Vaasare' },
    { name: 'Mangalavaram', teSkt: 'భౌమవాసరే', enSkt: 'Bhauma Vaasare' },
    { name: 'Budhavaram', teSkt: 'సౌమ్యవాసరే', enSkt: 'Saumya Vaasare' },
    { name: 'Guruvaram', teSkt: 'గురువాసరే', enSkt: 'Guru Vaasare' },
    { name: 'Shukravaram', teSkt: 'భృగువాసరే', enSkt: 'Bhrigu Vaasare' },
    { name: 'Shanivaram', teSkt: 'స్థిరవాసరే', enSkt: 'Sthira Vaasare' }
  ];

  const sNakshatrams = [
    { name: 'Ashwini', teSkt: 'అశ్విన్యా నక్షత్ర యుక్తాయాం', enSkt: 'Ashwinya Nakshatra Yuktayaam' },
    { name: 'Bharani', teSkt: 'భరణీ నక్షత్ర యుక్తాయాం', enSkt: 'Bharanya Nakshatra Yuktayaam' },
    { name: 'Krittika', teSkt: 'కృత్తికా నక్షత్ర యుక్తాయాం', enSkt: 'Krittika Nakshatra Yuktayaam' },
    { name: 'Rohini', teSkt: 'రోహిణీ నక్షత్ర యుక్తాయాం', enSkt: 'Rohinya Nakshatra Yuktayaam' },
    { name: 'Mrigashira', teSkt: 'మృగశిర నక్షత్ర యుక్తాయాం', enSkt: 'Mrigashira Nakshatra Yuktayaam' },
    { name: 'Ardra', teSkt: 'ఆర్ద్రా నక్షత్ర యుక్తాయాం', enSkt: 'Ardra Nakshatra Yuktayaam' },
    { name: 'Punarvasu', teSkt: 'పునర్వసు నక్షత్ర యుక్తాయాం', enSkt: 'Punarvasu Nakshatra Yuktayaam' },
    { name: 'Pushya', teSkt: 'పుష్యా నక్షత్ర యుక్తాయాం', enSkt: 'Pushya Nakshatra Yuktayaam' },
    { name: 'Ashlesha', teSkt: 'ఆశ్లేషా నక్షత్ర యుక్తాయాం', enSkt: 'Ashlesha Nakshatra Yuktayaam' },
    { name: 'Magha', teSkt: 'మఘా నక్షత్ర యుక్తాయాం', enSkt: 'Magha Nakshatra Yuktayaam' },
    { name: 'Poorva Phalguni (Pubha)', teSkt: 'పూర్వాఫల్గుణీ నక్షత్ర యుక్తాయాం', enSkt: 'Poorva Phalguni Nakshatra Yuktayaam' },
    { name: 'Uttara Phalguni (Uttara)', teSkt: 'ఉత్తరాఫల్గుణీ నక్షత్ర యుక్తాయాం', enSkt: 'Uttara Phalguni Nakshatra Yuktayaam' },
    { name: 'Hasta', teSkt: 'హస్తా నక్షత్ర యుక్తాయాం', enSkt: 'Hasta Nakshatra Yuktayaam' },
    { name: 'Chitra', teSkt: 'చిత్రా నక్షత్ర యుక్తాయాం', enSkt: 'Chitra Nakshatra Yuktayaam' },
    { name: 'Swati', teSkt: 'స్వాతి నక్షత్ర యుక్తాయాం', enSkt: 'Swati Nakshatra Yuktayaam' },
    { name: 'Vishakha', teSkt: 'విశాఖా నక్షత్ర యుక్తాయాం', enSkt: 'Vishakha Nakshatra Yuktayaam' },
    { name: 'Anuradha', teSkt: 'అనూరాధా నక్షత్ర యుక్తాయాం', enSkt: 'Anuradha Nakshatra Yuktayaam' },
    { name: 'Jyeshta', teSkt: 'జ్యేష్ఠా నక్షత్ర యుక్తాయాం', enSkt: 'Jyeshta Nakshatra Yuktayaam' },
    { name: 'Moola', teSkt: 'మూలా నక్షత్ర యుక్తాయాం', enSkt: 'Moola Nakshatra Yuktayaam' },
    { name: 'Poorvashadha', teSkt: 'పూర్వాషాఢా నక్షత్ర యుక్తాయాం', enSkt: 'Poorvashadha Nakshatra Yuktayaam' },
    { name: 'Uttarashadha', teSkt: 'ఉత్తరాషాఢా నక్షత్ర యుక్తాయాం', enSkt: 'Uttarashadha Nakshatra Yuktayaam' },
    { name: 'Shravanam', teSkt: 'శ్రవణా నక్షత్ర యుక్తాయాం', enSkt: 'Shravana Nakshatra Yuktayaam' },
    { name: 'Dhanishta', teSkt: 'ధనిష్ఠా నక్షత్ర యుక్తాయాం', enSkt: 'Dhanishta Nakshatra Yuktayaam' },
    { name: 'Shatabhisham', teSkt: 'శతభిషఙ్ నక్షత్ర యుక్తాయాం', enSkt: 'Shatabhisha Nakshatra Yuktayaam' },
    { name: 'Poorvaabhadra', teSkt: 'పూర్వాభాద్రా నక్షత్ర యుక్తాయాం', enSkt: 'Poorvabhadra Nakshatra Yuktayaam' },
    { name: 'Uttaraabhadra', teSkt: 'ఉత్తరాభాద్రా నక్షత్ర యుక్తాయాం', enSkt: 'Uttarabhadra Nakshatra Yuktayaam' },
    { name: 'Revati', teSkt: 'రేవతీ నక్షత్ర యుక్తాయాం', enSkt: 'Revati Nakshatra Yuktayaam' }
  ];

  const HINDU_MONTHS_2026 = [
    { name: 'Pushya (Krodhi)', start: '2025-12-20', end: '2026-01-18', teSkt: 'పుష్య మాసే', enSkt: 'Pushya Maase', rutuSktTe: 'హేమంత ఋతౌ', rutuSktEn: 'Hemanta Rutau' },
    { name: 'Magha (Krodhi)', start: '2026-01-19', end: '2026-02-16', teSkt: 'మాఘ మాసే', enSkt: 'Magha Maase', rutuSktTe: 'శిశిర ఋతౌ', rutuSktEn: 'Shishira Rutau' },
    { name: 'Phalguna (Krodhi)', start: '2026-02-17', end: '2026-03-18', teSkt: 'ఫాల్గుణ మాసే', enSkt: 'Phalguna Maase', rutuSktTe: 'శిశిర ఋతౌ', rutuSktEn: 'Shishira Rutau' },
    { name: 'Chaitra', start: '2026-03-19', end: '2026-04-16', teSkt: 'చైత్ర మాసే', enSkt: 'Chaitra Maase', rutuSktTe: 'వసంత ఋతౌ', rutuSktEn: 'Vasanta Rutau' },
    { name: 'Vaishakha', start: '2026-04-17', end: '2026-05-16', teSkt: 'వైశాఖ మాసే', enSkt: 'Vaishakha Maase', rutuSktTe: 'వసంత ఋతౌ', rutuSktEn: 'Vasanta Rutau' },
    { name: 'Adhika Jyeshta', start: '2026-05-17', end: '2026-06-14', teSkt: 'అధిక జ్యేష్ఠ మాసే', enSkt: 'Adhika Jyeshta Maase', rutuSktTe: 'గ్రీష్మ ఋతౌ', rutuSktEn: 'Greeshma Rutau' },
    { name: 'Nija Jyeshta', start: '2026-06-15', end: '2026-07-13', teSkt: 'నిజ జ్యేష్ఠ మాసే', enSkt: 'Nija Jyeshta Maase', rutuSktTe: 'గ్రీష్మ ఋతౌ', rutuSktEn: 'Greeshma Rutau' },
    { name: 'Ashadha', start: '2026-07-14', end: '2026-08-12', teSkt: 'ఆషాఢ మాసే', enSkt: 'Ashadha Maase', rutuSktTe: 'గ్రీష్మ ఋతౌ', rutuSktEn: 'Greeshma Rutau' },
    { name: 'Shravana', start: '2026-08-13', end: '2026-09-10', teSkt: 'శ్రావణ మాసే', enSkt: 'Shravana Maase', rutuSktTe: 'వర్ష ఋతౌ', rutuSktEn: 'Varsha Rutau' },
    { name: 'Bhadrapada', start: '2026-09-11', end: '2026-10-10', teSkt: 'భాద్రపద మాసే', enSkt: 'Bhadrapada Maase', rutuSktTe: 'వర్ష ఋతౌ', rutuSktEn: 'Varsha Rutau' },
    { name: 'Ashwayuja', start: '2026-10-11', end: '2026-11-09', teSkt: 'ఆశ్వయుజ మాసే', enSkt: 'Ashwayuja Maase', rutuSktTe: 'శరదృతౌ', rutuSktEn: 'Sharad Rutau' },
    { name: 'Kartika', start: '2026-11-10', end: '2026-12-09', teSkt: 'కార్తీక మాసే', enSkt: 'Kartika Maase', rutuSktTe: 'శరదృతౌ', rutuSktEn: 'Sharad Rutau' },
    { name: 'Margashira', start: '2026-12-10', end: '2027-01-07', teSkt: 'మార్గశిర మాసే', enSkt: 'Margashira Maase', rutuSktTe: 'హేమంత ఋతౌ', rutuSktEn: 'Hemanta Rutau' },
    { name: 'Pushya', start: '2027-01-08', end: '2027-02-06', teSkt: 'పుష్య మాసే', enSkt: 'Pushya Maase', rutuSktTe: 'హేమంత ఋతౌ', rutuSktEn: 'Hemanta Rutau' },
    { name: 'Magha', start: '2027-02-07', end: '2027-03-08', teSkt: 'మాఘ మాసే', enSkt: 'Magha Maase', rutuSktTe: 'శిశిర ఋతౌ', rutuSktEn: 'Shishira Rutau' },
    { name: 'Phalguna', start: '2027-03-09', end: '2027-04-06', teSkt: 'ఫాల్గుణ మాసే', enSkt: 'Phalguna Maase', rutuSktTe: 'శిశిర ఋతౌ', rutuSktEn: 'Shishira Rutau' }
  ];

  const parseLocalDate = (dateStr: string) => {
    const [year, month, day] = dateStr.split('-').map(Number);
    return new Date(year, month - 1, day);
  };

  const getLunarMonthDetails = (date: Date) => {
    const targetMs = date.getTime();
    const currentMonth = HINDU_MONTHS_2026.find(m => {
      const startMs = parseLocalDate(m.start).getTime();
      const endMs = parseLocalDate(m.end).getTime() + 24 * 60 * 60 * 1000 - 1;
      return targetMs >= startMs && targetMs <= endMs;
    });
    return currentMonth || HINDU_MONTHS_2026[5];
  };

  const findDayTransitionFraction = (refEndVal: number, refEndTimeFraction: number, speedPerDay: number, diffDays: number) => {
    const minN = (diffDays - refEndTimeFraction) * speedPerDay + refEndVal;
    const maxN = (diffDays - refEndTimeFraction + 1) * speedPerDay + refEndVal;
    let N = Math.ceil(minN);
    if (N <= maxN) {
      return (N - refEndVal) / speedPerDay - diffDays + refEndTimeFraction;
    }
    const closestN = Math.round(minN);
    return (closestN - refEndVal) / speedPerDay - diffDays + refEndTimeFraction;
  };

  const generateSankalpam = () => {
    const targetDate = parseLocalDate(selectedDate);
    const [hour, min] = selectedTime.split(':').map(Number);
    const t = (hour + min / 60) / 24;

    const baseDate = parseLocalDate('2026-05-25');
    const diffDays = Math.round((targetDate.getTime() - baseDate.getTime()) / (24 * 60 * 60 * 1000));

    // Dynamic longitude offsets for location hub coordinates
    let timeShiftMin = 0;
    if (location === 'Bengaluru') timeShiftMin = -6;
    else if (location === 'Chennai') timeShiftMin = -12;

    const formatTimeFromFraction = (tFraction: number, shiftMin: number) => {
      let totalMins = Math.round(tFraction * 24 * 60) + shiftMin;
      totalMins = (totalMins % 1440 + 1440) % 1440;
      const hr = Math.floor(totalMins / 60);
      const mn = Math.floor(totalMins % 60);
      const ampm = hr >= 12 ? 'PM' : 'AM';
      const dispHr = hr > 12 ? hr - 12 : hr === 0 ? 12 : hr;
      return `${dispHr.toString().padStart(2, '0')}:${mn.toString().padStart(2, '0')} ${ampm}`;
    };

    // 1. Samvatsaram
    const samvatsaram = {
      te: 'శ్రీ పరాభవ నామ సంవత్సరే',
      en: 'Sri Parabhava Nama Samvatsare'
    };

    // 2. Ayanam
    const targetMonth = targetDate.getMonth();
    const targetDay = targetDate.getDate();
    let ayanaSktTe = 'ఉత్తరాయణే';
    let ayanaSktEn = 'Uttaraayane';
    if ((targetMonth === 5 && targetDay >= 22) || targetMonth > 5 && targetMonth < 11 || (targetMonth === 11 && targetDay <= 20)) {
      ayanaSktTe = 'దక్షిణాయనే';
      ayanaSktEn = 'Dakshinaayane';
    }

    // 3. Lunar Month & Rutu
    const curMonthObj = getLunarMonthDetails(targetDate);
    const monthObj = { name: curMonthObj.name, teSkt: curMonthObj.teSkt, enSkt: curMonthObj.enSkt };
    const rutuObj = { teSkt: curMonthObj.rutuSktTe, enSkt: curMonthObj.rutuSktEn };

    // 4. Varam (Monday, Tuesday...)
    const varamObj = sVarams[targetDate.getDay()];

    // 5. Tithi Transit Engine (identically matched to Panchangam)
    const tithiPerDay = 30 / 29.530588853;
    const refTithiEndVal = 9.0;
    const refTithiEndTimeFraction = 8.1667 / 24;
    let tithiFractional = refTithiEndVal + diffDays * tithiPerDay + (t - refTithiEndTimeFraction) * tithiPerDay;
    tithiFractional = (tithiFractional % 30 + 30) % 30;

    const tithiTransT = findDayTransitionFraction(refTithiEndVal, refTithiEndTimeFraction, tithiPerDay, diffDays);
    const tithiTransInDay = tithiTransT >= 0 && tithiTransT <= 1;

    let activeTithiIdx = Math.floor(tithiFractional) % 30;
    if (tithiTransInDay) {
      const minN = (diffDays - refTithiEndTimeFraction) * tithiPerDay + refTithiEndVal;
      const tithiTransN = (Math.ceil(minN) % 30 + 30) % 30;
      activeTithiIdx = t < tithiTransT ? (tithiTransN - 1 + 30) % 30 : tithiTransN % 30;
    }
    const tithiObj = sTithis[activeTithiIdx];
    const pakshaSktTe = tithiObj.paksha === 'Shukla' ? 'శుక్ల పక్షే' : 'కృష్ణ పక్షే';
    const pakshaSktEn = tithiObj.paksha === 'Shukla' ? 'Shukla Pakshe' : 'Krishna Pakshe';

    // 6. Nakshatram Transit Engine
    const nakPerDay = 27 / 27.321661;
    const refNakEndVal = 11.0;
    const refNakEndTimeFraction = 6.6333 / 24;
    let nakFractional = refNakEndVal + diffDays * nakPerDay + (t - refNakEndTimeFraction) * nakPerDay;
    nakFractional = (nakFractional % 27 + 27) % 27;

    const nakTransT = findDayTransitionFraction(refNakEndVal, refNakEndTimeFraction, nakPerDay, diffDays);
    const nakTransInDay = nakTransT >= 0 && nakTransT <= 1;

    let activeNakIdx = Math.floor(nakFractional) % 27;
    if (nakTransInDay) {
      const minN = (diffDays - refNakEndTimeFraction) * nakPerDay + refNakEndVal;
      const nakTransN = (Math.ceil(minN) % 27 + 27) % 27;
      activeNakIdx = t < nakTransT ? (nakTransN - 1 + 27) % 27 : nakTransN % 27;
    }
    const nakObj = sNakshatrams[activeNakIdx];

    // Geography Sanskrit mapping based on hub
    let geoSkt = '';
    let geoEn = '';
    if (location === 'Hyderabad') {
      geoSkt = 'గోదావరి దక్షిణే తీరే, శ్రీశైల ప్రాంత దేశే, స్వర్ణ వృక్ష క్షేత్రే';
      geoEn = 'Godavari Dakshine Theere, Srisaila Pranta Deshe, Swarna Vruksha Kshetre';
    } else if (location === 'Bengaluru') {
      geoSkt = 'కావేరి ఉత్తరే తీరే, వృషభావతి నదీ క్షేత్రే';
      geoEn = 'Kaveri Utthare Theere, Vrushabhavathi Nadi Kshetre';
    } else {
      geoSkt = 'కావేరి ఉత్తరే తీరే, ద్రావిడ దేశే, పాలార్ నదీ సమీపే';
      geoEn = 'Kaveri Utthare Theere, Dravida Deshe, Palar Nadi Samipe';
    }

    // Gothra and Devotee details
    const gothraTe = gothram ? `${gothram} గోత్రస్య` : 'కాశ్యప గోత్రస్య';
    const gothraEn = gothram ? `${gothram} Gothrasya` : 'Kasyapa Gothrasya';
    
    const devoteeTe = devoteeName ? `${devoteeName} నామధేయస్య` : 'భక్త నామధేయస్య';
    const devoteeEn = devoteeName ? `${devoteeName} Namadheyasya` : 'Bhakta Namadheyasya';
    
    const familyTe = familyMembers ? `సకుటుంబస్య సపరివారస్య` : 'సకుటుంబస్య సపరివారస్య';
    const familyEn = familyMembers ? `Sahakutumbasya Saparivarasya` : 'Sahakutumbasya Saparivarasya';

    // Occasion Sanskrit Terminology
    let occasionSktTe = '';
    let occasionSktEn = '';
    let purposeSktTe = '';
    let purposeSktEn = '';
    let ritualEn = '';
    
    if (occasion === 'Ganesh Pooja') {
      occasionSktTe = 'శ్రీ సిద్ధివినాయక దేవతా ప్రీత్యర్థం, సుఖ శాంతి ప్రసాద సిద్ధ్యర్థం';
      occasionSktEn = 'Sri Siddhivinayaka Devata Preetyartham, Sukha Shanti Prasada Siddhyartham';
      purposeSktTe = 'ధ్యాన ఆవాహనాది షోడశోపచార పూజా కర్మ కరిష్యే';
      purposeSktEn = 'Dhyana Aavahanadi Shodashopachara Pooja Karmanam Karishye';
      ritualEn = 'Lord Ganesha Puja to clear obstacles and invoke peace and intellectual wisdom';
    } else if (occasion === 'Lakshmi Pooja') {
      occasionSktTe = 'శ్రీ మహాలక్ష్మీ దేవతా ప్రీత్యర్థం, అష్ట ఐశ్వర్య ధన ధాన్య అభివృద్ధి సిద్ధ్యర్థం';
      occasionSktEn = 'Sri Maha Lakshmi Devata Preetyartham, Ashta Aishwarya Dhana Dhanya Abhivriddhyartham';
      purposeSktTe = 'వరలక్ష్మీ వ్రత కల్ప పూజా కర్మ కరిష్యే';
      purposeSktEn = 'Varalakshmi Vrata Kalpa Pooja Karmanam Karishye';
      ritualEn = 'Goddess Lakshmi Puja to invoke prosperity, wealth, and continuous harmony';
    } else if (occasion === 'Satyanarayana Pooja') {
      occasionSktTe = 'శ్రీ సత్యనారాయణ స్వామి దేవతా ప్రీత్యర్థం, సర్వ కార్య అనుకూలతా సిద్ధ్యర్థం';
      occasionSktEn = 'Sri Satyanarayana Swamy Devata Preetyartham, Sarva Karya Anukoolata Siddhyartham';
      purposeSktTe = 'సత్యనారాయణ స్వామి వ్రత కల్ప పూజా కర్మ కరిష్యే';
      purposeSktEn = 'Sri Satyanarayana Swamy Vrata Kalpa Pooja Karmanam Karishye';
      ritualEn = 'Lord Satyanarayana Swamy Vratam ritual for family health, success, and well-being';
    } else {
      occasionSktTe = 'శ్రీ పరమేశ్వర ప్రీత్యర్థం, జన్మ జన్మాంతర పాప నివారణార్థం, శివ రుద్రాభిషేక పూజా కర్మ కరిష్యే';
      occasionSktEn = 'Sri Parameshwara Preetyartham, Janma Janmantara Papa Nivaranartham, Shiva Rudrabhisheka Pooja Karmanam Karishye';
      purposeSktTe = 'ధ్యాన ఆవాహనాది షోడశోపచార పూజా కర్మ కరిష్యే';
      purposeSktEn = 'Dhyana Aavahanadi Shodashopachara Pooja Karmanam Karishye';
      ritualEn = 'Lord Shiva sacred Rudrabhishekam water/milk oblation to cleanse sins and obtain health';
    }

    const sankalpaMantra = `మమోపాత్త దురితక్షయద్వారా శ్రీపరమేశ్వర ప్రీత్యర్థం,
శుభే శోభనే ముహూర్తే, శ్రీ మహావిష్ణోరాజ్ఞయా ప్రవర్తమానస్య అద్య బ్రాహ్మణః ద్వితీయ పరార్ధే, శ్వేతవరాహకల్పే, వైవస్వత మన్వంతరే, కలియుగే ప్రథమపాదే, జంబూద్వీపే, భరతవర్షే, భరతఖండే, మేరోః దక్షిణదిగ్భాగే, 
${geoSkt},
అస్మిన్ వర్తమానే వ్యావహారిక చాంద్రమానేన, 
${samvatsaram.te}, 
${ayanaSktTe}, 
${rutuObj.teSkt}, 
${monthObj.teSkt}, 
${pakshaSktTe}, 
${tithiObj.teSkt}, 
${varamObj.teSkt}, 
${nakObj.teSkt}, 
శుభయోగ శుభకరణ ఏవంగుణ విశేషణ విశిష్టాయాం శుభతిథౌ,
${gothraTe}, 
${devoteeTe}, 
${familyTe},
క్షేమ స్థైర్య ధైర్య వీర్య విజయ అభయ ఆయురారోగ్య ఐశ్వర్యాభివృద్ధ్యర్థం, ధర్మార్థ కామమోక్ష చతుర్విధ పురుషార్థ ఫల సిద్ధ్యర్థం, 
${occasionSktTe}, 
${purposeSktTe}.

॥ ఓం శాంతిః శాంతిః శాంతిః ॥`;

    const transliteratedMantra = `Mamopatta duritakshaya dvara Sri Parameshwara Preetyartham,
Shubhe Shobhane Muhurthe, Sri Maha Vishnor-Agnaya Pravartamanasya Adya Brahmanaha Dwitiya Parardhe, Shweta Varaha Kalpe, Vaivaswata Manvantare, Kali Yuge Prathama Pade, Jambu Dweepe, Bharata Varshe, Bharata Khende, Meroho Dakshina Digbhage,
${geoEn},
Asmin Vartamane Vyavaharika Chandramanena,
${samvatsaram.en},
${ayanaSktEn},
${rutuObj.enSkt},
${monthObj.enSkt},
${pakshaSktEn},
${tithiObj.enSkt},
${varamObj.enSkt},
${nakObj.enSkt},
Shubhayoga Shubhakarana Evamguna Visheshana Vishishtayaam Shubhathithau,
${gothraEn},
${devoteeEn},
${familyEn},
Kshema Sthairya Dhairya Veerya Vijaya Abhaya Ayurarogya Aishwarya Abhivriddhyartham,
${occasionSktEn},
${purposeSktEn}.

:: Om Shantihi Shantihi Shantihi ::`;

    setSankalpaResult({
      mantraTe: sankalpaMantra,
      mantraEn: transliteratedMantra,
      date: selectedDate,
      time: selectedTime,
      location,
      occasion,
      gothram: gothram || 'కాశ్యప',
      devotee: devoteeName || 'భక్త',
      ritualEn,
      activeTithiName: tithiObj.name,
      activeNakName: nakObj.name
    });
  };

  useEffect(() => {
    generateSankalpam();
  }, [selectedDate, selectedTime, location, occasion, devoteeName, gothram, familyMembers]);

  const handleCopy = () => {
    if (!sankalpaResult) return;
    navigator.clipboard.writeText(sankalpaResult.mantraTe);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 animate-fade-in bg-cream font-sans">
      {/* Page Header */}
      <div className="text-center mb-10">
        <Compass className="mx-auto text-gold w-14 h-14 mb-2 animate-spin-slow" />
        <h1 className="font-cinzel text-4xl md:text-5xl text-maroon font-bold tracking-wide uppercase">
          Dynamic Vedic Sankalpa
        </h1>
        <p className="font-telugu text-gold text-lg mt-1 font-bold">
          శ్రీ గురుపాదుకం షోడశోపచార పూజా సంకల్ప పత్రము
        </p>
        <p className="font-garamond text-xs text-gray-500 max-w-xl mx-auto italic mt-2 uppercase tracking-wider leading-relaxed">
          Generate the exact classical Sanskrit Sankalpa customized in real-time with 2026 Parabhava Samvatsaram Panchangam coordinates and your family gothram.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left column: Devotee coordinates form (5 Cols) */}
        <div className="lg:col-span-5 bg-maroon-dk text-cream border border-gold/30 rounded-xl p-6 shadow-lg space-y-4">
          <h3 className="font-cinzel text-xs text-gold font-bold uppercase tracking-widest border-b border-gold/10 pb-2 mb-3">
            ✦ Input Puja Coordinates
          </h3>

          <div className="flex flex-col">
            <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Ritual Performer Name</label>
            <input
              type="text"
              placeholder="e.g. Ramesh Rao"
              value={devoteeName}
              onChange={(e) => setDevoteeName(e.target.value)}
              className="bg-maroon border border-gold/25 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Performer Gothram (గోత్రం)</label>
            <input
              type="text"
              placeholder="e.g. Bharadwaja"
              value={gothram}
              onChange={(e) => setGothram(e.target.value)}
              className="bg-maroon border border-gold/25 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Family Members names (optional)</label>
            <input
              type="text"
              placeholder="e.g. Laxmi, Karthik (comma separated)"
              value={familyMembers}
              onChange={(e) => setFamilyMembers(e.target.value)}
              className="bg-maroon border border-gold/25 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold"
            />
          </div>

          <div className="flex flex-col">
            <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Occasion / Ritual Puja Type</label>
            <select
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              className="bg-maroon border border-gold/25 rounded px-3 py-2 text-xs text-cream focus:outline-none focus:border-gold cursor-pointer"
            >
              <option value="Ganesh Pooja">Ganesh Pooja (వినాయక పూజ)</option>
              <option value="Lakshmi Pooja">Lakshmi Pooja (వరలక్ష్మి వ్రతం)</option>
              <option value="Satyanarayana Pooja">Satyanarayana Pooja (సత్యనారాయణ వ్రతం)</option>
              <option value="Shiva Pooja">Shiva Rudrabhishekam (శివ రుద్రాభిషేకం)</option>
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div className="flex flex-col">
              <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Pooja Date</label>
              <input
                type="date"
                min="2026-01-01"
                max="2026-12-31"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-maroon border border-gold/25 rounded px-2 py-2 text-[10px] text-cream focus:outline-none focus:border-gold"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Pooja Time</label>
              <input
                type="time"
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="bg-maroon border border-gold/25 rounded px-2 py-2 text-[10px] text-cream focus:outline-none focus:border-gold"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] text-gold-pale font-cinzel uppercase tracking-wider mb-1">Hub Location</label>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="bg-maroon border border-gold/25 rounded px-2 py-2 text-[10px] text-cream focus:outline-none focus:border-gold cursor-pointer"
              >
                <option value="Hyderabad">Hyderabad</option>
                <option value="Bengaluru">Bengaluru</option>
                <option value="Chennai">Chennai</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right column: The Generated Sankalpa Parchment Scroll (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          {sankalpaResult && (
            <div className="bg-[#FAF6EC] border-4 border-double border-gold/60 p-6 md:p-8 rounded-xl shadow-xl relative overflow-hidden print:bg-white print:border-none print:shadow-none">
              {/* Filigree decorative corners */}
              <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-gold/30"></div>
              <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-gold/30"></div>
              <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-gold/30"></div>
              <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-gold/30"></div>

              {/* Scroll Header */}
              <div className="text-center pb-4 mb-4 border-b border-gold/25 print:border-gray-200">
                <FileText size={20} className="mx-auto text-maroon" />
                <h4 className="font-cinzel text-xs font-bold text-maroon uppercase tracking-widest mt-1">Sankalpa Scroll Statement</h4>
                <div className="text-[9px] text-gold font-cinzel uppercase tracking-widest mt-1">
                  {sankalpaResult.occasion} | {sankalpaResult.location}
                </div>
                <div className="text-[10px] bg-maroon/5 border border-gold/15 text-maroon px-2 py-1 rounded inline-block font-cinzel mt-2">
                  Astral Sync: <strong className="text-gold">{sankalpaResult.activeTithiName} Tithi</strong> & <strong className="text-gold">{sankalpaResult.activeNakName} Nakshatram</strong> at {sankalpaResult.time}
                </div>
                <p className="text-[10px] text-gray-500 font-garamond italic mt-2 leading-normal max-w-sm mx-auto">{sankalpaResult.ritualEn}</p>
              </div>

              {/* Interactive Tabs: Telugu Script vs English Transliteration */}
              <div className="space-y-6">
                <div>
                  <h5 className="font-cinzel text-[10px] text-maroon font-bold uppercase tracking-wider mb-2 border-l-2 border-gold pl-2">Telugu Script (తెలుగు సంకల్పము)</h5>
                  <pre className="whitespace-pre-wrap font-telugu text-[13px] text-gray-800 leading-relaxed text-justify bg-white/40 p-4 border border-gold/10 rounded max-h-96 overflow-y-auto font-bold select-all">
                    {sankalpaResult.mantraTe}
                  </pre>
                </div>

                <div>
                  <h5 className="font-cinzel text-[10px] text-maroon font-bold uppercase tracking-wider mb-2 border-l-2 border-gold pl-2">English Transliteration</h5>
                  <pre className="whitespace-pre-wrap font-garamond text-xs text-gray-700 leading-relaxed text-justify bg-white/40 p-4 border border-gold/10 rounded max-h-96 overflow-y-auto select-all">
                    {sankalpaResult.mantraEn}
                  </pre>
                </div>
              </div>

              {/* Action Panel */}
              <div className="flex gap-3 justify-end pt-4 mt-4 border-t border-gold/25 print:hidden">
                <button
                  onClick={handleCopy}
                  className="flex items-center gap-1.5 bg-white hover:bg-maroon/5 border border-maroon/20 text-maroon font-cinzel font-bold text-[9px] uppercase tracking-wider px-3.5 py-2 rounded shadow-xs transition-colors"
                >
                  {copied ? <CheckCircle size={12} className="text-green-600" /> : <Copy size={12} />}
                  {copied ? 'Copied!' : 'Copy Telugu'}
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 bg-maroon hover:bg-maroon-md text-gold-pale font-cinzel font-bold text-[9px] uppercase tracking-wider px-3.5 py-2 rounded shadow-xs transition-all"
                >
                  <Printer size={12} /> Print Scroll
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
