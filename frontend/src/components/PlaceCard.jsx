import { useAppStore } from "../store/useAppStore.js";

export default function PlaceCard({ place }) {
  const { setMapView, setSelectedPlace } = useAppStore();

  return (
    <button
      onClick={() => {
        setSelectedPlace(place);
        setMapView([place.latitude, place.longitude], 14);
      }}
      className="w-full text-left rounded-xl border border-slate/20 bg-white p-3 hover:border-gold hover:shadow-panel transition-all animate-rise-in"
    >
      <div className="flex justify-between items-start gap-2">
        <div>
          <p className="font-display font-semibold text-ink text-[15px]">{place.name}</p>
          <p className="text-xs text-slate mt-0.5">{place.city}</p>
        </div>
        {place.isPremiumOnly && (
          <span className="text-[10px] uppercase font-mono tracking-wide bg-gold/20 text-gold-light text-ink px-2 py-0.5 rounded-full shrink-0">
            Premium
          </span>
        )}
      </div>
      <p className="text-xs text-slate mt-2 line-clamp-2">{place.description}</p>
      <div className="flex items-center gap-3 mt-2 text-xs font-mono text-moss">
        {place.distanceKm !== undefined && <span>{place.distanceKm.toFixed(1)} km</span>}
        <span>{place.priceLevel === 0 ? "Gratuit" : "€".repeat(place.priceLevel)}</span>
      </div>
    </button>
  );
}
