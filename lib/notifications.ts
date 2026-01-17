import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { PrayerTimings } from "@/types/prayer";
import { PRAYER_NAMES } from "./prayer-utils";

const NOTIFICATIONS_ENABLED_KEY = "notifications_enabled";
const NOTIFICATIONS_SCHEDULED_KEY = "notifications_scheduled_date";

// إعداد كيفية عرض التنبيهات
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

/**
 * طلب إذن التنبيهات من المستخدم
 */
export async function requestNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== "granted") {
      console.log("Permission not granted for notifications");
      return false;
    }

    await AsyncStorage.setItem(NOTIFICATIONS_ENABLED_KEY, "true");
    return true;
  } catch (error) {
    console.error("Error requesting notification permissions:", error);
    return false;
  }
}

/**
 * التحقق من حالة إذن التنبيهات
 */
export async function checkNotificationPermissions(): Promise<boolean> {
  if (Platform.OS === "web") {
    return false;
  }

  try {
    const { status } = await Notifications.getPermissionsAsync();
    return status === "granted";
  } catch (error) {
    console.error("Error checking notification permissions:", error);
    return false;
  }
}

/**
 * جدولة تنبيه لصلاة واحدة
 */
async function schedulePrayerNotification(
  prayerName: string,
  prayerNameAr: string,
  time: string
): Promise<void> {
  try {
    // تحليل الوقت
    const [hours, minutes] = time.split(":").map(Number);
    const now = new Date();
    const notificationTime = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
      hours,
      minutes,
      0
    );

    // إذا كان الوقت قد مضى اليوم، جدول للغد
    if (notificationTime <= now) {
      notificationTime.setDate(notificationTime.getDate() + 1);
    }

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "🕌 أوقات الصلاة",
        body: `حان الآن وقت صلاة ${prayerNameAr}`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        data: {
          prayer: prayerName,
          time: time,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: notificationTime,
      },
    });

    console.log(`Scheduled notification for ${prayerNameAr} at ${time}`);
  } catch (error) {
    console.error(`Error scheduling notification for ${prayerName}:`, error);
  }
}

/**
 * جدولة جميع تنبيهات الصلاة
 */
export async function schedulePrayerNotifications(
  timings: PrayerTimings
): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  try {
    // التحقق من الإذن
    const hasPermission = await checkNotificationPermissions();
    if (!hasPermission) {
      console.log("No notification permission, skipping scheduling");
      return;
    }

    // إلغاء جميع التنبيهات المجدولة سابقاً
    await Notifications.cancelAllScheduledNotificationsAsync();

    // جدولة تنبيه لكل صلاة
    for (const prayer of PRAYER_NAMES) {
      await schedulePrayerNotification(
        prayer.key,
        prayer.nameAr,
        timings[prayer.key]
      );
    }

    // حفظ تاريخ آخر جدولة
    await AsyncStorage.setItem(
      NOTIFICATIONS_SCHEDULED_KEY,
      new Date().toISOString()
    );

    console.log("All prayer notifications scheduled successfully");
  } catch (error) {
    console.error("Error scheduling prayer notifications:", error);
  }
}

/**
 * التحقق من حاجة التنبيهات للتحديث
 */
export async function shouldRescheduleNotifications(): Promise<boolean> {
  try {
    const lastScheduled = await AsyncStorage.getItem(NOTIFICATIONS_SCHEDULED_KEY);
    if (!lastScheduled) {
      return true;
    }

    const lastScheduledDate = new Date(lastScheduled);
    const now = new Date();

    // إعادة الجدولة إذا كان اليوم مختلف
    return (
      lastScheduledDate.getDate() !== now.getDate() ||
      lastScheduledDate.getMonth() !== now.getMonth() ||
      lastScheduledDate.getFullYear() !== now.getFullYear()
    );
  } catch (error) {
    console.error("Error checking reschedule status:", error);
    return true;
  }
}

/**
 * إلغاء جميع التنبيهات
 */
export async function cancelAllNotifications(): Promise<void> {
  if (Platform.OS === "web") {
    return;
  }

  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    await AsyncStorage.removeItem(NOTIFICATIONS_SCHEDULED_KEY);
    console.log("All notifications cancelled");
  } catch (error) {
    console.error("Error cancelling notifications:", error);
  }
}

/**
 * الحصول على عدد التنبيهات المجدولة
 */
export async function getScheduledNotificationsCount(): Promise<number> {
  if (Platform.OS === "web") {
    return 0;
  }

  try {
    const notifications = await Notifications.getAllScheduledNotificationsAsync();
    return notifications.length;
  } catch (error) {
    console.error("Error getting scheduled notifications:", error);
    return 0;
  }
}
