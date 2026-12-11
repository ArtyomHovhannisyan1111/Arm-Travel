import assert from "node:assert/strict";
import test from "node:test";
import { formatPlacesCount, formatTripCount, getLanguage, isSupportedLanguage, saveLanguage, supportedLanguages, translate } from "../src/language.js";
import { tripCategories } from "../src/tripModel.js";

test("language preference is persisted and limited to supported languages", () => {
  const originalStorage = globalThis.localStorage;
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) || null,
    setItem: (key, value) => values.set(key, value),
  };

  try {
    assert.equal(getLanguage(), "hy");
    saveLanguage("ru");
    assert.equal(getLanguage(), "ru");
    saveLanguage("fr");
    assert.equal(getLanguage(), "ru");
    assert.equal(isSupportedLanguage("en"), true);
    assert.equal(isSupportedLanguage("fr"), false);
    assert.deepEqual(supportedLanguages.map(({ code, flag }) => [code, flag]), [
      ["hy", "🇦🇲"],
      ["en", "🇬🇧"],
      ["ru", "🇷🇺"],
    ]);
  } finally {
    if (originalStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = originalStorage;
  }
});

test("static labels and counts follow the selected language", () => {
  assert.equal(translate("Վայրեր", "en"), "Places");
  assert.equal(translate("Վայրեր", "ru"), "Места");
  assert.equal(translate("Իմ ճանապարհորդությունները", "en"), "My trips");
  assert.equal(translate("Իմ ճանապարհորդությունները", "ru"), "Мои поездки");
  assert.equal(translate("Անհայտ տեքստ", "en"), "Անհայտ տեքստ");
  assert.equal(formatPlacesCount(1, "en"), "1 place");
  assert.equal(formatPlacesCount(2, "en"), "2 places");
  assert.equal(formatPlacesCount(1, "ru"), "1 место");
  assert.equal(formatPlacesCount(4, "ru"), "4 места");
  assert.equal(formatPlacesCount(5, "ru"), "5 мест");
  assert.equal(formatTripCount(1, "en", "day"), "1 day");
  assert.equal(formatTripCount(2, "en", "day"), "2 days");
  assert.equal(formatTripCount(1, "ru", "traveler"), "1 путешественник");
  assert.equal(formatTripCount(3, "ru", "traveler"), "3 путешественника");
});

test("trip interests and budget categories have complete English and Russian labels", () => {
  const labels = [
    "Լեռներ",
    "Եկեղեցիներ",
    "Լճեր",
    "Բնություն",
    "Մշակույթ",
    ...tripCategories.map(({ label }) => label),
  ];

  for (const language of ["en", "ru"]) {
    for (const label of labels) {
      assert.notEqual(translate(label, language), label, `${label} should be translated to ${language}`);
    }
  }
});
