import { create } from "zustand";

export const useAppStore = create((set) => ({
  user: null,
  places: [],
  selectedPlace: null,
  filters: { radiusKm: 20, category: "", maxPrice: 4, city: "" },
  mapCenter: [46.6034, 1.8883], // centre géographique de la France
  mapZoom: 6,

  setUser: (user) => set({ user }),
  setPlaces: (places) => set({ places }),
  setSelectedPlace: (place) => set({ selectedPlace: place }),
  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),
  setMapView: (center, zoom) => set({ mapCenter: center, mapZoom: zoom }),
}));
