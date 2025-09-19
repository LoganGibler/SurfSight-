import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

type Props = {
  height?: number;
  onSelect?: (lat: number, lon: number) => void;
  defaultCenter?: { lat: number; lon: number };
  defaultZoom?: number;
  selected?: { lat: number; lon: number } | null;
};

// Leaflet marker icon fix
const markerIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function ClickHandler({
  onClick,
}: {
  onClick: (lat: number, lon: number) => void;
}) {
  useMapEvents({
    click(e) {
      const { lat, lng } = e.latlng;
      onClick(lat, lng);
    },
  });
  return null;
}

function Recenter({ lat, lon }: { lat: number; lon: number }) {
  const map = useMap();
  useEffect(() => {
    // keep current zoom but ensure a reasonable close-in level
    const zoom = Math.max(map.getZoom(), 9);
    map.flyTo([lat, lon], zoom, { duration: 0.6 });
  }, [lat, lon, map]);
  return null;
}

export default function Map({
  height = 420,
  onSelect,
  defaultCenter = { lat: 28.32, lon: -80.56 },
  defaultZoom = 6,
  selected = null,
}: Props) {
  // local marker from user click (used when no `selected` from parent)
  const [picked, setPicked] = useState<{ lat: number; lon: number } | null>(
    null
  );

  const handlePick = (lat: number, lon: number) => {
    setPicked({ lat, lon });
    onSelect?.(lat, lon);
  };

  // marker priority: parent-selected > local click
  const markerPos = selected ?? picked;

  return (
    <div
      className="w-full mt-[2.5rem] ml-[30px] sm:ml-[50px] rounded-b-sm overflow-hidden z-0 shadow-xl"
      style={{ height }}
    >
      <MapContainer
        center={[defaultCenter.lat, defaultCenter.lon]}
        zoom={defaultZoom}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Recenter when Favorites “View” changes coords */}
        {selected && <Recenter lat={selected.lat} lon={selected.lon} />}

        <ClickHandler onClick={handlePick} />

        {markerPos && (
          <Marker
            // Key forces React-Leaflet to remount marker on coord change
            key={`${markerPos.lat.toFixed(6)},${markerPos.lon.toFixed(6)}`}
            position={[markerPos.lat, markerPos.lon]}
            icon={markerIcon}
          />
        )}
      </MapContainer>
    </div>
  );
}
