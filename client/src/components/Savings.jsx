"use client";

import React, { useEffect, useRef, useState } from "react";
import Container from "./Container";
import image1 from "../assets/cards/1.png";
import image1back from "../assets/cards/2.png";
import image2 from "../assets/cards/3.png";
import image2back from "../assets/cards/4.png";
import image3 from "../assets/cards/5.png";
import image3back from "../assets/cards/6.png";
import bottom from "../assets/bottom.png";
import bottom2 from "../assets/card-bottom.png";
import bottom3 from "../assets/card-bottom2.png";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

export default function Savings() {
  const [stars, setStars] = useState([]);

  const card1RefDesktop = useRef(null);
  const card2RefDesktop = useRef(null);
  const card3RefDesktop = useRef(null);

  const card1RefMobile = useRef(null);
  const card2RefMobile = useRef(null);
  const card3RefMobile = useRef(null);

  const headingRef = useRef(null);
  const bottomCard1Ref = useRef(null);
  const bottomCard2Ref = useRef(null);
  const bottomCard3Ref = useRef(null);
  const bottomSectionRef = useRef(null);

  // Fix: Generate stars only on client side to prevent hydration error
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
    const initAnimations = () => {
      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;

      const topCards = isDesktop
        ? [
            { ref: card1RefDesktop, props: { x: -200, opacity: 0, y: 50 } },
            { ref: card2RefDesktop, props: { y: 100, opacity: 0, scale: 0.9 } },
            { ref: card3RefDesktop, props: { x: 200, opacity: 0, y: 50 } },
          ]
        : [
            { ref: card1RefMobile, props: { x: -200, opacity: 0, y: 50 } },
            { ref: card2RefMobile, props: { y: 100, opacity: 0, scale: 0.9 } },
            { ref: card3RefMobile, props: { x: 200, opacity: 0, y: 50 } },
          ];

      topCards.forEach((card) => {
        if (!card.ref.current) return;
        gsap.fromTo(card.ref.current, card.props, {
          x: 0,
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 1.5,
          ease: "power2.out",
          scrollTrigger: {
            trigger: card.ref.current,
            start: "top 80%",
            end: "top 45%",
            scrub: 1,
          },
        });
      });

      if (headingRef.current) {
        gsap.fromTo(
          headingRef.current,
          { x: -100, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 1.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: headingRef.current,
              start: "top 80%",
              end: "top 50%",
              scrub: 1,
            },
          }
        );
      }

      if (bottomCard1Ref.current) {
        gsap.fromTo(
          bottomCard1Ref.current,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 1.5,
            ease: "power2.out",
            scrollTrigger: {
              trigger: bottomSectionRef.current,
              start: "top 90%",
              end: "top 40%",
              scrub: 1,
            },
          }
        );
      }

      if (bottomCard2Ref.current) {
        gsap.fromTo(
          bottomCard2Ref.current,
          { x: -250, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 2,
            ease: "power2.out",
            scrollTrigger: {
              trigger: bottomSectionRef.current,
              start: "top 85%",
              end: "top 35%",
              scrub: 1,
            },
          }
        );
      }

      if (bottomCard3Ref.current) {
        gsap.fromTo(
          bottomCard3Ref.current,
          { x: 150, opacity: 0, scale: 0.95 },
          {
            x: 0,
            opacity: 1,
            scale: 1,
            duration: 2,
            ease: "power2.out",
            scrollTrigger: {
              trigger: bottomSectionRef.current,
              start: "top 80%",
              end: "top 30%",
              scrub: 1,
            },
          }
        );
      }
    };

    // Small timeout to ensure DOM is ready
    const timeoutId = setTimeout(initAnimations, 100);

    return () => {
      clearTimeout(timeoutId);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  return (
    <div id="card">
      <div className="relative bg-linear-to-t from-[#262626] to-transparent py-[50px] sm:py-[75px] lg:py-[100px] backdrop-blur-3xl">
        {/* Render Stars */}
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
          <h1 className="text-white w-full lg:w-[800px] mx-auto text-center font-chirka font-bold text-3xl sm:text-5xl lg:text-8xl px-4">
            Next-Gen Networking Card
          </h1>
          <p className="text-base sm:text-lg lg:text-2xl font-outfit text-gray-400 w-full lg:w-[800px] mx-auto text-center mt-8 sm:mt-10 lg:mt-14 px-4">
            Enjoy fully customizable NFC business cards with unique designs,
            instant sharing with just a tap, and complete control over usage—all
            at your fingertips.
          </p>

          {/* Cards Container */}
          <div className="mt-12 sm:mt-16 lg:mt-20">
            {/* Desktop View */}
            <div className="hidden lg:flex lg:flex-row gap-8 lg:gap-0 lg:justify-between">
              {/* Card 1 */}
              <Link
                href="/product/68e240b981e983135a899fcb"
                className="mx-auto lg:mx-0"
              >
                <div ref={card1RefDesktop}>
                  <div className="relative group">
                    <div className="relative transition-transform duration-700 transform-3d group-hover:transform-[rotateY(180deg)]">
                      <div className="backface-hidden">
                        <Image
                          className="w-full border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                          src={image1}
                          alt="Standard PVC NFC Business Card - Black Minimalist Design"
                        />
                      </div>
                      <div className="absolute inset-0 backface-hidden transform-[rotateY(180deg)]">
                        <Image
                          className="w-full border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                          src={image1back}
                          alt="Standard NFC Business Card Back View"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="backdrop-blur-2xl mt-5 mx-auto bg-linear-to-b to-black from-[#00000081] p-4 sm:p-5 rounded-2xl lg:rounded-3xl w-[90%] max-w-[280px] sm:max-w-[300px]">
                    <h6 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                      BDT 449
                    </h6>
                    <h5 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                      Non Customizable
                    </h5>
                    <p className="font-outfit text-xs sm:text-[12px] text-gray-400 w-full text-center mt-2">
                      Ready-made NFC digital business card – simple, smart &
                      hassle-free networking.
                    </p>
                  </div>
                </div>
              </Link>

              {/* Card 2 */}
              <Link
                href="/product/68e240b981e983135a899fcc"
                className="relative mx-auto lg:mx-0"
              >
                <div ref={card2RefDesktop}>
                  <div className="relative group">
                    <div className="relative transition-transform duration-700 transform-3d group-hover:transform-[rotateY(180deg)]">
                      <div className="backface-hidden">
                        <Image
                          className="w-full border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                          src={image2}
                          alt="Fully Customizable NFC Digital Business Card with QR Code"
                        />
                      </div>
                      <div className="absolute inset-0 backface-hidden transform-[rotateY(180deg)]">
                        <Image
                          className="w-full border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                          src={image2back}
                          alt="Custom Design NFC Visiting Card Back View"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-5 mx-auto backdrop-blur-2xl bg-linear-to-b to-black from-[#00000081] p-4 sm:p-5 rounded-2xl lg:rounded-3xl w-[90%] max-w-[280px] sm:max-w-[300px]">
                    <h6 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                      BDT 649
                    </h6>
                    <h5 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                      Fully Customizable
                    </h5>
                    <p className="font-outfit text-xs sm:text-[12px] text-gray-400 w-full text-center mt-2">
                      Fully customizable NFC digital business card – design it
                      your way, share instantly.
                    </p>
                  </div>
                </div>
              </Link>

              {/* Card 3 */}
              <Link
                href="/product/68e240b981e983135a899fcd"
                className="relative mx-auto lg:mx-0"
              >
                <div ref={card3RefDesktop}>
                  <div className="relative group">
                    <div className="relative transition-transform duration-700 transform-3d group-hover:transform-[rotateY(180deg)]">
                      <div className="backface-hidden">
                        <Image
                          className="w-full border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                          src={image3}
                          alt="Fully Customizable NFC Digital Business Card with QR Code"
                        />
                      </div>
                      <div className="absolute inset-0 backface-hidden transform-[rotateY(180deg)]">
                        <Image
                          className="w-full border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                          src={image3back}
                          alt="Custom Design NFC Metal Visiting Card Back View"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mx-auto mt-5 backdrop-blur-2xl bg-linear-to-b to-black from-[#00000081] p-4 sm:p-5 rounded-2xl lg:rounded-3xl w-[90%] max-w-[280px] sm:max-w-[300px]">
                    <h6 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                      BDT 2499
                    </h6>
                    <h5 className="font-chirka text-xl sm:text-2xl lg:text-[20px] text-white text-center">
                      Metal Card (Customizable)
                    </h5>
                    <p className="font-outfit text-xs sm:text-[12px] text-gray-400 w-full text-center mt-2">
                      Premium Metal NFC Business Card – durable, stylish, and
                      built to impress.
                    </p>
                  </div>
                </div>
              </Link>
            </div>

            {/* Mobile Slider View */}
            <div className="lg:hidden">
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
                  <Link
                    href="/product/68e240b981e983135a899fcb"
                    className="mx-auto"
                  >
                    <div ref={card1RefMobile}>
                      <div className="relative group">
                        <div className="relative transition-transform duration-700 transform-3d] group-active:transform-[rotateY(180deg)]">
                          <div className="backface-hidden">
                            <Image
                              className="w-[300px] mx-auto border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                              src={image1}
                              alt="Standard PVC NFC Business Card - Black Minimalist Design"
                            />
                          </div>
                          <div className="absolute inset-0 backface-hidden transform-[rotateY(180deg)]">
                            <Image
                              className="w-[300px] mx-auto border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                              src={image1back}
                              alt="Standard NFC Business Card Back View"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="backdrop-blur-2xl mt-5 mx-auto bg-linear-to-b to-black from-[#00000081] p-4 sm:p-5 rounded-2xl lg:rounded-3xl w-[90%] max-w-[280px] sm:max-w-[300px]">
                        <h6 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                          BDT 499
                        </h6>
                        <h5 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                          Non Customizable
                        </h5>
                        <p className="font-outfit text-xs sm:text-[12px] text-gray-400 w-full text-center mt-2">
                          Ready-made NFC digital business card – simple, smart &
                          hassle-free networking.
                        </p>
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
                <SwiperSlide>
                  <Link
                    href="/product/68e240b981e983135a899fcc"
                    className="mx-auto"
                  >
                    <div ref={card2RefMobile}>
                      <div className="relative group">
                        <div className="relative transition-transform duration-700 transform-3d] group-active:transform-[rotateY(180deg)]">
                          <div className="backface-hidden">
                            <Image
                              className="w-[300px] mx-auto border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                              src={image2}
                              alt="Fully Customizable NFC Digital Business Card with QR Code"
                            />
                          </div>
                          <div className="absolute inset-0 backface-hidden] transform-[rotateY(180deg)]">
                            <Image
                              className="w-[300px] mx-auto border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                              src={image2back}
                              alt="Custom Design NFC Visiting Card Back View"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="mt-5 mx-auto backdrop-blur-2xl bg-linear-to-b to-black from-[#00000081] p-4 sm:p-5 rounded-2xl lg:rounded-3xl w-[90%] max-w-[280px] sm:max-w-[300px]">
                        <h6 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                          BDT 699
                        </h6>
                        <h5 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                          Fully Customizable
                        </h5>
                        <p className="font-outfit text-xs sm:text-[12px] text-gray-400 w-full text-center mt-2">
                          Fully customizable NFC digital business card – design
                          it your way, share instantly.
                        </p>
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
                <SwiperSlide>
                  <Link
                    href="/product/68e240b981e983135a899fcd"
                    className="mx-auto"
                  >
                    <div ref={card3RefMobile}>
                      <div className="relative group">
                        <div className="relative transition-transform duration-700 transform-3d] group-active:transform-[rotateY(180deg)]">
                          <div className="backface-hidden]">
                            <Image
                              className="w-[300px] mx-auto border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                              src={image3}
                              alt="Premium Metal NFC Business Card - Luxury Black Matte Finish"
                            />
                          </div>
                          <div className="absolute inset-0 backface-hidden] transform-[rotateY(180deg)]">
                            <Image
                              className="w-[300px] mx-auto border border-white rounded-2xl max-w-[320px] sm:max-w-[350px] lg:w-[400px]"
                              src={image3back}
                              alt="Premium Metal Digital Business Card Back View"
                            />
                          </div>
                        </div>
                      </div>
                      <div className="mx-auto mt-5 backdrop-blur-2xl bg-linear-to-b to-black from-[#00000081] p-4 sm:p-5 rounded-2xl lg:rounded-3xl w-[90%] max-w-[280px] sm:max-w-[300px]">
                        <h6 className="font-chirka text-xl sm:text-2xl lg:text-[24px] text-white text-center">
                          BDT 2499
                        </h6>
                        <h5 className="font-chirka text-xl sm:text-2xl lg:text-[20px] text-white text-center">
                          Metal Card (Customizable)
                        </h5>
                        <p className="font-outfit text-xs sm:text-[12px] text-gray-400 w-full text-center mt-2">
                          Premium Metal NFC Business Card – durable, stylish,
                          and built to impress.
                        </p>
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
              </Swiper>
            </div>
          </div>
        </Container>
        <div className="absolute bottom-0 left-0 right-0 h-40 bg-linear-to-b from-transparent to-[#262626] pointer-events-none"></div>
      </div>

      <div className="bg-linear-to-t from-[#434343] to-[#262626] -mt-1">
        <div className="max-w-[1320px] mx-auto pt-10 sm:pt-16 lg:pt-20 px-4 sm:px-6 lg:px-0">
          <h2
            ref={headingRef}
            className="text-3xl sm:text-5xl lg:text-7xl text-white w-full lg:w-[600px] font-chirka"
          >
            Specially forged for you
          </h2>
        </div>

        <div ref={bottomSectionRef} className="relative mt-8 sm:mt-12 lg:mt-0">
          <Image ref={bottomCard1Ref} src={bottom} alt="" className="w-full" />
          <Image
            ref={bottomCard2Ref}
            className="absolute top-0 sm:top-2 lg:top-0 left-0 sm:left-2 lg:left-0px w-1/2 sm:w-[45%] lg:w-auto"
            src={bottom2}
            alt="Collection of Smart NFC Visiting Cards for Professionals"
          />
          <Image
            ref={bottomCard3Ref}
            className="absolute -top-20 sm:-top-24 lg:-top-[230px] right-0 sm:right-2 lg:right-0 w-2/3 sm:w-[55%] lg:w-[60%]"
            src={bottom3}
            alt="NextCardz Vertical Design NFC Card with QR Technology"
          />
        </div>
      </div>
    </div>
  );
}
