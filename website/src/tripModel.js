import { writeStorage } from "./storage.js";

export const tripCategories = [
  { value: "transport", label: "Տրանսպորտ" },
  { value: "accommodation", label: "Կացարան" },
  { value: "food", label: "Սնունդ" },
  { value: "tickets", label: "Տոմսեր" },
  { value: "entertainment", label: "Ժամանց" },
  { value: "other", label: "Այլ" },
];

export function normalizeBudgetPlan(plan) {
  return Object.fromEntries(tripCategories.map(({ value }) => {
    const rawAmount = plan?.[value];
    if (rawAmount === "" || rawAmount === null || rawAmount === undefined) return [value, ""];
    const amount = Number(rawAmount);
    return [value, Number.isSafeInteger(amount) && amount >= 0 ? amount : ""];
  }));
}

export function calculateBudgetEstimate(plan, travelers, days) {
  if (!Number.isSafeInteger(Number(travelers)) || Number(travelers) < 1) {
    return { error: "Ուղևորների քանակը պետք է լինի դրական ամբողջ թիվ։" };
  }
  if (!Number.isSafeInteger(Number(days)) || Number(days) < 1) {
    return { error: "Ուղևորության օրերի քանակը պետք է լինի դրական ամբողջ թիվ։" };
  }

  const amounts = [];
  for (const category of tripCategories) {
    const rawAmount = plan?.[category.value];
    if (rawAmount === "" || rawAmount === null || rawAmount === undefined) {
      return { error: `Նշեք «${category.label}» բաժնի նախահաշիվը կամ մուտքագրեք 0։` };
    }
    const amount = Number(rawAmount);
    if (!Number.isSafeInteger(amount) || amount < 0) {
      return { error: `«${category.label}» բաժինը նշեք զրոյից մեծ կամ հավասար ամբողջ դրամով։` };
    }
    amounts.push(amount);
  }

  const total = amounts.reduce((sum, amount) => sum + amount, 0);
  if (!Number.isSafeInteger(total)) {
    return { error: "Նախահաշվի ընդհանուր գումարը չափազանց մեծ է։" };
  }

  return {
    total,
    perTraveler: total / Number(travelers),
    perTravelerPerDay: total / Number(travelers) / Number(days),
  };
}

export function newId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getTripDates(start, end) {
  if (!start || !end || end < start) return [];
  const first = new Date(`${start}T00:00:00`);
  const last = new Date(`${end}T00:00:00`);
  const result = [];

  while (first <= last && result.length < 366) {
    result.push(localDateString(first));
    first.setDate(first.getDate() + 1);
  }
  return first <= last ? [] : result;
}

export function createTripDays(start, end, previousDays = []) {
  const dates = getTripDates(start, end);
  if (!dates.length) return null;
  const savedDays = new Map(previousDays.map((day) => [day.date, day]));
  return dates.map((date) => savedDays.get(date) || { date, stops: [] });
}

export function assignDestinationsToDays(days, destinationIds) {
  const nextDays = days.map((day) => ({
    ...day,
    stops: Array.isArray(day.stops) ? [...day.stops] : [],
  }));
  if (!nextDays.length) return nextDays;

  const scheduledIds = new Set(nextDays.flatMap((day) => day.stops.map((stop) => stop.placeId)));
  const missingIds = [...new Set(destinationIds)].filter((placeId) => !scheduledIds.has(placeId));
  const daysAreEmpty = nextDays.every((day) => day.stops.length === 0);

  missingIds.forEach((placeId, index) => {
    let dayIndex = Math.floor(index * nextDays.length / missingIds.length);
    if (!daysAreEmpty) {
      dayIndex = nextDays.reduce((leastFilledIndex, day, currentIndex, allDays) => (
        day.stops.length < allDays[leastFilledIndex].stops.length ? currentIndex : leastFilledIndex
      ), 0);
    }
    nextDays[dayIndex].stops.push({
      id: newId(),
      placeId,
      arrivalTime: "09:00",
      durationMinutes: 60,
      note: "",
    });
  });

  return nextDays;
}

function hasUnreadableText(value) {
  return typeof value === "string" && (/\?{2,}/.test(value) || value.includes("\uFFFD"));
}

function formatRegionLabel(regions) {
  if (regions.length > 2) return `${regions.slice(0, 2).join(", ")} և ևս ${regions.length - 2}`;
  return regions.join(", ");
}

export function normalizeTrip(trip, places = []) {
  const currentDays = Array.isArray(trip.days) ? trip.days : [];
  const days = createTripDays(trip.start, trip.end, currentDays) || currentDays;
  const destinationIds = Array.isArray(trip.destinationIds) ? trip.destinationIds : [];
  const placeById = new Map(places.map((place) => [String(place.id), place]));
  const inferredRegions = [...new Set(destinationIds
    .map((id) => placeById.get(String(id))?.region)
    .filter((region) => typeof region === "string" && region.trim() && !hasUnreadableText(region)))];
  const savedRegions = Array.isArray(trip.regions) ? trip.regions : [];
  const regions = [...new Set([
    ...savedRegions.filter((region) => typeof region === "string" && region.trim() && !hasUnreadableText(region)),
    ...inferredRegions,
  ])];
  const regionLabel = formatRegionLabel(regions);
  const name = hasUnreadableText(trip.name)
    ? `Ուղևորություն՝ ${regionLabel || "Հայաստանում"}`
    : trip.name;
  const description = typeof trip.description === "string" && hasUnreadableText(trip.description)
    ? trip.description.replace(/\?{2,}|\uFFFD+/g, regionLabel || "Հայաստանի մարզերում")
    : trip.description || "";

  return {
    ...trip,
    name,
    description,
    regions: savedRegions.some(hasUnreadableText) ? regions : trip.regions,
    budget: trip.budget === undefined || trip.budget === null ? "" : trip.budget,
    travelers: Number.isSafeInteger(Number(trip.travelers)) && Number(trip.travelers) > 0
      ? Number(trip.travelers)
      : 1,
    budgetPlan: normalizeBudgetPlan(trip.budgetPlan),
    interests: Array.isArray(trip.interests) ? trip.interests : [],
    destinationIds,
    coverPlaceId: trip.coverPlaceId || trip.destinationIds?.[0] || "",
    status: trip.status || "Առաջիկա",
    days: assignDestinationsToDays(days, destinationIds),
    expenses: Array.isArray(trip.expenses) ? trip.expenses : [],
  };
}

export function loadTrips(places = []) {
  try {
    const saved = JSON.parse(localStorage.getItem("armtravel-trips") || "[]");
    if (!Array.isArray(saved)) return [];
    return saved.map((trip) => normalizeTrip(trip, places));
  } catch {
    return [];
  }
}

export function saveTrips(trips) {
  writeStorage("armtravel-trips", trips);
}

export function formatDate(date) {
  if (!date) return "";
  const [year, month, day] = date.split("-");
  return `${day}.${month}.${year}`;
}

export function totalExpenses(expenses) {
  return expenses.reduce((total, expense) => total + Number(expense.amount), 0);
}
