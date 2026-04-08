"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import Navbar from "../../src/components/Navbar";
import Footer from "../../src/components/Footer";
import { ShoppingBag, ArrowRight, CheckCircle2 } from "lucide-react";
import image1 from "../../src/assets/cards/1.png";
import image2 from "../../src/assets/cards/3.png";
import image3 from "../../src/assets/cards/5.png";

export default function ShopPage() {
  const [stars, setStars] = useState([]);
  const cardsRef = useRef([]);

  const products = [
    {
      id: "68e240b981e983135a899fcb",
      name: "Non Customizable",
      price: "BDT 449",
      image: image1,
      description:
        "Ready-made NFC digital business card – simple, smart & hassle-free networking.",
      features: ["Instant Setup", "Standard Design", "NFC Enabled"],
      gradient: "from-blue-600/20 to-cyan-600/20",
      border: "group-hover:border-cyan-500/50",
      badge: "Basic",
    },
    {
      id: "68e240b981e983135a899fcc",
      name: "Fully Customizable",
      price: "BDT 649",
      image: image2,
      description:
        "Fully customizable NFC digital business card – design it your way, share instantly.",
      features: ["Custom Name", "Custom Logo", "Brand Colors"],
      gradient: "from-purple-600/20 to-pink-600/20",
      border: "group-hover:border-purple-500/50",
      badge: "Popular",
    },
    {
      id: "68e240b981e983135a899fcd",
      name: "Metal Card",
      price: "BDT 2499",
      image: image3,
      description:
        "Premium Metal NFC Business Card – durable, stylish, and built to impress.",
      features: ["Premium Metal", "Laser Engraving", "Luxury Finish"],
      gradient: "from-yellow-600/20 to-amber-600/20",
      border: "group-hover:border-yellow-500/50",
      badge: "Premium",
    },
  ];

  // স্টার এনিমেশন (আপনার অন্য পেজের মতো)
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

  // কার্ড এন্ট্রান্স এনিমেশন
  useEffect(() => {
    if (cardsRef.current.length > 0) {
      gsap.fromTo(
        cardsRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          stagger: 0.2,
          ease: "power3.out",
        }
      );
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-black overflow-hidden flex flex-col">
      <Navbar />

      {/* Background Stars */}
      <div className="absolute inset-0 z-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full animate-pulse"
            style={{
              width: `${star.width}px`,
              height: `${star.height}px`,
              top: `${star.top}%`,
              left: `${star.left}%`,
              opacity: star.opacity,
            }}
          />
        ))}
      </div>

      {/* Background Gradient Orbs */}
      <div className="absolute top-0 left-0 w-full h-[500px] bg-linear-to-b from-purple-900/20 to-transparent pointer-events-none z-0" />
      <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-3xl pointer-events-none z-0" />

      {/* Main Content */}
      <main className="grow relative z-10 container mx-auto px-4 py-24 sm:py-32">
        {/* Header */}
        <div className="text-center mb-16 space-y-4">
          <h1 className="text-4xl sm:text-6xl font-chirka font-bold text-white mb-4">
            Choose Your Card
          </h1>
          <p className="text-gray-400 font-outfit text-lg max-w-2xl mx-auto">
            Select the perfect NFC card that suits your style and professional
            needs. One tap is all it takes to connect.
          </p>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
          {products.map((product, index) => (
            <div
              key={product.id}
              ref={(el) => (cardsRef.current[index] = el)}
              className={`group relative bg-black/40 backdrop-blur-xl rounded-3xl border border-white/10 overflow-hidden hover:border-opacity-50 transition-all duration-500 hover:shadow-2xl hover:shadow-purple-500/10 ${product.border}`}
            >
              {/* Card Gradient Background */}
              <div
                className={`absolute inset-0 bg-linear-to-b ${product.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
              />

              {/* Badge */}
              <div className="absolute top-4 right-4 z-20">
                <span className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-semibold text-white border border-white/20">
                  {product.badge}
                </span>
              </div>

              <div className="relative z-10 p-6 flex flex-col h-full">
                {/* Image Section */}
                <div className="relative h-64 mb-6 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
                  <Image
                    src={product.image}
                    alt={product.name}
                    className="object-contain rounded-2xl w-auto h-full drop-shadow-2xl"
                  />
                </div>

                {/* Content Section */}
                <div className="grow space-y-4">
                  <div>
                    <h3 className="text-2xl font-bold text-white font-chirka mb-2">
                      {product.name}
                    </h3>
                    <p className="text-3xl font-chirka font-bold text-transparent bg-clip-text bg-linear-to-r from-white to-gray-400">
                      {product.price}
                    </p>
                  </div>

                  <p className="text-gray-400 font-outfit text-sm leading-relaxed border-t border-white/10 pt-4">
                    {product.description}
                  </p>

                  {/* Features List */}
                  <ul className="space-y-2 pt-2">
                    {product.features.map((feature, i) => (
                      <li
                        key={i}
                        className="flex items-center text-sm text-gray-300"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2 text-green-400" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Buy Button */}
                <div className="mt-8">
                  <Link
                    href={`/product/${product.id}`}
                    className="w-full flex items-center justify-center gap-2 py-4 bg-white text-black rounded-xl font-bold hover:bg-gray-200 transition-all duration-300 transform group-hover:translate-y-[-2px]"
                  >
                    <ShoppingBag size={20} />
                    Buy Now
                    <ArrowRight
                      size={18}
                      className="group-hover:translate-x-1 transition-transform"
                    />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
