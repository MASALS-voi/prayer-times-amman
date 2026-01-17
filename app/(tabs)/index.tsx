import { ScrollView, Text, View, RefreshControl, ActivityIndicator } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { PrayerCard } from "@/components/prayer-card";
import { NextPrayerCountdown } from "@/components/next-prayer-countdown";
import { getPrayerTimes } from "@/lib/prayer-api";
import { getPrayerTimingsList, getNextPrayer, getCurrentPrayer } from "@/lib/prayer-utils";
import type { PrayerData } from "@/types/prayer";
import { useColors } from "@/hooks/use-colors";
import { usePrayerNotifications } from "@/hooks/use-prayer-notifications";

export default function HomeScreen() {
  const colors = useColors();
  const [prayerData, setPrayerData] = useState<PrayerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPrayerTimes = useCallback(async () => {
    try {
      setError(null);
      const data = await getPrayerTimes();
      setPrayerData(data);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "حدث خطأ أثناء تحميل أوقات الصلاة";
      setError(errorMessage);
      console.error("Error loading prayer times:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadPrayerTimes();
  }, [loadPrayerTimes]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadPrayerTimes();
  }, [loadPrayerTimes]);

  // إعداد التنبيهات بشكل آمن
  usePrayerNotifications(prayerData?.timings || null);

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">جاري تحميل أوقات الصلاة...</Text>
      </ScreenContainer>
    );
  }

  if (!prayerData) {
    return (
      <ScreenContainer className="items-center justify-center p-6">
        <Text className="text-foreground text-lg text-center font-semibold mb-2">
          عذراً، حدث خطأ
        </Text>
        <Text className="text-muted text-center mb-6">
          {error || "لم نتمكن من تحميل أوقات الصلاة"}
        </Text>
        <Text 
          className="text-primary font-semibold text-center"
          onPress={onRefresh}
        >
          اضغط لإعادة المحاولة
        </Text>
      </ScreenContainer>
    );
  }

  const prayers = getPrayerTimingsList(prayerData.timings);
  const nextPrayerInfo = getNextPrayer(prayerData.timings);
  const currentPrayerInfo = getCurrentPrayer(prayerData.timings);

  return (
    <ScreenContainer>
      <ScrollView
        className="flex-1 px-6"
        contentContainerStyle={{ paddingTop: 20, paddingBottom: 20 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
      >
        {/* Header */}
        <View className="items-center mb-6">
          <Text className="text-3xl font-bold text-foreground mb-2">
            أوقات الصلاة
          </Text>
          <Text className="text-lg text-primary font-semibold">
            عمان، الأردن
          </Text>
          <View className="flex-row gap-4 mt-3">
            <Text className="text-sm text-muted">
              {prayerData.date.gregorian.day} {prayerData.date.gregorian.month.en} {prayerData.date.gregorian.year}
            </Text>
            <Text className="text-sm text-muted">•</Text>
            <Text className="text-sm text-muted">
              {prayerData.date.hijri.day} {prayerData.date.hijri.month.ar} {prayerData.date.hijri.year} هـ
            </Text>
          </View>
        </View>

        {/* Next Prayer Countdown */}
        {nextPrayerInfo && (
          <NextPrayerCountdown nextPrayer={nextPrayerInfo.prayer} />
        )}

        {/* Prayer Times List */}
        <View className="mb-4">
          <Text className="text-lg font-semibold text-foreground mb-3">
            مواقيت الصلاة
          </Text>
          {prayers.map((prayer, index) => (
            <PrayerCard
              key={prayer.name}
              prayer={prayer}
              isCurrent={currentPrayerInfo?.index === index}
              isNext={nextPrayerInfo?.index === index}
            />
          ))}
        </View>

        {/* Sunrise Time */}
        <View className="bg-surface rounded-xl p-4 items-center">
          <Text className="text-muted text-sm mb-1">وقت الشروق</Text>
          <Text className="text-foreground text-xl font-semibold">
            {prayerData.timings.Sunrise}
          </Text>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
