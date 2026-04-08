"use client";

import React from "react";
import { motion } from "framer-motion";
import company1 from "../assets/revolut.png";
import company2 from "../assets/northone.png";
import company3 from "../assets/checkout.png";
import Image from "next/image";

export default function Company() {
  return (
    <div className="overflow-hidden max-w-full mx-auto mt-[50px] sm:mt-[75px] lg:mt-[100px] border-y-2 border-gray-400 py-[30px] sm:py-[40px] lg:py-[50px]">
      <motion.div
        className="flex gap-6 sm:gap-8 lg:gap-10 min-w-max"
        animate={{ x: ["0%", "-50%"] }}
        transition={{
          repeat: Infinity,
          repeatType: "loop",
          duration: 10,
          ease: "linear",
        }}
      >
        <Image
          src={company1}
          alt="Revolut Banking Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
        <Image
          src={company2}
          alt="NorthOne"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
        <Image
          src={company3}
          alt="Checkout.com Payment Gateway Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />

        <Image
          src={company1}
          alt="Revolut Banking Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
        <Image
          src={company2}
          alt="NorthOne Business Banking Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
        <Image
          src={company3}
          alt="Checkout.com Payment Gateway Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />

        <Image
          src={company1}
          alt="Revolut Banking Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
        <Image
          src={company2}
          alt="NorthOne Business Banking Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
        <Image
          src={company3}
          alt="Checkout.com Payment Gateway Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />

        <Image
          src={company1}
          alt="Revolut Banking Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
        <Image
          src={company2}
          alt="NorthOne Business Banking Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
        <Image
          src={company3}
          alt="Checkout.com Payment Gateway Partner"
          className="h-6 sm:h-8 lg:h-10 object-contain shrink-0"
        />
      </motion.div>
    </div>
  );
}
