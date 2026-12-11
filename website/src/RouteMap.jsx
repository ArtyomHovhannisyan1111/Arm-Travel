import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import L from "leaflet";
import { useDestinationData } from "./destinationContext";
import { useLanguage } from "./LanguageProvider";
import { formatTripCount } from "./language";
import { formatDate } from "./tripModel";
import "./App.css";
import "leaflet/dist/leaflet.css";

export default function RouteMap({ days }) {
  const { language, t } = useLanguage();
  const { places } = useDestinationData();
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layersRef = useRef(null);
  const itineraryKey = JSON.stringify(days.map((day) => [day.date, day.stops.map((stop) => stop.placeId)]));
  const routeDays = useMemo(
    () => JSON.parse(itineraryKey).map(([date, placeIds], dayIndex) => ({
      date,
      dayNumber: dayIndex + 1,
      stops: placeIds.map((id) => places.find((place) => place.id === id)).filter(Boolean),
    })).filter((day) => day.stops.length > 0),
    [itineraryKey, places]
  );
  const itineraryStops = useMemo(
    () => routeDays.flatMap((day) => day.stops.map((place) => ({
      ...place,
      date: day.date,
      dayNumber: day.dayNumber,
    }))),
    [routeDays]
  );
  const [routeState, setRouteState] = useState({ key: "", status: "idle", distance: 0, duration: 0, error: "" });
  const canCalculateRoute = itineraryStops.length > 1;
  const hasUnverifiedCoordinates = itineraryStops.some((place) => place.coordinatesNeedVerification);
  const routeStatus = canCalculateRoute
    ? routeState.key === itineraryKey ? routeState.status : "loading"
    : itineraryStops.length ? "single" : "empty";

  useEffect(() => {
    if (!containerRef.current) return undefined;
    const map = L.map(containerRef.current, { scrollWheelZoom: false }).setView([40.2, 44.5], 7);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);
    const layers = L.layerGroup().addTo(map);
    mapRef.current = map;
    layersRef.current = layers;

    return () => {
      map.remove();
      mapRef.current = null;
      layersRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layers = layersRef.current;
    if (!map || !layers) return undefined;
    layers.clearLayers();
    itineraryStops.forEach((place, index) => {
      L.marker([place.latitude, place.longitude], {
        icon: L.divIcon({
          className: "destination-map-marker",
          html: `<span>${index + 1}</span>`,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        }),
      }).bindPopup(`<strong>${place.name}</strong><br>${t("Օր")} ${place.dayNumber} · ${place.region}`)
        .addTo(layers);
    });

    if (itineraryStops.length) {
      map.fitBounds(
        L.latLngBounds(itineraryStops.map((place) => [place.latitude, place.longitude])).pad(
          itineraryStops.length === 1 ? 0.4 : 0.18
        ),
        { maxZoom: 11 }
      );
    } else {
      map.setView([40.2, 44.5], 7);
    }

    const resize = window.setTimeout(() => map.invalidateSize(), 0);
    if (!canCalculateRoute) return () => window.clearTimeout(resize);

    const controller = new AbortController();

    async function requestRoute() {
      const coordinates = itineraryStops.map((place) => `${place.longitude},${place.latitude}`).join(";");
      const response = await fetch(
        `https://router.project-osrm.org/route/v1/driving/${coordinates}?overview=full&geometries=geojson&steps=false`,
        { signal: controller.signal }
      );
      if (!response.ok) {
        throw new Error(t("Ուղղության ծառայությունը պատասխանեց {status} կոդով։").replace("{status}", response.status));
      }
      const result = await response.json();
      if (result.code !== "Ok" || !result.routes?.length) {
        throw new Error(t("Այս հերթականությամբ ճանապարհային երթուղի չի գտնվել։"));
      }
      return result.routes[0];
    }

    requestRoute()
      .then((route) => {
        if (controller.signal.aborted) return;
        L.polyline(route.geometry.coordinates.map(([longitude, latitude]) => [latitude, longitude]), {
          color: "#17453d",
          weight: 5,
          opacity: 0.85,
        }).addTo(layers).bindPopup(t("Մոտավոր ճանապարհային երթուղի"));
        setRouteState({
          key: itineraryKey,
          status: "ready",
          distance: route.distance,
          duration: route.duration,
          error: "",
        });
      })
      .catch((error) => {
        if (error.name === "AbortError") return;
        setRouteState({
          key: itineraryKey,
          status: "error",
          distance: 0,
          duration: 0,
          error: error.message || t("Երթուղին բեռնել չհաջողվեց։"),
        });
      });

    return () => {
      window.clearTimeout(resize);
      controller.abort();
    };
  }, [canCalculateRoute, itineraryKey, itineraryStops, language, t]);

  const durationMinutes = Math.round(routeState.duration / 60);
  const hourForms = language === "ru" ? { one: "час", few: "часа", many: "часов" } : null;
  const minuteForms = language === "ru" ? { one: "минута", few: "минуты", many: "минут" } : null;
  const hourCount = Math.floor(durationMinutes / 60);
  const minuteCount = durationMinutes % 60;
  const formatDurationUnit = (count, english, russianForms, armenian) => {
    if (language === "en") return `${count} ${english}${count === 1 ? "" : "s"}`;
    if (language === "ru") {
      const form = new Intl.PluralRules("ru").select(count);
      return `${count} ${russianForms[form] || russianForms.many}`;
    }
    return `${count} ${armenian}`;
  };
  const durationLabel = durationMinutes >= 60
    ? `${formatDurationUnit(hourCount, "hour", hourForms, "ժամ")} ${formatDurationUnit(minuteCount, "minute", minuteForms, "րոպե")}`
    : formatDurationUnit(durationMinutes, "minute", minuteForms, "րոպե");

  return (
    <section className="trip-route-map trip-route-section" aria-label={t("Ուղևորության երթուղու քարտեզ")}>
      <div className="trip-section-heading">
        <div><p className="section-label">{t("Ուղղություններ")}</p><h2>{t("Այցելությունների քարտեզն ու երթուղին")}</h2></div>
        <span>{formatTripCount(itineraryStops.length, language, "stop")} · {t("համարները ցույց են տալիս հերթականությունը")}</span>
      </div>
      <div className="trip-route-layout">
        <div className="interactive-map" ref={containerRef} aria-label={t("Ուղևորության վայրերի քարտեզ")} />
        <aside className="trip-route-order" aria-label={t("Այցելությունների հերթականությունը")}>
          <h3>{t("Այցելությունների հերթականությունը")}</h3>
          {routeDays.length ? routeDays.map((day) => {
            const firstOrder = itineraryStops.findIndex((place) => place.dayNumber === day.dayNumber) + 1;
            return (
              <section className="trip-route-day-order" key={day.date}>
                <h4>{t("Օր")} {day.dayNumber} · {formatDate(day.date)}</h4>
                <ol start={firstOrder}>
                  {day.stops.map((place, index) => (
                    <li key={`${place.id}-${index}`} value={firstOrder + index}>
                      <span className="route-order-number">{firstOrder + index}</span>
                      <div><Link to={`/place/${place.id}`}>{place.name}</Link><small>{place.city} · {place.region}</small></div>
                    </li>
                  ))}
                </ol>
              </section>
            );
          }) : <p className="route-map-message">{t("Այս ուղևորության համար ընտրված վայրեր դեռ չկան։")}</p>}
        </aside>
      </div>
      {routeStatus === "loading" && <p className="route-map-message" role="status">{t("Հաշվարկվում է այցելությունների հերթականությամբ ճանապարհային երթուղին…")}</p>}
      {routeStatus === "ready" && (
        <div className="route-summary">
          <strong>{t("Մոտավոր ճանապարհային երթուղի՝")} {(routeState.distance / 1000).toLocaleString(language, { maximumFractionDigits: 1 })} {t("կմ")} · {durationLabel}</strong>
          <span>{t("Հաշվարկված է OSRM-ով՝ այցելությունների ցուցադրված հերթականությամբ։ Իրական ժամանակի երթևեկության տվյալներ չեն ներառվում։")} {hasUnverifiedCoordinates && t("Որոշ կոորդինատներ սկզբնաղբյուրում նշված են որպես չստուգված։")}</span>
        </div>
      )}
      {routeStatus === "single" && <p className="route-map-message">{t("Ճանապարհային երթուղու գիծը հաշվարկելու համար անհրաժեշտ է առնվազն երկու վայր։")}</p>}
      {routeStatus === "error" && <p className="route-map-error" role="alert">{t(routeState.error)} {t("Վայրերի քարտեզն ու հերթականությունը հասանելի են։")}</p>}
      {hasUnverifiedCoordinates && routeStatus !== "ready" && (
        <p className="route-map-message">{t("Որոշ վայրերի կոորդինատները սկզբնաղբյուրում նշված են որպես չստուգված։")}</p>
      )}
    </section>
  );
}
