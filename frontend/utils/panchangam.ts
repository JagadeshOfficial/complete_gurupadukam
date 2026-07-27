// frontend/utils/panchangam.ts
// Vedic Panchangam Calculation Engine for Gurupadukam Platform

export interface PanchangamData {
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
  abhijitMuhurtham: string;
  formattedDateStr: string;
}

export const TITHIS = [
  { te: 'పాడ్యమి (శుక్ల)', en: 'Prathama / Padyam (Shukla Paksha)' },
  { te: 'విదియ (శుక్ల)', en: 'Dwitiya / Vidiya (Shukla Paksha)' },
  { te: 'తదియ (శుక్ల)', en: 'Tritiya / Tadiya (Shukla Paksha)' },
  { te: 'చవితి (శుక్ల)', en: 'Chaturthi / Chavithi (Shukla Paksha)' },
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

export const VARAMS = [
  { te: 'ఆదివారము', en: 'Adivaram (Sunday)' },
  { te: 'సోమవారము', en: 'Somavaram (Monday)' },
  { te: 'మంగళవారము', en: 'Mangalavaram (Tuesday)' },
  { te: 'బుధవారము', en: 'Budhavaram (Wednesday)' },
  { te: 'గురువారము', en: 'Guruvaram (Thursday)' },
  { te: 'శుక్రవారము', en: 'Shukravaram (Friday)' },
  { te: 'శనివారము', en: 'Shanivaram (Saturday)' }
];

export const NAKSHATRAMS = [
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
  { te: 'ధనిష్ఠ', en: 'Dhanishta' },
  { te: 'శతభిషము', en: 'Shatabhisham' },
  { te: 'పూర్వాభాద్ర', en: 'Poorvabhadra' },
  { te: 'ఉత్తరాభాద్ర', en: 'Uttarabhadra' },
  { te: 'రేవతి', en: 'Revati' }
];

export const YOGAMS = [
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

export const KARANAMS = [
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
  return currentMonth || HINDU_MONTHS_2026[7]; // Default to Ashadha Masam
};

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

export const calculatePanchangam = (
  dateStr?: string,
  timeStr?: string,
  loc: string = 'Hyderabad'
): PanchangamData => {
  let targetDate: Date;
  if (dateStr && dateStr.trim()) {
    targetDate = parseLocalDate(dateStr);
  } else {
    targetDate = new Date();
  }

  let effectiveTimeStr = timeStr;
  if (!effectiveTimeStr || !effectiveTimeStr.trim()) {
    const d = new Date();
    effectiveTimeStr = `${d.getHours().toString().padStart(2, '0')}:${d.getMinutes().toString().padStart(2, '0')}`;
  }

  const [hour, min] = effectiveTimeStr.split(':').map(Number);
  const t = (hour + min / 60) / 24;

  const baseDate = parseLocalDate('2026-05-25');
  const diffDays = Math.round((targetDate.getTime() - baseDate.getTime()) / (24 * 60 * 60 * 1000));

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

  // 1. Samvatsaram
  const samvatsaram = { te: 'శ్రీ పరాభవ నామ సంవత్సరం', en: 'Sri Parabhava Nama Samvatsaram' };

  // 2. Ayanam
  const targetMonth = targetDate.getMonth();
  const targetDay = targetDate.getDate();
  let ayanam = { te: 'ఉత్తరాయణము', en: 'Uttarayanam' };
  if ((targetMonth === 5 && targetDay >= 22) || (targetMonth > 5 && targetMonth < 11) || (targetMonth === 11 && targetDay <= 20)) {
    ayanam = { te: 'దక్షిణాయనము', en: 'Dakshinayanam' };
  }

  // 3. Lunar Month & Rutuvu
  const curMonthObj = getLunarMonthDetails(targetDate);
  const masam = { te: curMonthObj.te, en: curMonthObj.en };
  const rutuvu = { te: curMonthObj.rutuTe, en: curMonthObj.rutuEn };

  // 4. Varam
  const varam = VARAMS[targetDate.getDay()];

  // 5. Tithi Transit Engine
  const tithiPerDay = 30 / 29.530588853;
  const refTithiEndVal = 9.0;
  const refTithiEndTimeFraction = 8.1667 / 24;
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
  const curTithiObj = TITHIS[activeTithiIdx];
  const nextTithiObj = TITHIS[(activeTithiIdx + 1) % 30];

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
  const refNakEndVal = 11.0;
  const refNakEndTimeFraction = 6.6333 / 24;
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
  const curNakObj = NAKSHATRAMS[activeNakIdx];
  const nextNakObj = NAKSHATRAMS[(activeNakIdx + 1) % 27];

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
  const refYogEndVal = 14.0;
  const refYogEndTimeFraction = 7.5667 / 24;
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
  const curYogObj = YOGAMS[activeYogIdx];
  const nextYogObj = YOGAMS[(activeYogIdx + 1) % 27];

  const yogam = {
    te: curYogObj.te,
    en: curYogObj.en,
    end: yogTransInDay ? formatTimeFromFraction(yogTransT, timeShiftMin) : 'Active All Day',
    nextTe: nextYogObj.te,
    nextEn: nextYogObj.en,
    isActive: true,
    transTime: yogTransInDay ? formatTimeFromFraction(yogTransT, timeShiftMin) : undefined
  };

  // 8. Karanam Transit Engine
  const karPerDay = 60 / 29.530588853;
  const refKarEndVal = 18.0;
  const refKarEndTimeFraction = 8.1667 / 24;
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
    if (idx === 0) karNameIdx = 10;
    else if (idx >= 57) {
      if (idx === 57) karNameIdx = 7;
      else if (idx === 58) karNameIdx = 8;
      else if (idx === 59) karNameIdx = 9;
    } else {
      karNameIdx = (idx - 1) % 7;
    }
    return KARANAMS[karNameIdx];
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

  // 10. Abhijit Muhurtham (8th Muhurtham of 15 daylight parts)
  const daylightDuration = sunsetMin - sunriseMin;
  const muhurthamLen = daylightDuration / 15;
  const abhijitStartMin = sunriseMin + 7 * muhurthamLen;
  const abhijitEndMin = sunriseMin + 8 * muhurthamLen;
  const abhijitMuhurtham = `${formatTimeFromFraction(abhijitStartMin / 1440, timeShiftMin)} - ${formatTimeFromFraction(abhijitEndMin / 1440, timeShiftMin)}`;

  // 11. Rahukalam, Yamagandam, Durmuhurtham
  const partsOrderRahu = [7, 1, 6, 4, 5, 3, 2];
  const partDuration = daylightDuration / 8;
  const weekdayIdx = targetDate.getDay();

  const rahuStart = sunriseMin + (partsOrderRahu[weekdayIdx] * partDuration);
  const rahuEnd = rahuStart + partDuration;
  const rahukalam = `${formatTimeFromFraction(rahuStart / 1440, timeShiftMin)} - ${formatTimeFromFraction(rahuEnd / 1440, timeShiftMin)}`;

  const partsOrderYama = [4, 3, 2, 1, 0, 6, 5];
  const yamaStart = sunriseMin + (partsOrderYama[weekdayIdx] * partDuration);
  const yamaEnd = yamaStart + partDuration;
  const yamagandam = `${formatTimeFromFraction(yamaStart / 1440, timeShiftMin)} - ${formatTimeFromFraction(yamaEnd / 1440, timeShiftMin)}`;

  const durmuhurtham = `${formatTimeFromFraction((sunriseMin + 4.5 * partDuration) / 1440, timeShiftMin)} - ${formatTimeFromFraction((sunriseMin + 5.5 * partDuration) / 1440, timeShiftMin)}`;

  // Formatted date string for ticker banner
  const dayNames = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  const monthNames = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  const formattedDateStr = `${dayNames[targetDate.getDay()]}, ${monthNames[targetDate.getMonth()]} ${targetDate.getDate()}, ${targetDate.getFullYear()}`;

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
    durmuhurtham,
    abhijitMuhurtham,
    formattedDateStr
  };
};

export const getTodayPanchangam = (location: string = 'Hyderabad'): PanchangamData => {
  return calculatePanchangam(undefined, undefined, location);
};
