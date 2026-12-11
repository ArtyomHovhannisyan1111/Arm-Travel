import { localizePlaceName } from "./placeNames.js";

const categoriesByType = [
  { category: "Քաղաքներ", matches: /քաղաք|city|город/i, interests: ["Մշակույթ"] },
  { category: "Բնություն", matches: /բն|անտառ|ջրվեժ|լիճ|գետ|լեռ|nature|forest|waterfall|lake|river|mountain|природ|лес|водопад|озер|рек|гор/i, interests: ["Բնություն", "Լեռներ"] },
  { category: "Վանքեր", matches: /վանք|եկեղեց|տաճար|monaster|church|temple|монастыр|церк|храм/i, interests: ["Եկեղեցիներ", "Մշակույթ"] },
];
const localizedRegions = {
  "Արագածոտն": { en: "Aragatsotn", ru: "Арагацотн" },
  "Արարատ": { en: "Ararat", ru: "Арарат" },
  "Արմավիր": { en: "Armavir", ru: "Армавир" },
  "Գեղարքունիք": { en: "Gegharkunik", ru: "Гегаркуник" },
  "Կոտայք": { en: "Kotayk", ru: "Котайк" },
  "Լոռի": { en: "Lori", ru: "Лори" },
  "Շիրակ": { en: "Shirak", ru: "Ширак" },
  "Սյունիք": { en: "Syunik", ru: "Сюник" },
  "Տավուշ": { en: "Tavush", ru: "Тавуш" },
  "Վայոց Ձոր": { en: "Vayots Dzor", ru: "Вайоц-Дзор" },
  "Երևան": { en: "Yerevan", ru: "Ереван" },
};
const specialFallbackIds = new Map([
  ["4", "tsitsernakaberd"],
  ["26", "sevanavank"],
  ["50", "harichavank"],
  ["52", "vahanavank"],
]);

function normalized(value) {
  return String(value || "").normalize("NFC").trim().toLocaleLowerCase();
}

function usableText(value) {
  return typeof value === "string"
    && value.trim().length > 0
    && !value.includes("??")
    && !value.includes("\uFFFD");
}

function chooseText(value, fallback = "") {
  return usableText(value) ? value : fallback;
}

function localizedText(record, field, language) {
  const suffix = language === "en" ? "En" : language === "ru" ? "Ru" : "";
  return chooseText(suffix ? record?.[`${field}${suffix}`] : "")
    || chooseText(record?.[field]);
}

export function localizeRegionName(region, language) {
  const entry = Object.entries(localizedRegions).find(([armenian, names]) => (
    region === armenian || region === names.en || region === names.ru
  ));
  return entry ? entry[1][language] || entry[0] : region;
}

function categoryForType(type) {
  return categoriesByType.find(({ matches }) => matches.test(type)) || {
    category: "Պատմական",
    interests: ["Մշակույթ"],
  };
}

function imageForPlace(imageUrl, fallbackImage) {
  if (!usableText(imageUrl)) return fallbackImage;
  if (/^(https?:)?\/\//i.test(imageUrl)) return imageUrl;
  if (fallbackImage) return fallbackImage;
  if (imageUrl.startsWith("/")) return imageUrl;
  return `/${imageUrl}`;
}

export function normalizePlaces(records, cities, fallbackPlaces, language = "hy") {
  const fallbackByName = new Map(fallbackPlaces.map((place) => [normalized(place.name), place]));
  const fallbackById = new Map(fallbackPlaces.map((place) => [place.id, place]));
  const regionByCity = new Map(cities.map((city) => [
    normalized(localizedText(city, "name", language)),
    localizedText(city, "region", language),
  ]));

  return records.map((record) => {
    const fallbackId = specialFallbackIds.get(String(record.id)) || `pr-place-${record.id}`;
    const fallback = fallbackByName.get(normalized(localizedText(record, "name", language)))
      || fallbackById.get(fallbackId);
    const name = language === "hy"
      ? chooseText(localizedText(record, "name", language), fallback?.name || "")
      : chooseText(record?.[language === "en" ? "nameEn" : "nameRu"])
        || localizePlaceName({ ...record, id: record.id }, language)
        || chooseText(record?.name, fallback?.name || "");
    const city = chooseText(localizedText(record, "city", language), fallback?.city || "");
    const type = chooseText(localizedText(record, "type", language), fallback?.type || "");
    const typeCategory = categoryForType(type);
    const rating = Number(record.rating ?? fallback?.rating);

    return {
      ...fallback,
      id: String(fallback?.id ?? record.id),
      backendId: String(record.id),
      name,
      nameHy: fallback?.nameHy || fallback?.name || record.name,
      nameEn: record.nameEn || fallback?.nameEn,
      nameRu: record.nameRu || fallback?.nameRu,
      region: chooseText(regionByCity.get(normalized(city)))
        || chooseText(localizeRegionName(fallback?.region || "", language))
        || localizedText(record, "location", language),
      city,
      type,
      category: fallback?.category || typeCategory.category,
      interests: fallback?.interests || typeCategory.interests,
      rating: Number.isFinite(rating) ? rating.toFixed(1) : "—",
      image: imageForPlace(record.imageUrl || record.imagePath, fallback?.image),
      description: chooseText(localizedText(record, "description", language), fallback?.description || ""),
      latitude: Number(record.latitude ?? fallback?.latitude ?? 40.2),
      longitude: Number(record.longitude ?? fallback?.longitude ?? 44.5),
    };
  });
}
