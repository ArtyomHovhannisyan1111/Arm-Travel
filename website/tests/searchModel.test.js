import assert from "node:assert/strict";
import test from "node:test";
import { getSearchSuggestions, searchPlaces } from "../src/searchModel.js";

const places = [
  {
    name: "Գառնու տաճար",
    city: "Գառնի",
    region: "Կոտայք",
    category: "Պատմական",
    type: "Տաճար",
    description: "Հնագույն տեսարժան վայր",
    interests: ["Մշակույթ"],
  },
  {
    name: "Դիլիջանի անտառներ",
    city: "Դիլիջան",
    region: "Տավուշ",
    category: "Բնություն",
    type: "Անտառ",
    description: "Անտառապատ բնություն",
    interests: ["Բնություն"],
  },
];

test("destination search matches city, region, type, description, and interest", () => {
  assert.deepEqual(searchPlaces(places, "գառնի"), [places[0]]);
  assert.deepEqual(searchPlaces(places, "Տավուշ"), [places[1]]);
  assert.deepEqual(searchPlaces(places, "անտառ"), [places[1]]);
  assert.deepEqual(searchPlaces(places, "Մշակույթ"), [places[0]]);
});

test("destination search applies selected categories and normalizes Armenian text", () => {
  assert.deepEqual(searchPlaces(places, " ԳԱՌՆԻ ", "Պատմական"), [places[0]]);
  assert.deepEqual(searchPlaces(places, "Գառնի", "Բնություն"), []);
  assert.deepEqual(searchPlaces(places, "", "Բնություն"), [places[1]]);
});

test("search suggestions are unique, prefix-matched, and capped", () => {
  assert.deepEqual(getSearchSuggestions(places, "գառ"), ["Գառնու տաճար", "Գառնի"]);
  assert.deepEqual(getSearchSuggestions(places, "ԳԱՌ"), ["Գառնու տաճար", "Գառնի"]);
  assert.deepEqual(getSearchSuggestions(places, "", 3), []);
});
