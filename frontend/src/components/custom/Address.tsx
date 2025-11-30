"use client";

import React, { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { FaMapMarkerAlt } from "react-icons/fa";
import "leaflet/dist/leaflet.css";

// Dynamic imports (client-only)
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

  const [icon, setIcon] = useState<any>(null);

  useEffect(() => {
    let mounted = true;

    // Dynamically import leaflet on the client only to avoid server-side window errors
    import("leaflet").then((L) => {
      if (!mounted) return;

      // Simple SVG marker string (avoids importing react-dom/server)
      const svgString =
        '<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"><path fill="#f59e0b" d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7z"/></svg>';

      const customIcon = L.divIcon({
        html: svgString,
        className: "",
        iconSize: [40, 40],
      });

      setIcon(customIcon);
    });

    return () => {
      mounted = false;
    };
  }, []);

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
        {icon && (
          <Marker position={defaultProps.center} icon={icon}>
            <Popup>
              <span className="font-semibold text-amber-600">
                Darul Arqem Medresa
              </span>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  );
}
