"use client";

import React from "react";
import dynamic from "next/dynamic";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { FaMapMarkerAlt } from "react-icons/fa";

import "leaflet/dist/leaflet.css";

// Dynamic imports
const MapContainer: any = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);
const TileLayer: any = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);
const Marker: any = dynamic(
  () => import("react-leaflet").then((m) => m.Marker),
  { ssr: false }
);
const Popup: any = dynamic(() => import("react-leaflet").then((m) => m.Popup), {
  ssr: false,
});

export default function Address() {
  const defaultProps = {
    center: [11.136406090987192, 39.63348235291211],
    zoom: 11,
  };

  const svgString = renderToStaticMarkup(
    <FaMapMarkerAlt size={40} color="#f59e0b" />
  );

  const customIcon = L.divIcon({
    html: svgString,
    className: "",
    iconSize: [40, 40],
  });

  return (
    <div
      className="max-w-5xl mx-auto h-[40vh] mt-10 
                    bg-white/70 dark:bg-white/10 backdrop-blur-xl 
                    rounded-3xl shadow-2xl border border-gray-200 dark:border-white/20 
                    overflow-hidden hover:scale-[1.02] transition-all duration-300"
    >
      <MapContainer
        center={defaultProps.center}
        zoom={defaultProps.zoom}
        style={{ width: "100%", height: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        <Marker position={defaultProps.center} icon={customIcon}>
          <Popup>
            <span className="font-semibold text-amber-600">
              Darul Arqem Medresa
            </span>
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}
