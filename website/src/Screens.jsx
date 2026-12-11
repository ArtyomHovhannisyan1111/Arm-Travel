import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { categories } from "./data";
import { useDestinationData } from "./destinationContext";
import { useLanguage } from "./LanguageProvider";
import { formatPlacesCount } from "./language";
import SiteHeader from "./SiteHeader";
import { getSearchSuggestions, searchPlaces } from "./searchModel";
import { readStorage, writeStorage } from "./storage";
import "./App.css";

export function Search() {
  const { places } = useDestinationData();
  const { language, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Բոլորը");
  const [history, setHistory] = useState(() => {
    const savedHistory = readStorage("armtravel-search-history", []);
    return Array.isArray(savedHistory) ? savedHistory.filter((item) => typeof item === "string") : [];
  });
  const filtered = searchPlaces(places, query, category);
  const suggestions = getSearchSuggestions(places, query);

  function submitHistory(value) {
    const clean = value.trim();
    if (!clean) return;
    const next = [clean, ...history.filter((item) => item !== clean)].slice(0, 8);
    setHistory(next);
    writeStorage("armtravel-search-history", next);
  }

  function chooseSearch(value) {
    setQuery(value);
    submitHistory(value);
  }

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="simple-content">
          <form className="wide-search" onSubmit={(event) => { event.preventDefault(); submitHistory(query); }}>
            <input
              list="armtravel-search-suggestions"
              autoComplete="off"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t("Որոնել վայր, քաղաք, մարզ կամ կատեգորիա...")}
              aria-label={t("Որոնել վայր, քաղաք, մարզ կամ կատեգորիա")}
            />
            <datalist id="armtravel-search-suggestions">
              {suggestions.map((suggestion) => <option value={suggestion} key={suggestion} />)}
            </datalist>
            {query && <button className="search-clear-button" type="button" onClick={() => setQuery("")}>{t("Մաքրել")}</button>}
          <button type="submit">{t("Որոնել")}</button>
        </form>
          <div className="search-category-list" aria-label={t("Որոնման կատեգորիաներ")}>
            {categories.map((item) => (
              <button type="button" key={item} className={category === item ? "selected" : ""} aria-pressed={category === item} onClick={() => setCategory(item)}>
                {t(item)}
              </button>
            ))}
          </div>
        {!query.trim() ? (
          <section>
              <div className="screen-heading"><h1>{t("Վերջին որոնումները")}</h1>{history.length > 0 && <button className="text-button" onClick={() => { setHistory([]); writeStorage("armtravel-search-history", []); }}>{t("Մաքրել պատմությունը")}</button>}</div>
              {history.length === 0 ? <p className="empty-state">{t("Որոնեք վայր, քաղաք, մարզ կամ կատեգորիա։")}</p> : <div className="history-list">{history.map((item) => <button key={item} onClick={() => chooseSearch(item)}>⌕ <span>{item}</span></button>)}</div>}
          </section>
        ) : (
          <section>
              <div className="screen-heading"><h1>{t("Արդյունքներ")}</h1><span>{formatPlacesCount(filtered.length, language)}</span></div>
            {filtered.length ? <div className="place-grid">{filtered.map((place) => <PlaceCard key={place.id} place={place} />)}</div> : <p className="empty-state">{t("Ոչ մի ուղղություն չի գտնվել")}</p>}
          </section>
        )}
      </main>
    </div>
  );
}

function PlaceCard({ place, onFavoritesChange }) {
  const { t } = useLanguage();
  const [favorites, setFavorites] = useState(() => readStorage("armtravel-favorites", []));
  const liked = favorites.includes(place.id);

  function toggleFavorite(event) {
    event.preventDefault();
    event.stopPropagation();
    const next = liked ? favorites.filter((id) => id !== place.id) : [...favorites, place.id];
    setFavorites(next);
    writeStorage("armtravel-favorites", next);
    onFavoritesChange?.(next);
  }

  return (
    <article className="place-card">
      <Link to={`/place/${place.id}`}>
        <div className="place-image">
          <img src={place.image} alt={place.name} loading="lazy" decoding="async" />
          <span className="place-region">{place.region}</span>
          <button className={liked ? "heart liked" : "heart"} onClick={toggleFavorite} aria-label={t("Ընտրանի")} aria-pressed={liked}>{liked ? "♥" : "♡"}</button>
        </div>
        <div className="place-info">
          <h3>{place.name}</h3>
          <div className="place-meta"><span>⌖ {place.city}</span><span className="rating">★ {place.rating}</span></div>
          <p>{place.description}</p>
        </div>
      </Link>
    </article>
  );
}

export function Favorites() {
  const { places } = useDestinationData();
  const { language, t } = useLanguage();
  const [favorites, setFavorites] = useState(() => readStorage("armtravel-favorites", []));
  const selected = places.filter((place) => favorites.includes(place.id));
  const mapUrl = `/map?places=${selected.map((place) => place.id).join(",")}`;

  useEffect(() => {
    const listener = () => setFavorites(readStorage("armtravel-favorites", []));
    window.addEventListener("storage", listener);
    return () => window.removeEventListener("storage", listener);
  }, []);

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="simple-content">
        <div className="screen-heading"><h1>{t("Ընտրյալ ուղղություններ")}</h1><div className="favorites-heading-actions"><span>{formatPlacesCount(selected.length, language)}</span>{selected.length > 0 && <Link className="primary-button" to={mapUrl}>{t("Տեսնել քարտեզի վրա")}</Link>}</div></div>
        {selected.length ? <div className="place-grid">{selected.map((place) => <PlaceCard key={place.id} place={place} onFavoritesChange={setFavorites} />)}</div> : <p className="empty-state">{t("Դեռևս չկան ընտրյալ ուղղություններ։")}</p>}
      </main>
    </div>
  );
}

export function PlaceDetails() {
  const { places, loading } = useDestinationData();
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const place = places.find((item) => item.id === id);
  const [favorites, setFavorites] = useState(() => readStorage("armtravel-favorites", []));
  if (!place) return <div className="simple-page"><SiteHeader /><main className="simple-content"><p className="empty-state">{loading ? t("Բեռնվում է...") : t("Վայրը չի գտնվել։")}</p></main></div>;
  const liked = favorites.includes(place.id);

  function toggleFavorite() {
    const next = liked ? favorites.filter((item) => item !== place.id) : [...favorites, place.id];
    setFavorites(next);
    writeStorage("armtravel-favorites", next);
  }

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="detail-page">
        <button className="back-button" onClick={() => navigate(-1)}>← {t("Հետ")}</button>
        <div className="detail-hero"><img src={place.image} alt={place.name} /><div><span>{place.region}</span><h1>{place.name}</h1><p>★ {place.rating} · {place.type}</p>{place.coordinatesNeedVerification && <small className="coordinate-warning">{t("Քարտեզի կոորդինատները սկզբնաղբյուրում նշված են որպես չստուգված։")}</small>}</div></div>
        <div className="detail-content">
          <div><p className="section-label">{t("Տեղեկություն")}</p><p className="detail-description">{place.description}</p></div>
          <div className="detail-actions"><button className={liked ? "primary-button liked-button" : "primary-button"} onClick={toggleFavorite}>{liked ? `♥ ${t("Հեռացնել ընտրյալներից")}` : `♡ ${t("Ավելացնել ընտրյալում")}`}</button><Link className="secondary-button" to={`/trips?destination=${place.id}`}>{t("Ավելացնել ուղևորություն")}</Link><Link className="secondary-button" to={`/map?destination=${place.id}`}>{t("Ցույց տալ քարտեզի վրա")}</Link></div>
        </div>
      </main>
    </div>
  );
}

function DestinationMap({ destinations, onSelect }) {
  const { t } = useLanguage();
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current) return undefined;
    const map = L.map(containerRef.current).setView([40.2, 44.5], 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    const markers = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersRef.current = markers;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const markers = markersRef.current;
    if (!map || !markers) return;
    markers.clearLayers();
    destinations.forEach((place, index) => {
      const marker = L.marker([place.latitude, place.longitude], {
        icon: L.divIcon({
          className: "destination-map-marker",
          html: `<span>${index + 1}</span>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        }),
      }).bindPopup(`<strong>${place.name}</strong><br>${place.region}`);
      marker.on("click", () => onSelect(place.id));
      marker.addTo(markers);
    });
    if (destinations.length === 1) {
      map.setView([destinations[0].latitude, destinations[0].longitude], 11);
    } else if (destinations.length > 1) {
      map.fitBounds(L.latLngBounds(destinations.map((place) => [place.latitude, place.longitude])).pad(0.18), { maxZoom: 11 });
    } else {
      map.setView([40.2, 44.5], 7);
    }
    const resize = window.setTimeout(() => map.invalidateSize(), 0);
    return () => window.clearTimeout(resize);
  }, [destinations, onSelect]);

  return <div className="interactive-map" ref={containerRef} aria-label={t("Ընտրված վայրերի քարտեզ")} />;
}

export function MapPage() {
  const { places, regions } = useDestinationData();
  const { language, t } = useLanguage();
  const [searchParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("");
  const [selectedIds, setSelectedIds] = useState(() => {
    const requestedIds = (searchParams.get("places") || "").split(",").filter(Boolean);
    if (requestedIds.length) return requestedIds;
    const destination = searchParams.get("destination");
    return destination ? [destination] : [];
  });
  const [activeId, setActiveId] = useState(() => selectedIds[0] || null);
  useEffect(() => setSelectedRegion(""), [language]);
  const selectedPlaces = useMemo(() => selectedIds.map((id) => places.find((place) => place.id === id)).filter(Boolean), [selectedIds, places]);
  const visiblePlaces = places.filter((place) => (
    (!selectedRegion || place.region === selectedRegion)
    && `${place.name} ${place.region} ${place.city}`.toLowerCase().includes(query.trim().toLowerCase())
  ));
  const activePlace = selectedPlaces.find((place) => place.id === activeId) || selectedPlaces[0];

  function toggleDestination(id) {
    const next = selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id];
    setSelectedIds(next);
    if (!next.includes(activeId)) setActiveId(next[0] || null);
  }

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="simple-content">
        <div className="screen-heading">
          <div><p className="section-label">{t("Ուղղություններ")}</p><h1>{t("Մարզեր և վայրեր")}</h1></div>
          <span>{formatPlacesCount(selectedPlaces.length, language)}</span>
        </div>
        <div className="map-layout">
          <div className="map-place-sidebar">
            <label className="map-filter-search">
              <span aria-hidden="true">⌕</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("Որոնել վայր...")} aria-label={t("Քարտեզի վայրերի որոնում")} />
            </label>
            <label className="map-region-filter">{t("Ընտրել մարզը")}
              <select value={selectedRegion} onChange={(event) => setSelectedRegion(event.target.value)}>
                <option value="">{t("Բոլոր մարզերը")}</option>
                {regions.map((region) => <option value={region} key={region}>{region}</option>)}
              </select>
            </label>
            <p className="map-filter-count">{formatPlacesCount(visiblePlaces.length, language)}</p>
            <div className="map-place-list">
              {visiblePlaces.map((place) => (
                <div key={place.id} className={selectedIds.includes(place.id) ? "map-place selected" : "map-place"}>
                  <input type="checkbox" checked={selectedIds.includes(place.id)} onChange={() => toggleDestination(place.id)} aria-label={`${place.name} · ${t("Ընտրել վայր")}`} />
                  <button className="map-place-select" onClick={() => { if (!selectedIds.includes(place.id)) toggleDestination(place.id); setActiveId(place.id); }}>
                    <img src={place.image} alt="" loading="lazy" decoding="async" />
                    <span><b>{place.name}</b><small>{place.region}</small></span>
                  </button>
                </div>
              ))}
              {visiblePlaces.length === 0 && <p className="empty-state">{t("Համապատասխան վայր չի գտնվել։")}</p>}
            </div>
          </div>
          <section className="map-detail">
            <DestinationMap destinations={selectedPlaces} onSelect={setActiveId} />
            {activePlace ? (
              <div className="map-place-summary">
                <div><span className="section-label">{activePlace.region}</span><h2>{activePlace.name}</h2><p>{activePlace.description}</p></div>
                <Link className="primary-button" to={`/place/${activePlace.id}`}>{t("Տեսնել վայրը")}</Link>
              </div>
            ) : <p className="empty-state">{t("Ընտրեք առնվազն մեկ վայր՝ քարտեզի վրա տեսնելու համար։")}</p>}
          </section>
        </div>
      </main>
    </div>
  );
}
