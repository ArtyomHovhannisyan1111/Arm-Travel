import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getLanguage, isSupportedLanguage, saveLanguage, translate } from "./language";

const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(getLanguage);

  function setLanguage(nextLanguage) {
    if (!isSupportedLanguage(nextLanguage)) return;
    saveLanguage(nextLanguage);
    setLanguageState(nextLanguage);
  }

  useEffect(() => {
    document.documentElement.lang = language;
    window.dispatchEvent(new Event("armtravel-language-change"));
  }, [language]);

  useEffect(() => {
    function refreshLanguage() {
      setLanguageState(getLanguage());
    }
    window.addEventListener("armtravel-user-data-hydrated", refreshLanguage);
    return () => window.removeEventListener("armtravel-user-data-hydrated", refreshLanguage);
  }, []);

  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (text) => translate(text, language),
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider.");
  return context;
}
