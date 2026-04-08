"use client";

import React, { useEffect, useRef, useState } from "react";
import Container from "./Container";
import { BookX, CreditCard } from "lucide-react";
import card from "../assets/card-vertical2.png";
import vector from "../assets/vector.png";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

export default function Pricing() {
  const [stars, setStars] = useState([]);

  const cardRef = useRef(null);
  const annualFeesRef = useRef(null);
  const joiningFeesRef = useRef(null);
  const rewardFeesRef = useRef(null);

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
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 1024px)",
        isMobile: "(max-width: 1023px)",
      },
      (context) => {
        let { isDesktop } = context.conditions;

        if (isDesktop) {
          if (cardRef.current) {
            gsap.fromTo(
              cardRef.current,
              { y: 100, opacity: 0, scale: 0.85 },
              {
                y: 0,
                opacity: 1,
                scale: 1,
                duration: 1.8,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: cardRef.current,
                  start: "top 85%",
                  end: "top 45%",
                  scrub: 1.2,
                },
              }
            );
          }

          if (annualFeesRef.current) {
            gsap.fromTo(
              annualFeesRef.current,
              { x: -250, opacity: 0, rotate: -8 },
              {
                x: 0,
                opacity: 1,
                rotate: 0,
                duration: 1.5,
                ease: "back.out(1.3)",
                scrollTrigger: {
                  trigger: annualFeesRef.current,
                  start: "top 80%",
                  end: "top 50%",
                  scrub: 1,
                },
              }
            );
          }

          if (joiningFeesRef.current) {
            gsap.fromTo(
              joiningFeesRef.current,
              { x: -200, opacity: 0, rotate: -8 },
              {
                x: 0,
                opacity: 1,
                rotate: 0,
                duration: 1.5,
                ease: "back.out(1.3)",
                scrollTrigger: {
                  trigger: joiningFeesRef.current,
                  start: "top 80%",
                  end: "top 50%",
                  scrub: 1,
                },
              }
            );
          }

          if (rewardFeesRef.current) {
            gsap.fromTo(
              rewardFeesRef.current,
              { x: 250, opacity: 0, rotate: 8 },
              {
                x: 0,
                opacity: 1,
                rotate: 0,
                duration: 1.5,
                ease: "back.out(1.3)",
                scrollTrigger: {
                  trigger: rewardFeesRef.current,
                  start: "top 80%",
                  end: "top 50%",
                  scrub: 1,
                },
              }
            );
          }
        }

        return () => {
          ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
        };
      }
    );

    return () => mm.revert();
  }, []);

  return (
    <div className="relative">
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

      <Container>
        <h1 className="text-white font-chirka font-bold w-full lg:w-[845px] text-[32px] sm:text-[48px] lg:text-[92px] mx-auto text-center px-4">
          Honest Pricing, No Unseen Charges.
        </h1>
      </Container>
      <div
        className="hidden lg:block bg-no-repeat bg-cover bg-center text-white py-[100px] relative justify-center"
        style={{ backgroundImage: `url(${vector.src})` }}
      >
        <div
          ref={annualFeesRef}
          className="flex justify-center absolute top-[100px] left-[450px]"
        >
          <div className="py-[65px] px-[65px] backdrop-blur-xl bg-[#141414] border border-[#ffffff83] rounded-4xl">
            <CreditCard size={40} className="text-gray-400" />
            <p className="font-bold w-48 font-chirka text-[36px]">
              No Annual Fees.
            </p>
          </div>
        </div>

        <div
          ref={joiningFeesRef}
          className="flex justify-center absolute top-[500px] left-[350px]"
        >
          <div className="py-[60px] px-[60px] backdrop-blur-xl bg-[#141414] border border-[#ffffff83] rounded-4xl">
            <BookX size={40} className="text-gray-400" />
            <p className="font-bold w-48 font-chirka text-[32px]">
              No Renew Fees.
            </p>
          </div>
        </div>
        <div
          ref={rewardFeesRef}
          className="flex justify-center absolute top-[200px] right-[300px]"
        >
          <div className="py-[55px] px-[55px] backdrop-blur-xl bg-[#141414] border border-[#ffffff83] rounded-4xl">
            <CreditCard size={40} className="text-gray-400" />
            <p className="font-bold w-48 font-chirka text-[28px]">
              No Profile Updating Fees.
            </p>
          </div>
        </div>
        <Image
          ref={cardRef}
          className="mt-[100px] w-[350px] rounded-3xl mx-auto"
          src={card}
          alt="NextCardz Digital Profile User Interface on Smartphone"
        />
      </div>
      <div
        className="lg:hidden bg-no-repeat bg-cover bg-center text-white py-[50px]"
        style={{ backgroundImage: `url(${vector.src})` }}
      >
        <Swiper
          modules={[Autoplay]}
          spaceBetween={30}
          slidesPerView={1}
          centeredSlides={true}
          autoplay={{
            delay: 2000,
            disableOnInteraction: false,
          }}
          className="mySwiper"
        >
          <SwiperSlide>
            <div className="flex flex-col items-center px-4">
              <div className="w-full mx-auto max-w-[280px] py-6 px-6 backdrop-blur-xl bg-[#161515] border border-[#ffffff83] rounded-3xl text-center">
                <CreditCard className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="font-bold font-chirka text-xl">No Annual Fees.</p>
              </div>
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className="flex flex-col items-center px-4">
              <div className="w-full mx-auto max-w-[280px] py-6 px-6 backdrop-blur-xl bg-[#161515] border border-[#ffffff83] rounded-3xl text-center">
                <BookX className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="font-bold font-chirka text-xl">
                  No Joining Fees.
                </p>
              </div>
            </div>
          </SwiperSlide>
          <SwiperSlide>
            <div className="flex flex-col items-center px-4">
              <div className="w-full mx-auto max-w-[280px] py-6 px-6 backdrop-blur-xl bg-[#161515] border border-[#ffffff83] rounded-3xl text-center">
                <CreditCard className="w-8 h-8 text-gray-400 mx-auto mb-3" />
                <p className="font-bold font-chirka text-md">
                  No Reward Redemption Fees.
                </p>
              </div>
            </div>
          </SwiperSlide>
        </Swiper>
      </div>
    </div>
  );
}
