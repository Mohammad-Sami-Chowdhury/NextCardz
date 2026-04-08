"use client";

import React, { useState, useEffect, useRef } from "react";
import Container from "./Container";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function Question() {
  const [openIndex, setOpenIndex] = useState(null);
  const headingRef = useRef(null);
  const faqRefs = useRef([]);

  const faqs = [
    { question: "What is an NFC business card?", answer: "An NFC business card is a digital card embedded with NFC technology, allowing you to share contact info, social profiles, and more with just a tap." },
    { question: "Can I customize the design of my NFC card?", answer: "Yes! Each card can be fully customized with your logo, colors, and personal branding." },
    { question: "How secure is my data?", answer: "Yes, all information is securely stored and shared. You have full control over what info is visible." },
    { question: "Can I update my profile?", answer: "Yes! You can update your profile anytime. Any changes you make—like your contact info, social links, or profile picture—will automatically reflect on your NFC business card, so everyone you've shared it with always sees the latest version." },
  ];

  useEffect(() => {
    const initAnimations = () => {
      gsap.fromTo(
        headingRef.current,
        { y: 100, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1, duration: 1.5, ease: "power4.out", scrollTrigger: { trigger: headingRef.current, start: "top 85%", end: "top 35%", scrub: 1.5, toggleActions: "play none none reverse" } }
      );

      gsap.fromTo(
        faqRefs.current,
        { y: 50, opacity: 0, scale: 0.95, stagger: 0.15 },
        { y: 0, opacity: 1, scale: 1, duration: 1, ease: "power3.out", stagger: { amount: 0.5, ease: "power2.inOut" }, scrollTrigger: { trigger: faqRefs.current[0], start: "top 80%", end: "bottom 20%", toggleActions: "play none none reverse", scrub: false } }
      );
    };

    const timeoutId = setTimeout(initAnimations, 200);
    return () => {
      clearTimeout(timeoutId);
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
    gsap.to(faqRefs.current[index], { scale: 1.02, duration: 0.2, ease: "power2.out", yoyo: true, repeat: 1 });
  };

  return (
    <div id="question" className="py-[50px] sm:py-[75px] lg:py-[100px] overflow-hidden">
      <Container>
        <h2 ref={headingRef} className="w-full lg:w-[685px] text-white font-chirka font-bold text-center mx-auto text-2xl sm:text-4xl lg:text-7xl px-4">
          Frequently asked questions
        </h2>
        <div className="w-full lg:w-[700px] mx-auto mt-[50px] sm:mt-[75px] lg:mt-[100px] space-y-6 sm:space-y-8 px-4 sm:px-6 lg:px-0">
          {faqs.map((faq, index) => (
            <div
              key={index}
              ref={(el) => (faqRefs.current[index] = el)}
              className={`p-4 sm:p-5 rounded-lg sm:rounded-xl transition-all duration-500 ease-out transform hover:scale-[1.01] ${openIndex === index ? "bg-[#4646468e] backdrop-blur-xl text-white shadow-lg" : "text-gray-400 border border-gray-500 hover:border-gray-400"}`}
            >
              <div className="flex justify-between items-center cursor-pointer gap-4" onClick={() => toggleFAQ(index)}>
                <p className="text-sm sm:text-base lg:text-lg font-medium flex-1">{faq.question}</p>
                <span className={`text-2xl sm:text-3xl lg:text-4xl shrink-0 transition-transform duration-300 ${openIndex === index ? "rotate-180" : ""}`}>{openIndex === index ? "−" : "+"}</span>
              </div>
              <div className={`overflow-hidden transition-all duration-700 ease-in-out ${openIndex === index ? "max-h-96 opacity-100 transform translate-y-0" : "max-h-0 opacity-0 transform -translate-y-4"}`}>
                <p className="mt-3 sm:mt-4 text-gray-300 text-xs sm:text-sm lg:text-base">{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </div>
  );
}