import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ApiResponse, PrayerData } from "@/types/prayer";

const API_BASE_URL = "https://api.aladhan.com/v1";
const STORAGE_KEY = "prayer_times_data";
const STORAGE_DATE_KEY = "prayer_times_date";

/**
 * جلب أوقات الصلاة من API
 */
export async function fetchPrayerTimes(): Promise<PrayerData> {
  try {
    const response = await axios.get<ApiResponse>(
      `${API_BASE_URL}/timingsByCity`,
      {
        params: {
          city: "Amman",
          country: "Jordan",
          method: 23, // Ministry of Awqaf, Jordan
        },
      }
    );

    if (response.data.code === 200 && response.data.data) {
      // حفظ البيانات محلياً
      await savePrayerTimesLocally(response.data.data);
      return response.data.data;
    }

    throw new Error("Failed to fetch prayer times");
  } catch (error) {
    console.error("Error fetching prayer times:", error);
    // محاولة جلب البيانات المحفوظة محلياً
    const cachedData = await getCachedPrayerTimes();
    if (cachedData) {
      return cachedData;
    }
    throw error;
  }
}

/**
 * حفظ أوقات الصلاة محلياً
 */
async function savePrayerTimesLocally(data: PrayerData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    await AsyncStorage.setItem(STORAGE_DATE_KEY, new Date().toISOString());
  } catch (error) {
    console.error("Error saving prayer times locally:", error);
  }
}

/**
 * جلب أوقات الصلاة المحفوظة محلياً
 */
export async function getCachedPrayerTimes(): Promise<PrayerData | null> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
    return null;
  } catch (error) {
    console.error("Error getting cached prayer times:", error);
    return null;
  }
}

/**
 * التحقق من حاجة البيانات للتحديث
 */
export async function shouldUpdatePrayerTimes(): Promise<boolean> {
  try {
    const lastUpdate = await AsyncStorage.getItem(STORAGE_DATE_KEY);
    if (!lastUpdate) {
      return true;
    }

    const lastUpdateDate = new Date(lastUpdate);
    const now = new Date();

    // التحديث إذا كان اليوم مختلف
    return (
      lastUpdateDate.getDate() !== now.getDate() ||
      lastUpdateDate.getMonth() !== now.getMonth() ||
      lastUpdateDate.getFullYear() !== now.getFullYear()
    );
  } catch (error) {
    console.error("Error checking update status:", error);
    return true;
  }
}

/**
 * جلب أوقات الصلاة مع التحقق من الحاجة للتحديث
 */
export async function getPrayerTimes(): Promise<PrayerData> {
  const shouldUpdate = await shouldUpdatePrayerTimes();

  if (shouldUpdate) {
    return await fetchPrayerTimes();
  }

  const cached = await getCachedPrayerTimes();
  if (cached) {
    return cached;
  }

  return await fetchPrayerTimes();
}
