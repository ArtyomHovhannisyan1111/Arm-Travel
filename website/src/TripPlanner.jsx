import { lazy, Suspense, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { categories, heroImageUrl, tripInterests } from "./data";
import { useDestinationData } from "./destinationContext";
import SiteHeader from "./SiteHeader";
import {
  assignDestinationsToDays,
  calculateBudgetEstimate,
  createTripDays,
  formatDate,
  getTripDates,
  loadTrips,
  newId,
  normalizeBudgetPlan,
  normalizeTrip,
  saveTrips,
  totalExpenses,
  tripCategories,
} from "./tripModel";
import { generateTripPlan } from "./tripGenerator";
import { localizeGeneratedTrip } from "./tripLocalization";
import { useLanguage } from "./LanguageProvider";
import { formatPlacesCount, formatTripCount } from "./language";
import "./App.css";

const RouteMap = lazy(() => import("./RouteMap"));

const interestCategories = categories.filter((category) => category !== "Բոլորը");
const interestDescriptions = {
  "Լեռներ": "Լեռնային բնապատկերներ և բարձրադիր վայրեր",
  "Եկեղեցիներ": "Վանքեր և եկեղեցական համալիրներ",
  "Լճեր": "Լճեր և ջրային տեսարաններ",
  "Բնություն": "Անտառներ, ջրվեժներ և բնական տեսարժան վայրեր",
  "Մշակույթ": "Պատմական վայրեր, հուշարձաններ և քաղաքներ",
};

function formatInputDate(offsetDays = 0) {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function createFormValues(trip, initialDestination) {
  const destinationIds = trip?.destinationIds ||
    (initialDestination ? [initialDestination] : []);
  return {
    name: trip?.name || "",
    description: trip?.description || "",
    start: trip?.start || "",
    end: trip?.end || "",
    travelers: String(trip?.travelers || 1),
    budget: trip?.budget || "",
    interests: trip?.interests || [],
    destinationIds,
    coverPlaceId: trip?.coverPlaceId || destinationIds[0] || "",
  };
}

function TripForm({ trip, initialDestination, onSave, onCancel }) {
  const { t } = useLanguage();
  const { places } = useDestinationData();
  const [values, setValues] = useState(() => createFormValues(trip, initialDestination));
  const [error, setError] = useState("");

  function toggleValue(key, value) {
    setValues((current) => ({
      ...current,
      [key]: current[key].includes(value)
        ? current[key].filter((item) => item !== value)
        : [...current[key], value],
    }));
  }

  function toggleDestination(id) {
    const destinationIds = values.destinationIds.includes(id)
      ? values.destinationIds.filter((item) => item !== id)
      : [...values.destinationIds, id];
    setValues((current) => ({
      ...current,
      destinationIds,
      coverPlaceId: destinationIds.includes(current.coverPlaceId)
        ? current.coverPlaceId
        : destinationIds[0] || "",
    }));
  }

  function submit(event) {
    event.preventDefault();
    if (!values.name.trim()) return setError(t("Մուտքագրեք ուղևորության անվանումը։"));
    if (!values.start || !values.end || values.end < values.start) {
      return setError(t("Վերադարձի օրը պետք է լինի մեկնումից հետո կամ նույն օրը։"));
    }
    if (!createTripDays(values.start, values.end)) {
      return setError(t("Ուղևորության տևողությունը չի կարող գերազանցել 366 օրը։"));
    }
    if (!values.destinationIds.length) return setError(t("Ընտրեք առնվազն մեկ ուղղություն։"));
    if (!Number.isSafeInteger(Number(values.travelers)) || Number(values.travelers) < 1) {
      return setError(t("Ուղևորների քանակը պետք է լինի դրական ամբողջ թիվ։"));
    }
    if (values.budget && (!Number.isSafeInteger(Number(values.budget)) || Number(values.budget) < 0)) {
      return setError(t("Բյուջեն նշեք ամբողջ դրամով՝ զրոյից մեծ կամ հավասար։"));
    }
    const result = onSave({
      ...values,
      name: values.name.trim(),
      description: values.description.trim(),
      budget: values.budget ? Number(values.budget) : "",
      travelers: Number(values.travelers),
    });
    if (result) setError(result);
  }

  return (
    <form className="full-trip-form" onSubmit={submit}>
      <div className="trip-form-grid">
        <label>{t("Ուղևորության անվանում")}
          <input required value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} placeholder={t("Օրինակ՝ Ճանապարհորդություն Սյունիքով")} />
        </label>
        <label>{t("Ուղևորների քանակ")}
          <input required type="number" min="1" step="1" value={values.travelers} onChange={(event) => setValues({ ...values, travelers: event.target.value })} />
        </label>
        <label>{t("Մեկնելու օր")}
          <input required type="date" value={values.start} onChange={(event) => setValues({ ...values, start: event.target.value })} />
        </label>
        <label>{t("Վերադարձի օր")}
          <input required type="date" min={values.start || undefined} value={values.end} onChange={(event) => setValues({ ...values, end: event.target.value })} />
        </label>
        <label>{t("Ընդհանուր բյուջե (դրամ)")}
          <input type="number" min="0" step="1" value={values.budget} onChange={(event) => setValues({ ...values, budget: event.target.value })} placeholder={t("Ըստ ցանկության")} />
        </label>
        <label>{t("Շապիկի լուսանկար")}
          <select value={values.coverPlaceId} onChange={(event) => setValues({ ...values, coverPlaceId: event.target.value })}>
            {values.destinationIds.map((id) => {
              const place = places.find((item) => item.id === id);
              return place ? <option value={place.id} key={place.id}>{place.name}</option> : null;
            })}
          </select>
        </label>
        <label className="trip-description-field">{t("Նկարագրություն")}
          <textarea rows="3" maxLength="500" value={values.description} onChange={(event) => setValues({ ...values, description: event.target.value })} placeholder={t("Ուղևորության մասին նշումներ")} />
        </label>
      </div>

      <fieldset className="trip-choice-fieldset">
        <legend>{t("Հետաքրքրություններ")}</legend>
        <div className="trip-chip-list">
          {interestCategories.map((interest) => (
            <label className="trip-choice" key={interest}>
              <input type="checkbox" checked={values.interests.includes(interest)} onChange={() => toggleValue("interests", interest)} />
              {t(interest)}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="trip-choice-fieldset">
        <legend>{t("Ուղղություններ")} · {values.destinationIds.length} {t("ընտրված")}</legend>
        <div className="trip-destination-grid">
          {places.map((place) => (
            <label className="trip-destination-choice" key={place.id}>
              <input type="checkbox" checked={values.destinationIds.includes(place.id)} onChange={() => toggleDestination(place.id)} />
              <img src={place.image} alt="" loading="lazy" decoding="async" />
              <span><b>{place.name}</b><small>{place.region} · {place.city}</small></span>
            </label>
          ))}
        </div>
      </fieldset>

      {error && <p className="trip-form-error" role="alert">{error}</p>}
      <div className="trip-form-actions">
        <button className="primary-button" type="submit">{trip ? t("Պահպանել փոփոխությունները") : t("Ստեղծել ուղևորությունը")}</button>
        <button className="secondary-button" type="button" onClick={onCancel}>{t("Չեղարկել")}</button>
      </div>
    </form>
  );
}

function TripGenerator({ onGenerate, onCancel }) {
  const { language, t } = useLanguage();
  const { places, regions } = useDestinationData();
  const [step, setStep] = useState(0);
  const [selectedInterests, setSelectedInterests] = useState([]);
  const [selectedRegions, setSelectedRegions] = useState([]);
  const [budget, setBudget] = useState("");
  const [startDate, setStartDate] = useState(() => formatInputDate());
  const [endDate, setEndDate] = useState(() => formatInputDate(2));
  const [error, setError] = useState("");

  const tripDuration = getTripDates(startDate, endDate).length;
  const matchingPlaces = places.filter((place) => (
    Array.isArray(place.interests)
    && place.interests.some((interest) => selectedInterests.includes(interest))
  ));

  function toggleInterest(interest) {
    setSelectedInterests((current) => current.includes(interest)
      ? current.filter((item) => item !== interest)
      : [...current, interest]);
    setSelectedRegions([]);
  }

  function toggleRegion(region) {
    setSelectedRegions((current) => current.includes(region)
      ? current.filter((item) => item !== region)
      : [...current, region]);
  }

  function submit(event) {
    event.preventDefault();
    const result = generateTripPlan({
      interests: selectedInterests,
      regions: selectedRegions,
      days: tripDuration,
      startDate,
      endDate,
      budget,
      places,
      language,
    });
    if (result.error) {
      setError(t(result.error));
      return;
    }
    const saveError = onGenerate(result.trip);
    if (saveError) setError(saveError);
  }

  function goBack() {
    setError("");
    if (step === 0) {
      onCancel();
      return;
    }
    setStep((current) => current - 1);
  }

  function goForward() {
    setError("");
    setStep((current) => current + 1);
  }

  return (
    <form className="full-trip-form trip-generator-form" onSubmit={submit}>
      <div className="trip-wizard-progress" aria-label={t("Ուղևորության պլանավորման քայլեր")}>
        {["Հետաքրքրություններ", "Մարզեր", "Օրեր", "Բյուջե"].map((label, index) => (
          <div className={index === step ? "trip-wizard-step active" : index < step ? "trip-wizard-step complete" : "trip-wizard-step"} key={label}>
            <span>{index + 1}</span>{t(label)}
          </div>
        ))}
      </div>

      {step === 0 && (
        <fieldset className="trip-choice-fieldset">
          <legend>{t("Ի՞նչ եք ուզում բացահայտել։ Կարող եք ընտրել մի քանիսը։")}</legend>
          <div className="trip-generator-interest-list">
            {tripInterests.map((interest) => (
              <label className={selectedInterests.includes(interest) ? "trip-interest-card selected" : "trip-interest-card"} key={interest}>
                <input type="checkbox" checked={selectedInterests.includes(interest)} onChange={() => toggleInterest(interest)} />
                <span className="trip-interest-card-copy"><b>{t(interest)}</b><small>{t(interestDescriptions[interest])}</small></span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {step === 1 && (
        <fieldset className="trip-choice-fieldset">
          <legend>{t("Ընտրեք մարզերը։ Կարող եք նշել մի քանիսը։")}</legend>
          <div className="trip-generator-region-list">
            {regions.map((region) => {
              const regionPlaces = places.filter((place) => place.region === region);
              const matchingCount = matchingPlaces.filter((place) => place.region === region).length;
              const hasPlaces = regionPlaces.length > 0;
              return (
                <label className={hasPlaces ? "trip-choice trip-region-choice" : "trip-choice trip-region-choice no-matches"} key={region}>
                  <input type="checkbox" checked={selectedRegions.includes(region)} onChange={() => toggleRegion(region)} disabled={!hasPlaces} />
                  <span>{region}</span>
                  <small>
                    {hasPlaces
                      ? matchingCount
                        ? `${formatPlacesCount(regionPlaces.length, language)} · ${formatPlacesCount(matchingCount, language)} ${t("համապատասխանում են հետաքրքրություններին")}`
                        : `${formatPlacesCount(regionPlaces.length, language)} · ${t("հետաքրքրություններին համապատասխան չկա, կներառվեն բոլորը")}`
                      : t("Այս մարզի վայրերը դեռ կատալոգում չկան")}
                  </small>
                </label>
              );
            })}
          </div>
          <p className="trip-generator-note">
            {t("Կատալոգում կա")} {formatPlacesCount(places.length, language)}։ {t("Եթե մարզում հետաքրքրություններին համապատասխան ուղղություն չկա, կներառվեն այդ մարզի բոլոր հասանելի վայրերը։")}
          </p>
        </fieldset>
      )}

      {step === 2 && (
        <div className="trip-form-grid">
          <label>{t("Մեկնելու օր")}
            <input required type="date" value={startDate} onChange={(event) => {
              const nextStartDate = event.target.value;
              setStartDate(nextStartDate);
              if (endDate && endDate < nextStartDate) setEndDate(nextStartDate);
            }} />
          </label>
          <label>{t("Վերադարձի օր")}
            <input required type="date" min={startDate || undefined} value={endDate} onChange={(event) => setEndDate(event.target.value)} />
          </label>
          <p className="form-hint trip-date-duration">
            {tripDuration
              ? language === "en"
                ? `Trip duration: ${formatTripCount(tripDuration, language, "day")}, including departure and return dates.`
                : language === "ru"
                  ? `Продолжительность поездки: ${formatTripCount(tripDuration, language, "day")}, включая даты отправления и возвращения.`
                  : `Ուղևորության տևողությունը՝ ${formatTripCount(tripDuration, language, "day")}՝ ներառյալ մեկնելու և վերադարձի օրերը։`
              : t("Վերադարձի օրը պետք է լինի մեկնելու օրը կամ դրանից հետո՝ առավելագույնը 366 օրվա ընթացքում։")}
          </p>
        </div>
      )}

      {step === 3 && (
        <>
          <div className="trip-form-grid">
            <label>{t("Ընդհանուր բյուջե (դրամ)")}
              <input required type="number" min="0" step="1" value={budget} onChange={(event) => setBudget(event.target.value)} />
            </label>
          </div>
          <p className="trip-generator-note">
            {t("Բյուջեն կպահվի ծրագրում, բայց գների հավաստի տվյալներ չկան, ուստի առաջարկը չի կարող երաշխավորել, որ այն կտեղավորվի բյուջեի մեջ։")}
          </p>
        </>
      )}

      {error && <p className="trip-form-error" role="alert">{error}</p>}
      <div className="trip-form-actions trip-wizard-actions">
        <button className="secondary-button" type="button" onClick={goBack}>
          {step === 0 ? t("Չեղարկել") : t("Հետ")}
        </button>
        {step < 3
          ? <button className="primary-button" type="button" disabled={step === 0 ? selectedInterests.length === 0 : step === 1 ? selectedRegions.length === 0 : step === 2 && tripDuration === 0} onClick={goForward}>{t("Շարունակել")}</button>
          : <button className="primary-button" type="submit">{t("Ստեղծել ուղևորության ծրագիրը")}</button>}
      </div>
    </form>
  );
}

function tripStops(trip, places) {
  return trip.days.flatMap((day) => day.stops.map((stop) => ({
    ...stop,
    dayDate: day.date,
    place: places.find((place) => place.id === stop.placeId),
  }))).filter((stop) => stop.place);
}

function shareText(trip, places, language) {
  const dayLabel = language === "en" ? "Day" : language === "ru" ? "День" : "Օր";
  const unknownTime = language === "en" ? "Time not set" : language === "ru" ? "Время не указано" : "Ժամը նշված չէ";
  const lines = [
    trip.name,
    `${formatDate(trip.start)} — ${formatDate(trip.end)}`,
    trip.description,
    "",
    ...trip.days.flatMap((day, index) => [
      `${dayLabel} ${index + 1} · ${formatDate(day.date)}`,
      ...day.stops.map((stop) => {
        const place = places.find((item) => item.id === stop.placeId);
        return place ? `  ${stop.arrivalTime || unknownTime} — ${place.name}` : "";
      }).filter(Boolean),
    ]),
  ];
  return lines.filter((line, index) => line || index === 0).join("\n");
}

export function Trips() {
  const { language, t } = useLanguage();
  const { places } = useDestinationData();
  const [searchParams] = useSearchParams();
  const initialDestination = searchParams.get("destination");
  const [trips, setTrips] = useState(() => loadTrips(places));
  const [showForm, setShowForm] = useState(Boolean(initialDestination));
  const [showGenerator, setShowGenerator] = useState(false);
  const [editingTrip, setEditingTrip] = useState(null);
  const [notice, setNotice] = useState("");
  const navigate = useNavigate();

  function saveTrip(fields) {
    const emptyDays = createTripDays(fields.start, fields.end, editingTrip?.days || []);
    if (!emptyDays) return t("Օրերի ցանկը կազմել չհաջողվեց։ Ստուգեք ուղևորության ամսաթվերը։");
    const days = assignDestinationsToDays(emptyDays, fields.destinationIds);
    const includedDates = new Set(days.map((day) => day.date));
    if (editingTrip?.days.some((day) => day.stops.length && !includedDates.has(day.date))) {
      return t("Նախ տեղափոխեք կամ հեռացրեք նոր ամսաթվերից դուրս մնացող կանգառները։");
    }
    if (editingTrip?.expenses.some((expense) => expense.date < fields.start || expense.date > fields.end)) {
      return t("Նախ փոխեք կամ հեռացրեք նոր ամսաթվերից դուրս մնացող ծախսերը։");
    }
    const selected = new Set(fields.destinationIds);
    if (days.some((day) => day.stops.some((stop) => !selected.has(stop.placeId)))) {
      return t("Նախ հանեք կամ տեղափոխեք այն կանգառները, որոնց ուղղությունը հեռացվել է։");
    }
    const trip = normalizeTrip({
      ...editingTrip,
      ...fields,
      id: editingTrip?.id || newId(),
      generatedByArmTravel: false,
      days,
      expenses: editingTrip?.expenses || [],
      status: editingTrip?.status || "Առաջիկա",
      coverPlaceId: fields.coverPlaceId || fields.destinationIds[0],
    }, places);
    try {
      const next = editingTrip
        ? trips.map((item) => String(item.id) === String(editingTrip.id) ? trip : item)
        : [trip, ...trips];
      saveTrips(next);
      setTrips(next);
      setShowForm(false);
      setEditingTrip(null);
      setNotice("");
      if (!editingTrip) navigate(`/trips/${trip.id}`);
      return "";
    } catch {
      return t("Չհաջողվեց պահպանել ուղևորությունը։ Ստուգեք սարքի ազատ տարածքը։");
    }
  }

  function saveGeneratedTrip(trip) {
    try {
      const generatedTrip = normalizeTrip(trip, places);
      const next = [generatedTrip, ...trips];
      saveTrips(next);
      setTrips(next);
      setShowGenerator(false);
      setNotice("");
      navigate(`/trips/${generatedTrip.id}`);
      return "";
    } catch {
      return t("Չհաջողվեց պահպանել ստեղծված ծրագիրը։ Ստուգեք սարքի ազատ տարածքը։");
    }
  }

  function removeTrip(id) {
    if (!window.confirm(t("Հեռացնե՞լ այս ուղևորությունը։"))) return;
    try {
      const next = trips.filter((trip) => String(trip.id) !== String(id));
      saveTrips(next);
      setTrips(next);
      setNotice(t("Ուղևորությունը հեռացվեց։"));
    } catch {
      setNotice(t("Ուղևորությունը հեռացնել չհաջողվեց։"));
    }
  }

  function duplicateTrip(trip) {
    const copy = normalizeTrip({
      ...trip,
      id: newId(),
      name: `${trip.name} (${t("պատճեն")})`,
      generatedByArmTravel: false,
      days: trip.days.map((day) => ({
        ...day,
        stops: day.stops.map((stop) => ({ ...stop, id: newId() })),
      })),
      expenses: trip.expenses.map((expense) => ({ ...expense, id: newId() })),
    }, places);
    try {
      const next = [copy, ...trips];
      saveTrips(next);
      setTrips(next);
      setNotice(t("Ուղևորությունը պատճենվեց։"));
    } catch {
      setNotice(t("Ուղևորությունը պատճենել չհաջողվեց։"));
    }
  }

  async function shareTrip(trip) {
    const displayTrip = localizeGeneratedTrip(trip, places, language);
    try {
      if (navigator.share) {
        await navigator.share({ title: displayTrip.name, text: shareText(displayTrip, places, language) });
      } else {
        await navigator.clipboard.writeText(shareText(displayTrip, places, language));
        setNotice(t("Ուղևորության ծրագիրը պատճենվեց։"));
      }
    } catch (error) {
      if (error.name !== "AbortError") setNotice(t("Ուղևորությունը տարածել չհաջողվեց։"));
    }
  }

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="simple-content">
        <section className="trip-planner-hero" style={{ "--trip-planner-image": `url("${heroImageUrl}")` }}>
          <div><p>{t("ArmTravel · Անհատական ուղևորություն")}</p><h1>{t("Պլանավորիր ճանապարհորդությունդ Հայաստանում")}</h1><span>{t("Ընտրիր ուղղություններ, կազմիր օրակարգ և պահպանիր քո ուղևորության մանրամասները։")}</span></div>
        </section>
        <div className="screen-heading">
          <div><p className="section-label">{t("Պլանավորում")}</p><h1>{t("Իմ ճանապարհորդությունները")}</h1></div>
          <div className="trip-heading-actions">
            <button className="secondary-button" onClick={() => { setEditingTrip(null); setShowForm(false); setShowGenerator((open) => !open); }}>{t("Ստեղծել անհատական ուղևորություն")}</button>
            <button className="primary-button" onClick={() => { setEditingTrip(null); setShowGenerator(false); setShowForm((open) => !open); }}>{t("Ստեղծել առաջի ուղևորություն")}</button>
          </div>
        </div>
        {notice && <p className="trip-notice" role="status">{notice}</p>}
        {showGenerator && <TripGenerator onGenerate={saveGeneratedTrip} onCancel={() => setShowGenerator(false)} />}
        {(showForm || editingTrip) && (
          <TripForm
            key={editingTrip?.id || initialDestination || "new-trip"}
            trip={editingTrip}
            initialDestination={initialDestination}
            onSave={saveTrip}
            onCancel={() => { setShowForm(false); setEditingTrip(null); }}
          />
        )}
        {trips.length ? (
          <div className="trip-grid expanded-trip-grid">
            {trips.map((trip) => {
              const displayTrip = localizeGeneratedTrip(trip, places, language);
              const cover = places.find((place) => place.id === trip.coverPlaceId) || places.find((place) => place.id === trip.destinationIds[0]);
              const stops = tripStops(trip, places);
              const spent = totalExpenses(trip.expenses);
              return (
                <article className="trip-card expanded-trip-card" key={trip.id}>
                  {cover && <img className="trip-cover" src={cover.image} alt={cover.name} />}
                  <div className="trip-card-content">
                    <span className="trip-status">{t(trip.status)}</span>
                    <h2>{displayTrip.name}</h2>
                    <p>{formatDate(trip.start)} — {formatDate(trip.end)} · {formatTripCount(trip.travelers, language, "traveler")}</p>
                    {displayTrip.description && <p>{displayTrip.description}</p>}
                    <p>{formatTripCount(trip.days.length, language, "day")} · {formatTripCount(stops.length, language, "visit")} · {spent.toLocaleString(language)} ֏ {t("ծախս")}</p>
                    <div className="trip-route-preview">{stops.map((stop, index) => <span key={stop.id}>{index > 0 && <b> → </b>}<Link to={`/place/${stop.place.id}`}>{stop.place.name}</Link></span>)}</div>
                    <div className="trip-card-actions">
                      <Link className="primary-button" to={`/trips/${trip.id}`}>{t("Բացել ծրագիրը")}</Link>
                      <button className="text-button" onClick={() => { setShowGenerator(false); setEditingTrip(displayTrip); setShowForm(true); }}>{t("Խմբագրել")}</button>
                      <button className="text-button" onClick={() => duplicateTrip(displayTrip)}>{t("Պատճենել")}</button>
                      <button className="text-button danger" onClick={() => removeTrip(trip.id)}>{t("Հեռացնել")}</button>
                      <button className="text-button" onClick={() => shareTrip(trip)}>{t("Կիսվել")}</button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <p className="empty-state">{t("Դեռևս ճանապարհորդություններ չկան։")}<br />{t("Ստեղծել առաջին ուղևորությունը։")}</p>}
      </main>
    </div>
  );
}

function StopEditor({ stop, index, stopCount, days, dayDate, onChange, onMove, onRemove }) {
  const { t } = useLanguage();
  const { places } = useDestinationData();
  const place = places.find((item) => item.id === stop.placeId);
  if (!place) return null;

  return (
    <article className="itinerary-stop-card">
      <div className="stop-card-heading">
        <span className="stop-number">{index + 1}</span>
        <img src={place.image} alt="" loading="lazy" decoding="async" />
        <div className="stop-info"><b>{place.name}</b><small>{place.city} · {place.region}</small></div>
        <div className="stop-order-actions">
          <button type="button" aria-label={t("Տեղափոխել վերև")} disabled={index === 0} onClick={() => onMove(-1)}>↑</button>
          <button type="button" aria-label={t("Տեղափոխել ներքև")} disabled={index === stopCount - 1} onClick={() => onMove(1)}>↓</button>
          <button type="button" className="danger remove-destination-button" aria-label={`${place.name} ${t("հեռացնել ուղևորությունից")}`} onClick={onRemove}>
            <span aria-hidden="true">×</span> {t("Հեռացնել ուղղությունը")}
          </button>
        </div>
      </div>
      <div className="stop-fields">
        <label>{t("Ժամանման ժամ")}
          <input type="time" value={stop.arrivalTime || ""} onChange={(event) => onChange({ arrivalTime: event.target.value })} />
        </label>
        <label>{t("Այցի տևողություն (րոպե)")}
          <input type="number" min="5" max="1440" step="5" value={stop.durationMinutes ?? 60} onChange={(event) => onChange({ durationMinutes: event.target.value === "" ? "" : Math.min(1440, Math.max(5, Number(event.target.value))) })} />
        </label>
        <label>{t("Տեղափոխել այլ օր")}
          <select value={dayDate} onChange={(event) => onMove(null, event.target.value)}>
            {days.map((day, dayIndex) => <option value={day.date} key={day.date}>{t("Օր")} {dayIndex + 1} · {formatDate(day.date)}</option>)}
          </select>
        </label>
        <label className="stop-note-field">{t("Անձնական նշումներ")}
          <textarea rows="2" maxLength="300" value={stop.note || ""} onChange={(event) => onChange({ note: event.target.value })} placeholder={t("Ինչ հիշել այս վայրի մասին")} />
        </label>
      </div>
    </article>
  );
}

function formatAmd(amount, language) {
  return `${amount.toLocaleString(language, { maximumFractionDigits: 2 })} ֏`;
}

function localizeBudgetError(error, language, t) {
  const missingAmount = error.match(/^Նշեք «(.+)» բաժնի նախահաշիվը կամ մուտքագրեք 0։$/);
  if (missingAmount) {
    const category = t(missingAmount[1]);
    if (language === "en") return `Enter an estimate for ${category} or enter 0.`;
    if (language === "ru") return `Укажите смету для категории «${category}» или введите 0.`;
  }

  const invalidAmount = error.match(/^«(.+)» բաժինը նշեք զրոյից մեծ կամ հավասար ամբողջ դրամով։$/);
  if (invalidAmount) {
    const category = t(invalidAmount[1]);
    if (language === "en") return `Enter a whole AMD amount of zero or more for ${category}.`;
    if (language === "ru") return `Укажите целую сумму в AMD не меньше нуля для категории «${category}».`;
  }

  return t(error);
}

function BudgetCalculator({ trip, actualTotal, onSave }) {
  const { language, t } = useLanguage();
  const [draft, setDraft] = useState(() => normalizeBudgetPlan(trip.budgetPlan));
  const [error, setError] = useState("");
  const daysCount = getTripDates(trip.start, trip.end).length || trip.days.length || 1;
  const estimate = calculateBudgetEstimate(draft, trip.travelers, daysCount);
  const estimateReady = !estimate.error;
  const isDirty = JSON.stringify(normalizeBudgetPlan(draft))
    !== JSON.stringify(normalizeBudgetPlan(trip.budgetPlan));
  const hasBudget = trip.budget !== "" && trip.budget !== null && trip.budget !== undefined;
  const budgetDifference = hasBudget ? Number(trip.budget) - estimate.total : null;
  const hasMissingAmount = tripCategories.some((category) => (
    draft[category.value] === "" || draft[category.value] === null || draft[category.value] === undefined
  ));

  function updateAmount(category, amount) {
    setDraft((current) => ({ ...current, [category]: amount }));
    setError("");
  }

  function submit(event) {
    event.preventDefault();
    if (!estimateReady) {
      setError(localizeBudgetError(estimate.error, language, t));
      return;
    }

    const budgetPlan = normalizeBudgetPlan(draft);
    if (!onSave(budgetPlan)) {
      setError(t("Նախահաշիվը պահպանել չհաջողվեց։ Փորձեք կրկին։"));
      return;
    }
    setDraft(budgetPlan);
    setError("");
  }

  return (
    <section className="trip-budget-calculator">
      <div className="trip-section-heading">
        <div><p className="section-label">{t("Բյուջեի կառավարում")}</p><h2>{t("Ուղևորության բյուջեի հաշվիչ")}</h2></div>
        <span>{formatTripCount(trip.travelers, language, "traveler")} · {formatTripCount(daysCount, language, "day")}</span>
      </div>
      <p className="expense-disclaimer">{t("Մուտքագրեք ձեր նախահաշիվը ամբողջ ուղևորության համար՝ յուրաքանչյուր բաժնում։ Գների ավտոմատ ենթադրություններ չեն օգտագործվում, իսկ 0-ը նշեք, եթե այդ բաժնում ծախս չեք նախատեսում։")}</p>
      <form className="budget-calculator-form" onSubmit={submit}>
        <div className="budget-calculator-grid">
          {tripCategories.map((category) => (
            <label key={category.value}>
              {t(category.label)} ({t("դրամ")})
              <input
                type="number"
                min="0"
                step="1"
                value={draft[category.value]}
                onChange={(event) => updateAmount(category.value, event.target.value)}
                aria-label={`${t(category.label)} ${t("նախահաշիվը դրամով")}`}
              />
            </label>
          ))}
        </div>
        {!estimateReady && (
          <p className="expense-disclaimer">
            {hasMissingAmount
              ? t("Հաշվելու համար լրացրեք բոլոր բաժինները կամ նշեք 0։")
              : localizeBudgetError(estimate.error, language, t)}
          </p>
        )}
        {error && <p className="trip-form-error" role="alert">{error}</p>}
        <div className="trip-form-actions">
          <button className="primary-button" type="submit" disabled={!estimateReady || !isDirty}>
            {t("Հաշվել և պահպանել նախահաշիվը")}
          </button>
          {isDirty && <span className="budget-unsaved-note">{t("Փոփոխությունները դեռ պահպանված չեն։")}</span>}
        </div>
      </form>
      {estimateReady && (
        <div className="budget-calculation-summary" aria-live="polite">
          <article><span>{t("Ընդհանուր նախահաշիվ")}</span><strong>{formatAmd(estimate.total, language)}</strong></article>
          <article><span>{t("Մեկ ուղևորի հաշվով")}</span><strong>{formatAmd(estimate.perTraveler, language)}</strong></article>
          <article><span>{t("Մեկ ուղևորի օրական ծախս")}</span><strong>{formatAmd(estimate.perTravelerPerDay, language)}</strong></article>
          <article className={budgetDifference < 0 ? "over-budget" : ""}>
            <span>{hasBudget ? budgetDifference < 0 ? t("Բյուջեի գերազանցում") : t("Բյուջեից մնացորդ") : t("Նախատեսված բյուջե")}</span>
            <strong>{hasBudget ? formatAmd(Math.abs(budgetDifference), language) : t("Նշված չէ")}</strong>
          </article>
          <p>{t("Փաստացի գրանցված ծախսեր՝")} {formatAmd(actualTotal, language)}։ {t("Նախահաշիվը հիմնված է ձեր մուտքագրած գումարների վրա։")}</p>
        </div>
      )}
    </section>
  );
}

export function TripDetails() {
  const { language, t } = useLanguage();
  const { places } = useDestinationData();
  const { id } = useParams();
  const [trip, setTrip] = useState(() => loadTrips().find((item) => String(item.id) === id) || null);
  const [notice, setNotice] = useState("");
  const [expenseDraft, setExpenseDraft] = useState(null);
  const [expenseError, setExpenseError] = useState("");

  function commit(updatedTrip) {
    try {
      const allTrips = loadTrips();
      const exists = allTrips.some((item) => String(item.id) === String(updatedTrip.id));
      if (!exists) {
        setNotice(t("Ուղևորությունն այլևս չի գտնվել։ Վերադարձեք ցանկ և բացեք այն կրկին։"));
        return false;
      }
      saveTrips(allTrips.map((item) => String(item.id) === String(updatedTrip.id) ? updatedTrip : item));
      setTrip(updatedTrip);
      setNotice("");
      return true;
    } catch {
      setNotice(t("Փոփոխությունները պահպանել չհաջողվեց։ Ստուգեք սարքի ազատ տարածքը։"));
      return false;
    }
  }

  function updateStop(dayDate, stopId, changes) {
    commit({
      ...trip,
      days: trip.days.map((day) => day.date === dayDate
        ? { ...day, stops: day.stops.map((stop) => stop.id === stopId ? { ...stop, ...changes } : stop) }
        : day),
    });
  }

  function removeDestination(placeId) {
    commit({
      ...trip,
      destinationIds: trip.destinationIds.filter((id) => id !== placeId),
      coverPlaceId: trip.coverPlaceId === placeId
        ? trip.destinationIds.find((id) => id !== placeId) || ""
        : trip.coverPlaceId,
      days: trip.days.map((day) => ({
        ...day,
        stops: day.stops.filter((stop) => stop.placeId !== placeId),
      })),
    });
  }

  function moveStop(dayDate, stopId, direction, nextDate) {
    if (nextDate) {
      if (nextDate === dayDate) return;
      const sourceDay = trip.days.find((day) => day.date === dayDate);
      const stop = sourceDay?.stops.find((item) => item.id === stopId);
      const destinationDay = trip.days.find((day) => day.date === nextDate);
      if (!stop || !destinationDay || destinationDay.stops.some((item) => item.placeId === stop.placeId)) return;
      commit({
        ...trip,
        days: trip.days.map((day) => {
          if (day.date === dayDate) return { ...day, stops: day.stops.filter((item) => item.id !== stopId) };
          if (day.date === nextDate) return { ...day, stops: [...day.stops, stop] };
          return day;
        }),
      });
      return;
    }

    const day = trip.days.find((item) => item.date === dayDate);
    if (!day) return;
    const from = day.stops.findIndex((item) => item.id === stopId);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= day.stops.length) return;
    const stops = [...day.stops];
    [stops[from], stops[to]] = [stops[to], stops[from]];
    commit({ ...trip, days: trip.days.map((item) => item.date === dayDate ? { ...item, stops } : item) });
  }

  function saveExpense(event) {
    event.preventDefault();
    const amount = Number(expenseDraft.amount);
    if (!Number.isSafeInteger(amount) || amount <= 0) {
      setExpenseError(t("Գումարը պետք է լինի դրական ամբողջ թիվ՝ դրամով։"));
      return;
    }
    if (!expenseDraft.category || !tripCategories.some((item) => item.value === expenseDraft.category)) {
      setExpenseError(t("Ընտրեք ծախսի կատեգորիան։"));
      return;
    }
    if (!expenseDraft.date || expenseDraft.date < trip.start || expenseDraft.date > trip.end) {
      setExpenseError(t("Ծախսի ամսաթիվը պետք է լինի ուղևորության օրերի սահմաններում։"));
      return;
    }
    const expense = { ...expenseDraft, amount, id: expenseDraft.id || newId() };
    const expenses = expenseDraft.id
      ? trip.expenses.map((item) => item.id === expense.id ? expense : item)
      : [...trip.expenses, expense];
    if (commit({ ...trip, expenses })) {
      setExpenseDraft(null);
      setExpenseError("");
    }
  }

  function deleteExpense(id) {
    if (!window.confirm(t("Հեռացնե՞լ այս ծախսը։"))) return;
    commit({ ...trip, expenses: trip.expenses.filter((item) => item.id !== id) });
  }

  if (!trip) {
    return <div className="simple-page"><SiteHeader /><main className="simple-content"><p className="empty-state">{t("Ուղևորությունը չի գտնվել։")} <Link to="/trips">{t("Վերադառնալ ուղևորություններին")}</Link></p></main></div>;
  }

  const total = totalExpenses(trip.expenses);
  const budget = Number(trip.budget);
  const hasBudget = trip.budget !== "" && trip.budget !== null && trip.budget !== undefined;
  const cover = places.find((place) => place.id === trip.coverPlaceId) || places.find((place) => place.id === trip.destinationIds[0]);
  const displayTrip = localizeGeneratedTrip(trip, places, language);

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="simple-content trip-detail-page">
        <Link className="back-button" to="/trips">← {t("Իմ ճանապարհորդությունները")}</Link>
        <div className="trip-detail-hero">
          {cover && <img src={cover.image} alt={cover.name} />}
          <div><p className="section-label">{t(trip.status)}</p><h1>{displayTrip.name}</h1><p>{formatDate(trip.start)} — {formatDate(trip.end)} · {formatTripCount(trip.travelers, language, "traveler")}</p>{displayTrip.description && <p>{displayTrip.description}</p>}</div>
        </div>
        <div className="trip-detail-actions">
          <Link className="secondary-button" to="/trips">{t("Ուղևորությունների ցանկ")}</Link>
        </div>
        {notice && <p className="trip-notice" role="status">{notice}</p>}

        <Suspense fallback={<section className="trip-route-section"><p className="route-map-message" role="status">{t("Քարտեզը բեռնվում է…")}</p></section>}>
          <RouteMap days={trip.days} />
        </Suspense>

        <section className="trip-itinerary-section">
          <div className="trip-section-heading"><div><p className="section-label">{t("Օրակարգ")}</p><h2>{t("Օր առ օր ծրագիր")}</h2></div><span>{formatTripCount(trip.days.length, language, "day")} · {formatTripCount(trip.days.reduce((sum, day) => sum + day.stops.length, 0), language, "visit")}</span></div>
          {trip.days.map((day, dayIndex) => (
              <section className="trip-day" key={day.date}>
                <div className="trip-day-heading"><div><span className="stop-number">{dayIndex + 1}</span><div><h3>{t("Օր")} {dayIndex + 1}</h3><span>{formatDate(day.date)}</span></div></div></div>
                {day.stops.length ? day.stops.map((stop, index) => (
                  <StopEditor
                    key={stop.id}
                    stop={stop}
                    index={index}
                    stopCount={day.stops.length}
                    days={trip.days}
                    dayDate={day.date}
                    onChange={(changes) => updateStop(day.date, stop.id, changes)}
                    onMove={(direction, nextDate) => moveStop(day.date, stop.id, direction, nextDate)}
                    onRemove={() => removeDestination(stop.placeId)}
                  />
                )) : <p className="day-empty">{t("Այս օրվա համար կանգառներ դեռ չկան։")}</p>}
              </section>
          ))}
        </section>

        <BudgetCalculator
          trip={trip}
          actualTotal={total}
          onSave={(budgetPlan) => commit({ ...trip, budgetPlan })}
        />

        <section className="trip-expenses-section">
          <div className="trip-section-heading"><div><p className="section-label">{t("Բյուջեի կառավարում")}</p><h2>{t("Իրական ծախսեր (AMD)")}</h2></div><button className="primary-button" onClick={() => { setExpenseDraft({ category: "transport", amount: "", date: trip.start, note: "" }); setExpenseError(""); }}>+ {t("Ավելացնել ծախս")}</button></div>
          <div className="expense-summary">
            <article><span>{t("Գրանցված ծախսեր")}</span><strong>{total.toLocaleString(language)} ֏</strong></article>
            <article><span>{t("Նախատեսված բյուջե")}</span><strong>{hasBudget ? `${budget.toLocaleString(language)} ֏` : t("Նշված չէ")}</strong></article>
            <article><span>{hasBudget && budget < total ? t("Գերազանցում") : t("Մնացորդ")}</span><strong>{hasBudget ? `${Math.abs(budget - total).toLocaleString(language)} ֏` : "—"}</strong></article>
          </div>
          <p className="expense-disclaimer">{t("Ընդհանուր գումարը հաշվարկվում է միայն ձեր մուտքագրած ծախսերից․ ավտոմատ գների գնահատում չի արվում։")}</p>
          {expenseDraft && (
            <form className="expense-form" onSubmit={saveExpense}>
              <label>{t("Կատեգորիա")}<select value={expenseDraft.category} onChange={(event) => setExpenseDraft({ ...expenseDraft, category: event.target.value })}>{tripCategories.map((category) => <option key={category.value} value={category.value}>{t(category.label)}</option>)}</select></label>
              <label>{t("Գումար (դրամ)")}<input required type="number" min="1" step="1" value={expenseDraft.amount} onChange={(event) => setExpenseDraft({ ...expenseDraft, amount: event.target.value })} /></label>
              <label>{t("Ամսաթիվ")}<input required type="date" min={trip.start} max={trip.end} value={expenseDraft.date} onChange={(event) => setExpenseDraft({ ...expenseDraft, date: event.target.value })} /></label>
              <label>{t("Նկարագրություն")}<input maxLength="150" value={expenseDraft.note} onChange={(event) => setExpenseDraft({ ...expenseDraft, note: event.target.value })} placeholder={t("Օրինակ՝ բենզին")} /></label>
              {expenseError && <p className="trip-form-error" role="alert">{expenseError}</p>}
              <div className="trip-form-actions"><button className="primary-button" type="submit">{expenseDraft.id ? t("Պահպանել") : t("Գրանցել ծախսը")}</button><button className="secondary-button" type="button" onClick={() => setExpenseDraft(null)}>{t("Չեղարկել")}</button></div>
            </form>
          )}
          {trip.expenses.length ? (
            <>
              <div className="expense-category-summary">{tripCategories.map((category) => {
                const subtotal = trip.expenses.filter((expense) => expense.category === category.value).reduce((sum, expense) => sum + expense.amount, 0);
                return subtotal ? <div key={category.value}><span>{t(category.label)}</span><b>{subtotal.toLocaleString(language)} ֏</b></div> : null;
              })}</div>
              <div className="expense-list">{trip.expenses.map((expense) => {
                const category = tripCategories.find((item) => item.value === expense.category);
                return <article className="expense-row" key={expense.id}><div><b>{expense.note || t(category?.label || "")}</b><span>{t(category?.label || "")} · {formatDate(expense.date)}</span></div><strong>{expense.amount.toLocaleString(language)} ֏</strong><button className="text-button" onClick={() => { setExpenseDraft(expense); setExpenseError(""); }}>{t("Խմբագրել")}</button><button className="text-button danger" onClick={() => deleteExpense(expense.id)}>{t("Հեռացնել")}</button></article>;
              })}</div>
            </>
          ) : <p className="day-empty">{t("Ծախսեր դեռ չեն գրանցվել։")}</p>}
        </section>
      </main>
    </div>
  );
}
