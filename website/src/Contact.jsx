import { useState } from "react";
import { useLanguage } from "./LanguageProvider";
import SiteHeader from "./SiteHeader";
import "./App.css";

const contactEmail = "info@ArmTravel.com";

export default function Contact() {
  const { t } = useLanguage();
  const [values, setValues] = useState({ name: "", email: "", subject: "", message: "" });

  function submit(event) {
    event.preventDefault();
    const body = [
      `${t("Անուն")}՝ ${values.name.trim()}`,
      `${t("Էլ․ հասցե")}՝ ${values.email.trim()}`,
      "",
      values.message.trim(),
    ].join("\n");
    const mailto = `mailto:${contactEmail}?subject=${encodeURIComponent(values.subject.trim())}&body=${encodeURIComponent(body)}`;
    window.location.assign(mailto);
  }

  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="contact-page">
        <section className="contact-heading">
          <p className="section-label">ArmTravel</p>
          <h1>{t("Կապ մեզ հետ")}</h1>
          <p>{t("Ուղարկիր հարց կամ առաջարկ․ նամակը կբացվի քո էլ․ փոստի հավելվածում։")}</p>
        </section>
        <div className="contact-layout">
          <aside className="contact-info">
            <p className="section-label">{t("Մեր կոնտակտային տվյալները")}</p>
            <h2>{t("Գրիր մեզ")}</h2>
            <a href={`mailto:${contactEmail}`}><span aria-hidden="true">✉</span><span><b>{t("Էլ․ հասցե")}</b><small>{contactEmail}</small></span></a>
            <p className="contact-disclaimer">{t("Այս կայքից նամակ ուղարկելու համար պետք է սարքում տեղադրված լինի էլ․ փոստի ծրագիր։")}</p>
          </aside>
          <form className="contact-form" onSubmit={submit}>
            <p className="section-label">{t("Հետադարձ կապ")}</p>
            <h2>{t("Գրեք մեզ")}</h2>
            <div className="contact-form-grid">
              <label>{t("Անուն")}
                <input required autoComplete="name" maxLength="100" value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} />
              </label>
              <label>{t("Էլ․ հասցե")}
                <input required type="email" autoComplete="email" maxLength="254" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} />
              </label>
              <label className="contact-subject">{t("Թեմա")}
                <input required maxLength="150" value={values.subject} onChange={(event) => setValues({ ...values, subject: event.target.value })} />
              </label>
              <label className="contact-message">{t("Հաղորդագրություն")}
                <textarea required rows="5" maxLength="3000" value={values.message} onChange={(event) => setValues({ ...values, message: event.target.value })} />
              </label>
            </div>
            <button type="submit" className="primary-button">{t("Ուղարկել նամակ")}</button>
          </form>
        </div>
      </main>
    </div>
  );
}
