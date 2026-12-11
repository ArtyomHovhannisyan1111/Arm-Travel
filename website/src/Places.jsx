
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { heroImageUrl, categories } from "./data";
import { useDestinationData } from "./destinationContext";
import { useLanguage } from "./LanguageProvider";
import { formatPlacesCount } from "./language";
import SiteHeader from "./SiteHeader";
import "./Places.css";

export default function Places() {
  const { places, regions } = useDestinationData();
  const { language, t } = useLanguage();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Բոլորը");
  const [selectedRegion, setSelectedRegion] = useState("Բոլոր մարզերը");
  const regionsWithAll = ["Բոլոր մարզերը", ...regions];

  useEffect(() => {
    setSelectedRegion("Բոլոր մարզերը");
  }, [language]);

  const filteredPlaces = places.filter((place) => {
    const matchesSearch = `${place.name} ${place.region} ${place.city}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());

    const matchesCategory =
      category === "Բոլորը" || place.category === category;
    const matchesRegion =
      selectedRegion === "Բոլոր մարզերը" || place.region === selectedRegion;

    return matchesSearch && matchesCategory && matchesRegion;
  });

  return (
    <div className="places-page" style={{ "--places-hero-image": `url("${heroImageUrl}")` }}>
      <SiteHeader />

      <section className="places-hero">
        <h1>{t("Բոլոր վայրերը")}</h1>
        <p>{t("Բացահայտիր Հայաստանի գեղեցիկ անկյունները")}</p>

        <form
          onSubmit={(event) => {
            event.preventDefault();
            document.getElementById("all-places")?.scrollIntoView({
              behavior: "smooth",
            });
          }}
        >
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder={t("Փնտրիր վայրեր...")}
            aria-label={t("Փնտրել վայրեր")}
          />
          <button type="submit">{t("Որոնել")}</button>
        </form>
      </section>

      <main id="all-places" className="places-content">
        <div className="places-categories">
          {categories.map((item) => (
            <button
              key={item}
              className={category === item ? "selected" : ""}
              onClick={() => setCategory(item)}
            >
              {t(item)}
            </button>
          ))}
        </div>

        <section className="places-regions" aria-label={t("Տեսարժան վայրեր ըստ մարզերի")}>
          <h2>{t("Ընտրել մարզը")}</h2>
          <div className="places-region-list">
            {regionsWithAll.map((region) => {
              const count = region === "Բոլոր մարզերը"
                ? places.length
                : places.filter((place) => place.region === region).length;
              return (
                <button
                  type="button"
                  key={region}
                  className={selectedRegion === region ? "selected" : ""}
                  aria-pressed={selectedRegion === region}
                  onClick={() => setSelectedRegion(region)}
                >
                  {region === "Բոլոր մարզերը" ? t(region) : region} · {formatPlacesCount(count, language)}
                </button>
              );
            })}
          </div>
        </section>

        <h2>{t("Հայաստանի տեսարժան վայրերը")}</h2>
        <p className="places-count">{formatPlacesCount(filteredPlaces.length, language)}</p>

        <div className="places-cards">
          {filteredPlaces.map((place) => (
            <article className="places-card" key={place.id}>
              <Link to={`/place/${place.id}`}><img src={place.image} alt={place.name} loading="lazy" decoding="async" /></Link>

              <div className="places-card-info">
                <span>{place.region}</span>
                <h3><Link to={`/place/${place.id}`}>{place.name}</Link></h3>
                <p>{t(place.category)}</p>
                <span className="places-rating">
                  ★ {place.rating}
                </span>
              </div>
            </article>
          ))}
        </div>

        {filteredPlaces.length === 0 && (
          <p className="places-empty">
            {t("Վայր չի գտնվել։ Փորձիր այլ բառ։")}
          </p>
        )}
      </main>

      <footer id="places-footer" className="places-footer">
        <strong>ArmTravel</strong>
        <p>{t("Բացահայտիր Հայաստանը՝ մեկ ճանապարհորդությամբ։")}</p>
      </footer>
    </div>
  );
}
