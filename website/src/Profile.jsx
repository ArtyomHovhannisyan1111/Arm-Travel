import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import { readStorage, writeStorage } from "./storage";
import { apiRequest, getAuthSession } from "./api";
import { useLanguage } from "./LanguageProvider";
import "./App.css";

function readTheme() {
  try {
    const stored = localStorage.getItem("armtravel-theme");
    let theme = stored;
    try {
      theme = stored ? JSON.parse(stored) : null;
    } catch {
      theme = stored;
    }
    return theme === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

export default function Profile() {
  const { t } = useLanguage();
  const [authSession] = useState(getAuthSession);
  const [profile, setProfile] = useState(() => {
    const savedProfile = readStorage("armtravel-profile", {
      name: authSession?.username || t("Անուն Ազգանուն"),
      email: "hello@example.am",
    });
    return savedProfile;
  });
  const [userInfo, setUserInfo] = useState(null);
  const [profileLoadError, setProfileLoadError] = useState("");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(profile);
  const [profileError, setProfileError] = useState("");
  const [theme, setTheme] = useState(readTheme);
  const [reducedMotion, setReducedMotion] = useState(() => readStorage("armtravel-reduced-motion", false) === true);
  const [searchHistory, setSearchHistory] = useState(() => {
    const history = readStorage("armtravel-search-history", []);
    return Array.isArray(history) ? history : [];
  });
  const favorites = readStorage("armtravel-favorites", []);
  const trips = readStorage("armtravel-trips", []);

  useEffect(() => {
    if (!authSession?.token) return undefined;
    let active = true;

    apiRequest("/user")
      .then((user) => {
        if (!active) return;
        setUserInfo(user);
        if (!readStorage("armtravel-profile", null)) {
          const nextProfile = { name: user.username, email: user.email };
          setProfile(nextProfile);
          setDraft(nextProfile);
        }
      })
      .catch((error) => {
        if (active) setProfileLoadError(error.message || t("Օգտատիրոջ տվյալները բեռնել չհաջողվեց։"));
      });

    return () => {
      active = false;
    };
  }, [authSession, t]);

  function save(event) {
    event.preventDefault();
    const nextProfile = { name: draft.name.trim(), email: draft.email.trim() };
    if (!nextProfile.name || !nextProfile.email) {
      setProfileError(t("Լրացրեք անունն ու էլ․ հասցեն։"));
      return;
    }
    setProfile(nextProfile);
    setDraft(nextProfile);
    writeStorage("armtravel-profile", nextProfile);
    setProfileError("");
    setEditing(false);
  }

  function updateTheme(nextTheme) {
    setTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    writeStorage("armtravel-theme", nextTheme);
  }

  function updateReducedMotion(enabled) {
    setReducedMotion(enabled);
    document.documentElement.dataset.motion = enabled ? "reduced" : "normal";
    writeStorage("armtravel-reduced-motion", enabled);
  }

  function clearSearchHistory() {
    setSearchHistory([]);
    writeStorage("armtravel-search-history", []);
  }

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="profile-page">
        <div className="profile-layout">
          <section className="profile-card" aria-label={t("Անձնական տվյալներ")}>
            <div className="profile-avatar">{profile.name.trim().charAt(0) || "Ա"}</div>
            {profileLoadError && <p className="profile-form-error" role="alert">{profileLoadError}</p>}
            {editing ? (
              <form className="profile-form" onSubmit={save}>
                <label>{t("Անուն")}<input required autoComplete="name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></label>
                <label>{t("Էլ․ հասցե")}<input required type="email" autoComplete="email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} /></label>
                {profileError && <p className="profile-form-error" role="alert">{profileError}</p>}
                <div className="profile-form-actions">
                  <button className="primary-button" type="submit">{t("Պահպանել")}</button>
                  <button className="secondary-button" type="button" onClick={() => { setDraft(profile); setProfileError(""); setEditing(false); }}>{t("Չեղարկել")}</button>
                </div>
              </form>
            ) : (
              <>
                <h1>{profile.name}</h1>
                <p>{profile.email}</p>
                {userInfo && <p>{t("Օգտատիրոջ ID՝")} {userInfo.id}</p>}
                <button className="primary-button" type="button" onClick={() => { setDraft(profile); setEditing(true); }}>{t("Խմբագրել պրոֆիլը")}</button>
              </>
            )}
            <div className="profile-activity" aria-label={t("Ձեր ուղևորությունները և ընտրյալները")}>
              <Link className="profile-stat" to="/favorites"><strong>{Array.isArray(favorites) ? favorites.length : 0}</strong><span>{t("Ընտրյալ վայր")}</span></Link>
              <Link className="profile-stat" to="/trips"><strong>{Array.isArray(trips) ? trips.length : 0}</strong><span>{t("Ուղևորություն")}</span></Link>
            </div>
          </section>

          <div className="profile-settings">
            <section className="profile-settings-card" id="settings">
              <p className="section-label">{t("Անհատականացում")}</p>
              <h2>{t("Արտաքին տեսք և հասանելիություն")}</h2>
              <div className="profile-setting-row">
                <div><strong>{t("Մուգ ռեժիմ")}</strong><span>{t("Փոխել կայքի գունային թեման")}</span></div>
                <button className="setting-switch" type="button" role="switch" aria-checked={theme === "dark"} aria-label={t("Մուգ ռեժիմ")} onClick={() => updateTheme(theme === "dark" ? "light" : "dark")}><span /></button>
              </div>
              <div className="profile-setting-row">
                <div><strong>{t("Նվազեցնել շարժումները")}</strong><span>{t("Անջատել ավելորդ անիմացիաներն ու սահուն անցումները")}</span></div>
                <button className="setting-switch" type="button" role="switch" aria-checked={reducedMotion} aria-label={t("Նվազեցնել շարժումները")} onClick={() => updateReducedMotion(!reducedMotion)}><span /></button>
              </div>
            </section>

            <section className="profile-settings-card">
              <p className="section-label">{t("Որոնում")}</p>
              <h2>{t("Որոնումների պատմություն")}</h2>
              <div className="profile-setting-row">
                <div><strong>{searchHistory.length} {t("պահպանված որոնում")}</strong><span>{t("Պատմությունը պահվում է այս սարքում։")}</span></div>
                <button className="secondary-button" type="button" disabled={searchHistory.length === 0} onClick={clearSearchHistory}>{t("Մաքրել պատմությունը")}</button>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
