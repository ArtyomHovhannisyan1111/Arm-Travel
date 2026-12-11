import { useEffect, useMemo, useState } from "react";
import { apiRequest } from "./api";
import { places as fallbackPlaces, regions as fallbackRegions } from "./data";
import { normalizePlaces } from "./destinationData";
import { DestinationContext } from "./destinationContext";
import { useLanguage } from "./LanguageProvider";
import { localizeFallbackPlaces } from "./placeNames";

const localizedFallbackRegions = {
  en: ["Aragatsotn", "Ararat", "Armavir", "Gegharkunik", "Kotayk", "Lori", "Shirak", "Syunik", "Tavush", "Vayots Dzor", "Yerevan"],
  ru: ["Арагацотн", "Арарат", "Армавир", "Гегаркуник", "Котайк", "Лори", "Ширак", "Сюник", "Тавуш", "Вайоц-Дзор", "Ереван"],
};

function hasUsableRegionNames(regions) {
  return regions.length > 0 && regions.every((region) => (
    typeof region.name === "string"
    && !region.name.includes("??")
    && !region.name.includes("\uFFFD")
  ));
}

export function DestinationProvider({ children }) {
  const { language, t } = useLanguage();
  const [data, setData] = useState({
    places: localizeFallbackPlaces(fallbackPlaces, language),
    regions: fallbackRegions,
    loading: true,
    backendError: "",
  });

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      apiRequest("/places", { signal: controller.signal }),
      apiRequest("/regions", { signal: controller.signal }),
      apiRequest("/cities/summary", { signal: controller.signal }),
    ])
      .then(([placeRecords, regionRecords, cities]) => {
        if (!Array.isArray(placeRecords) || !Array.isArray(regionRecords) || !Array.isArray(cities)) {
          throw new Error("Backend returned an unexpected destination catalog.");
        }

        const places = normalizePlaces(placeRecords, cities, fallbackPlaces, language);
        const regions = hasUsableRegionNames(regionRecords)
          ? regionRecords.map((region) => region.name)
          : localizedFallbackRegions[language] || fallbackRegions;
        setData({ places, regions, loading: false, backendError: "" });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setData((current) => ({
          ...current,
          loading: false,
          backendError: t("Backend-ը հասանելի չէ․ ցուցադրվում է տեղական վայրերի ցանկը։"),
        }));
      });

    return () => controller.abort();
  }, [language, t]);

  const localizedData = useMemo(() => ({
    ...data,
    places: localizeFallbackPlaces(data.places, language),
  }), [data, language]);

  return (
    <DestinationContext.Provider value={localizedData}>
      {children}
    </DestinationContext.Provider>
  );
}

