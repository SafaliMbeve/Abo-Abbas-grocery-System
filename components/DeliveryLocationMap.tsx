"use client";

import { useEffect } from "react";
import {
  MapContainer,
  Marker,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";

export type DeliveryCoordinates = {
  lat: number;
  lng: number;
};

type Props = {
  location: DeliveryCoordinates | null;
  onChange: (location: DeliveryCoordinates) => void;
};

const lusakaCenter: DeliveryCoordinates = { lat: -15.4167, lng: 28.2833 };
const locationPin = L.divIcon({
  className: "delivery-location-marker",
  iconSize: [28, 28],
  iconAnchor: [14, 26],
});

function MapInteraction({
  location,
  onChange,
}: Props) {
  const map = useMap();

  useMapEvents({
    click(event) {
      onChange({ lat: event.latlng.lat, lng: event.latlng.lng });
    },
  });

  useEffect(() => {
    if (location) {
      map.setView(location, Math.max(map.getZoom(), 15), { animate: true });
    }
  }, [location, map]);

  return location ? (
    <Marker
      position={location}
      icon={locationPin}
      draggable
      eventHandlers={{
        dragend(event) {
          const point = event.target.getLatLng();
          onChange({ lat: point.lat, lng: point.lng });
        },
      }}
    />
  ) : null;
}

export default function DeliveryLocationMap({ location, onChange }: Props) {
  return (
    <MapContainer
      center={location ?? lusakaCenter}
      zoom={location ? 15 : 12}
      scrollWheelZoom={false}
      className="h-72 w-full rounded-xl sm:h-80"
      aria-label="Map to pin your delivery location"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapInteraction location={location} onChange={onChange} />
    </MapContainer>
  );
}
