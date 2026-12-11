import { useEffect, useRef, useState } from "react";
import { apiRequest, getAuthSession } from "./api";

const DATA_KEYS = [
  "armtravel-language",
  "armtravel-theme",
  "armtravel-reduced-motion",
  "armtravel-search-history",
  "armtravel-favorites",
  "armtravel-trips",
  "armtravel-profile",
];
const OWNER_KEY = "armtravel-data-owner";

function readStoredValue(key) {
  const raw = localStorage.getItem(key);
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return raw;
  }
}

function applyPreferences() {
  const theme = readStoredValue("armtravel-theme");
  const reducedMotion = readStoredValue("armtravel-reduced-motion");
  document.documentElement.dataset.theme = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.motion = reducedMotion ? "reduced" : "normal";
}

export default function UserDataSync({ children }) {
  const [loading, setLoading] = useState(() => Boolean(getAuthSession()?.token));
  const [error, setError] = useState("");
  const pendingRef = useRef(new Map());
  const savingRef = useRef(Promise.resolve());

  useEffect(() => {
    let generation = 0;
    let active = true;
    let isLoading = Boolean(getAuthSession()?.token);
    let currentUsername = getAuthSession()?.username || null;

    async function synchronize() {
      const currentGeneration = ++generation;
      const session = getAuthSession();
      if (!session?.token) {
        isLoading = false;
        const owner = localStorage.getItem(OWNER_KEY);
        if (owner) DATA_KEYS.forEach((key) => localStorage.removeItem(key));
        applyPreferences();
        window.dispatchEvent(new Event("armtravel-user-data-hydrated"));
        setLoading(false);
        return;
      }

      if (currentUsername !== session.username) pendingRef.current.clear();
      currentUsername = session.username;
      isLoading = true;
      setLoading(true);
      setError("");

      try {
        const previousOwner = localStorage.getItem(OWNER_KEY);
        if (previousOwner && previousOwner !== session.username) {
          DATA_KEYS.forEach((key) => localStorage.removeItem(key));
        }

        const remoteData = await apiRequest("/user/data");
        if (
          !active
          || currentGeneration !== generation
          || getAuthSession()?.username !== session.username
        ) return;

        const patches = [];
        for (const key of DATA_KEYS) {
          if (pendingRef.current.has(key)) {
            patches.push({ key, value: pendingRef.current.get(key) });
            pendingRef.current.delete(key);
          } else if (Object.hasOwn(remoteData, key)) {
            localStorage.setItem(key, JSON.stringify(remoteData[key]));
          } else {
            const localValue = readStoredValue(key);
            if (localValue !== undefined && (!previousOwner || previousOwner === session.username)) {
              patches.push({ key, value: localValue });
            }
          }
        }

        localStorage.setItem(OWNER_KEY, session.username);
        for (const patch of patches) {
          await apiRequest("/user/data", { method: "PUT", body: patch });
        }
        while (pendingRef.current.size) {
          const pendingPatches = [...pendingRef.current].map(([key, value]) => ({ key, value }));
          pendingRef.current.clear();
          for (const patch of pendingPatches) {
            await apiRequest("/user/data", { method: "PUT", body: patch });
          }
        }
        applyPreferences();
        window.dispatchEvent(new Event("armtravel-user-data-hydrated"));
        if (active && currentGeneration === generation) setLoading(false);
      } catch (syncError) {
        if (active && currentGeneration === generation) {
          setError(syncError.message || "Օգտահաշվի տվյալները համաժամեցնել չհաջողվեց։");
          setLoading(false);
        }
      } finally {
        if (currentGeneration === generation) isLoading = false;
      }
    }

    function onDataChange(event) {
      const { key, value } = event.detail || {};
      if (!DATA_KEYS.includes(key) || !getAuthSession()?.token) return;
      if (isLoading) {
        pendingRef.current.set(key, value);
        return;
      }

      const username = getAuthSession()?.username;
      savingRef.current = savingRef.current
        .then(async () => {
          if (getAuthSession()?.username !== username) return;
          await apiRequest("/user/data", { method: "PUT", body: { key, value } });
          if (active && getAuthSession()?.username === username) setError("");
        })
        .catch((saveError) => {
          if (active && getAuthSession()?.username === username) {
            setError(saveError.message || "Տվյալները բազայում պահպանել չհաջողվեց։");
          }
        });
    }

    function onAuthChange() {
      synchronize();
    }

    window.addEventListener("armtravel-auth-change", onAuthChange);
    window.addEventListener("armtravel-user-data-change", onDataChange);
    synchronize();

    return () => {
      active = false;
      generation += 1;
      window.removeEventListener("armtravel-auth-change", onAuthChange);
      window.removeEventListener("armtravel-user-data-change", onDataChange);
    };
  }, []);

  if (loading) return <div className="backend-status" role="status">Օգտահաշվի տվյալները բեռնվում են…</div>;
  return (
    <>
      {error && <div className="backend-status" role="alert">{error}</div>}
      {children}
    </>
  );
}
