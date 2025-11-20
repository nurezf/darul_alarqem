"use client";

import React, { useEffect } from "react";
import dynamic from "next/dynamic";
import "leaflet/dist/leaflet.css";
import "leaflet-defaulticon-compatibility/dist/leaflet-defaulticon-compatibility.css";
import { FaEnvelope, FaPhoneAlt, FaMapMarkerAlt } from "react-icons/fa";

// ==== Dynamic imports (SSR disabled) ====
const MapContainer = dynamic(
    () => import("react-leaflet").then((m) => m.MapContainer),
    { ssr: false }
);

const TileLayer = dynamic(
    () => import("react-leaflet").then((m) => m.TileLayer),
    { ssr: false }
);

const Marker = dynamic(
    () => import("react-leaflet").then((m) => m.Marker),
    { ssr: false }
);

const Popup = dynamic(
    () => import("react-leaflet").then((m) => m.Popup),
    { ssr: false }
);


// Reusable contact items
const contactItems = [
    {
        icon: FaEnvelope,
        label: "Email",
        value: "info@archdesignstudio.com",
    },
    {
        icon: FaPhoneAlt,
        label: "Phone",
        value: "+251 912 345 678",
    },
    {
        icon: FaMapMarkerAlt,
        label: "Address",
        value: "Addis Ababa, Ethiopia",
    },
];

export default function Address() {
    const mapCenter= [9.022404740184284, 38.7996467210755];

    // Leaflet ICON FIX for Next.js (must run on client)
    useEffect(() => {
        (async () => {
            const L = await import("leaflet");
            await import("leaflet-defaulticon-compatibility");

            delete (L.Icon.Default.prototype as any)._getIconUrl;
            L.Icon.Default.mergeOptions({
                iconUrl: "/leaflet/marker-icon.png",
                iconRetinaUrl: "/leaflet/marker-icon-2x.png",
                shadowUrl: "/leaflet/marker-shadow.png",
            });
        })();
    }, []);

    return (
        <div className="max-w-5xl mx-auto h-[60vh] mt-10 bg-white/30 backdrop-blur-2xl rounded-2xl shadow-lg p-8 grid gap-10 md:grid-cols-2">

            {/* === Map === */}
            <div className="h-full w-full">
                <MapContainer
                    center={mapCenter}
                    zoom={11}
                    style={{ height: "100%", width: "100%" }}
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution='&copy; OpenStreetMap contributors'
                    />
                    <Marker position={mapCenter}>
                        <Popup>Arch Design Studio</Popup>
                    </Marker>
                </MapContainer>
            </div>

            {/* === Contact Info === */}
            <div className="space-y-6 flex flex-col justify-center">
                {contactItems.map(({ icon: Icon, label, value }, i) => (
                    <div key={i} className="flex items-start space-x-4">
                        <div className="p-3 bg-blue-950/10 rounded-full">
                            <Icon className="text-2xl text-amber-500" />
                        </div>

                        <div>
                            <h3 className="text-lg font-semibold text-amber-500">{label}</h3>
                            <p className="text-blue-900">{value}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
