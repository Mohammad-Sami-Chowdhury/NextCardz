"use client";

import React, { useEffect, useRef, useState } from "react";
import Container from "./Container";
import vector from "../assets/vector.png";
import hero from "../assets/hero.png";
import card from "../assets/card2.png";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

export default function Hero() {
  const bgRef = useRef(null);
  const cardRef = useRef(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");
      if (token) {
        setIsLoggedIn(true);
      }
    }
  }, []);

  useEffect(() => {
    gsap.fromTo(
      bgRef.current,
      { x: -1500, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 2,
        ease: "power2.out",
        scrollTrigger: {
          trigger: bgRef.current,
          start: "top 80%",
          end: "top 30%",
          scrub: 1,
        },
      }
    );

    gsap.fromTo(
      cardRef.current,
      { x: 1000, opacity: 0, scale: 0.9 },
      {
        x: 0,
        opacity: 1,
        scale: 1,
        duration: 2,
        ease: "power2.out",
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 80%",
          end: "top 30%",
          scrub: 1,
        },
      }
    );
  }, []);

  return (
    <div
      id="hero"
      className="relative pt-[100px] w-full bg-black min-h-[800px] lg:min-h-[1600px] overflow-hidden pb-20"
    >
      <Image
        ref={bgRef}
        className="absolute top-[500px] lg:top-[700px] left-0 w-full max-w-[1200px] h-auto z-0"
        src={hero}
        alt="Professional Networking with NextCardz Digital NFC Business Cards"
      />
      <Image
        ref={cardRef}
        className="absolute max-w-[300px] left-[60px] lg:left-[295px] top-[530px] lg:top-[850px] w-full lg:max-w-[900px] h-auto z-10 transform"
        src={card}
        alt="NextCardz Smart NFC Business Card in Hand - Tap to Connect"
      />
      <Container className="relative z-20">
        <Image
          className="absolute top-[50px] left-1/2 -translate-x-1/2 z-20 w-full max-w-[1200px]"
          src={vector}
          alt="Abstract Technology Background Pattern"
        />
        <h1 className="font-chirka text-white font-bold text-[32px] sm:text-[48px] lg:text-[72px] leading-tight w-full max-w-[847px] text-center mx-auto lg:mt-[100px] relative z-20 px-4">
          Connect Instantly with Smart NFC Cards
        </h1>
        <p className="text-lg sm:text-xl lg:text-2xl w-full max-w-[612px] font-outfit text-center mx-auto text-gray-300 mt-10 relative z-20 px-4">
          Ditch paper cards. Share your details effortlessly with a single tap.
        </p>
        {isLoggedIn ? (
          <Link
            href="/shop"
            className="bg-white text-black lg:mt-20 mt-10 flex justify-center items-center w-[180px] lg:w-[190px] h-[60px] sm:h-[68px] lg:h-[76px] rounded-full font-bold mx-auto relative z-20 text-sm sm:text-base lg:text-lg hover:bg-gray-200 transition-colors"
          >
            Order Now
          </Link>
        ) : (
          <Link
            href="/signup"
            className="bg-white text-black lg:mt-20 mt-10 flex justify-center items-center w-[180px] lg:w-[190px] h-[60px] sm:h-[68px] lg:h-[76px] rounded-full font-bold mx-auto relative z-20 text-sm sm:text-base lg:text-lg hover:bg-gray-200 transition-colors"
          >
            Signup Now
          </Link>
        )}
      </Container>
    </div>
  );
}
