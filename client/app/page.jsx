import React from "react";
import Hero from "../src/components/Hero";
import Company from "..//src/components/Company";
import Features from "../src/components/Features";
import Pricing from "../src/components/Pricing";
import Savings from "../src/components/Savings";
import Question from "../src/components/Question";
import Footer from "../src/components/Footer";
import Navbar from "../src/components/Navbar";

export default function Home() {
  return (
    <div className="bg-black min-h-screen relative overflow-hidden">
      <Navbar/>
      <div id="hero">
        <Hero />
      </div>
      <div id="company">
        <Company />
      </div>
      <div id="features">
        <Features />
      </div>
      <div id="pricing">
        <Pricing />
      </div>
      <div id="savings">
        <Savings />
      </div>
      <div id="question">
        <Question />
      </div>
      <div id="footer">
        <Footer />
      </div>
    </div>
  );
}