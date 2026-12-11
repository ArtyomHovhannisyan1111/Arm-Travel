import { localizeRegionName } from "./destinationData.js";
import { generateTripPlan } from "./tripGenerator.js";

export function localizeGeneratedTrip(trip, places, language) {
  const isGenerated = trip.generatedByArmTravel === true
    || (trip.generatedByArmTravel !== false && trip.description?.startsWith("Ավտոմատ առաջարկ՝"));
  if (!isGenerated) return trip;

  const availableRegions = new Set(places.map((place) => place.region));
  const storedRegions = Array.isArray(trip.regions)
    ? trip.regions.map((region) => localizeRegionName(region, language)).filter((region) => availableRegions.has(region))
    : [];
  const destinationRegions = trip.destinationIds
    .map((id) => places.find((place) => String(place.id) === String(id))?.region)
    .filter(Boolean);
  const regions = [...new Set([...storedRegions, ...destinationRegions])];
  const result = regions.length
    ? generateTripPlan({
      interests: trip.interests,
      regions,
      startDate: trip.start,
      endDate: trip.end,
      budget: Number(trip.budget) || 0,
      places,
      language,
    })
    : null;

  if (result?.trip) return { ...trip, name: result.trip.name, description: result.trip.description };

  const regionLabel = language === "en" ? "Armenia" : language === "ru" ? "Армения" : "Հայաստան";
  return {
    ...trip,
    name: language === "en" ? `Trip: ${regionLabel}` : language === "ru" ? `Поездка: ${regionLabel}` : `Ուղևորություն՝ ${regionLabel}`,
    description: language === "en"
      ? "Automatically generated from your selected interests. Destinations are grouped by region and proximity. Budget fit was not assessed because reliable travel price data is unavailable."
      : language === "ru"
        ? "Маршрут автоматически составлен с учётом выбранных интересов. Места сгруппированы по регионам и близости. Соответствие бюджету не оценивалось из-за отсутствия достоверных данных о ценах."
        : "Ավտոմատ կազմված ուղևորություն՝ ըստ ընտրված հետաքրքրությունների։ Վայրերը խմբավորված են ըստ մարզերի և մոտիկության։ Գների հավաստի տվյալների բացակայության պատճառով բյուջեի համապատասխանությունը չի գնահատվել։",
  };
}
