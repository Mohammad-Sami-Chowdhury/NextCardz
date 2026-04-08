"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { gsap } from "gsap";
import Navbar from "../../../src/components/Navbar";
import Footer from "../../../src/components/Footer";
import { Circles } from "react-loader-spinner";
import { useAuth } from "../../../src/context/authContext";

const ProductDetailsContent = ({ product }) => {
  const [selectedImage, setSelectedImage] = useState(0);
  const [activeTab, setActiveTab] = useState("description");
  const router = useRouter();
  const { isLoggedIn } = useAuth();

  // GSAP refs
  const imageRef = useRef(null);
  const detailsRef = useRef(null);
  const titleRef = useRef(null);
  const priceRef = useRef(null);

  // Stars background
  const [stars, setStars] = useState([]);

  useEffect(() => {
    const starArray = [];
    for (let i = 0; i < 100; i++) {
      const size = Math.random() * 2 + 1;
      starArray.push({
        id: i,
        top: Math.random() * 100 + "%",
        left: Math.random() * 100 + "%",
        size: size + "px",
        duration: Math.random() * 10 + 5 + "s",
        delay: Math.random() * 5 + "s",
        opacity: Math.random() * 0.6 + 0.2,
      });
    }
    setStars(starArray);
  }, []);

  // Animations
  useEffect(() => {
    if (!product) return;

    const tl = gsap.timeline();

    if (titleRef.current) {
      tl.fromTo(
        titleRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
      );
    }
    if (priceRef.current) {
      tl.fromTo(
        priceRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, ease: "power2.out" },
        "-=0.4",
      );
    }
    if (imageRef.current) {
      tl.fromTo(
        imageRef.current,
        { scale: 0.8, opacity: 0, rotationY: -10 },
        {
          scale: 1,
          opacity: 1,
          rotationY: 0,
          duration: 1,
          ease: "back.out(1.7)",
        },
        "-=0.3",
      );
    }
    if (detailsRef.current) {
      tl.fromTo(
        detailsRef.current,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: "power2.out" },
        "-=0.5",
      );
    }
  }, [product]);

  const handleBuy = () => {
    if (!isLoggedIn) {
      router.push(
        `/signin?from=/product/${product._id}&message=Please login to purchase this product`,
      );
      return;
    }
    router.push(`/checkout?productId=${product._id}`);
  };

  const handleLoginRedirect = () => {
    router.push(
      `/signin?from=/product/${product._id}&message=Please login to purchase this product`,
    );
  };

  const handleImageChange = (index) => {
    if (imageRef.current) {
      gsap.to(imageRef.current, {
        opacity: 0,
        scale: 0.8,
        duration: 0.3,
        onComplete: () => {
          setSelectedImage(index);
          gsap.to(imageRef.current, {
            opacity: 1,
            scale: 1,
            duration: 0.4,
            ease: "back.out(1.2)",
          });
        },
      });
    }
  };

  if (!product)
    return (
      <div className="fixed inset-0 bg-black flex items-center justify-center z-9999">
        <Circles height="80" width="80" color="#ffffff" visible={true} />
      </div>
    );

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <Navbar />

      {/* Background Stars */}
      <div className="absolute inset-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full animate-star"
            style={{
              width: `${star.size}`,
              height: `${star.size}`,
              top: star.top,
              left: star.left,
              opacity: star.opacity,
              animationDuration: star.duration,
              animationDelay: star.delay,
            }}
          />
        ))}
      </div>

      <nav className="relative z-10 container mx-auto px-3 sm:px-4 py-4 sm:py-6 mt-20">
        <Link
          href="/"
          className="inline-flex items-center text-gray-400 hover:text-white text-sm sm:text-base"
        >
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5 mr-2"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Home
        </Link>
      </nav>

      <div className="relative z-10 container mx-auto px-3 sm:px-4 py-6 sm:py-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-start">
          {/* Product Images Section */}
          <div className="space-y-4 sm:space-y-6">
            {/* Main Image Container */}
            <div
              ref={imageRef}
              className="relative w-full h-64 md:h-80 lg:h-96 bg-black/40 backdrop-blur-xl rounded-2xl sm:rounded-3xl border border-white/10 overflow-hidden group"
            >
              {product.images?.[selectedImage] ? (
                <Image
                  src={product.images[selectedImage]}
                  alt={product.name}
                  fill
                  className="object-fill transition-transform duration-500"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                />
              ) : (
                <div className="bg-gray-200 w-full h-full flex items-center justify-center">
                  Image not available
                </div>
              )}
            </div>

            {/* Thumbnail Images */}
            <div className="flex space-x-2 sm:space-x-4 overflow-x-auto pb-2 sm:pb-4">
              {product.images?.map((img, i) => (
                <button
                  key={i}
                  onClick={() => handleImageChange(i)}
                  className={`relative shrink-0 w-14 h-14 mt-2 ml-2 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-lg sm:rounded-xl border-2 overflow-hidden transition-all duration-300 ${
                    selectedImage === i
                      ? "border-gray-400 scale-105 sm:scale-110"
                      : "border-white/10 hover:border-white/30"
                  }`}
                >
                  <Image
                    src={img}
                    alt={`Thumbnail ${i + 1}`}
                    fill
                    className="object-cover"
                    sizes="100px"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* Product Details Section */}
          <div className="space-y-4 sm:space-y-6 px-2 sm:px-0">
            <div className="inline-block bg-gray-800 text-gray-300 px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm">
              {product.category}
            </div>
            <h1
              ref={titleRef}
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-linear-to-r from-white to-gray-400 bg-clip-text text-transparent leading-tight"
            >
              {product.name}
            </h1>
            <div
              ref={priceRef}
              className="flex items-center space-x-3 sm:space-x-4"
            >
              <span className="text-xl sm:text-2xl md:text-3xl font-bold text-white">
                BDT {product.price}
              </span>
              {product.discountPrice && (
                <span className="text-lg sm:text-xl text-gray-400 line-through">
                  BDT {product.discountPrice}
                </span>
              )}
            </div>
            <p className="text-gray-400 text-base sm:text-lg leading-relaxed">
              {product.description}
            </p>

            <div className="space-y-2">
              <h3 className="text-white text-base sm:text-lg font-semibold">
                Key Features:
              </h3>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-2">
                {product.keyFeatures?.map((f, idx) => (
                  <li
                    key={idx}
                    className="flex items-center text-gray-400 text-sm sm:text-base"
                  >
                    <svg
                      className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 mr-2 shrink-0"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="wrap-break-word">{f}</span>
                  </li>
                ))}
              </ul>
            </div>

            {!product.inStock ? (
              <button
                disabled
                className="w-full sm:w-auto flex-1 bg-linear-to-r from-gray-600 to-gray-700 text-white py-3 sm:py-4 px-6 sm:px-8 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg cursor-not-allowed"
              >
                Out of Stock
              </button>
            ) : isLoggedIn ? (
              <button
                onClick={handleBuy}
                className="w-full sm:w-auto flex-1 bg-linear-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 sm:py-4 px-6 sm:px-8 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg transition-all duration-300 transform hover:scale-105"
              >
                Order Now
              </button>
            ) : (
              <button
                onClick={handleLoginRedirect}
                className="w-full sm:w-auto flex-1 bg-linear-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white py-3 sm:py-4 px-6 sm:px-8 rounded-xl sm:rounded-2xl font-bold text-base sm:text-lg transition-all duration-300 transform hover:scale-105"
              >
                Login to Order
              </button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <div ref={detailsRef} className="mt-8 sm:mt-12 md:mt-16">
          <div className="border-b border-white/10">
            <nav className="flex space-x-4 sm:space-x-8 overflow-x-auto">
              {["description", "specifications"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`py-3 sm:py-4 px-1 border-b-2 font-medium text-xs sm:text-sm whitespace-nowrap ${
                    activeTab === tab
                      ? "border-purple-500 text-white"
                      : "border-transparent text-gray-400 hover:text-white"
                  }`}
                >
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </nav>
          </div>

          <div className="py-6 sm:py-8">
            {activeTab === "description" && (
              <div className="prose prose-invert max-w-none">
                <p className="text-gray-400 text-base sm:text-lg leading-relaxed">
                  {product.description}
                </p>
              </div>
            )}
            {activeTab === "specifications" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
                {product.specifications &&
                  Object.entries(product.specifications).map(([key, val]) => (
                    <div
                      key={key}
                      className="flex flex-col sm:flex-row sm:justify-between py-2 sm:py-3 border-b border-white/10"
                    >
                      <span className="text-gray-400 text-sm sm:text-base mb-1 sm:mb-0">
                        {key}
                      </span>
                      <span className="text-white text-sm sm:text-base wrap-break-word">
                        {val}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:mt-20">
          <Footer />
        </div>
      </div>

      <style>{`
        @keyframes starMove { 0% { opacity: 0.2; } 50% { opacity: 0.8; } 100% { opacity: 0.2; } }
        .animate-star { animation: starMove infinite ease-in-out; }
      `}</style>
    </div>
  );
};

export default ProductDetailsContent;
