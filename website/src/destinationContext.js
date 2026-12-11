import { createContext, useContext } from "react";
import { places as fallbackPlaces, regions as fallbackRegions } from "./data";

export const DestinationContext = createContext({
  places: fallbackPlaces,
  regions: fallbackRegions,
  loading: true,
  backendError: "",
});

export function useDestinationData() {
  return useContext(DestinationContext);
}
