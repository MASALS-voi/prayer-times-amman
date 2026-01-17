import { useEffect, useRef } from "react";
import type { PrayerTimings } from "@/types/prayer";
import {
  requestNotificationPermissions,
  schedulePrayerNotifications,
  shouldRescheduleNotifications,
} from "@/lib/notifications";

/**
 * Hook لإعداد التنبيهات بشكل آمن وبدون تعليق
 */
export function usePrayerNotifications(timings: PrayerTimings | null) {
  const notificationSetupRef = useRef(false);

  useEffect(() => {
    if (!timings || notificationSetupRef.current) {
      return;
    }

    // تشغيل إعداد التنبيهات في الخلفية
    const setupNotifications = async () => {
      try {
        // طلب الإذن (بدون انتظار)
        requestNotificationPermissions().catch((err) => {
          console.error("Error requesting notification permissions:", err);
        });

        // التحقق من حاجة التنبيهات للتحديث
        const shouldReschedule = await shouldRescheduleNotifications();
        if (shouldReschedule) {
          // جدولة التنبيهات (بدون انتظار)
          schedulePrayerNotifications(timings).catch((err) => {
            console.error("Error scheduling notifications:", err);
          });
        }
      } catch (error) {
        console.error("Error in notification setup:", error);
      }
    };

    notificationSetupRef.current = true;
    setupNotifications();
  }, [timings]);
}
