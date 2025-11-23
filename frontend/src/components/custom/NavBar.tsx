"use client";
import React from "react";
import Link from "next/link";
import {
  FaBook,
  FaBookOpen,
  FaInfoCircle,
  FaBars,
  FaPhoneAlt,
  FaSchool,
  FaTimes,
} from "react-icons/fa";
import Image from "next/image";
import logo from "../../../public/logo.png";
import { ModeToggle } from "./ModeToggle";

export default function NavBar() {
  const [isMobileMenuOpen, setMobileMenuOpen] = React.useState(true);

  return (
    <header className="fixed w-full z-50 transition-all duration-300 bg-tertiary text-yellow-400 shadow-lg bg-white">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link href="/" className="flex items-center gap-2 text-yellow-400">
            <Image src={logo} alt={"logo"} width={50} height={50} />
            <div>
              <span className="font-heading font-bold text-xl">ዳሩል አርቀም</span>
              <span className="block text-xs font-medium">የቁርአን አካዳሚ</span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-8">
            <Link
              href="/student/home"
              className="font-medium transition-colors duration-200 flex items-center gap-1 text-yellow-400 hover:text-gold"
            >
              <FaBook />
              መነሻ
            </Link>

            <Link
              href="home/#courses"
              className="font-medium transition-colors duration-200 flex items-center gap-1 text-yellow-400 hover:text-gold"
            >
              <FaBookOpen />
              ኮርሶች
            </Link>

            <Link
              href="home/#about"
              className="font-medium transition-colors duration-200 flex items-center gap-1 text-yellow-400 hover:text-gold"
            >
              <FaInfoCircle />
              ስለ እኛ
            </Link>

            <Link
              href="home/contacts"
              className="font-medium transition-colors duration-200 flex items-center gap-1 text-yellow-400 hover:text-gold"
            >
              <FaPhoneAlt />
              አግኙን
            </Link>

            <Link
              href="/student/register"
              className="bg-gold hover:bg-gold-dark text-yellow-400 rounded-full px-6 py-2 font-bold transition-colors duration-200"
            >
              ይመዝገቡ
            </Link>
            <div className="mt-4 flex justify-center">
              <ModeToggle />
            </div>
          </nav>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden text-current"
            aria-label="Toggle menu"
            onClick={() => setMobileMenuOpen((val) => !val)}
          >
            {isMobileMenuOpen ? (
              <FaBars className="text-xl" />
            ) : (
              <FaTimes className="text-xl" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Nav */}
      <nav
        className={`md:hidden ${
          isMobileMenuOpen ? "hidden" : ""
        } bg-white shadow-lg`}
      >
        <div className="container mx-auto px-4 py-3 text-yellow-400">
          <div className="flex flex-col space-y-3">
            <Link
              href="/#home"
              className="text-yellow-400 hover:text-gold py-2 flex items-center gap-2"
            >
              <FaBook />
              መነሻ
            </Link>

            <Link
              href="/#courses"
              className="text-yellow-400 hover:text-gold py-2 flex items-center gap-2"
            >
              <FaBookOpen />
              ኮርሶች
            </Link>

            <Link
              href="/#about"
              className="text-yellow-400 hover:text-gold py-2 flex items-center gap-2"
            >
              <FaInfoCircle />
              ስለ እኛ
            </Link>

            <Link
              href="/contacts"
              className="text-yellow-400 hover:text-gold py-2 flex items-center gap-2"
            >
              <FaPhoneAlt />
              አግኙን
            </Link>

            <Link
              href="/register"
              className="bg-gold hover:bg-gold-dark text-yellow-400 rounded-full px-6 py-2 font-bold transition-colors duration-200 inline-block text-center mt-2"
            >
              ይመዝገቡ
            </Link>
          </div>
        </div>
      </nav>
    </header>
  );
}
