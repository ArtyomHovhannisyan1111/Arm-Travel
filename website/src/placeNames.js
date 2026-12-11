const catalogPlaceNames = {
  1: ["Republic Square", "Площадь Республики"],
  2: ["Cascade Complex", "Комплекс «Каскад»"],
  3: ["Matenadaran", "Матенадаран"],
  4: ["Tsitsernakaberd Memorial Complex", "Мемориальный комплекс Цицернакаберд"],
  5: ["Erebuni Museum", "Музей Эребуни"],
  6: ["Karmravor Church", "Церковь Кармравор"],
  7: ["Kasagh Gorge", "Касахское ущелье"],
  8: ["Saghmosavank Monastery", "Монастырь Сагмосаванк"],
  9: ["Hovhannavank Monastery", "Монастырь Ованнаванк"],
  10: ["Aparan Reservoir", "Апаранское водохранилище"],
  11: ["Kasagh Basilica", "Базилика Касаха"],
  12: ["Talin Cathedral", "Талинский собор"],
  13: ["Aruchavank", "Аручаванк"],
  14: ["Dvin Archaeological Site", "Археологический памятник Двин"],
  15: ["Khor Virap", "Хор Вирап"],
  16: ["Ararat Plain", "Араратская равнина"],
  17: ["Urts Mountains", "Урцские горы"],
  18: ["Etchmiadzin Cathedral", "Эчмиадзинский кафедральный собор"],
  19: ["Saint Gayane Church", "Церковь Святой Гаяне"],
  20: ["Saint Hripsime Church", "Церковь Святой Рипсиме"],
  21: ["Zvartnots Cathedral", "Собор Звартноц"],
  22: ["Historic Sites of Armavir", "Исторические места Армавира"],
  23: ["Metsamor Historical and Archaeological Museum", "Историко-археологический музей Мецамора"],
  24: ["Gavar Historical Museum", "Исторический музей Гавара"],
  25: ["Lake Sevan", "Озеро Севан"],
  26: ["Sevanavank Monastery", "Монастырь Севанаванк"],
  27: ["Sevan Peninsula", "Севанский полуостров"],
  28: ["Southern Shore of Lake Sevan", "Южный берег озера Севан"],
  29: ["Vardenyats Pass", "Варденяцкий перевал"],
  30: ["Hrazdan Gorge", "Разданское ущелье"],
  31: ["Akhtala Reservoir", "Ахтальское водохранилище"],
  32: ["Abovyan Cultural Center", "Культурный центр Абовяна"],
  33: ["Kecharis Monastery", "Монастырь Кечарис"],
  34: ["Tsaghkadzor Mountain Park", "Горный парк Цахкадзора"],
  35: ["Tsaghkadzor Resort", "Курорт Цахкадзор"],
  36: ["Hrazdan Gorge", "Разданское ущелье"],
  37: ["Vanadzor Central Park", "Центральный парк Ванадзора"],
  38: ["Vanadzor Museum", "Музей Ванадзора"],
  39: ["Sanahin Monastery", "Монастырь Санаин"],
  40: ["Haghpat Monastery", "Монастырь Ахпат"],
  41: ["Debed Gorge", "Ущелье Дебед"],
  42: ["Stepanavan Dendropark", "Степанаванский дендропарк"],
  43: ["Lori Fortress", "Крепость Лори"],
  44: ["Spitak Natural Landscapes", "Природные ландшафты Спитака"],
  45: ["Kumayri Historic District", "Исторический квартал Кумайри"],
  46: ["Black Fortress", "Черная крепость"],
  47: ["Mother Armenia Monument", "Монумент «Мать-Армения»"],
  48: ["Aslamazyan Sisters Gallery", "Галерея сестер Асламазян"],
  49: ["Yot Verk Church", "Церковь Йот Верки"],
  50: ["Harichavank Monastery", "Монастырь Аричаванк"],
  51: ["Maralik Church", "Церковь Маралика"],
  52: ["Vahanavank Monastery", "Монастырь Ваанаванк"],
  53: ["Halidzor Fortress", "Крепость Алидзор"],
  54: ["Mount Khustup", "Гора Хуступ"],
  55: ["Old Goris", "Старый Горис"],
  56: ["Khndzoresk", "Хндзореск"],
  57: ["Tatev Monastery", "Монастырь Татев"],
  58: ["Wings of Tatev", "Крылья Татева"],
  59: ["Karahunj", "Караундж"],
  60: ["Shaki Waterfall", "Водопад Шаки"],
  61: ["Meghri Fortress", "Крепость Мегри"],
  62: ["Noravank Monastery", "Монастырь Нораванк"],
  63: ["Areni Cave", "Пещера Арени"],
  64: ["Jermuk Waterfall", "Водопад Джермук"],
  65: ["Mineral Water Gallery", "Галерея минеральных вод"],
  66: ["Vayots Dzor Mountains", "Горы Вайоц Дзора"],
  67: ["Ijevan Dendropark", "Иджеванский дендропарк"],
  68: ["Lastiver", "Ластивер"],
  69: ["Old Dilijan", "Старый Дилижан"],
  70: ["Parz Lake", "Озеро Парз"],
  71: ["Haghartsin Monastery", "Монастырь Агарцин"],
  72: ["Tavush Fortress", "Крепость Тавуш"],
  73: ["Tavush Forests", "Леса Тавуша"],
};

const featuredPlaceNames = {
  jermuk: ["Jermuk", "Джермук"],
  garni: ["Temple of Garni", "Храм Гарни"],
  dilijan: ["Dilijan Forests", "Дилижанские леса"],
  yerevan: ["Yerevan", "Ереван"],
  gyumri: ["Gyumri", "Гюмри"],
};

const featuredPlaceIds = {
  tsitsernakaberd: 4,
  sevanavank: 26,
  harichavank: 50,
  vahanavank: 52,
  shaqi: 60,
};

function translatedName(place, language) {
  if (language !== "en" && language !== "ru") return "";
  const rawId = String(place.backendId || place.id || "");
  const placeId = rawId.match(/^pr-place-(\d+)$/)?.[1]
    || (/^\d+$/.test(rawId) ? rawId : null)
    || featuredPlaceIds[place.id];
  const catalogName = placeId ? catalogPlaceNames[placeId] : null;
  const featuredName = featuredPlaceNames[place.id];
  return catalogName?.[language === "en" ? 0 : 1]
    || featuredName?.[language === "en" ? 0 : 1]
    || "";
}

export function localizePlaceName(place, language) {
  if (language === "hy") return place.nameHy || place.name;
  if (language === "en" && place.nameEn) return place.nameEn;
  if (language === "ru" && place.nameRu) return place.nameRu;
  return translatedName(place, language) || place.name;
}

export function localizeFallbackPlaces(places, language) {
  return places.map((place) => ({
    ...place,
    nameHy: place.nameHy || place.name,
    name: localizePlaceName(place, language),
  }));
}
