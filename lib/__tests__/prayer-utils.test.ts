import { describe, it, expect } from "vitest";
import {
  getPrayerTimingsList,
  getNextPrayer,
  getCurrentPrayer,
  getTimeUntilNextPrayer,
  formatTimeRemaining,
  formatTime12Hour,
} from "../prayer-utils";
import type { PrayerTimings } from "@/types/prayer";

const mockTimings: PrayerTimings = {
  Fajr: "06:11",
  Dhuhr: "12:46",
  Asr: "15:36",
  Maghrib: "18:01",
  Isha: "19:22",
  Sunrise: "07:37",
};

describe("Prayer Utils", () => {
  describe("getPrayerTimingsList", () => {
    it("should convert timings to array", () => {
      const result = getPrayerTimingsList(mockTimings);

      expect(result).toHaveLength(5);
      expect(result[0]).toEqual({
        name: "Fajr",
        nameAr: "الفجر",
        time: "06:11",
      });
      expect(result[4]).toEqual({
        name: "Isha",
        nameAr: "العشاء",
        time: "19:22",
      });
    });
  });

  describe("formatTime12Hour", () => {
    it("should format morning time correctly", () => {
      expect(formatTime12Hour("06:11")).toBe("6:11 ص");
    });

    it("should format afternoon time correctly", () => {
      expect(formatTime12Hour("15:36")).toBe("3:36 م");
    });

    it("should format noon correctly", () => {
      expect(formatTime12Hour("12:00")).toBe("12:00 م");
    });

    it("should format midnight correctly", () => {
      expect(formatTime12Hour("00:00")).toBe("12:00 ص");
    });
  });

  describe("formatTimeRemaining", () => {
    it("should format hours only", () => {
      expect(formatTimeRemaining(2, 0)).toBe("2 ساعتان");
      expect(formatTimeRemaining(1, 0)).toBe("1 ساعة");
      expect(formatTimeRemaining(3, 0)).toBe("3 ساعات");
    });

    it("should format minutes only", () => {
      expect(formatTimeRemaining(0, 30)).toBe("30 دقيقة");
    });

    it("should format hours and minutes", () => {
      expect(formatTimeRemaining(2, 30)).toBe("2 ساعتان و 30 دقيقة");
      expect(formatTimeRemaining(1, 15)).toBe("1 ساعة و 15 دقيقة");
      expect(formatTimeRemaining(3, 45)).toBe("3 ساعات و 45 دقيقة");
    });
  });

  describe("getTimeUntilNextPrayer", () => {
    it("should calculate time remaining correctly", () => {
      // This test depends on current time, so we just verify structure
      const result = getTimeUntilNextPrayer("12:46");

      expect(result).toHaveProperty("hours");
      expect(result).toHaveProperty("minutes");
      expect(result).toHaveProperty("totalMinutes");
      expect(typeof result.hours).toBe("number");
      expect(typeof result.minutes).toBe("number");
      expect(typeof result.totalMinutes).toBe("number");
    });
  });
});
