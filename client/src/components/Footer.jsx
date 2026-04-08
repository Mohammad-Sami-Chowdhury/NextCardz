"use client";

import React from "react";
import NavContainer from "./NavContainer";
import logo from "../assets/logo.png";
import payment from "../assets/payment.png";
import Link from "next/link";
import Image from "next/image";

export default function Footer() {
  return (
    <div className="my-5 lg:my-0">
      <NavContainer>
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-0 items-center">
          <div className="w-full lg:w-[40%]">
            <Image src={logo} alt="NextCardz Official Logo - Smart NFC Business Card Bangladesh" className="w-40 lg:w-[200px] mx-auto lg:mx-0" />
            <p className="text-gray-400 w-full lg:w-[313px] mt-4 sm:mt-5 text-center lg:text-left text-sm sm:text-base">
              We build digital network, friendship and elaborate online business services.
            </p>
          </div>

          <div className="w-full lg:w-[60%]">
            <div className="text-white flex items-center flex-col sm:flex-row justify-between gap-8 sm:gap-6 lg:gap-8">
              <div className="w-[250px] mx-auto">
                <Image src={payment} alt="Secure Payment Methods - Visa, Mastercard, Bkash, Nagad" />
              </div>
              <div className="flex flex-col space-y-4 sm:space-y-5 text-center">
                <h6 className="font-bold text-base sm:text-lg">QUICK LINKS</h6>
                <Link href="/#hero" className="text-sm sm:text-base text-gray-300 hover:text-white cursor-pointer transition-colors">Home</Link>
                <Link href="/#features" className="text-sm sm:text-base text-gray-300 hover:text-white cursor-pointer transition-colors">Features</Link>
                <Link href="/#card" className="text-sm sm:text-base text-gray-300 hover:text-white cursor-pointer transition-colors">Cards</Link>
                <Link href="/#question" className="text-sm sm:text-base text-gray-300 hover:text-white cursor-pointer transition-colors">FAQ</Link>
                <Link href="/contact" className="text-sm sm:text-base text-gray-300 hover:text-white cursor-pointer transition-colors">Contact</Link>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t-2 border-gray-400 text-gray-400 mt-8 sm:mt-10 py-6 sm:py-8 lg:py-10 text-center font-bold text-sm sm:text-base">
          © Copyright 2025 NextCardz
        </div>
      </NavContainer>
    </div>
  );
}