import assert from "node:assert/strict";
import test from "node:test";
import { normalizePlaces } from "../src/destinationData.js";
import { localizeFallbackPlaces } from "../src/placeNames.js";
import { repositoryPlaces } from "../src/repositoryPlaces.js";

test("API places retain known frontend IDs and enrich from backend fields", () => {
  const [place] = normalizePlaces(
    [{
      id: 21,
      name: "Սևանավանք",
      city: "Սևան",
      type: "Վանք",
      rating: 4.9,
      latitude: 40.5,
      longitude: 44.9,
    }],
    [{ name: "Սևան", region: "Գեղարքունիք" }],
    [{
      id: "sevanavank",
      name: "Սևանավանք",
      city: "Սևան",
      region: "Գեղարքունիք",
      category: "Վանքեր",
      image: "/images/sevanavanq.jpg",
    }]
  );

  assert.equal(place.id, "sevanavank");
  assert.equal(place.backendId, "21");
  assert.equal(place.region, "Գեղարքունիք");
  assert.equal(place.category, "Վանքեր");
  assert.equal(place.image, "/images/sevanavanq.jpg");
  assert.equal(place.rating, "4.9");
});

test("unknown API places receive usable categories, images, and coordinates", () => {
  const [place] = normalizePlaces(
    [{
      id: 22,
      name: "Թեստ ջրվեժ",
      city: "Օձուն",
      type: "Ջրվեժ",
      imageUrl: "images/waterfall.jpg",
      latitude: 40.1,
      longitude: 44.2,
    }],
    [{ name: "Օձուն", region: "Լոռի" }],
    []
  );

  assert.equal(place.id, "22");
  assert.equal(place.category, "Բնություն");
  assert.ok(place.interests.includes("Բնություն"));
  assert.equal(place.region, "Լոռի");
  assert.equal(place.image, "/images/waterfall.jpg");
});

test("localized catalog fields take precedence over Armenian fields in English and Russian", () => {
  const fallbackPlaces = [{
    id: "pr-place-1",
    name: "Հանրապետության հրապարակ",
    city: "Երևան",
    region: "Երևան",
    category: "Պատմական",
    image: "/images/republic.jpg",
  }];
  const cases = [
    { language: "en", name: "Republic Square", city: "Yerevan", region: "Yerevan", type: "Memorial complex" },
    { language: "ru", name: "Площадь Республики", city: "Ереван", region: "Ереван", type: "Мемориальный комплекс" },
  ];

  for (const item of cases) {
    const [place] = normalizePlaces(
      [{
        id: 1,
        name: "Հանրապետության հրապարակ",
        nameEn: "Republic Square",
        nameRu: "Площадь Республики",
        city: "Երևան",
        cityEn: "Yerevan",
        cityRu: "Ереван",
        location: "Երևան",
        locationEn: "Yerevan",
        locationRu: "Ереван",
        type: "Հուշահամալիր",
        typeEn: "Memorial complex",
        typeRu: "Мемориальный комплекс",
        description: "Երևանի կենտրոնական հրապարակը",
        descriptionEn: "Central square in Yerevan",
        descriptionRu: "Центральная площадь Еревана",
      }],
      [{
        name: "Երևան",
        nameEn: "Yerevan",
        nameRu: "Ереван",
        region: "Երևան",
        regionEn: "Yerevan",
        regionRu: "Ереван",
      }],
      fallbackPlaces,
      item.language
    );

    assert.equal(place.name, item.name);
    assert.equal(place.city, item.city);
    assert.equal(place.region, item.region);
    assert.equal(place.type, item.type);
    assert.equal(place.description, item.language === "en" ? "Central square in Yerevan" : "Центральная площадь Еревана");
  }
});

test("popular catalog names localize from database values when localized API fields are missing", () => {
  const records = [
    { id: 1, name: "Հանրապետության հրապարակ" },
    { id: 15, name: "Խոր Վիրապ" },
    { id: 57, name: "Տաթևի վանք" },
  ];

  assert.deepEqual(
    normalizePlaces(records, [], [], "en").map(({ name }) => name),
    ["Republic Square", "Khor Virap", "Tatev Monastery"]
  );
  assert.deepEqual(
    normalizePlaces(records, [], [], "ru").map(({ name }) => name),
    ["Площадь Республики", "Хор Вирап", "Монастырь Татев"]
  );

  const allCatalogRecords = Array.from({ length: 73 }, (_, index) => ({
    id: index + 1,
    name: "Հայերեն անուն",
  }));
  for (const language of ["en", "ru"]) {
    const names = normalizePlaces(allCatalogRecords, [], [], language).map(({ name }) => name);
    assert.ok(names.every((name) => !/[\u0531-\u058F]/.test(name)));
  }
});

test("bundled popular-place names update immediately with language changes", () => {
  const fallbackPlaces = [
    { id: "sevanavank", name: "Սևանավանք" },
    { id: "garni", name: "Գառնու տաճար" },
    { id: "pr-place-15", name: "Խոր Վիրապ" },
  ];

  assert.deepEqual(
    localizeFallbackPlaces(fallbackPlaces, "en").map(({ name }) => name),
    ["Sevanavank Monastery", "Temple of Garni", "Khor Virap"]
  );
  assert.deepEqual(
    localizeFallbackPlaces(fallbackPlaces, "ru").map(({ name }) => name),
    ["Монастырь Севанаванк", "Храм Гарни", "Хор Вирап"]
  );
  assert.deepEqual(
    localizeFallbackPlaces(localizeFallbackPlaces(fallbackPlaces, "en"), "hy").map(({ name }) => name),
    ["Սևանավանք", "Գառնու տաճար", "Խոր Վիրապ"]
  );
  assert.equal(
    localizeFallbackPlaces(
      [{ id: "pr-place-1", name: "Republic Square", nameEn: "Renamed Square", nameRu: "Новая площадь", nameHy: "Հրապարակ" }],
      "en"
    )[0].name,
    "Renamed Square"
  );
});

test("known catalog places prefer their local image when the backend path is relative", () => {
  const [place] = normalizePlaces(
    [{ id: 1, name: "Հանրապետության հրապարակ", imageUrl: "images/republic.jpg" }],
    [],
    [{
      id: "pr-place-1",
      name: "Հանրապետության հրապարակ",
      city: "Երևան",
      region: "Երևան",
      image: "/images/places/Republic_square.jpg",
    }]
  );

  assert.equal(place.image, "/images/places/Republic_square.jpg");
});

test("corrupted API Armenian text falls back to the bundled catalog by database ID", () => {
  const [place] = normalizePlaces(
    [{
      id: 1,
      name: "?????????????? ????????",
      city: "?????",
      type: "????????????",
      description: "???????????? ????????",
      latitude: 40.1776,
      longitude: 44.5126,
    }],
    [{ name: "?????", region: "???????" }],
    [{
      id: "pr-place-1",
      name: "Հանրապետության հրապարակ",
      city: "Երևան",
      region: "Երևան",
      type: "հուշահամալիր",
      description: "Երևանի կենտրոնական հրապարակը",
      image: "/images/places/Republic_square.jpg",
    }]
  );

  assert.equal(place.name, "Հանրապետության հրապարակ");
  assert.equal(place.city, "Երևան");
  assert.equal(place.region, "Երևան");
  assert.equal(place.description, "Երևանի կենտրոնական հրապարակը");
});

test("special database IDs map to their featured bundled places", () => {
  const expected = [
    { id: 4, bundledId: "tsitsernakaberd", name: "Ծիծեռնակաբերդ" },
    { id: 26, bundledId: "sevanavank", name: "Սևանավանք" },
    { id: 50, bundledId: "harichavank", name: "Հառիճավանք" },
    { id: 52, bundledId: "vahanavank", name: "Վահանավանք" },
  ];
  const records = expected.map(({ id }) => ({ id, name: "????", city: "????", type: "???" }));
  const fallbackPlaces = expected.map(({ bundledId, name }) => ({
    id: bundledId,
    name,
    city: "Երևան",
    region: "Երևան",
    image: `/images/${bundledId}.jpg`,
  }));
  const places = normalizePlaces(records, [], fallbackPlaces);

  assert.deepEqual(places.map(({ id, name }) => [id, name]), expected.map(({ bundledId, name }) => [bundledId, name]));
});

test("all seeded database IDs resolve to readable bundled Armenian text", () => {
  const specialFallbacks = [
    { id: "tsitsernakaberd", name: "Ծիծեռնակաբերդ" },
    { id: "sevanavank", name: "Սևանավանք" },
    { id: "harichavank", name: "Հառիճավանք" },
    { id: "vahanavank", name: "Վահանավանք" },
  ].map((place) => ({ ...place, city: "Երևան", region: "Երևան" }));
  const records = Array.from({ length: 73 }, (_, index) => ({
    id: index + 1,
    name: "????????",
    city: "????",
    type: "????",
    description: "????????",
  }));
  const places = normalizePlaces(records, [], [...repositoryPlaces, ...specialFallbacks]);

  assert.equal(places.length, 73);
  assert.ok(places.every((place) => (
    !place.name.includes("??")
    && !place.city.includes("??")
    && !place.type.includes("??")
    && !place.description.includes("??")
  )));
});
