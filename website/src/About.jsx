import { Link } from "react-router-dom";
import { heroImageUrl } from "./data";
import { useDestinationData } from "./destinationContext";
import { useLanguage } from "./LanguageProvider";
import SiteHeader from "./SiteHeader";
import "./App.css";

export default function About() {
  const { places } = useDestinationData();
  const { t } = useLanguage();
  const yerevan = places.find((place) => place.id === "yerevan");
  const sevan = places.find((place) => place.id === "sevanavank");
  return (
    <div className="simple-page">
      <SiteHeader />
      <main className="about-page">
        <section className="about-intro">
          <div>
            <p className="section-label">ArmTravel</p>
            <h1>{t("Բացահայտիր Հայաստանը ArmTravel-ի հետ")}</h1>
            <p>{t("Գտիր նոր ուղղություններ, ուսումնասիրիր Հայաստանի մարզերն ու տեսարժան վայրերը և պլանավորիր քո հաջորդ ուղևորությունը մեկ վայրից։")}</p>
            <Link className="primary-button" to="/places">{t("Բացահայտել վայրերը")}</Link>
          </div>
          <img src={yerevan?.image || heroImageUrl} alt={yerevan?.name || t("Հայաստանի բնապատկեր")} />
        </section>

        <section className="about-story">
          <img src={sevan?.image || heroImageUrl} alt={sevan?.name || t("Հայաստանի տեսարժան վայր")} loading="lazy" />
          <div>
            <p className="section-label">{t("Մեր նպատակը")}</p>
            <h2>{t("Հայաստանը՝ քո հաջորդ ճանապարհորդության մեջ")}</h2>
            <p>{t("ArmTravel-ը օգնում է գտնել վայրեր ըստ մարզի և հետաքրքրությունների, պահպանել նախընտրած ուղղությունները և կազմել անձնական ուղևորության ծրագիր։")}</p>
            <p>{t("Ուղևորության ընթացքում կարող ես դասավորել այցերը, տեսնել ընտրված վայրերը քարտեզի վրա և գրանցել ծախսերը։ Ճանապարհի տվյալները գնահատականներ են, ոչ թե իրական ժամանակի նավիգացիա։")}</p>
          </div>
        </section>

        <section className="about-shortcuts">
          <h2>{t("Սկսիր բացահայտումը")}</h2>
          <div className="about-shortcut-grid">
            <Link to="/search"><strong>{t("Գտիր վայրեր")}</strong><span>{t("Որոնիր քաղաքներ և տեսարժան վայրեր")}</span></Link>
            <Link to="/trips"><strong>{t("Պլանավորիր ուղևորություն")}</strong><span>{t("Կազմիր օրակարգ՝ քո ընտրած վայրերով")}</span></Link>
            <Link to="/map"><strong>{t("Դիտիր քարտեզը")}</strong><span>{t("Տես ընտրված ուղղությունների տեղադրությունը")}</span></Link>
          </div>
        </section>
      </main>
    </div>
  );
}
