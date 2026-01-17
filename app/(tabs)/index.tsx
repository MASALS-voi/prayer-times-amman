import { ScrollView, Text, View, RefreshControl, ActivityIndicator, Pressable } from "react-native";
import { useState, useEffect, useCallback } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";

interface PrayerTime {
  name: string;
  nameAr: string;
  time: string;
}

export default function HomeScreen() {
  const colors = useColors();
  const [prayers, setPrayers] = useState<PrayerTime[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [date, setDate] = useState("");

  const loadPrayerTimes = useCallback(async () => {
    try {
      // جلب البيانات من API
      const response = await fetch(
        "https://api.aladhan.com/v1/timingsByCity?city=Amman&country=Jordan&method=23"
      );
      const data = await response.json();

      if (data.code === 200) {
        const timings = data.data.timings;
        setPrayers([
          { name: "Fajr", nameAr: "الفجر", time: timings.Fajr },
          { name: "Dhuhr", nameAr: "الظهر", time: timings.Dhuhr },
          { name: "Asr", nameAr: "العصر", time: timings.Asr },
          { name: "Maghrib", nameAr: "المغرب", time: timings.Maghrib },
          { name: "Isha", nameAr: "العشاء", time: timings.Isha },
        ]);
        setDate(data.data.date.readable);
      }
    } catch (error) {
      console.error("Error:", error);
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

  if (loading) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
        <Text className="text-muted mt-4">جاري التحميل...</Text>
      </ScreenContainer>
    );
  }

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
          />
        }
      >
        {/* Header */}
        <View className="items-center mb-6">
          <Text className="text-3xl font-bold text-foreground mb-2">
            أوقات الصلاة
          </Text>
          <Text className="text-lg text-primary font-semibold mb-2">
            عمان، الأردن
          </Text>
          <Text className="text-sm text-muted">{date}</Text>
        </View>

        {/* Prayer Times */}
        <View>
          {prayers.map((prayer) => (
            <View
              key={prayer.name}
              className="flex-row items-center justify-between p-4 rounded-lg mb-3 bg-surface"
            >
              <Text className="text-lg font-semibold text-foreground">
                {prayer.nameAr}
              </Text>
              <Text className="text-2xl font-bold text-primary">
                {prayer.time}
              </Text>
            </View>
          ))}
        </View>

        {/* Refresh Button */}
        <Pressable
          onPress={onRefresh}
          className="mt-6 bg-primary rounded-lg p-4 items-center"
        >
          <Text className="text-white font-semibold">تحديث</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
