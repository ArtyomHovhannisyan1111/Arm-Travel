import { assignDestinationsToDays, getTripDates, newId } from "./tripModel.js";

function distanceBetween(first, second) {
  const radians = (degrees) => degrees * Math.PI / 180;
  const latitudeDelta = radians(second.latitude - first.latitude);
  const longitudeDelta = radians(second.longitude - first.longitude);
  const firstLatitude = radians(first.latitude);
  const secondLatitude = radians(second.latitude);
  const value = Math.sin(latitudeDelta / 2) ** 2
    + Math.cos(firstLatitude) * Math.cos(secondLatitude) * Math.sin(longitudeDelta / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function orderByProximity(places, startPlace) {
  const remaining = [...places];
  const ordered = [];
  let current = startPlace;

  while (remaining.length) {
    let nearestIndex = 0;
    if (current) {
      for (let index = 1; index < remaining.length; index += 1) {
        if (distanceBetween(current, remaining[index]) < distanceBetween(current, remaining[nearestIndex])) {
          nearestIndex = index;
        }
      }
    }
    current = remaining.splice(nearestIndex, 1)[0];
    ordered.push(current);
  }
  return ordered;
}

function orderSelectedPlaces(regions, places) {
  const groups = regions.map((region) => ({
    region,
    places: places.filter((place) => place.region === region),
  })).filter((group) => group.places.length);
  const ordered = [];
  let current = null;

  while (groups.length) {
    let nearestGroupIndex = 0;
    if (current) {
      let nearestDistance = Infinity;
      groups.forEach((group, index) => {
        const distance = Math.min(...group.places.map((place) => distanceBetween(current, place)));
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestGroupIndex = index;
        }
      });
    }
    const [group] = groups.splice(nearestGroupIndex, 1);
    const groupPlaces = orderByProximity(group.places, current);
    ordered.push(...groupPlaces);
    current = groupPlaces[groupPlaces.length - 1];
  }
  return ordered;
}

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function generateTripPlan({ interests, regions, days, startDate, endDate, budget, places, language = "hy" }) {
  if (!Array.isArray(interests) || interests.length === 0) {
    return { error: "Ընտրեք առնվազն մեկ հետաքրքրություն։" };
  }
  if (!Array.isArray(regions) || !Array.isArray(places)) {
    return { error: "Ընտրեք առնվազն մեկ մարզ։" };
  }
  const selectedInterests = [...new Set(interests)];
  const selectedRegions = [...new Set(regions)];
  if (!selectedRegions.length) return { error: "Ընտրեք առնվազն մեկ մարզ։" };

  if (!startDate || getTripDates(startDate, startDate)[0] !== startDate) {
    return { error: "Նշեք ուղևորության մեկնարկի վավեր օրը։" };
  }
  let tripDates;
  if (endDate !== undefined) {
    tripDates = getTripDates(startDate, endDate);
    if (!tripDates.length) {
      return { error: "Վերադարձի օրը պետք է լինի մեկնարկի օրը կամ դրանից հետո, իսկ ուղևորությունը՝ առավելագույնը 366 օր։" };
    }
  } else {
    const dayCount = Number(days);
    if (!Number.isSafeInteger(dayCount) || dayCount < 1 || dayCount > 366) {
      return { error: "Օրերի քանակը պետք է լինի 1-ից 366 ամբողջ օր։" };
    }
    const calculatedEndDate = new Date(`${startDate}T00:00:00`);
    calculatedEndDate.setDate(calculatedEndDate.getDate() + dayCount - 1);
    tripDates = getTripDates(startDate, formatLocalDate(calculatedEndDate));
    if (tripDates.length !== dayCount) return { error: "Ուղևորության օրերի ցանկը կազմել չհաջողվեց։" };
  }
  const dayCount = tripDates.length;
  if (budget === "" || budget === null || budget === undefined
    || !Number.isSafeInteger(Number(budget)) || Number(budget) < 0) {
    return { error: "Բյուջեն նշեք ամբողջ դրամով՝ զրոյից մեծ կամ հավասար։" };
  }

  const placesInSelectedRegions = places.filter((place) => selectedRegions.includes(place.region));
  const interestMatchedPlaces = placesInSelectedRegions.filter((place) => (
    Array.isArray(place.interests)
    && place.interests.some((interest) => selectedInterests.includes(interest))
  ));
  const matchingRegions = new Set(interestMatchedPlaces.map((place) => place.region));
  const regionsWithoutInterestMatches = selectedRegions.filter((region) => (
    placesInSelectedRegions.some((place) => place.region === region) && !matchingRegions.has(region)
  ));
  const fallbackPlaces = placesInSelectedRegions.filter((place) => (
    regionsWithoutInterestMatches.includes(place.region)
  ));
  const selectedPlaces = [...interestMatchedPlaces, ...fallbackPlaces];
  if (!selectedPlaces.length) {
    return { error: "Ընտրված մարզերի համար կատալոգում վայրեր չկան։ Ընտրեք այլ մարզեր։" };
  }
  const regionsWithPlaces = [...new Set(placesInSelectedRegions.map((place) => place.region))];
  const regionsWithoutPlaces = selectedRegions.filter((region) => !regionsWithPlaces.includes(region));

  const orderedPlaces = orderSelectedPlaces(selectedRegions, selectedPlaces);

  const tripDays = assignDestinationsToDays(
    tripDates.map((date) => ({ date, stops: [] })),
    orderedPlaces.map((place) => place.id)
  );

  const regionLabel = regionsWithPlaces.length > 2
    ? language === "en"
      ? `${regionsWithPlaces.slice(0, 2).join(", ")} and ${regionsWithPlaces.length - 2} more`
      : language === "ru"
        ? `${regionsWithPlaces.slice(0, 2).join(", ")} и ещё ${regionsWithPlaces.length - 2}`
        : `${regionsWithPlaces.slice(0, 2).join(", ")} և ևս ${regionsWithPlaces.length - 2}`
    : regionsWithPlaces.join(", ");
  const description = language === "en"
    ? [
      "Automatic suggestion: Places matching the selected interests are grouped by region and geographic proximity.",
      "Budget sufficiency was not evaluated because reliable place and travel price data is unavailable.",
      regionsWithoutInterestMatches.length
        ? `No places in these regions match the selected interests, so all cataloged places there were included: ${regionsWithoutInterestMatches.join(", ")}.`
        : "",
      regionsWithoutPlaces.length
        ? `No cataloged places are available in these selected regions: ${regionsWithoutPlaces.join(", ")}.`
        : "",
      orderedPlaces.length < dayCount
        ? "There are not enough destinations in the selected regions to schedule visits every day."
        : "",
    ].filter(Boolean).join(" ")
    : language === "ru"
      ? [
        "Автоматический маршрут: места по выбранным интересам сгруппированы по регионам и географической близости.",
        "Достаточность бюджета не оценивалась: нет достоверных данных о стоимости мест и поездок.",
        regionsWithoutInterestMatches.length
          ? `В этих регионах нет мест по выбранным интересам, поэтому добавлены все места из каталога: ${regionsWithoutInterestMatches.join(", ")}.`
          : "",
        regionsWithoutPlaces.length
          ? `В выбранных регионах пока нет мест в каталоге: ${regionsWithoutPlaces.join(", ")}.`
          : "",
        orderedPlaces.length < dayCount
          ? "В выбранных регионах недостаточно мест, чтобы запланировать посещения на каждый день."
          : "",
      ].filter(Boolean).join(" ")
      : [
        "Ավտոմատ առաջարկ՝ ընտրված հետաքրքրություններին համապատասխան վայրերը խմբավորված են ըստ մարզերի և աշխարհագրական մերձավորության։",
        "Բյուջեի բավարար լինելը չի գնահատվել, քանի որ վայրերի և ճանապարհորդության գների հավաստի տվյալներ հասանելի չեն։",
        regionsWithoutInterestMatches.length
          ? `Այս մարզերում ընտրված հետաքրքրություններին համապատասխան վայրեր չկան, ուստի ներառվել են դրանց կատալոգի բոլոր վայրերը՝ ${regionsWithoutInterestMatches.join(", ")}։`
          : "",
        regionsWithoutPlaces.length
          ? `Կատալոգում ընտրված մարզերի համար վայրեր դեռ չկան՝ ${regionsWithoutPlaces.join(", ")}։`
          : "",
        orderedPlaces.length < dayCount
          ? "Ընտրված մարզերում բավարար ուղղություններ չկան ամեն օրն այցելություններով լրացնելու համար։"
          : "",
      ].filter(Boolean).join(" ");

  return {
    trip: {
      id: newId(),
      name: language === "en" ? `Trip: ${regionLabel}` : language === "ru" ? `Поездка: ${regionLabel}` : `Ուղևորություն՝ ${regionLabel}`,
      description,
      start: startDate,
      end: tripDates[tripDates.length - 1],
      travelers: 1,
      budget: Number(budget),
      interests: selectedInterests,
      regions: selectedRegions,
      destinationIds: orderedPlaces.map((place) => place.id),
      coverPlaceId: orderedPlaces[0].id,
      generatedByArmTravel: true,
      status: "Առաջիկա",
      days: tripDays,
      expenses: [],
    },
  };
}
