"use client";

import React from "react";
import dynamic from "next/dynamic";
import L from "leaflet";
import { renderToStaticMarkup } from "react-dom/server";
import { FaMapMarkerAlt } from "react-icons/fa";

import "leaflet/dist/leaflet.css";

// Dynamic imports
const MapContainer: any = dynamic(() => import("react-leaflet").then(m => m.MapContainer), { ssr: false });
const TileLayer: any = dynamic(() => import("react-leaflet").then(m => m.TileLayer), { ssr: false });
const Marker: any = dynamic(() => import("react-leaflet").then(m => m.Marker), { ssr: false });
const Popup: any = dynamic(() => import("react-leaflet").then(m => m.Popup), { ssr: false });

export default function Address() {
    const defaultProps = {
        center: [11.136406090987192, 39.63348235291211],
        zoom: 11,
    };

    // Convert React Icon → SVG string
    const svgString = renderToStaticMarkup(
        <FaMapMarkerAlt size={40} color="#f59e0b" />
    );

    // Create Leaflet divIcon
    const customIcon = L.divIcon({
        html: svgString,
        className: "",
        iconSize: [40, 40],
    });

    return (
        <div className="max-w-5xl mx-auto h-[60vh] mt-10 bg-white/30 backdrop-blur-2xl rounded-2xl shadow-lg p-8 grid gap-10 md:grid-cols-2">
            <div className="h-full w-full min-h-[300px]">
                <MapContainer
                    center={defaultProps.center}
                    zoom={defaultProps.zoom}
                    style={{ width: "100%", height: "100%" }}
                >
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

                    {/* Marker with React Icon */}
                    <Marker position={defaultProps.center} icon={customIcon}>
                        <Popup>Arch Design Studio</Popup>
                    </Marker>
                </MapContainer>
            </div>
        </div>
    );
}
