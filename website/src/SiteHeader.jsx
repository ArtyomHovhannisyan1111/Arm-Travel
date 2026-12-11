import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { clearAuthSession, getAuthSession } from "./api";
import { supportedLanguages } from "./language";
import { useLanguage } from "./LanguageProvider";
import "./App.css";

const mainLinks = [
  { to: "/", label: "Գլխավոր", end: true },
  { to: "/places", label: "Վայրեր" },
  { to: "/trips", label: "Պլանավորող" },
  { to: "/about", label: "Մեր մասին" },
  { to: "/contact", label: "Կապ" },
];

const accountLinks = [
  { to: "/favorites", label: "Ընտրանի" },
  { to: "/map", label: "Քարտեզ" },
  { to: "/profile#settings", label: "Կարգավորումներ" },
  { to: "/profile", label: "Պրոֆիլ", end: true },
];

function NavigationLink({ to, label, end = false, onClick }) {
  return (
    <NavLink
      to={to}
      end={end}
      onClick={onClick}
      className={({ isActive }) => isActive ? "header-link active" : "header-link"}
    >
      {label}
    </NavLink>
  );
}

export default function SiteHeader({ overlay = false }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [authSession, setAuthSession] = useState(getAuthSession);
  const { language, setLanguage, t } = useLanguage();
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const refreshAuth = () => setAuthSession(getAuthSession());
    window.addEventListener("armtravel-auth-change", refreshAuth);
    return () => window.removeEventListener("armtravel-auth-change", refreshAuth);
  }, []);

  return (
    <header className={`simple-header${overlay ? " simple-header-overlay" : ""}`}>
      <Link className="brand" to="/" aria-label={t("ArmTravel՝ գլխավոր էջ")} onClick={closeMenu}>ArmTravel</Link>
      <button
        className="menu-toggle"
        onClick={() => setMenuOpen((open) => !open)}
        aria-label={menuOpen ? t("Փակել ընտրացանկը") : t("Բացել ընտրացանկը")}
        aria-expanded={menuOpen}
      >
        {menuOpen ? "×" : "☰"}
      </button>
      <div className={`header-navigation${menuOpen ? " nav-open" : ""}`}>
        <nav className="header-main-nav" aria-label={t("Հիմնական նավիգացիա")}>
          {mainLinks.map((item) => <NavigationLink key={item.to} {...item} label={t(item.label)} onClick={closeMenu} />)}
        </nav>
        <nav className="header-actions" aria-label={t("Անձնական բաժիններ")}>
          {accountLinks.map((item) => <NavigationLink key={item.to} {...item} label={t(item.label)} onClick={closeMenu} />)}
          {authSession
            ? <button className="header-link auth-logout" type="button" onClick={() => { clearAuthSession(); closeMenu(); }}>{t("Ելք")}</button>
            : <NavigationLink to="/login" label={t("Մուտք")} onClick={closeMenu} />}
          <div className="language-switch" role="group" aria-label={t("Լեզուն փոխել")}>
            {supportedLanguages.map(({ code, label, flag }) => (
              <button
                type="button"
                className={language === code ? "language-option selected" : "language-option"}
                key={code}
                aria-label={label}
                aria-pressed={language === code}
                title={label}
                onClick={() => { setLanguage(code); closeMenu(); }}
              >
                <span aria-hidden="true">{flag}</span>
              </button>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
