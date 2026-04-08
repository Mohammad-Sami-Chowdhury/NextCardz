"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import logo from "../assets/logo.png";
import NavContainer from "./NavContainer";
import { Menu, X, User } from "lucide-react";
import { useAuth } from "../context/authContext";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isLoggedIn, userName } = useAuth();
  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  const links = [
    { name: "Home", to: "/#hero" },
    { name: "Features", to: "/#features" },
    { name: "Cards", to: "/shop" },
    { name: "Pricing", to: "/#card" },
    { name: "FAQ", to: "/#question" },
  ];

  return (
    <div className="fixed top-0 left-0 w-full z-50 backdrop-blur-md bg-black/40 shadow-md transition-colors duration-300">
      <NavContainer>
        <div className="flex items-center justify-between py-5 px-4 md:px-6 lg:px-0">
          <div className="hidden lg:flex items-center gap-x-10">
            {links.slice(0, 3).map((link) => (
              <Link
                key={link.name}
                href={link.to}
                className="text-white font-semibold hover:text-gray-400 cursor-pointer transition-colors"
              >
                {link.name}
              </Link>
            ))}
          </div>
          <Link href="/#hero" className="shrink-0">
            <Image
              src={logo}
              alt="NextCardz Official Logo - Smart NFC Business Card Bangladesh"
              width={180}
              height={50}
              className="lg:w-[180px] w-[120px] h-auto"
            />
          </Link>
          <div className="hidden lg:flex items-center gap-x-10">
            {links.slice(3).map((link) => (
              <Link
                key={link.name}
                href={link.to}
                className="text-white font-semibold hover:text-gray-400 cursor-pointer transition-colors"
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/contact"
              className="text-white font-medium hover:text-gray-300 transition-colors"
            >
              Contact
            </Link>
            {isLoggedIn ? (
              <Link
                href="/profile"
                className="flex items-center gap-2 text-white font-medium hover:text-gray-300 transition-colors"
              >
                <User size={18} />
                <span>{userName}</span>
              </Link>
            ) : (
              <Link
                href="/signin"
                className="text-white font-medium hover:text-gray-300 transition-colors"
              >
                Sign In
              </Link>
            )}
          </div>
          <button
            onClick={toggleMenu}
            className="lg:hidden text-white focus:outline-none z-50"
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
        <div
          className={`lg:hidden fixed top-[70px] left-0 w-full bg-black/90 backdrop-blur-lg shadow-lg transform transition-transform duration-500 ease-in-out ${
            isOpen ? "translate-y-0 opacity-100" : "-translate-y-full opacity-0"
          }`}
        >
          <div className="flex flex-col gap-y-4 py-6 px-6">
            {links.map((link) => (
              <Link
                key={link.name}
                href={link.to}
                onClick={closeMenu}
                className="text-white font-semibold hover:text-gray-400 cursor-pointer transition-colors py-3 px-4 rounded-lg hover:bg-white/10"
              >
                {link.name}
              </Link>
            ))}

            <Link
              href="/contact"
              onClick={closeMenu}
              className="text-white font-medium py-3 px-4 rounded-lg hover:bg-white/10 transition-colors"
            >
              Contact
            </Link>
            {isLoggedIn ? (
              <Link
                href="/profile"
                className="flex items-center gap-2 text-white font-medium py-3 px-4 rounded-lg hover:bg-white/10 transition-colors"
                onClick={closeMenu}
              >
                <User size={18} />
                <span>{userName}</span>
              </Link>
            ) : (
              <Link
                href="/signin"
                className="text-white font-medium py-3 px-4 rounded-lg hover:bg-white/10 transition-colors"
                onClick={closeMenu}
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </NavContainer>
    </div>
  );
}
