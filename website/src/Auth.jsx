import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import SiteHeader from "./SiteHeader";
import { apiRequest, saveAuthSession } from "./api";
import { useLanguage } from "./LanguageProvider";
import "./App.css";

export default function Auth() {
  const { t } = useLanguage();
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const registering = mode === "register";

  async function submit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const session = await apiRequest(
        registering ? "/auth/register" : "/auth/login",
        {
          method: "POST",
          body: registering
            ? { username: username.trim(), email: email.trim(), password }
            : { email: email.trim(), password },
        }
      );

      if (!session?.token || !session.username) {
        throw new Error(t("Backend-ը չվերադարձրեց վավեր մուտքի տվյալներ։"));
      }

      saveAuthSession(session);
      navigate("/profile");
    } catch (requestError) {
      setError(requestError.message || t("Մուտք գործել չհաջողվեց։"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="simple-content auth-page">
        <section className="auth-card">
          <p className="section-label">{t("ArmTravel հաշիվ")}</p>
          <h1>{registering ? t("Ստեղծել հաշիվ") : t("Մուտք գործել")}</h1>
          <p>{t("Հաշիվը վավերացվում է ArmTravel սերվերի միջոցով։")}</p>
          <div className="auth-mode-switch" role="group" aria-label={t("Մուտքի ձև")}>
            <button type="button" className={!registering ? "selected" : ""} onClick={() => { setMode("login"); setError(""); }}>{t("Մուտք")}</button>
            <button type="button" className={registering ? "selected" : ""} onClick={() => { setMode("register"); setError(""); }}>{t("Գրանցում")}</button>
          </div>
          <form className="auth-form" onSubmit={submit}>
            {registering && (
              <label>{t("Օգտանուն")}
                <input required minLength="3" maxLength="30" autoComplete="username" value={username} onChange={(event) => setUsername(event.target.value)} />
              </label>
            )}
            <label>{t("Էլ․ հասցե")}
              <input required type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label>{t("Գաղտնաբառ")}
              <input required type="password" minLength={registering ? 6 : undefined} autoComplete={registering ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} />
            </label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="primary-button" type="submit" disabled={submitting}>
              {submitting ? t("Խնդրում ենք սպասել…") : registering ? t("Գրանցվել") : t("Մուտք գործել")}
            </button>
          </form>
          <Link className="auth-back-link" to="/">{t("Վերադառնալ գլխավոր էջ")}</Link>
        </section>
      </main>
    </div>
  );
}
