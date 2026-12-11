
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import AppRouter from "./AppRouter.jsx";

try {
  const storedTheme = localStorage.getItem("armtravel-theme");
  let savedTheme = storedTheme;
  try {
    savedTheme = storedTheme ? JSON.parse(storedTheme) : "light";
  } catch {
    savedTheme = storedTheme;
  }
  const savedMotionPreference = JSON.parse(localStorage.getItem("armtravel-reduced-motion") || "false");
  document.documentElement.dataset.theme = savedTheme === "dark" ? "dark" : "light";
  document.documentElement.dataset.motion = savedMotionPreference ? "reduced" : "normal";
} catch {
  document.documentElement.dataset.theme = "light";
  document.documentElement.dataset.motion = "normal";
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <AppRouter />
  </StrictMode>
);

