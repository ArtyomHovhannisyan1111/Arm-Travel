import { useState } from "react";
import { Link } from "react-router-dom";
import { heroImageUrl, categories } from "./data";
import { useDestinationData } from "./destinationContext";
import { useLanguage } from "./LanguageProvider";
import { formatPlacesCount } from "./language";
import { writeStorage } from "./storage";
import SiteHeader from "./SiteHeader";
import "./App.css";

function App() {
  const { places } = useDestinationData();
  const { language, t } = useLanguage();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("Բոլորը");
  const [favorites, setFavorites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("armtravel-favorites") || "[]");
    } catch {
      return [];
    }
  });
  const filteredPlaces = places.filter((place) => {
    const matchesSearch = `${place.name} ${place.region}`
      .toLowerCase()
      .includes(search.trim().toLowerCase());
    const matchesCategory =
      category === "Բոլորը" || place.category === category;

    return matchesSearch && matchesCategory;
  });

  function toggleFavorite(name) {
    setFavorites((current) => {
      const next = current.includes(name)
        ? current.filter((item) => item !== name)
        : [...current, name];
      writeStorage("armtravel-favorites", next);
      return next;
    });
  }

  return (
    <div className="site" style={{ "--hero-image": `url("${heroImageUrl}")` }}>
      <SiteHeader overlay />

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <h1>{t("Բացահայտիր Հայաստանը")}</h1>
            <p className="hero-description">{t("Գտիր քո հաջորդ արկածը և բացահայտիր Հայաստանի գեղեցիկ վայրերը։")}</p>

            <form
              className="search"
              onSubmit={(event) => {
                event.preventDefault();
                document.getElementById("places")?.scrollIntoView({
                  behavior: "smooth",
                });
              }}
            >
              <span>⌕</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t("Փնտրիր վայրեր...")}
                aria-label={t("Փնտրել տեսարժան վայրեր")}
              />
              <button type="submit">{t("Որոնել")}</button>
            </form>
          </div>
        </section>

        <section className="explore section">
          <p className="section-label">{t("Կատեգորիաներ")}</p>
          <h2>{t("Ինչպե՞ս ես ուզում ճանապարհորդել")}</h2>

          <div className="category-list">
            {categories.filter((item) => item !== "Բոլորը").map((item, index) => (
              <button
                key={item}
                className={category === item ? "category active" : "category"}
                onClick={() => setCategory(item)}
              >
                <span className="category-icon">
                  {["♜", "♧", "◇", "⌂"][index]}
                </span>
                <span>{t(item)}</span>
                <small>
                  {t([
                    "Բացահայտիր վանքերը",
                    "Վայելիր բնությունը",
                    "Ծանոթացիր պատմությանը",
                    "Բացահայտիր քաղաքները",
                  ][index])}
                </small>
              </button>
            ))}
          </div>
        </section>

        <section className="places section" id="places">
          <div className="section-heading">
            <div>
              <p className="section-label">{t("Բացահայտիր երկիրը")}</p>
              <h2>{t("Հանրահայտ վայրեր")}</h2>
            </div>
            <div className="home-places-actions">
              {category !== "Բոլորը" && <button className="reset-category" type="button" onClick={() => setCategory("Բոլորը")}>{t("Մաքրել ֆիլտրը")}</button>}
              <span className="result-count">{formatPlacesCount(filteredPlaces.length, language)}</span>
              <Link to="/places" className="all-places-link">{t("Տեսնել բոլոր վայրերը →")}</Link>
            </div>
          </div>

          <div className="place-grid">
            {filteredPlaces.map((place) => (
              <article className="place-card" key={place.id}>
                <div className="place-image">
                  <img src={place.image} alt={place.name} loading="lazy" decoding="async" />
                  <span className="place-region">{place.region}</span>
                  <button
                    className={favorites.includes(place.id) ? "heart liked" : "heart"}
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      toggleFavorite(place.id);
                    }}
                    aria-label={`${place.name} ${t("Ավելացնել ընտրյալում")}`}
                    aria-pressed={favorites.includes(place.id)}
                  >
                    {favorites.includes(place.id) ? "♥" : "♡"}
                  </button>
                </div>

                <div className="place-info">
                  <h3><Link to={`/place/${place.id}`}>{place.name}</Link></h3>
                  <div className="place-meta">
                    <span>⌖ {place.region}</span>
                    <span className="rating">★ {place.rating}</span>
                  </div>
                  <p>{t("Բացահայտիր այս հրաշալի վայրը և վայելիր Հայաստանի գեղեցկությունը։")}</p>
                </div>
              </article>
            ))}
          </div>

          {filteredPlaces.length === 0 && (
            <p className="empty">
              {t("Այս որոնմամբ վայր չի գտնվել։ Փորձիր այլ բառ։")}
            </p>
          )}
        </section>

        <section className="planner section" id="planner">
          <div className="planner-copy">
            <p className="section-label">{t("Քո հաջորդ արկածը")}</p>
            <h2>{t("Ստեղծիր քո երթուղին երեք քայլով")}</h2>
            <p>{t("Ընտրիր սիրելի վայրերը, պլանավորիր ճանապարհորդությունդ և պատրաստվիր նոր բացահայտումների։")}</p>
            <Link to="/trips" className="planner-link">{t("Սկսել պլանավորումը →")}</Link>
          </div>

          <div className="steps">
            <div className="step">
              <span>◎</span>
              <div><b>1. {t("Ընտրիր վայրը")}</b><small>{t("Գտիր քո սիրելի ուղղությունները")}</small></div>
            </div>
            <div className="step">
              <span>♡</span>
              <div><b>2. {t("Հավանիր")}</b><small>{t("Պահպանիր հետաքրքիր վայրերը")}</small></div>
            </div>
            <div className="step">
              <span>▦</span>
              <div><b>3. {t("Պլանավորիր")}</b><small>{t("Պատրաստիր քո ճանապարհորդությունը")}</small></div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer" id="footer">
        <div>
          <a className="brand" href="#home">ArmTravel</a>
          <p>{t("Բացահայտիր Հայաստանը՝ մեկ ճանապարհորդությամբ։")}</p>
        </div>
        <div>
          <h3>{t("Վայրեր")}</h3>
          <a href="#places">{t("Հանրահայտ վայրեր")}</a>
          <a href="#places">{t("Վանքեր և պատմություն")}</a>
          <a href="#places">{t("Բնություն")}</a>
        </div>
        <div>
          <h3>ArmTravel</h3>
          <Link to="/about">{t("Մեր մասին")}</Link>
          <Link to="/contact">{t("Կապ")}</Link>
        </div>
        <div>
          <h3>{t("Օգնություն")}</h3>
          <a href="#footer">{t("Հաճախ տրվող հարցեր")}</a>
          <a href="#footer">{t("Հետադարձ կապ")}</a>
        </div>
      </footer>
    </div>
  );
}

export default App;

