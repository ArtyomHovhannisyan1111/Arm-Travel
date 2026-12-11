
import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import Places from "./Places.jsx";
import { Favorites, MapPage, PlaceDetails, Search } from "./Screens.jsx";
import { TripDetails, Trips } from "./TripPlanner.jsx";
import About from "./About.jsx";
import Contact from "./Contact.jsx";
import Auth from "./Auth.jsx";
import { DestinationProvider } from "./DestinationProvider.jsx";
import { LanguageProvider, useLanguage } from "./LanguageProvider.jsx";
import { useDestinationData } from "./destinationContext.js";
import UserDataSync from "./UserDataSync.jsx";
import "./Integration.css";

function BackendStatus() {
  const { backendError } = useDestinationData();
  if (!backendError) return null;
  return <div className="backend-status" role="status">{backendError}</div>;
}

function ProfileFallback() {
  const { t } = useLanguage();
  return <main className="simple-content" aria-live="polite">{t("Բեռնվում է...")}</main>;
}

const Profile = lazy(() => import("./Profile.jsx"));

export default function AppRouter() {
  return (
    <LanguageProvider>
      <DestinationProvider>
        <BrowserRouter>
          <UserDataSync>
            <BackendStatus />
            <Routes>
              <Route path="/" element={<App />} />
              <Route path="/places" element={<Places />} />
              <Route path="/about" element={<About />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/search" element={<Search />} />
              <Route path="/favorites" element={<Favorites />} />
              <Route path="/trips" element={<Trips />} />
              <Route path="/trips/:id" element={<TripDetails />} />
              <Route path="/map" element={<MapPage />} />
              <Route path="/profile" element={<Suspense fallback={<ProfileFallback />}><Profile /></Suspense>} />
              <Route path="/login" element={<Auth />} />
              <Route path="/place/:id" element={<PlaceDetails />} />
            </Routes>
          </UserDataSync>
        </BrowserRouter>
      </DestinationProvider>
    </LanguageProvider>
  );
}
