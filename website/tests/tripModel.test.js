import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import test from "node:test";
import { repositoryPlaces } from "../src/repositoryPlaces.js";
import {
  assignDestinationsToDays,
  calculateBudgetEstimate,
  createTripDays,
  getTripDates,
  normalizeBudgetPlan,
  normalizeTrip,
  totalExpenses,
} from "../src/tripModel.js";
import { generateTripPlan } from "../src/tripGenerator.js";

test("imported destination catalog covers all regions with usable data and local photos", () => {
  const expectedRegions = [
    "Արագածոտն", "Արարատ", "Արմավիր", "Գեղարքունիք", "Երևան", "Լոռի",
    "Կոտայք", "Շիրակ", "Սյունիք", "Վայոց Ձոր", "Տավուշ",
  ];
  const supportedInterests = ["Լեռներ", "Եկեղեցիներ", "Լճեր", "Բնություն", "Մշակույթ"];
  const imageDirectory = new URL("../public/images/places/", import.meta.url);

  assert.equal(repositoryPlaces.length, 69);
  assert.equal(new Set(repositoryPlaces.map((place) => place.id)).size, repositoryPlaces.length);
  assert.deepEqual(
    [...new Set(repositoryPlaces.map((place) => place.region))].sort(),
    expectedRegions.sort()
  );

  for (const place of repositoryPlaces) {
    assert.ok(place.city);
    assert.ok(place.name);
    assert.ok(place.description);
    assert.ok(Number.isFinite(place.latitude) && Number.isFinite(place.longitude));
    assert.ok(place.interests.length > 0);
    assert.ok(place.interests.every((interest) => supportedInterests.includes(interest)));
    if (place.imageFile) assert.ok(existsSync(new URL(place.imageFile, imageDirectory)), place.imageFile);
  }

  assert.equal(repositoryPlaces.find((place) => place.name === "Սաղմոսավանք").coordinatesNeedVerification, true);
});

test("trip generation can select destinations from every imported region", () => {
  const regionNames = [...new Set(repositoryPlaces.map((place) => place.region))];

  for (const region of regionNames) {
    const result = generateTripPlan({
      interests: ["Մշակույթ"],
      regions: [region],
      days: 1,
      startDate: "2026-12-01",
      budget: 0,
      places: repositoryPlaces,
    });

    assert.ok(result.trip, `${region}: ${result.error}`);
    assert.ok(result.trip.destinationIds.length > 0);
    assert.ok(result.trip.destinationIds.every((id) => repositoryPlaces.find((place) => place.id === id)?.region === region));
  }
});

test("trip generation includes every catalog place in a selected region without interest matches", () => {
  const yerevanPlaces = repositoryPlaces.filter((place) => place.region === "Երևան");
  const result = generateTripPlan({
    interests: ["Լճեր"],
    regions: ["Երևան"],
    days: 1,
    startDate: "2026-12-01",
    budget: 0,
    places: repositoryPlaces,
  });

  assert.ok(result.trip, result.error);
  assert.deepEqual(new Set(result.trip.destinationIds), new Set(yerevanPlaces.map((place) => place.id)));
  assert.match(result.trip.description, /Երևան/);
  assert.match(result.trip.description, /ներառվել են դրանց կատալոգի բոլոր վայրերը/);
});

test("getTripDates includes both endpoints and rejects invalid or overlong ranges", () => {
  assert.deepEqual(getTripDates("2026-12-30", "2027-01-01"), [
    "2026-12-30",
    "2026-12-31",
    "2027-01-01",
  ]);
  assert.deepEqual(getTripDates("2026-12-31", "2026-12-30"), []);
  assert.deepEqual(getTripDates("2026-01-01", "2027-01-02"), []);
});

test("createTripDays preserves existing stops and creates newly added days", () => {
  const savedDay = { date: "2026-12-01", stops: [{ id: "stop-1", placeId: "garni" }] };
  assert.deepEqual(createTripDays("2026-12-01", "2026-12-02", [savedDay]), [
    savedDay,
    { date: "2026-12-02", stops: [] },
  ]);
});

test("normalizeTrip distributes legacy and unscheduled destinations across trip days", () => {
  const legacy = normalizeTrip({
    id: "legacy",
    name: "Old trip",
    start: "2026-12-01",
    end: "2026-12-02",
    destinationIds: ["garni", "sevanavank"],
  });
  assert.deepEqual(legacy.days.map((day) => day.stops.map((stop) => stop.placeId)), [
    ["garni"],
    ["sevanavank"],
  ]);
  assert.equal(legacy.travelers, 1);
  assert.deepEqual(legacy.budgetPlan, {
    transport: "",
    accommodation: "",
    food: "",
    tickets: "",
    entertainment: "",
    other: "",
  });
  assert.ok(legacy.days.flatMap((day) => day.stops).every((stop) => stop.arrivalTime === "09:00"));

  const planned = normalizeTrip({
    id: "planned",
    name: "New trip",
    start: "2026-12-01",
    end: "2026-12-01",
    destinationIds: ["garni"],
    days: [{ date: "2026-12-01", stops: [] }],
  });
  assert.deepEqual(planned.days[0].stops.map((stop) => stop.placeId), ["garni"]);
});

test("normalizeTrip repairs unreadable saved trip regions, names, and generated descriptions", () => {
  const repaired = normalizeTrip({
    id: "damaged",
    name: "Ուղևորություն՝ ??????",
    description: "Այս մարզերում ընտրված վայրերը՝ ??????։",
    regions: ["??????"],
    start: "2026-12-01",
    end: "2026-12-01",
    destinationIds: ["pr-place-1"],
  }, repositoryPlaces);

  assert.equal(repaired.name, "Ուղևորություն՝ Երևան");
  assert.equal(repaired.description, "Այս մարզերում ընտրված վայրերը՝ Երևան։");
  assert.deepEqual(repaired.regions, ["Երևան"]);
});

test("assignDestinationsToDays preserves assigned stops and schedules every missing destination", () => {
  const days = [
    { date: "2026-12-01", stops: [{ id: "existing", placeId: "garni" }] },
    { date: "2026-12-02", stops: [] },
    { date: "2026-12-03", stops: [] },
  ];
  const assigned = assignDestinationsToDays(days, ["garni", "sevan", "jermuk"]);

  assert.deepEqual(assigned.map((day) => day.stops.map((stop) => stop.placeId)), [
    ["garni"],
    ["sevan"],
    ["jermuk"],
  ]);
  assert.equal(assigned[0].stops[0].id, "existing");
});

test("totalExpenses sums AMD amounts stored as numbers or numeric strings", () => {
  assert.equal(totalExpenses([{ amount: 1250 }, { amount: "3750" }]), 5000);
});

test("budget estimate totals all categories and calculates per-traveler and daily costs", () => {
  const plan = {
    transport: 10000,
    accommodation: 20000,
    food: 15000,
    tickets: 5000,
    entertainment: 0,
    other: 0,
  };
  assert.deepEqual(calculateBudgetEstimate(plan, 2, 5), {
    total: 50000,
    perTraveler: 25000,
    perTravelerPerDay: 5000,
  });
  assert.deepEqual(normalizeBudgetPlan({ transport: "1200", food: -1 }), {
    transport: 1200,
    accommodation: "",
    food: "",
    tickets: "",
    entertainment: "",
    other: "",
  });
});

test("budget estimate rejects incomplete, invalid, and unsafe totals", () => {
  const plan = {
    transport: 100,
    accommodation: 0,
    food: 0,
    tickets: 0,
    entertainment: 0,
    other: 0,
  };
  assert.match(calculateBudgetEstimate({ ...plan, food: "" }, 1, 1).error, /Սնունդ/);
  assert.ok(calculateBudgetEstimate({ ...plan, transport: -1 }, 1, 1).error);
  assert.ok(calculateBudgetEstimate(plan, 0, 1).error);
  assert.ok(calculateBudgetEstimate(plan, 1, 0).error);
  assert.ok(calculateBudgetEstimate({
    ...plan,
    transport: Number.MAX_SAFE_INTEGER,
    food: 1,
  }, 1, 1).error);
});

test("generateTripPlan filters by region, distributes destinations across days, and stores the budget", () => {
  const places = [
    { id: "gyumri", region: "Շիրակ", interests: ["Մշակույթ"], latitude: 40.79, longitude: 43.84 },
    { id: "harich", region: "Շիրակ", interests: ["Եկեղեցիներ", "Մշակույթ"], latitude: 40.605, longitude: 43.976 },
    { id: "sevan", region: "Գեղարքունիք", interests: ["Եկեղեցիներ", "Մշակույթ"], latitude: 40.5646, longitude: 44.9537 },
    { id: "noratus", region: "Գեղարքունիք", interests: ["Լճեր"], latitude: 40.3742, longitude: 45.1845 },
    { id: "lake-in-shirak", region: "Շիրակ", interests: ["Լճեր"], latitude: 40.65, longitude: 44.02 },
    { id: "jermuk", region: "Վայոց Ձոր", interests: ["Լեռներ"], latitude: 39.8423, longitude: 45.6696 },
  ];
  const result = generateTripPlan({
    interests: ["Մշակույթ", "Եկեղեցիներ"],
    regions: ["Շիրակ", "Գեղարքունիք"],
    days: 2,
    startDate: "2026-12-30",
    budget: 80000,
    places,
  });

  assert.ok(result.trip);
  assert.equal(result.trip.start, "2026-12-30");
  assert.equal(result.trip.end, "2026-12-31");
  assert.equal(result.trip.budget, 80000);
  assert.deepEqual(new Set(result.trip.destinationIds), new Set(["gyumri", "harich", "sevan"]));
  assert.deepEqual(result.trip.interests, ["Մշակույթ", "Եկեղեցիներ"]);
  assert.equal(result.trip.days.length, 2);
  assert.deepEqual(new Set(result.trip.days.flatMap((day) => day.stops.map((stop) => stop.placeId))), new Set(result.trip.destinationIds));

  const oneDay = generateTripPlan({
    interests: ["Մշակույթ", "Եկեղեցիներ"],
    regions: ["Շիրակ", "Գեղարքունիք"],
    days: 1,
    startDate: "2026-12-30",
    budget: 80000,
    places,
  });
  assert.equal(oneDay.trip.destinationIds.length, 3);
  assert.equal(oneDay.trip.days[0].stops.length, 3);

  const withUnavailableRegion = generateTripPlan({
    interests: ["Մշակույթ", "Եկեղեցիներ"],
    regions: ["Շիրակ", "Արագածոտն"],
    days: 1,
    startDate: "2026-12-30",
    budget: 80000,
    places,
  });
  assert.deepEqual(new Set(withUnavailableRegion.trip.destinationIds), new Set(["gyumri", "harich"]));
  assert.deepEqual(withUnavailableRegion.trip.regions, ["Շիրակ", "Արագածոտն"]);
  assert.match(withUnavailableRegion.trip.description, /Արագածոտն/);
});

test("generateTripPlan honors a selected return date and rejects an invalid return range", () => {
  const input = {
    interests: ["Մշակույթ"],
    regions: ["Կոտայք"],
    startDate: "2026-12-01",
    endDate: "2026-12-04",
    budget: 10000,
    places: repositoryPlaces,
  };
  const result = generateTripPlan(input);

  assert.ok(result.trip, result.error);
  assert.equal(result.trip.start, input.startDate);
  assert.equal(result.trip.end, input.endDate);
  assert.deepEqual(result.trip.days.map((day) => day.date), [
    "2026-12-01",
    "2026-12-02",
    "2026-12-03",
    "2026-12-04",
  ]);
  assert.ok(generateTripPlan({ ...input, endDate: "2026-11-30" }).error);
  assert.ok(generateTripPlan({ ...input, endDate: "2028-01-01" }).error);
});

test("generated trip names and descriptions use the selected language", () => {
  const place = { id: "sevan", region: "Gegharkunik", interests: ["Nature"] };
  const plan = {
    interests: ["Nature"],
    regions: ["Gegharkunik"],
    days: 1,
    startDate: "2026-12-10",
    budget: 10000,
    places: [place],
  };

  const english = generateTripPlan({ ...plan, language: "en" }).trip;
  const russian = generateTripPlan({ ...plan, language: "ru" }).trip;

  assert.equal(english.name, "Trip: Gegharkunik");
  assert.match(english.description, /^Automatic suggestion:/);
  assert.equal(russian.name, "Поездка: Gegharkunik");
  assert.match(russian.description, /^Автоматический маршрут:/);
});

test("generateTripPlan rejects missing regions, invalid duration, dates, and budget", () => {
  const places = [{ id: "garni", region: "Կոտայք", interests: ["Մշակույթ"], latitude: 40.1129, longitude: 44.7296 }];
  const input = { interests: ["Մշակույթ"], regions: ["Կոտայք"], days: 1, startDate: "2026-12-01", budget: 10000, places };

  assert.ok(generateTripPlan({ ...input, regions: [] }).error);
  assert.ok(generateTripPlan({ ...input, interests: [] }).error);
  assert.ok(generateTripPlan({ ...input, days: 367 }).error);
  assert.ok(generateTripPlan({ ...input, startDate: "2026-02-31" }).error);
  assert.ok(generateTripPlan({ ...input, budget: "" }).error);
  const withNoInterestMatches = generateTripPlan({ ...input, interests: ["Լճեր"] });
  assert.deepEqual(withNoInterestMatches.trip.destinationIds, ["garni"]);
});
