"use client";

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { gsap } from 'gsap';
import { Home, ArrowLeft } from 'lucide-react';
import Navbar from '../src/components/Navbar';
import Footer from '../src/components/Footer';

const NotFoundPage = () => {
  const router = useRouter();
  const containerRef = useRef(null);
  const textRef = useRef(null);
  const numberRef = useRef(null);
  const buttonRef = useRef(null);
  const starsRef = useRef([]);
  const [stars, setStars] = React.useState([]);

  useEffect(() => {
    // Stars creation...
    const starArray = [];
    for (let i = 0; i < 150; i++) starArray.push({id: i, top: Math.random()*100+"%", left: Math.random()*100+"%", size: Math.random()*3+1+"px", duration: Math.random()*10+5+"s", delay: Math.random()*8+"s", opacity: Math.random()*0.8+0.2});
    setStars(starArray);
    
    // Animation...
    gsap.to(containerRef.current, { y: -20, duration: 3, repeat: -1, yoyo: true, ease: "sine.inOut" });
    // ... rest of GSAP
  }, []);

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-900 via-black to-purple-900 overflow-hidden">
      <Navbar/>
      <div className="absolute inset-0 overflow-hidden">
        {stars.map((star, index) => (
          <div key={star.id} ref={el => starsRef.current[index] = el} className="absolute bg-white rounded-full animate-pulse" style={{top: star.top, left: star.left, width: star.size, height: star.size, animationDuration: star.duration, animationDelay: star.delay, opacity: star.opacity}} />
        ))}
      </div>

      <div ref={containerRef} className="relative mt-20 z-10 min-h-screen flex items-center justify-center px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          <div ref={numberRef} className="mb-8 sm:mb-12">
            <h1 className="text-8xl sm:text-9xl lg:text-[12rem] font-bold bg-gradient-to-r from-purple-400 via-pink-500 to-red-500 bg-clip-text text-transparent leading-none">404</h1>
          </div>
          <div ref={textRef} className="mb-8 sm:mb-12">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4 sm:mb-6">Oops! Page Not Found</h2>
          </div>
          <div ref={buttonRef} className="flex flex-col sm:flex-row gap-4 sm:gap-6 justify-center items-center mb-8 sm:mb-12">
            <button onClick={() => router.back()} className="group flex items-center justify-center gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/20 rounded-2xl text-white font-semibold">
              <ArrowLeft className="w-5 h-5" /> Go Back
            </button>
            <Link href="/" className="group flex items-center justify-center gap-3 px-6 sm:px-8 py-3 sm:py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-2xl font-semibold">
              <Home className="w-5 h-5" /> Home Page
            </Link>
          </div>
        </div>
      </div>
      <Footer/>
    </div>
  );
};
export default NotFoundPage;