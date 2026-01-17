import { describe, it, expect, vi, beforeEach } from "vitest";
import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { fetchPrayerTimes, getCachedPrayerTimes, shouldUpdatePrayerTimes } from "../prayer-api";

// Mock axios
vi.mock("axios");

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
}));

describe("Prayer API", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("fetchPrayerTimes", () => {
    it("should fetch prayer times successfully", async () => {
      const mockResponse = {
        data: {
          code: 200,
          status: "OK",
          data: {
            timings: {
              Fajr: "06:11",
              Dhuhr: "12:46",
              Asr: "15:36",
              Maghrib: "18:01",
              Isha: "19:22",
              Sunrise: "07:37",
            },
            date: {
              readable: "17 Jan 2026",
              hijri: {
                date: "28-07-1447",
                day: "28",
                month: {
                  en: "Rajab",
                  ar: "رجب",
                },
                year: "1447",
              },
              gregorian: {
                date: "17-01-2026",
                day: "17",
                month: {
                  en: "January",
                },
                year: "2026",
              },
            },
          },
        },
      };

      vi.mocked(axios.get).mockResolvedValueOnce(mockResponse);

      const result = await fetchPrayerTimes();

      expect(result).toEqual(mockResponse.data.data);
      expect(axios.get).toHaveBeenCalledWith(
        "https://api.aladhan.com/v1/timingsByCity",
        {
          params: {
            city: "Amman",
            country: "Jordan",
            method: 23,
          },
        }
      );
    });

    it("should return cached data if API fails", async () => {
      const cachedData = {
        timings: {
          Fajr: "06:11",
          Dhuhr: "12:46",
          Asr: "15:36",
          Maghrib: "18:01",
          Isha: "19:22",
          Sunrise: "07:37",
        },
        date: {
          readable: "17 Jan 2026",
          hijri: {
            date: "28-07-1447",
            day: "28",
            month: {
              en: "Rajab",
              ar: "رجب",
            },
            year: "1447",
          },
          gregorian: {
            date: "17-01-2026",
            day: "17",
            month: {
              en: "January",
            },
            year: "2026",
          },
        },
      };

      vi.mocked(axios.get).mockRejectedValueOnce(new Error("Network error"));
      vi.mocked(AsyncStorage.getItem).mockResolvedValueOnce(JSON.stringify(cachedData));

      const result = await fetchPrayerTimes();

      expect(result).toEqual(cachedData);
    });
  });

  describe("shouldUpdatePrayerTimes", () => {
    it("should return true if no previous update", async () => {
      vi.mocked(AsyncStorage.getItem).mockResolvedValueOnce(null);

      const result = await shouldUpdatePrayerTimes();

      expect(result).toBe(true);
    });

    it("should return true if date has changed", async () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);

      vi.mocked(AsyncStorage.getItem).mockResolvedValueOnce(yesterday.toISOString());

      const result = await shouldUpdatePrayerTimes();

      expect(result).toBe(true);
    });

    it("should return false if date is the same", async () => {
      const today = new Date();

      vi.mocked(AsyncStorage.getItem).mockResolvedValueOnce(today.toISOString());

      const result = await shouldUpdatePrayerTimes();

      expect(result).toBe(false);
    });
  });
});
