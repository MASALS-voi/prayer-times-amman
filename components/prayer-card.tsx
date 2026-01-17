import { View, Text } from "react-native";
import type { PrayerTiming } from "@/types/prayer";
import { cn } from "@/lib/utils";
import { formatTime12Hour } from "@/lib/prayer-utils";

interface PrayerCardProps {
  prayer: PrayerTiming;
  isCurrent?: boolean;
  isNext?: boolean;
}

export function PrayerCard({ prayer, isCurrent, isNext }: PrayerCardProps) {
  return (
    <View
      className={cn(
        "flex-row items-center justify-between p-4 rounded-xl mb-3",
        isCurrent && "bg-primary",
        isNext && !isCurrent && "bg-accent",
        !isCurrent && !isNext && "bg-surface"
      )}
    >
      <View className="flex-1">
        <Text
          className={cn(
            "text-lg font-semibold",
            isCurrent ? "text-white" : "text-foreground"
          )}
        >
          {prayer.nameAr}
        </Text>
        {isCurrent && (
          <Text className="text-sm text-white opacity-90 mt-1">
            دخل الوقت
          </Text>
        )}
        {isNext && !isCurrent && (
          <Text className="text-sm text-white opacity-90 mt-1">
            الصلاة القادمة
          </Text>
        )}
      </View>
      <Text
        className={cn(
          "text-2xl font-bold",
          isCurrent || isNext ? "text-white" : "text-foreground"
        )}
      >
        {formatTime12Hour(prayer.time)}
      </Text>
    </View>
  );
}
