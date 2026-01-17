import { View, Text } from "react-native";
import { useEffect, useState } from "react";
import type { PrayerTiming } from "@/types/prayer";
import { getTimeUntilNextPrayer, formatTimeRemaining } from "@/lib/prayer-utils";

interface NextPrayerCountdownProps {
  nextPrayer: PrayerTiming;
}

export function NextPrayerCountdown({ nextPrayer }: NextPrayerCountdownProps) {
  const [timeRemaining, setTimeRemaining] = useState(() =>
    getTimeUntilNextPrayer(nextPrayer.time)
  );

  useEffect(() => {
    // تحديث العداد كل دقيقة
    const interval = setInterval(() => {
      setTimeRemaining(getTimeUntilNextPrayer(nextPrayer.time));
    }, 60000); // 60 ثانية

    return () => clearInterval(interval);
  }, [nextPrayer.time]);

  return (
    <View className="bg-primary rounded-2xl p-6 mb-6 items-center">
      <Text className="text-white text-base opacity-90 mb-2">
        الصلاة القادمة
      </Text>
      <Text className="text-white text-3xl font-bold mb-4">
        {nextPrayer.nameAr}
      </Text>
      <View className="bg-white/20 rounded-xl px-6 py-3">
        <Text className="text-white text-xl font-semibold text-center">
          {formatTimeRemaining(timeRemaining.hours, timeRemaining.minutes)}
        </Text>
      </View>
    </View>
  );
}
