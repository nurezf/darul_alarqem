"use client";

import Link from "next/link";
import Image from "next/image";
import logo from "../../../public/logo.png";
import Address from "./Address";
import Contact from "./Contact";
export default function Footer() {
  const year = new Date().getFullYear(); // Coordinates provided by user
  const lat = 11.136406090987192;
  const lon = 39.63348235291211; // Build a small bbox around the point for the embedded map
  const bbox = `${lon - 0.02}%2C${lat - 0.01}%2C${lon + 0.02}%2C${lat + 0.01}`;
  const marker = `${lat}%2C${lon}`;
  return (
    <footer className="bg-gray-900 text-gray-100 ">
      {" "}
      <div className="container mx-auto px-4 py-8">
        {" "}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
          {" "}
          <div className="flex items-start gap-3">
            {" "}
            <Image src={logo} alt="logo" width={56} height={56} />{" "}
            <div>
              {" "}
              <h3 className="font-heading font-bold text-lg">ዳሩል አርቀም</h3>{" "}
              <p className="text-sm text-gray-300">የቁርአን አካዳሚ</p>{" "}
              <p className="mt-3 text-sm text-gray-400">
                {" "}
                Contact:{" "}
                <a className="underline" href="tel:+251000000000">
                  {" "}
                  +251 0 000 000{" "}
                </a>{" "}
              </p>{" "}
            </div>{" "}
            <nav className="flex flex-col space-y-2 text-sm md:justify-center">
              {" "}
              <Link href="/student/home" className="hover:underline">
                {" "}
                መነሻ{" "}
              </Link>{" "}
              <Link href="/student/home#courses" className="hover:underline">
                {" "}
                ኮርሶች{" "}
              </Link>{" "}
              <Link href="/student/home#about" className="hover:underline">
                {" "}
                ስለ እኛ{" "}
              </Link>{" "}
              <Link href="/student/home/contacts" className="hover:underline">
                {" "}
                አግኙን{" "}
              </Link>{" "}
              <Link href="/student/register" className="hover:underline">
                {" "}
                ይመዝገቡ{" "}
              </Link>{" "}
            </nav>{" "}
          </div>{" "}
          <div>
            {" "}
            <Contact />{" "}
          </div>{" "}
          <div className="w-full md:w-auto">
            {" "}
            <label className="sr-only">
              Map showing location
            </label> <Address />{" "}
            <p className="text-xs text-gray-400 mt-2">
              {" "}
              <a
                href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=15/${lat}/${lon}`}
                target="_blank"
                rel="noreferrer"
                className="underline"
              >
                {" "}
                View larger map{" "}
              </a>{" "}
            </p>{" "}
          </div>{" "}
        </div>{" "}
        <div className="mt-6 border-t border-gray-800 pt-4 text-center text-sm text-gray-500">
          {" "}
          © {year} ዳሩል አርቀም. All rights reserved.{" "}
        </div>{" "}
      </div>{" "}
    </footer>
  );
}
