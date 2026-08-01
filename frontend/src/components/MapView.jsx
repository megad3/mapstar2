import { MapContainer, TileLayer, Marker, Popup, useMap, Polyline } from "react-leaflet";
import L from "leaflet";
import { useEffect } from "react";
import { useAppStore } from "../store/useAppStore.js";

// Pour un rendu plus stylisé, remplace le tileLayer OSM ci-dessous par Mapbox :
// url="https://api.mapbox.com/styles/v1/{style}/tiles/{z}/{x}/{y}?access_token={token}"

const pinIcon = (category) =>
  L.divIcon({
    className: "",
    html: `<div class="mapstar-pin"><span>${categoryEmoji(category)}</span></div>`,
    iconSize: [34, 34],
    iconAnchor: [17, 34],
  });

function categoryEmoji(category) {
  const map = {
    RESTAURANT: "🍽️",
    NATURE: "🌳",
    CULTURE: "🎭",
    SPORT: "🏃",
    NIGHTLIFE: "🌙",
    FAMILLE: "🧸",
    EVENEMENT: "✨",
  };
  return map[category] || "★";
}

function RecenterOnChange({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.8 });
  }, [center, zoom]);
  return null;
}

export default function MapView() {
  const { places, mapCenter, mapZoom, selectedPlace, setSelectedPlace } = useAppStore();

  // Trace en pointillé reliant les lieux affichés — signature visuelle "constellation"
  const routePoints = places.map((p) => [p.latitude, p.longitude]);

  return (
    <MapContainer center={mapCenter} zoom={mapZoom} className="w-full h-full" zoomControl={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <RecenterOnChange center={mapCenter} zoom={mapZoom} />

      {routePoints.length > 1 && (
        <Polyline
          positions={routePoints}
          pathOptions={{
            color: "#D9A441",
            weight: 2,
            dashArray: "1 10",
            lineCap: "round",
            opacity: 0.7,
          }}
        />
      )}

      {places.map((place) => (
        <Marker
          key={place.id}
          position={[place.latitude, place.longitude]}
          icon={pinIcon(place.category)}
          eventHandlers={{ click: () => setSelectedPlace(place) }}
        >
          <Popup>
            <div className="font-display font-semibold text-ink">{place.name}</div>
            <div className="text-xs text-slate">{place.city}</div>
          </Popup>
        </Marker>
      ))}
    </MapContainer>
  );
}
