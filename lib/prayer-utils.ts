import type { PrayerTiming, PrayerTimings } from "@/types/prayer";

/**
 * قائمة الصلوات بالترتيب
 */
export const PRAYER_NAMES: Array<{ key: keyof PrayerTimings; nameAr: string }> = [
  { key: "Fajr", nameAr: "الفجر" },
  { key: "Dhuhr", nameAr: "الظهر" },
  { key: "Asr", nameAr: "العصر" },
  { key: "Maghrib", nameAr: "المغرب" },
  { key: "Isha", nameAr: "العشاء" },
];

/**
 * تحويل أوقات الصلاة إلى مصفوفة
 */
export function getPrayerTimingsList(timings: PrayerTimings): PrayerTiming[] {
  return PRAYER_NAMES.map((prayer) => ({
    name: prayer.key,
    nameAr: prayer.nameAr,
    time: timings[prayer.key],
  }));
}

/**
 * الحصول على الصلاة القادمة
 */
export function getNextPrayer(timings: PrayerTimings): {
  prayer: PrayerTiming;
  index: number;
} | null {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  const prayers = getPrayerTimingsList(timings);

  for (let i = 0; i < prayers.length; i++) {
    const prayerTime = parseTime(prayers[i].time);
    if (prayerTime > currentTime) {
      return { prayer: prayers[i], index: i };
    }
  }

  // إذا لم نجد صلاة قادمة اليوم، الصلاة القادمة هي الفجر غداً
  return { prayer: prayers[0], index: 0 };
}

/**
 * الحصول على الصلاة الحالية (التي دخل وقتها)
 */
export function getCurrentPrayer(timings: PrayerTimings): {
  prayer: PrayerTiming;
  index: number;
} | null {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();

  const prayers = getPrayerTimingsList(timings);

  for (let i = prayers.length - 1; i >= 0; i--) {
    const prayerTime = parseTime(prayers[i].time);
    if (currentTime >= prayerTime) {
      return { prayer: prayers[i], index: i };
    }
  }

  // إذا كان الوقت قبل الفجر، الصلاة الحالية هي العشاء من الأمس
  return { prayer: prayers[prayers.length - 1], index: prayers.length - 1 };
}

/**
 * حساب الوقت المتبقي للصلاة القادمة
 */
export function getTimeUntilNextPrayer(nextPrayerTime: string): {
  hours: number;
  minutes: number;
  totalMinutes: number;
} {
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  const prayerTime = parseTime(nextPrayerTime);

  let diff = prayerTime - currentTime;

  // إذا كانت الصلاة القادمة في اليوم التالي (الفجر)
  if (diff < 0) {
    diff = 24 * 60 + diff;
  }

  const hours = Math.floor(diff / 60);
  const minutes = diff % 60;

  return {
    hours,
    minutes,
    totalMinutes: diff,
  };
}

/**
 * تحويل وقت الصلاة (HH:MM) إلى دقائق من منتصف الليل
 */
function parseTime(timeStr: string): number {
  const [hours, minutes] = timeStr.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * تنسيق الوقت المتبقي بالعربية
 */
export function formatTimeRemaining(hours: number, minutes: number): string {
  if (hours === 0) {
    return `${minutes} دقيقة`;
  }

  if (minutes === 0) {
    return `${hours} ${hours === 1 ? "ساعة" : hours === 2 ? "ساعتان" : "ساعات"}`;
  }

  const hourText = hours === 1 ? "ساعة" : hours === 2 ? "ساعتان" : "ساعات";
  return `${hours} ${hourText} و ${minutes} دقيقة`;
}

/**
 * تحويل الوقت من 24 ساعة إلى 12 ساعة
 */
export function formatTime12Hour(time: string): string {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours >= 12 ? "م" : "ص";
  const hours12 = hours % 12 || 12;
  return `${hours12}:${minutes.toString().padStart(2, "0")} ${period}`;
}
