export interface PrayerTiming {
  name: string;
  nameAr: string;
  time: string;
}

export interface PrayerTimings {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
  Sunrise: string;
}

export interface PrayerData {
  timings: PrayerTimings;
  date: {
    readable: string;
    hijri: {
      date: string;
      day: string;
      month: {
        en: string;
        ar: string;
      };
      year: string;
    };
    gregorian: {
      date: string;
      day: string;
      month: {
        en: string;
      };
      year: string;
    };
  };
}

export interface ApiResponse {
  code: number;
  status: string;
  data: PrayerData;
}
