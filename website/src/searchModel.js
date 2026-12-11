function normalizeSearchText(value) {
  return String(value || "").normalize("NFC").trim().toLocaleLowerCase("hy-AM");
}

export function searchPlaces(places, query, category = "Բոլորը") {
  const normalizedQuery = normalizeSearchText(query);
  return places.filter((place) => {
    const matchesCategory = category === "Բոլորը" || place.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;

    const searchableText = [
      place.name,
      place.region,
      place.city,
      place.category,
      place.type,
      place.description,
      ...(Array.isArray(place.interests) ? place.interests : []),
    ].join(" ");
    return normalizeSearchText(searchableText).includes(normalizedQuery);
  });
}

export function getSearchSuggestions(places, query, limit = 8) {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return [];

  const suggestions = new Set();
  for (const place of places) {
    for (const value of [place.name, place.city, place.region, place.category]) {
      if (value && normalizeSearchText(value).startsWith(normalizedQuery)) {
        suggestions.add(value);
        if (suggestions.size === limit) return [...suggestions];
      }
    }
  }
  return [...suggestions];
}
