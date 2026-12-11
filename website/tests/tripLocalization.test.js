import assert from "node:assert/strict";
import test from "node:test";
import { localizeGeneratedTrip } from "../src/tripLocalization.js";

test("previously saved generated trips display their name and description in the selected language", () => {
  const legacyTrip = {
    name: "Ուղևորություն՝ Արագածոտն",
    description: "Ավտոմատ առաջարկ՝ ընտրված հետաքրքրություններին համապատասխան վայրերը խմբավորված են ըստ մարզերի և աշխարհագրական մերձավորության։",
    regions: ["Արագածոտն"],
    interests: ["Մշակույթ"],
    destinationIds: ["place-1"],
    start: "2026-12-10",
    end: "2026-12-10",
    budget: 10000,
  };
  const localizedPlaces = {
    en: [{ id: "place-1", region: "Aragatsotn", interests: ["Մշակույթ"] }],
    ru: [{ id: "place-1", region: "Арагацотн", interests: ["Մշակույթ"] }],
  };

  const english = localizeGeneratedTrip(legacyTrip, localizedPlaces.en, "en");
  const russian = localizeGeneratedTrip(legacyTrip, localizedPlaces.ru, "ru");

  assert.equal(english.name, "Trip: Aragatsotn");
  assert.match(english.description, /^Automatic suggestion:/);
  assert.equal(russian.name, "Поездка: Арагацотн");
  assert.match(russian.description, /^Автоматический маршрут:/);
});

test("manually written trip content is not changed by language switching", () => {
  const trip = { name: "My trip", description: "My personal notes", generatedByArmTravel: false };
  assert.equal(localizeGeneratedTrip(trip, [], "ru"), trip);
});
