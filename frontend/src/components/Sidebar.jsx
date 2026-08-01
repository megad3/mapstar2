import { useState } from "react";
import { api } from "../lib/api.js";
import { useAppStore } from "../store/useAppStore.js";
import PlaceCard from "./PlaceCard.jsx";

const CATEGORIES = [
  { value: "", label: "Toutes" },
  { value: "RESTAURANT", label: "Restaurants" },
  { value: "NATURE", label: "Nature" },
  { value: "CULTURE", label: "Culture" },
  { value: "SPORT", label: "Sport" },
  { value: "NIGHTLIFE", label: "Sorties" },
  { value: "FAMILLE", label: "Famille" },
  { value: "EVENEMENT", label: "Événements" },
];

export default function Sidebar({ onOpenAuth }) {
  const { places, setPlaces, filters, setFilters, setMapView } = useAppStore();
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);

  async function searchByCity(city) {
    setLoading(true);
    try {
      const results = await api.get(
        `/places?city=${encodeURIComponent(city)}&radiusKm=${filters.radiusKm}&maxPrice=${filters.maxPrice}${filters.category ? `&category=${filters.category}` : ""}`
      );
      setPlaces(results);
      if (results[0]) setMapView([results[0].latitude, results[0].longitude], 12);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  function useMyLocation() {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        setMapView([latitude, longitude], 13);
        try {
          const results = await api.get(
            `/places?lat=${latitude}&lng=${longitude}&radiusKm=${filters.radiusKm}&maxPrice=${filters.maxPrice}${filters.category ? `&category=${filters.category}` : ""}`
          );
          setPlaces(results);
        } finally {
          setLocating(false);
        }
      },
      () => setLocating(false)
    );
  }

  return (
    <aside className="w-[380px] shrink-0 h-full bg-paper shadow-panel z-20 flex flex-col">
      <div className="p-6 border-b border-slate/20">
        <h1 className="font-display text-2xl font-semibold text-ink tracking-tight">
          Map<span className="text-gold">star</span>
        </h1>
        <p className="text-sm text-slate mt-1">Trouve ton prochain lieu, à ta porte.</p>

        <div className="mt-5 flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && query && searchByCity(query)}
            placeholder="Rechercher une ville…"
            className="flex-1 rounded-xl border border-slate/30 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-slate focus:outline-none focus:ring-2 focus:ring-gold"
          />
          <button
            onClick={useMyLocation}
            title="Autour de moi"
            className="rounded-xl bg-ink text-paper w-11 h-11 flex items-center justify-center hover:bg-ink-light transition-colors"
          >
            {locating ? "…" : "📍"}
          </button>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-slate uppercase tracking-wide">Rayon — {filters.radiusKm} km</label>
            <input
              type="range"
              min="1"
              max="100"
              value={filters.radiusKm}
              onChange={(e) => setFilters({ radiusKm: Number(e.target.value) })}
              className="w-full accent-gold"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate uppercase tracking-wide">Prix max — {"€".repeat(filters.maxPrice) || "Gratuit"}</label>
            <input
              type="range"
              min="0"
              max="4"
              value={filters.maxPrice}
              onChange={(e) => setFilters({ maxPrice: Number(e.target.value) })}
              className="w-full accent-gold"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.value}
                onClick={() => setFilters({ category: c.value })}
                className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
                  filters.category === c.value
                    ? "bg-gold border-gold text-ink font-medium"
                    : "border-slate/30 text-slate hover:border-gold"
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
        {loading && <p className="text-sm text-slate px-2">Recherche en cours…</p>}
        {!loading && places.length === 0 && (
          <p className="text-sm text-slate px-2">
            Tape une ville ou utilise ta position pour découvrir des activités autour de toi.
          </p>
        )}
        {places.map((p) => (
          <PlaceCard key={p.id} place={p} />
        ))}
      </div>

      <div className="p-4 border-t border-slate/20">
        <button
          onClick={onOpenAuth}
          className="w-full rounded-xl bg-ink text-paper py-2.5 text-sm font-medium hover:bg-ink-light transition-colors"
        >
          Se connecter
        </button>
      </div>
    </aside>
  );
}
