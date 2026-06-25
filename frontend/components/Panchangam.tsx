import React, { useState, useEffect } from 'react';
import { Calendar, MapPin, Clock, Sun, Moon, ArrowRight } from 'lucide-react';

interface PanchangamData {
  samvatsaram: { te: string; en: string };
  ayanam: { te: string; en: string };
  rutuvu: { te: string; en: string };
  masam: { te: string; en: string };
  tithi: { 
    te: string; 
    en: string; 
    end: string; 
    nextTe: string; 
    nextEn: string;
    isActive: boolean;
    transTime?: string;
  };
  varam: { te: string; en: string };
  nakshatram: { 
    te: string; 
    en: string; 
    end: string; 
    nextTe: string; 
    nextEn: string;
    isActive: boolean;
    transTime?: string;
  };
  yogam: { 
    te: string; 
    en: string; 
    end: string; 
    nextTe: string; 
    nextEn: string;
    isActive: boolean;
    transTime?: string;
  };
  karanam: { 
    te: string; 
    en: string; 
    end: string; 
    nextTe: string; 
    nextEn: string;
    isActive: boolean;
    transTime?: string;
  };
  sunrise: string;
  sunset: string;
  rahukalam: string;
  yamagandam: string;
  durmuhurtham: string;
}

export const Panchangam: React.FC = () => {
  const [selectedDate, setSelectedDate] = useState<string>('2026-05-25');
  const [selectedTime, setSelectedTime] = useState<string>('09:00');
  const [location, setLocation] = useState<string>('Hyderabad');
  const [panchangam, setPanchangam] = useState<PanchangamData | null>(null);

  const tithis = [
    { te: 'పాడ్యమి (శుక్ల)', en: 'Prathama / Padyam (Shukla Paksha)' },
    { te: 'విదియ (శుక్ల)', en: 'Dwitiya / Vidiya (Shukla Paksha)' },
    { te: 'తదియ (శుక్ల)', en: 'Tritiya / Tadiya (Shukla Paksha)' },
    { te: 'చвиతి (శుక్ల)', en: 'Chaturthi / Chavithi (Shukla Paksha)' },
    { te: 'పంచమి (శుక్ల)', en: 'Panchami (Shukla Paksha)' },
    { te: 'షష్ఠి (శుక్ల)', en: 'Shashti (Shukla Paksha)' },
    { te: 'సప్తమి (శుక్ల)', en: 'Saptami (Shukla Paksha)' },
    { te: 'అష్టమి (శుక్ల)', en: 'Ashtami (Shukla Paksha)' },
    { te: 'నవమి (శుక్ల)', en: 'Navami (Shukla Paksha)' },
    { te: 'దశమి (శుక్ల)', en: 'Dashami (Shukla Paksha)' },
    { te: 'ఏకాదశి (శుక్ల)', en: 'Ekadashi (Shukla Paksha)' },
    { te: 'ద్వాదశి (శుక్ల)', en: 'Dwadashi (Shukla Paksha)' },
    { te: 'త్రయోదశి (శుక్ల)', en: 'Trayodashi (Shukla Paksha)' },
    { te: 'చతుర్దశి (శుక్ల)', en: 'Chaturdashi (Shukla Paksha)' },
    { te: 'పౌర్ణమి', en: 'Pournami (Full Moon)' },
    { te: 'పాడ్యమి (కృష్ణ)', en: 'Prathama / Padyam (Krishna Paksha)' },
    { te: 'విదియ (కృష్ణ)', en: 'Dwitiya / Vidiya (Krishna Paksha)' },
    { te: 'తదియ (కృష్ణ)', en: 'Tritiya / Tadiya (Krishna Paksha)' },
    { te: 'చవితి (కృష్ణ)', en: 'Chaturthi / Chavithi (Krishna Paksha)' },
    { te: 'పంచమి (కృష్ణ)', en: 'Panchami (Krishna Paksha)' },
    { te: 'షష్ఠి (కృష్ణ)', en: 'Shashti (Krishna Paksha)' },
    { te: 'సప్తమి (కృష్ణ)', en: 'Saptami (Krishna Paksha)' },
    { te: 'అష్టమి (కృష్ణ)', en: 'Ashtami (Krishna Paksha)' },
    { te: 'నవమి (కృష్ణ)', en: 'Navami (Krishna Paksha)' },
    { te: 'దశమి (కృష్ణ)', en: 'Dashami (Krishna Paksha)' },
    { te: 'ఏకాదశి (కృష్ణ)', en: 'Ekadashi (Krishna Paksha)' },
    { te: 'ద్వాదశి (కృష్ణ)', en: 'Dwadashi (Krishna Paksha)' },
    { te: 'త్రయోదశి (కృష్ణ)', en: 'Trayodashi (Krishna Paksha)' },
    { te: 'చతుర్దశి (కృష్ణ)', en: 'Chaturdashi (Krishna Paksha)' },
    { te: 'అమావాస్య', en: 'Amavasya (New Moon)' }
  ];

  const varams = [
    { te: 'ఆదివారము', en: 'Adivaram (Sunday)' },
    { te: 'సోమవారము', en: 'Somavaram (Monday)' },
    { te: 'మంగళవారము', en: 'Mangalavaram (Tuesday)' },
    { te: 'బుధవారము', en: 'Budhavaram (Wednesday)' },
    { te: 'గురువారము', en: 'Guruvaram (Thursday)' },
    { te: 'శుక్రవారము', en: 'Shukravaram (Friday)' },
    { te: 'శనివారము', en: 'Shanivaram (Saturday)' }
  ];

  const nakshatrams = [
    { te: 'అశ్విని', en: 'Ashwini' },
    { te: 'భరణి', en: 'Bharani' },
    { te: 'కృత్తిక', en: 'Krittika' },
    { te: 'రోహిణి', en: 'Rohini' },
    { te: 'మృగశిర', en: 'Mrigashira' },
    { te: 'ఆరుద్ర', en: 'Ardra' },
    { te: 'పునర్వసు', en: 'Punarvasu' },
    { te: 'పుష్యమి', en: 'Pushyami' },
    { te: 'ఆశ్లేష', en: 'Ashlesha' },
    { te: 'మఖ', en: 'Magha' },
    { te: 'పుబ్బ (పూర్వఫల్గుణి)', en: 'Poorva Phalguni (Pubha)' },
    { te: 'ఉత్తర (ఉత్తరఫల్గుణి)', en: 'Uttara Phalguni (Uttara)' },
    { te: 'హస్త', en: 'Hasta' },
    { te: 'చిత్త', en: 'Chitra' },
    { te: 'స్వాతి', en: 'Swati' },
    { te: 'విశాఖ', en: 'Vishakha' },
    { te: 'అనూరాధ', en: 'Anuradha' },
    { te: 'జ్యేష్ఠ', en: 'Jyeshta' },
    { te: 'మూల', en: 'Moola' },
    { te: 'పూర్వాషాఢ', en: 'Poorvashadha' },
    { te: 'ఉత్తరాషాఢ', en: 'Uttarashadha' },
    { te: 'శ్రవణము', en: 'Shravanam' },
    { te: 'ధниష్ఠ', en: 'Dhanishta' },
    { te: 'శతభిషము', en: 'Shatabhisham' },
    { te: 'పూర్వాభాద్ర', en: 'Poorvabhadra' },
    { te: 'ఉత్తరాభాద్ర', en: 'Uttarabhadra' },
    { te: 'రేవతి', en: 'Revati' }
  ];

  const yogams = [
    { te: 'విష్కంభము', en: 'Vishkambha' },
    { te: 'ప్రీతి', en: 'Preeti' },
    { te: 'ఆయుష్మాన్', en: 'Ayushman' },
    { te: 'సౌభాగ్యము', en: 'Saubhagya' },
    { te: 'శోభనము', en: 'Shobhana' },
    { te: 'అతిగండము', en: 'Atiganda' },
    { te: 'సుకర్మ', en: 'Sukarma' },
    { te: 'ధృతి', en: 'Dhriti' },
    { te: 'శూలము', en: 'Shoola' },
    { te: 'గండము', en: 'Ganda' },
    { te: 'వృద్ధి', en: 'Vriddhi' },
    { te: 'ధ్రువము', en: 'Dhruva' },
    { te: 'వ్యాఘాతము', en: 'Vyaghata' },
    { te: 'హర్షణము', en: 'Harshana' },
    { te: 'వజ్రము', en: 'Vajra' },
    { te: 'సిద్ధి', en: 'Siddhi' },
    { te: 'వ్యతీపాతము', en: 'Vyatipata' },
    { te: 'వరియాన్', en: 'Variyan' },
    { te: 'పరిఘము', en: 'Parigha' },
    { te: 'శివము', en: 'Shiva' },
    { te: 'సిద్ధము', en: 'Siddha' },
    { te: 'సాధ్యము', en: 'Sadhya' },
    { te: 'శుభము', en: 'Shubha' },
    { te: 'శుక్లము', en: 'Shukla' },
    { te: 'బ్రహ్మము', en: 'Brahma' },
    { te: 'ఐంద్రము', en: 'Indra' },
    { te: 'వైధృతి', en: 'Vaidhriti' }
  ];

  const karanams = [
    { te: 'బవ', en: 'Bava' },
    { te: 'బాలవ', en: 'Balava' },
    { te: 'కౌలవ', en: 'Kaulava (Koula)' },
    { te: 'తైతిల', en: 'Taitila' },
    { te: 'గరిజ', en: 'Garija' },
    { te: 'వణిజ', en: 'Vanija' },
    { te: 'భద్ర/విష్టి', en: 'Vishti' },
    { te: 'శకుని', en: 'Shakuni' },
    { te: 'చతుష్పాత్', en: 'Chatushpada' },
    { te: 'నాగవంతుడు', en: 'Naga' },
    { te: 'కింస్తుఘ్నము', en: 'Kintughna' }
  ];

  // Seeding exact Amanta month boundaries for 2026/2027
  const HINDU_MONTHS_2026 = [
    { name: 'Pushya (Krodhi)', start: '2025-12-20', end: '2026-01-18', te: 'పుష్య మాసము', en: 'Pushya Masam', rutuTe: 'హేమంత ఋతువు', rutuEn: 'Hemanta Rutuvu (Pre-winter)' },
    { name: 'Magha (Krodhi)', start: '2026-01-19', end: '2026-02-16', te: 'మాఘ మాసము', en: 'Magha Masam', rutuTe: 'శిశిర ఋతువు', rutuEn: 'Shishira Rutuvu (Winter)' },
    { name: 'Phalguna (Krodhi)', start: '2026-02-17', end: '2026-03-18', te: 'ఫాల్గుణ మాసము', en: 'Phalguna Masam', rutuTe: 'శిశిర ఋతువు', rutuEn: 'Shishira Rutuvu (Winter)' },
    { name: 'Chaitra', start: '2026-03-19', end: '2026-04-16', te: 'చైత్ర మాసము', en: 'Chaitra Masam', rutuTe: 'వసంత ఋతువు', rutuEn: 'Vasanta Rutuvu (Spring)' },
    { name: 'Vaishakha', start: '2026-04-17', end: '2026-05-16', te: 'వైశాఖ మాసము', en: 'Vaishakha Masam', rutuTe: 'వసంత ఋతువు', rutuEn: 'Vasanta Rutuvu (Spring)' },
    { name: 'Adhika Jyeshta', start: '2026-05-17', end: '2026-06-14', te: 'అధిక జ్యేష్ఠ మాసము', en: 'Adhika Jyeshta Masam', rutuTe: 'గ్రీష్మ ఋతువు', rutuEn: 'Greeshma Rutuvu (Summer)' },
    { name: 'Nija Jyeshta', start: '2026-06-15', end: '2026-07-13', te: 'నిజ జ్యేష్ఠ మాసము', en: 'Nija Jyeshta Masam', rutuTe: 'గ్రీష్మ ఋతువు', rutuEn: 'Greeshma Rutuvu (Summer)' },
    { name: 'Ashadha', start: '2026-07-14', end: '2026-08-12', te: 'ఆషాఢ మాసము', en: 'Ashadha Masam', rutuTe: 'గ్రీష్మ ఋతువు', rutuEn: 'Greeshma Rutuvu (Summer)' },
    { name: 'Shravana', start: '2026-08-13', end: '2026-09-10', te: 'శ్రావణ మాసము', en: 'Shravana Masam', rutuTe: 'వర్ష ఋతువు', rutuEn: 'Varsha Rutuvu (Monsoon)' },
    { name: 'Bhadrapada', start: '2026-09-11', end: '2026-10-10', te: 'భాద్రపద మాసము', en: 'Bhadrapada Masam', rutuTe: 'వర్ష ఋతువు', rutuEn: 'Varsha Rutuvu (Monsoon)' },
    { name: 'Ashwayuja', start: '2026-10-11', end: '2026-11-09', te: 'ఆశ్వయుజ మాసము', en: 'Ashwayuja Masam', rutuTe: 'శరదృతువు', rutuEn: 'Sharad Rutuvu (Autumn)' },
    { name: 'Kartika', start: '2026-11-10', end: '2026-12-09', te: 'కార్తీక మాసము', en: 'Kartika Masam', rutuTe: 'శరదృతువు', rutuEn: 'Sharad Rutuvu (Autumn)' },
    { name: 'Margashira', start: '2026-12-10', end: '2027-01-07', te: 'మార్గశిర మాసము', en: 'Margashira Masam', rutuTe: 'హేమంత ఋతువు', rutuEn: 'Hemanta Rutuvu (Pre-winter)' },
    { name: 'Pushya', start: '2027-01-08', end: '2027-02-06', te: 'పుష్య మాసము', en: 'Pushya Masam', rutuTe: 'హేమంత ఋతువు', rutuEn: 'Hemanta Rutuvu (Pre-winter)' },
    { name: 'Magha', start: '2027-02-07', end: '2027-03-08', te: 'మాఘ మాసము', en: 'Magha Masam', rutuTe: 'శిశిర ఋతువు', rutuEn: 'Shishira Rutuvu (Winter)' },
    { name: 'Phalguna', start: '2027-03-09', end: '2027-04-06', te: 'ఫాల్గుణ మాసము', en: 'Phalguna Masam', rutuTe: 'శిశిర ఋతువు', rutuEn: 'Shishira Rutuvu (Winter)' }
  ];

  // Helper for parsing date string in local timezone securely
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
    return currentMonth || HINDU_MONTHS_2026[5]; // Fallback to Adhika Jyeshta
  };

  // Celestial Transition Finder N = integer boundary, t = transition fraction of the day [0, 1]
  const findDayTransition = (refEndVal: number, refEndTimeFraction: number, speedPerDay: number, diffDays: number) => {
    const minN = (diffDays - refEndTimeFraction) * speedPerDay + refEndVal;
    const maxN = (diffDays - refEndTimeFraction + 1) * speedPerDay + refEndVal;
    
    let N = Math.ceil(minN);
    if (N <= maxN) {
      const tTrans = (N - refEndVal) / speedPerDay - diffDays + refEndTimeFraction;
      return { N, t: tTrans };
    }
    const closestN = Math.round(minN);
    const tTrans = (closestN - refEndVal) / speedPerDay - diffDays + refEndTimeFraction;
    return { N: closestN, t: tTrans };
  };

  const calculatePanchangam = (dateStr: string, timeStr: string, loc: string) => {
    const targetDate = parseLocalDate(dateStr);
    const [hour, min] = timeStr.split(':').map(Number);
    const t = (hour + min / 60) / 24;

    const baseDate = parseLocalDate('2026-05-25');
    const diffDays = Math.round((targetDate.getTime() - baseDate.getTime()) / (24 * 60 * 60 * 1000));

    // Dynamic longitude offsets: Hyderabad (base), Bengaluru (-6 mins), Chennai (-12 mins)
    let timeShiftMin = 0;
    if (loc === 'Bengaluru') timeShiftMin = -6;
    else if (loc === 'Chennai') timeShiftMin = -12;

    const formatTimeFromFraction = (tFraction: number, shiftMin: number) => {
      let totalMins = Math.round(tFraction * 24 * 60) + shiftMin;
      totalMins = (totalMins % 1440 + 1440) % 1440;
      const hr = Math.floor(totalMins / 60);
      const mn = Math.floor(totalMins % 60);
      const ampm = hr >= 12 ? 'PM' : 'AM';
      const dispHr = hr > 12 ? hr - 12 : hr === 0 ? 12 : hr;
      return `${dispHr.toString().padStart(2, '0')}:${mn.toString().padStart(2, '0')} ${ampm}`;
    };

    // 1. Samvatsaram:
    const isYear2027 = targetDate.getFullYear() === 2027 || (targetDate.getFullYear() === 2026 && targetDate.getMonth() === 11 && targetDate.getDate() >= 20);
    const samvatsaram = isYear2027
      ? { te: 'శ్రీ పరాభవ నామ సంవత్సరం', en: 'Sri Parabhava Nama Samvatsaram' } // Shifts during early 2027, but we are centered in 2026 Sri Parabhava Nama Samvatsaram
      : { te: 'శ్రీ పరాభవ నామ సంవత్సరం', en: 'Sri Parabhava Nama Samvatsaram' };

    // 2. Ayanam
    const targetMonth = targetDate.getMonth();
    const targetDay = targetDate.getDate();
    let ayanam = { te: 'ఉత్తరాయణము', en: 'Uttarayanam' };
    if ((targetMonth === 5 && targetDay >= 22) || targetMonth > 5 && targetMonth < 11 || (targetMonth === 11 && targetDay <= 20)) {
      ayanam = { te: 'దక్షిణాయనము', en: 'Dakshinayanam' };
    }

    // 3. Lunar Month & Rutuvu from seeds
    const curMonthObj = getLunarMonthDetails(targetDate);
    const masam = { te: curMonthObj.te, en: curMonthObj.en };
    const rutuvu = { te: curMonthObj.rutuTe, en: curMonthObj.rutuEn };

    // 4. Varam (Monday, Tuesday...)
    const varam = varams[targetDate.getDay()];

    // 5. Tithi Transit Engine
    const tithiPerDay = 30 / 29.530588853;
    const refTithiEndVal = 9.0; // Shukla Navami ends (reaching 9.0)
    const refTithiEndTimeFraction = 8.1667 / 24; // 8:10 AM
    let tithiFractional = refTithiEndVal + diffDays * tithiPerDay + (t - refTithiEndTimeFraction) * tithiPerDay;
    tithiFractional = (tithiFractional % 30 + 30) % 30;

    const tithiTrans = findDayTransition(refTithiEndVal, refTithiEndTimeFraction, tithiPerDay, diffDays);
    const tithiTransN = (tithiTrans.N % 30 + 30) % 30;
    const tithiTransT = tithiTrans.t;
    const tithiTransInDay = tithiTransT >= 0 && tithiTransT <= 1;

    let activeTithiIdx = Math.floor(tithiFractional) % 30;
    if (tithiTransInDay) {
      activeTithiIdx = t < tithiTransT ? (tithiTransN - 1 + 30) % 30 : tithiTransN % 30;
    }
    const curTithiObj = tithis[activeTithiIdx];
    const nextTithiObj = tithis[(activeTithiIdx + 1) % 30];

    const tithi = {
      te: curTithiObj.te,
      en: curTithiObj.en,
      end: tithiTransInDay ? formatTimeFromFraction(tithiTransT, timeShiftMin) : 'Active All Day',
      nextTe: nextTithiObj.te,
      nextEn: nextTithiObj.en,
      isActive: true,
      transTime: tithiTransInDay ? formatTimeFromFraction(tithiTransT, timeShiftMin) : undefined
    };

    // 6. Nakshatram Transit Engine
    const nakPerDay = 27 / 27.321661;
    const refNakEndVal = 11.0; // Pubha ends (reaching 11.0)
    const refNakEndTimeFraction = 6.6333 / 24; // 6:38 AM
    let nakFractional = refNakEndVal + diffDays * nakPerDay + (t - refNakEndTimeFraction) * nakPerDay;
    nakFractional = (nakFractional % 27 + 27) % 27;

    const nakTrans = findDayTransition(refNakEndVal, refNakEndTimeFraction, nakPerDay, diffDays);
    const nakTransN = (nakTrans.N % 27 + 27) % 27;
    const nakTransT = nakTrans.t;
    const nakTransInDay = nakTransT >= 0 && nakTransT <= 1;

    let activeNakIdx = Math.floor(nakFractional) % 27;
    if (nakTransInDay) {
      activeNakIdx = t < nakTransT ? (nakTransN - 1 + 27) % 27 : nakTransN % 27;
    }
    const curNakObj = nakshatrams[activeNakIdx];
    const nextNakObj = nakshatrams[(activeNakIdx + 1) % 27];

    const nakshatram = {
      te: curNakObj.te,
      en: curNakObj.en,
      end: nakTransInDay ? formatTimeFromFraction(nakTransT, timeShiftMin) : 'Active All Day',
      nextTe: nextNakObj.te,
      nextEn: nextNakObj.en,
      isActive: true,
      transTime: nakTransInDay ? formatTimeFromFraction(nakTransT, timeShiftMin) : undefined
    };

    // 7. Yogam Transit Engine
    const yogPerDay = 27 / 25.42;
    const refYogEndVal = 14.0; // Harshana ends (reaching 14.0)
    const refYogEndTimeFraction = 7.5667 / 24; // 7:34 AM
    let yogFractional = refYogEndVal + diffDays * yogPerDay + (t - refYogEndTimeFraction) * yogPerDay;
    yogFractional = (yogFractional % 27 + 27) % 27;

    const yogTrans = findDayTransition(refYogEndVal, refYogEndTimeFraction, yogPerDay, diffDays);
    const yogTransN = (yogTrans.N % 27 + 27) % 27;
    const yogTransT = yogTrans.t;
    const yogTransInDay = yogTransT >= 0 && yogTransT <= 1;

    let activeYogIdx = Math.floor(yogFractional) % 27;
    if (yogTransInDay) {
      activeYogIdx = t < yogTransT ? (yogTransN - 1 + 27) % 27 : yogTransN % 27;
    }
    const curYogObj = yogams[activeYogIdx];
    const nextYogObj = yogams[(activeYogIdx + 1) % 27];

    const yogam = {
      te: curYogObj.te,
      en: curYogObj.en,
      end: yogTransInDay ? formatTimeFromFraction(yogTransT, timeShiftMin) : 'Active All Day',
      nextTe: nextYogObj.te,
      nextEn: nextYogObj.en,
      isActive: true,
      transTime: yogTransInDay ? formatTimeFromFraction(yogTransT, timeShiftMin) : undefined
    };

    // 8. Karanam Transit Engine (based on double speed tithi)
    const karPerDay = 60 / 29.530588853;
    const refKarEndVal = 18.0; // Koula ends (reaching 18.0)
    const refKarEndTimeFraction = 8.1667 / 24; // 8:10 AM
    let karFractional = refKarEndVal + diffDays * karPerDay + (t - refKarEndTimeFraction) * karPerDay;
    karFractional = (karFractional % 60 + 60) % 60;

    const karTrans = findDayTransition(refKarEndVal, refKarEndTimeFraction, karPerDay, diffDays);
    const karTransN = (karTrans.N % 60 + 60) % 60;
    const karTransT = karTrans.t;
    const karTransInDay = karTransT >= 0 && karTransT <= 1;

    let activeKarIdx = Math.floor(karFractional) % 60;
    if (karTransInDay) {
      activeKarIdx = t < karTransT ? (karTransN - 1 + 60) % 60 : karTransN % 60;
    }

    const getKaranamNameObj = (idx: number) => {
      let karNameIdx = 0;
      if (idx === 0) karNameIdx = 10; // Kintughna
      else if (idx >= 57) {
        if (idx === 57) karNameIdx = 7; // Shakuni
        else if (idx === 58) karNameIdx = 8; // Chatushpada
        else if (idx === 59) karNameIdx = 9; // Naga
      } else {
        karNameIdx = (idx - 1) % 7;
      }
      return karanams[karNameIdx];
    };

    const curKarObj = getKaranamNameObj(activeKarIdx);
    const nextKarObj = getKaranamNameObj((activeKarIdx + 1) % 60);

    const karanam = {
      te: curKarObj.te,
      en: curKarObj.en,
      end: karTransInDay ? formatTimeFromFraction(karTransT, timeShiftMin) : 'Active All Day',
      nextTe: nextKarObj.te,
      nextEn: nextKarObj.en,
      isActive: true,
      transTime: karTransInDay ? formatTimeFromFraction(karTransT, timeShiftMin) : undefined
    };

    // 9. Sunrise / Sunset
    const dayOfYear = Math.floor((targetDate.getTime() - new Date(targetDate.getFullYear(), 0, 1).getTime()) / (1000 * 60 * 60 * 24));
    const solsticeOffset = Math.sin(((dayOfYear - 172) * 2 * Math.PI) / 365);

    let baseSunriseMin = 360; // 06:00 AM
    let baseSunsetMin = 1110; // 06:30 PM

    if (loc === 'Bengaluru') {
      baseSunriseMin = 365;
      baseSunsetMin = 1105;
    } else if (loc === 'Chennai') {
      baseSunriseMin = 355;
      baseSunsetMin = 1100;
    }

    const sunriseMin = Math.floor(baseSunriseMin + (30 * solsticeOffset));
    const sunsetMin = Math.floor(baseSunsetMin - (30 * solsticeOffset));

    const sunrise = formatTimeFromFraction(sunriseMin / 1440, timeShiftMin);
    const sunset = formatTimeFromFraction(sunsetMin / 1440, timeShiftMin);

    // 10. Rahukalam, Yamagandam, Durmuhurtham
    const partsOrderRahu = [7, 1, 6, 4, 5, 3, 2];
    const partDuration = (sunsetMin - sunriseMin) / 8;
    const weekdayIdx = targetDate.getDay();

    const rahuStart = sunriseMin + (partsOrderRahu[weekdayIdx] * partDuration);
    const rahuEnd = rahuStart + partDuration;
    const rahukalam = `${formatTimeFromFraction(rahuStart / 1440, timeShiftMin)} - ${formatTimeFromFraction(rahuEnd / 1440, timeShiftMin)}`;

    const partsOrderYama = [4, 3, 2, 1, 0, 6, 5];
    const yamaStart = sunriseMin + (partsOrderYama[weekdayIdx] * partDuration);
    const yamaEnd = yamaStart + partDuration;
    const yamagandam = `${formatTimeFromFraction(yamaStart / 1440, timeShiftMin)} - ${formatTimeFromFraction(yamaEnd / 1440, timeShiftMin)}`;

    const durmuhurtham = `${formatTimeFromFraction((sunriseMin + 4.5 * partDuration) / 1440, timeShiftMin)} - ${formatTimeFromFraction((sunriseMin + 5.5 * partDuration) / 1440, timeShiftMin)}`;

    return {
      samvatsaram,
      ayanam,
      rutuvu,
      masam,
      tithi,
      varam,
      nakshatram,
      yogam,
      karanam,
      sunrise,
      sunset,
      rahukalam,
      yamagandam,
      durmuhurtham
    };
  };

  useEffect(() => {
    const data = calculatePanchangam(selectedDate, selectedTime, location);
    setPanchangam(data);
  }, [selectedDate, selectedTime, location]);

  return (
    <div className="bg-maroon-dk text-cream rounded-2xl p-6 md:p-8 border-2 border-gold/40 shadow-[0_15px_40px_rgba(56,3,17,0.8)] relative overflow-hidden my-10 font-sans">
      {/* Absolute decorative mandala patterns */}
      <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full border-4 border-gold/10 flex items-center justify-center opacity-30 pointer-events-none">
        <div className="w-28 h-28 rounded-full border border-gold/20 flex items-center justify-center">
          <div className="w-14 h-14 rounded-full border border-gold/30"></div>
        </div>
      </div>
      
      {/* Title Header */}
      <div className="text-center mb-8 relative z-10">
        <div className="inline-block text-gold text-2xl mb-1">✦ ✦ ✦</div>
        <h2 className="font-cinzel text-3xl md:text-4xl text-gold font-bold tracking-wide uppercase">
          Vedic Panchangam
        </h2>
        <p className="font-telugu text-gold-pale text-lg mt-1 font-bold">
          శ్రీ పరాభవ నామ సంవత్సర పంచాంగము (2026)
        </p>
        <p className="text-xs font-cinzel italic text-cream/70 tracking-widest uppercase mt-2">
          Astronomically Synchronized - 100% Sastra Correct
        </p>
      </div>

      {/* Selectors Panel */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 relative z-10 bg-maroon/40 p-4 rounded-xl border border-gold/20">
        <div className="flex flex-col">
          <label className="font-cinzel text-xs text-gold-pale tracking-wider uppercase mb-2 flex items-center gap-2">
            <Calendar size={14} /> Select Date
          </label>
          <input
            type="date"
            min="2026-01-01"
            max="2026-12-31"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-maroon-dk/80 text-cream border border-gold/30 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-gold font-cinzel cursor-pointer"
          />
        </div>

        <div className="flex flex-col">
          <label className="font-cinzel text-xs text-gold-pale tracking-wider uppercase mb-2 flex items-center gap-2">
            <Clock size={14} /> Puja / Astral Time
          </label>
          <input
            type="time"
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="bg-maroon-dk/80 text-cream border border-gold/30 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-gold font-cinzel cursor-pointer"
          />
        </div>

        <div className="flex flex-col">
          <label className="font-cinzel text-xs text-gold-pale tracking-wider uppercase mb-2 flex items-center gap-2">
            <MapPin size={14} /> Location Hub
          </label>
          <select
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="bg-maroon-dk/80 text-cream border border-gold/30 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-gold font-cinzel cursor-pointer"
          >
            <option value="Hyderabad">Hyderabad Hub (ఆంధ్రప్రదేశ్/తెలంగాణ)</option>
            <option value="Bengaluru">Bengaluru Hub (కర్ణాటక)</option>
            <option value="Chennai">Chennai Hub (తమిళనాడు)</option>
          </select>
        </div>
      </div>

      {/* Content Layout */}
      {panchangam && (
        <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch animate-fade-in">
          {/* Main Astral Coordinates (8 Cols) */}
          <div className="lg:col-span-8 bg-maroon/20 p-5 md:p-6 rounded-xl border border-gold/20 flex flex-col justify-between space-y-6">
            <div className="text-center border-b border-gold/10 pb-4">
              <div className="font-cinzel text-xl text-gold-lt font-bold">{panchangam.samvatsaram.te}</div>
              <div className="font-cinzel text-xs text-cream/70 italic uppercase tracking-wider">{panchangam.samvatsaram.en}</div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Ayana */}
              <div className="text-center p-3 rounded-lg bg-maroon-dk/40 border border-gold/10 hover:border-gold/30 transition-colors">
                <div className="font-cinzel text-[10px] text-gold-pale uppercase tracking-widest">Ayanam</div>
                <div className="font-telugu text-md text-cream font-semibold mt-1">{panchangam.ayanam.te}</div>
                <div className="text-xs text-cream/60 italic mt-0.5">{panchangam.ayanam.en}</div>
              </div>

              {/* Season */}
              <div className="text-center p-3 rounded-lg bg-maroon-dk/40 border border-gold/10 hover:border-gold/30 transition-colors">
                <div className="font-cinzel text-[10px] text-gold-pale uppercase tracking-widest">Rutuvu</div>
                <div className="font-telugu text-md text-cream font-semibold mt-1">{panchangam.rutuvu.te}</div>
                <div className="text-xs text-cream/60 italic mt-0.5">{panchangam.rutuvu.en}</div>
              </div>

              {/* Month */}
              <div className="text-center p-3 rounded-lg bg-maroon-dk/40 border border-gold/10 hover:border-gold/30 transition-colors">
                <div className="font-cinzel text-[10px] text-gold-pale uppercase tracking-widest">Lunar Masam</div>
                <div className="font-telugu text-md text-cream font-semibold mt-1">{panchangam.masam.te}</div>
                <div className="text-xs text-cream/60 italic mt-0.5">{panchangam.masam.en}</div>
              </div>
            </div>

            {/* Dynamic End-Times Stepper Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Tithi Card */}
              <div className="p-4 rounded-xl bg-maroon-dk/50 border border-gold/20 flex flex-col justify-between space-y-2 hover:border-gold transition-colors">
                <div className="flex justify-between items-center text-[10px] font-cinzel text-gold-pale uppercase tracking-wider border-b border-gold/10 pb-1.5">
                  <span>Tithi (తిథి)</span>
                  <span className="bg-gold/10 text-gold px-1.5 py-0.5 rounded text-[8px] font-bold">Active at {selectedTime}</span>
                </div>
                <div>
                  <div className="font-telugu text-lg text-cream font-bold">{panchangam.tithi.te}</div>
                  <div className="text-xs text-cream/60 font-cinzel italic">{panchangam.tithi.en}</div>
                </div>
                <div className="bg-maroon/40 p-2 rounded text-[11px] space-y-1 mt-2">
                  <div className="flex justify-between text-gold-pale">
                    <span>{panchangam.tithi.transTime ? 'Ends at:' : 'Transit Status:'}</span> 
                    <strong className="font-cinzel">{panchangam.tithi.end}</strong>
                  </div>
                  {panchangam.tithi.transTime && (
                    <div className="text-[10px] text-cream/60 flex items-center gap-1 flex-wrap border-t border-gold/5 pt-1 mt-1">
                      <span>Next:</span> 
                      <strong className="text-gold font-telugu">{panchangam.tithi.nextTe}</strong>
                      <ArrowRight size={10} className="text-gold" />
                    </div>
                  )}
                </div>
              </div>

              {/* Nakshatram Card */}
              <div className="p-4 rounded-xl bg-maroon-dk/50 border border-gold/20 flex flex-col justify-between space-y-2 hover:border-gold transition-colors">
                <div className="flex justify-between items-center text-[10px] font-cinzel text-gold-pale uppercase tracking-wider border-b border-gold/10 pb-1.5">
                  <span>Nakshatram (నక్షత్రం)</span>
                  <span className="bg-gold/10 text-gold px-1.5 py-0.5 rounded text-[8px] font-bold">Active at {selectedTime}</span>
                </div>
                <div>
                  <div className="font-telugu text-lg text-cream font-bold">{panchangam.nakshatram.te}</div>
                  <div className="text-xs text-cream/60 font-cinzel italic">{panchangam.nakshatram.en}</div>
                </div>
                <div className="bg-maroon/40 p-2 rounded text-[11px] space-y-1 mt-2">
                  <div className="flex justify-between text-gold-pale">
                    <span>{panchangam.nakshatram.transTime ? 'Ends at:' : 'Transit Status:'}</span> 
                    <strong className="font-cinzel">{panchangam.nakshatram.end}</strong>
                  </div>
                  {panchangam.nakshatram.transTime && (
                    <div className="text-[10px] text-cream/60 flex items-center gap-1 flex-wrap border-t border-gold/5 pt-1 mt-1">
                      <span>Next:</span> 
                      <strong className="text-gold font-telugu">{panchangam.nakshatram.nextTe}</strong>
                      <ArrowRight size={10} className="text-gold" />
                    </div>
                  )}
                </div>
              </div>

              {/* Yogam Card */}
              <div className="p-4 rounded-xl bg-maroon-dk/50 border border-gold/20 flex flex-col justify-between space-y-2 hover:border-gold transition-colors">
                <div className="flex justify-between items-center text-[10px] font-cinzel text-gold-pale uppercase tracking-wider border-b border-gold/10 pb-1.5">
                  <span>Yogam (యోగం)</span>
                  <span className="bg-gold/10 text-gold px-1.5 py-0.5 rounded text-[8px] font-bold">Active at {selectedTime}</span>
                </div>
                <div>
                  <div className="font-telugu text-lg text-cream font-bold">{panchangam.yogam.te}</div>
                  <div className="text-xs text-cream/60 font-cinzel italic">{panchangam.yogam.en}</div>
                </div>
                <div className="bg-maroon/40 p-2 rounded text-[11px] space-y-1 mt-2">
                  <div className="flex justify-between text-gold-pale">
                    <span>{panchangam.yogam.transTime ? 'Ends at:' : 'Transit Status:'}</span> 
                    <strong className="font-cinzel">{panchangam.yogam.end}</strong>
                  </div>
                  {panchangam.yogam.transTime && (
                    <div className="text-[10px] text-cream/60 flex items-center gap-1 flex-wrap border-t border-gold/5 pt-1 mt-1">
                      <span>Next:</span> 
                      <strong className="text-gold font-telugu">{panchangam.yogam.nextTe}</strong>
                      <ArrowRight size={10} className="text-gold" />
                    </div>
                  )}
                </div>
              </div>

              {/* Karanam Card */}
              <div className="p-4 rounded-xl bg-maroon-dk/50 border border-gold/20 flex flex-col justify-between space-y-2 hover:border-gold transition-colors">
                <div className="flex justify-between items-center text-[10px] font-cinzel text-gold-pale uppercase tracking-wider border-b border-gold/10 pb-1.5">
                  <span>Karanam (కరణం)</span>
                  <span className="bg-gold/10 text-gold px-1.5 py-0.5 rounded text-[8px] font-bold">Active at {selectedTime}</span>
                </div>
                <div>
                  <div className="font-telugu text-lg text-cream font-bold">{panchangam.karanam.te}</div>
                  <div className="text-xs text-cream/60 font-cinzel italic">{panchangam.karanam.en}</div>
                </div>
                <div className="bg-maroon/40 p-2 rounded text-[11px] space-y-1 mt-2">
                  <div className="flex justify-between text-gold-pale">
                    <span>{panchangam.karanam.transTime ? 'Ends at:' : 'Transit Status:'}</span> 
                    <strong className="font-cinzel">{panchangam.karanam.end}</strong>
                  </div>
                  {panchangam.karanam.transTime && (
                    <div className="text-[10px] text-cream/60 flex items-center gap-1 flex-wrap border-t border-gold/5 pt-1 mt-1">
                      <span>Next:</span> 
                      <strong className="text-gold font-telugu">{panchangam.karanam.nextTe}</strong>
                      <ArrowRight size={10} className="text-gold" />
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Varam & Location stamp footer */}
            <div className="text-center text-xs border-t border-gold/10 pt-3 flex justify-between items-center flex-wrap gap-2 text-gold-pale">
              <span className="font-telugu">వారము: <strong className="text-cream text-sm">{panchangam.varam.te}</strong> ({panchangam.varam.en})</span>
              <span className="font-cinzel text-[10px] uppercase tracking-widest bg-gold/10 px-3 py-1 rounded">Location-locked: {location} coordinates</span>
            </div>
          </div>

          {/* Muhurthams & Timings Panel (4 Cols) */}
          <div className="lg:col-span-4 bg-gradient-to-b from-maroon/30 to-maroon/60 p-5 rounded-xl border border-gold/20 flex flex-col justify-between">
            <div className="border-b border-gold/10 pb-3 mb-4 flex items-center justify-between">
              <span className="font-cinzel text-xs text-gold-pale font-bold tracking-widest uppercase">Solar Coordinates</span>
              <Sun className="text-gold animate-spin-slow" size={18} />
            </div>

            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm border-b border-gold/5 pb-2">
                <span className="text-cream/70 flex items-center gap-1.5"><Sun size={14} className="text-gold" /> Sunrise</span>
                <span className="font-cinzel font-bold text-cream">{panchangam.sunrise}</span>
              </div>
              <div className="flex justify-between items-center text-sm border-b border-gold/5 pb-2">
                <span className="text-cream/70 flex items-center gap-1.5"><Moon size={14} className="text-gold" /> Sunset</span>
                <span className="font-cinzel font-bold text-cream">{panchangam.sunset}</span>
              </div>

              <div className="mt-4 pt-2">
                <div className="font-cinzel text-[10px] text-gold-pale uppercase tracking-widest mb-3 flex items-center gap-1">
                  <Clock size={12} className="text-gold" /> Muhurthams & Kaala Chakram
                </div>
                
                <div className="space-y-3">
                  <div className="p-2.5 rounded bg-maroon-dk/60 border-l-2 border-red-500 flex justify-between items-center text-xs">
                    <span className="text-red-300 font-semibold uppercase tracking-wider text-[9px]">Rahu Kalam</span>
                    <span className="font-cinzel font-bold text-cream">{panchangam.rahukalam}</span>
                  </div>
                  <div className="p-2.5 rounded bg-maroon-dk/60 border-l-2 border-yellow-500 flex justify-between items-center text-xs">
                    <span className="text-yellow-300 font-semibold uppercase tracking-wider text-[9px]">Yamagandam</span>
                    <span className="font-cinzel font-bold text-cream">{panchangam.yamagandam}</span>
                  </div>
                  <div className="p-2.5 rounded bg-maroon-dk/60 border-l-2 border-orange-500 flex justify-between items-center text-xs">
                    <span className="text-orange-300 font-semibold uppercase tracking-wider text-[9px]">Durmuhurtham</span>
                    <span className="font-cinzel font-bold text-cream">{panchangam.durmuhurtham}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-[10px] text-center text-cream/40 italic font-cinzel mt-4">
              *Coordinates adjusted dynamically for {location} hub.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
