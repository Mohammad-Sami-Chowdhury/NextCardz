"use client";

import React, { useEffect, useRef, useState } from "react";
import Container from "./Container";
import { CreditCard, Landmark, WalletCards } from "lucide-react";
import profie from "../assets/profile.png";
import card from "../assets/card-group.png";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

export default function Features() {
  const [stars, setStars] = useState([]);
  const leftCardRef = useRef(null);
  const rightCardRef = useRef(null);
  const bottomCardRef = useRef(null);

  useEffect(() => {
    const starArray = Array.from({ length: 100 }).map((_, i) => ({
      id: i,
      width: Math.random() * 2 + 1,
      height: Math.random() * 2 + 1,
      top: Math.random() * 100,
      left: Math.random() * 100,
      opacity: Math.random(),
    }));
    setStars(starArray);
  }, []);

  useEffect(() => {
    gsap.fromTo(
      leftCardRef.current,
      { x: -300, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 1.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: leftCardRef.current,
          start: "top 80%",
          end: "top 40%",
          scrub: 1,
        },
      }
    );

    gsap.fromTo(
      rightCardRef.current,
      { x: 300, opacity: 0 },
      {
        x: 0,
        opacity: 1,
        duration: 1.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: rightCardRef.current,
          start: "top 80%",
          end: "top 40%",
          scrub: 1,
        },
      }
    );

    gsap.fromTo(
      bottomCardRef.current,
      { y: 100, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 1.5,
        ease: "power2.out",
        scrollTrigger: {
          trigger: bottomCardRef.current,
          start: "top 85%",
          end: "top 45%",
          scrub: 1,
        },
      }
    );
  }, []);

  return (
    <div
      id="features"
      className="py-[100px] px-5 lg:px-0 sm:py-[150px] lg:py-[200px] relative bg-black overflow-hidden"
    >
      {stars.map((star) => (
        <div
          key={star.id}
          className="absolute bg-white rounded-full"
          style={{
            width: `${star.width}px`,
            height: `${star.height}px`,
            top: `${star.top}%`,
            left: `${star.left}%`,
            opacity: star.opacity,
          }}
        />
      ))}

      <Container className="relative z-10">
        <div className="flex flex-col lg:flex-row gap-6 lg:gap-0 lg:items-center lg:justify-between">
          <div
            ref={leftCardRef}
            className="py-8 lg:mx-0 sm:py-12 lg:h-[400px] lg:py-[95px] px-6 sm:px-8 lg:px-14 backdrop-blur-xl bg-linear-to-tl from-[#ffffff02] to-[#ffffff4f] border border-[#ffffff83] rounded-3xl lg:rounded-4xl lg:w-auto"
          >
            <h2 className="text-white font-chirka w-full lg:w-[310px] text-2xl sm:text-3xl lg:text-[45px] text-center lg:text-left">
              Powerful Features
            </h2>
            <div className="flex items-center justify-center lg:justify-between gap-4 sm:gap-6 lg:gap-0 mt-6 sm:mt-8 lg:mt-10">
              <div className="h-12 w-12 sm:h-14 sm:w-14 lg:h-[65px] lg:w-[65px] rounded-full border border-[#ffffff48] bg-black text-white flex items-center justify-center shrink-0">
                <CreditCard
                  className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8"
                  size={35}
                />
              </div>
              <div className="h-12 w-12 sm:h-14 sm:w-14 lg:h-[65px] lg:w-[65px] rounded-full border border-[#ffffff48] bg-black text-white flex items-center justify-center shrink-0">
                <Landmark
                  className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8"
                  size={35}
                />
              </div>
              <div className="h-12 w-12 sm:h-14 sm:w-14 lg:h-[65px] lg:w-[65px] rounded-full border border-[#ffffff48] bg-black text-white flex items-center justify-center shrink-0">
                <WalletCards
                  className="w-5 h-5 sm:w-6 sm:h-6 lg:w-8 lg:h-8"
                  size={35}
                />
              </div>
            </div>
          </div>
          <div
            ref={rightCardRef}
            className="lg:py-0 py-12 lg:pt-[65px] px-6 sm:px-8 lg:px-[45px] flex flex-col lg:flex-row gap-6 lg:gap-x-20 backdrop-blur-xl bg-linear-to-tl from-[#ffffff02] to-[#ffffff4f] border border-[#ffffff83] rounded-3xl lg:rounded-4xl  lg:w-auto"
          >
            <div className="order-2 lg:order-1">
              <h1 className="text-white font-chirka w-full lg:w-[305px] text-2xl sm:text-3xl lg:text-[45px] text-center lg:text-left">
                Seamless onboarding
              </h1>
              <p className="text-gray-400 font-outfit text-base sm:text-lg lg:text-2xl w-full lg:w-[385px] mt-4 sm:mt-5 text-center lg:text-left">
                Get started using a completely digital on-boarding process, and
                activate your card in less than 1 minutes.
              </p>
            </div>
            {/* Use .src if using Next.js Image import, or just the variable if using standard img tag logic adapted */}
            <Image
              className="w-48 sm:w-64 rounded-t-2xl lg:w-[312px] mx-auto lg:mx-0 order-1 lg:order-2"
              src={profie}
              alt="NextCardz Digital Profile User Interface on Smartphone"
            />
          </div>
        </div>
        <div
          ref={bottomCardRef}
          className="py-8 sm:py-12 lg:py-0 lg:pl-[55px] flex flex-col lg:flex-row items-center justify-between mt-6 lg:mt-10 backdrop-blur-xl bg-gradient-to-tl from-[#ffffff02] to-[#ffffff4f] border border-[#ffffff83] rounded-3xl lg:rounded-4xl"
        >
          <div className="px-6 lg:px-0 text-center lg:text-left mb-6 lg:mb-0">
            <h3 className="text-white font-chirka w-full lg:w-[305px] text-2xl sm:text-3xl lg:text-[45px]">
              NextCardz
            </h3>
            <p className="text-gray-400 text-justify font-outfit text-base sm:text-lg lg:text-2xl w-full lg:w-[385px] mt-4 sm:mt-5">
              Give your clients their very own NFC digital business cards, fully
              customizable to match their style. You stay in control, track
              usage effortlessly, and make networking faster, smarter, and more
              professional than ever.
            </p>
          </div>
          <div className="w-full lg:w-auto rounded-b-3xl lg:rounded-r-3xl overflow-hidden">
            <Image
              className="w-full lg:w-auto max-w-sm mx-auto lg:max-w-none"
              src={card}
              alt="Collection of Smart NFC Visiting Cards for Professionals"
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
