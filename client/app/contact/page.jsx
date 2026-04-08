"use client";

import React, { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { Mail, Phone, MapPin, Clock } from "lucide-react";
import Navbar from "../../src/components/Navbar";
import toast from "react-hot-toast";
import Footer from "../../src/components/Footer";

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const pageRef = useRef(null);
  const formRef = useRef(null);
  const cardsRef = useRef([]);
  const titleRef = useRef(null);
  const [stars, setStars] = useState([]);

  const contactInfo = [
    {
      icon: <Mail className="w-6 h-6" />,
      title: "Email Us",
      details: "contact@nextcardz.com",
      description: "Send us an email anytime",
      color: "text-white bg-gray-800",
    },
    {
      icon: <Phone className="w-6 h-6" />,
      title: "Call Us",
      details: "+880 1886 245 755",
      description: "Fri to Wed 10am to 8pm",
      color: "text-white bg-gray-800",
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: "Visit Us",
      details: "13A/6A Babor Road",
      description: "Mohammadpur, Dhaka-1207",
      color: "text-white bg-gray-800",
    },
    {
      icon: <Clock className="w-6 h-6" />,
      title: "Working Hours",
      details: "Friday - Wednesday",
      description: "10:00 AM - 8:00 PM (Closed on Thursday)",
      color: "text-white bg-gray-800",
    },
  ];

  useEffect(() => {
    const starArray = [];
    for (let i = 0; i < 150; i++) {
      const size = Math.random() * 2 + 1;
      starArray.push({
        id: i,
        top: Math.random() * 100 + "%",
        left: Math.random() * 100 + "%",
        size: size + "px",
        duration: Math.random() * 8 + 5 + "s",
        delay: Math.random() * 5 + "s",
        opacity: Math.random() * 0.6 + 0.2,
      });
    }
    setStars(starArray);

    const tl = gsap.timeline();
    if (titleRef.current) {
      tl.fromTo(
        titleRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
      )
        .fromTo(
          cardsRef.current,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.15,
            ease: "back.out(1.7)",
          },
          "-=0.5"
        )
        .fromTo(
          formRef.current,
          { x: 50, opacity: 0 },
          { x: 0, opacity: 1, duration: 1, ease: "power2.out" },
          "-=0.3"
        );
    }

    cardsRef.current.forEach((card, index) => {
      if (card) {
        gsap.to(card, {
          y: -10,
          duration: 2,
          repeat: -1,
          yoyo: true,
          delay: index * 0.2,
          ease: "sine.inOut",
        });
      }
    });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email is invalid";
    if (!formData.subject.trim()) newErrors.subject = "Subject is required";
    if (!formData.message.trim()) newErrors.message = "Message is required";
    else if (formData.message.length < 10)
      newErrors.message = "Message must be at least 10 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fix the errors in the form");
      return;
    }
    setLoading(true);
    try {
      const API_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
      const response = await fetch(`${API_URL}/api/contact/sendmessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!response.ok) throw new Error("Failed to send message");

      toast.success("Message sent successfully!");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error("Failed to send message.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-black overflow-hidden">
      <Navbar />
      <div className="absolute inset-0">
        {stars.map((star) => (
          <div
            key={star.id}
            className="absolute bg-white rounded-full animate-star"
            style={{
              top: star.top,
              left: star.left,
              width: star.size,
              height: star.size,
              animationDuration: star.duration,
              animationDelay: star.delay,
              opacity: star.opacity,
            }}
          ></div>
        ))}
      </div>
      <div
        ref={pageRef}
        className="relative z-10 container mx-auto px-4 py-8 mt-20"
      >
        <div className="text-center mb-12 sm:mb-16">
          <h1
            ref={titleRef}
            className="text-4xl font-chirka sm:text-5xl lg:text-6xl font-bold bg-linear-to-r from-white to-gray-400 bg-clip-text text-transparent mb-4"
          >
            Get In Touch
          </h1>
          <p className="text-gray-400 font-outfit text-lg sm:text-xl max-w-2xl mx-auto leading-relaxed">
            Have questions? We'd love to hear from you.
          </p>
        </div>

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1 space-y-6">
            {contactInfo.map((item, index) => (
              <div
                key={index}
                ref={(el) => (cardsRef.current[index] = el)}
                className="group bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6 hover:border-white/20 transition-all duration-500 cursor-pointer"
              >
                <div
                  className={`inline-flex p-3 rounded-xl bg-gradient-to-r ${item.color} mb-4 group-hover:scale-110 transition-transform duration-300`}
                >
                  {item.icon}
                </div>
                <h3 className="text-white font-bold text-lg mb-2">
                  {item.title}
                </h3>
                <p className="text-white font-semibold mb-1">{item.details}</p>
                <p className="text-gray-400 text-sm">{item.description}</p>
              </div>
            ))}
          </div>

          <div className="lg:col-span-2">
            <div
              ref={formRef}
              className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6 sm:p-8"
            >
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="text-gray-300">Your Name</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    className="w-full p-4 rounded-xl bg-black/40 text-white border border-gray-800"
                  />
                </div>
                <div>
                  <label className="text-gray-300">Email</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full p-4 rounded-xl bg-black/40 text-white border border-gray-800"
                  />
                </div>
                <div>
                  <label className="text-gray-300">Subject</label>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="w-full p-4 rounded-xl bg-black/40 text-white border border-gray-800"
                  />
                </div>
                <div>
                  <label className="text-gray-300">Message</label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows="6"
                    className="w-full p-4 rounded-xl bg-black/40 text-white border border-gray-800"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-4 bg-gray-800 text-white rounded-xl font-bold"
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
      <style>{`.animate-star { animation: starMove infinite ease-in-out; } @keyframes starMove { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.8; } }`}</style>
      <Footer />
    </div>
  );
};
export default ContactPage;
