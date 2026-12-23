"use client";
import React from "react";
import Link from "next/link";
import {
  FaBook,
  FaBookOpen,
  FaInfoCircle,
  FaBars,
  FaPhoneAlt,
  FaTimes,
} from "react-icons/fa";
import Image from "next/image";
import logo from "../../../public/logo.png";
import { ModeToggle } from "./ModeToggle";

export default function NavBar() {
  const [isMobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  return (
    <header
      className="fixed w-full z-50 transition-all duration-300
                 bg-white/70 dark:bg-gray-900/80 backdrop-blur-xl
                 shadow-lg border-b border-gray-200 dark:border-gray-700"
    >
      <div className="container mx-auto px-6 py-4">
        <div className="flex justify-between items-center">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 text-amber-600 dark:text-amber-400"
          >
            <Image
              src={logo}
              alt="logo"
              width={50}
              height={50}
              className="rounded-lg shadow-md"
            />
            <div>
              <span className="font-heading font-bold text-xl">ዳሩል አርቀም</span>
              <span className="block text-xs font-medium text-gray-600 dark:text-gray-400">
                የቁርአን አካዳሚ
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/student/home"
              className="flex items-center gap-2 font-medium text-gray-700 dark:text-gray-200
                         hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <FaBook /> መነሻ
            </Link>

            <Link
              href="/student/home#courses"
              className="flex items-center gap-2 font-medium text-gray-700 dark:text-gray-200
                         hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <FaBookOpen /> ኮርሶች
            </Link>

            <Link
              href="/student/home#about"
              className="flex items-center gap-2 font-medium text-gray-700 dark:text-gray-200
                         hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <FaInfoCircle /> ስለ እኛ
            </Link>

            <Link
              href="/student/home#contacts"
              className="flex items-center gap-2 font-medium text-gray-700 dark:text-gray-200
                         hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <FaPhoneAlt /> አግኙን
            </Link>

            <Link
              href="/login"
              className="font-medium hover:text-amber-600"
            >
              ግባ
            </Link>
            <Link
              href="/student/register"
              className="bg-amber-500 hover:bg-amber-600 text-white rounded-full px-6 py-2 font-bold
                         transition-colors shadow-md"
            >
              ይመዝገቡ
            </Link>
            <Link
              href="/login"
              className="bg-amber-500 hover:bg-amber-600 text-white rounded-full px-6 py-2 font-bold
                         transition-colors shadow-md"
            >
              ይግቡ
            </Link>
            <ModeToggle />
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-gray-700 dark:text-gray-200"
            aria-label="Toggle menu"
            onClick={() => setMobileMenuOpen((val) => !val)}
          >
            {isMobileMenuOpen ? (
              <FaTimes className="text-2xl" />
            ) : (
              <FaBars className="text-2xl" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <nav
        className={`md:hidden ${isMobileMenuOpen ? "block" : "hidden"}
                    bg-white dark:bg-gray-900 shadow-lg backdrop-blur-xl`}
      >
        <div className="container mx-auto px-6 py-4 text-gray-700 dark:text-gray-200">
          <div className="flex flex-col space-y-4">
            <Link
              href="/student/home"
              className="flex items-center gap-2 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <FaBook /> መነሻ
            </Link>

            <Link
              href="/student/home#courses"
              className="flex items-center gap-2 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <FaBookOpen /> ኮርሶች
            </Link>

            <Link
              href="/student/home#about"
              className="flex items-center gap-2 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <FaInfoCircle /> ስለ እኛ
            </Link>

            <Link
              href="/student/home#contacts"
              className="flex items-center gap-2 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
            >
              <FaPhoneAlt /> አግኙን
            </Link>

            <Link
              href="/login"
              className="font-medium hover:text-amber-600"
            >
              ግባ
            </Link>
            <Link
              href="/student/register"
              className="bg-amber-500 hover:bg-amber-600 text-white rounded-full px-6 py-2 font-bold
                         transition-colors shadow-md text-center"
            >
              ይመዝገቡ
            </Link>
            <Link
              href="/login"
              className="bg-amber-500 hover:bg-amber-600 text-white rounded-full px-6 py-2 font-bold
                         transition-colors shadow-md"
            >
              ይግቡ
            </Link>

            <div className="mt-4">
              <ModeToggle />
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
}
