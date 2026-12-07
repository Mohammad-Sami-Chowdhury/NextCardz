"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { gsap } from "gsap";
import toast from "react-hot-toast";
import Navbar from "../../src/components/Navbar";
import Footer from "../../src/components/Footer";

const CheckoutPage = () => {
  const backendUrl = "";
  const router = useRouter();
  const searchParams = useSearchParams();
  const productId = searchParams.get("productId");
  const [product, setProduct] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [uploadedDesign, setUploadedDesign] = useState(null);

  // ১. অ্যাড্রেস ফিল্ডগুলো formData স্টেটে নিয়ে আসা হয়েছে
  const [formData, setFormData] = useState({
    road: "",
    city: "",
    postalCode: "",
    saveInfo: false,
  });

  const [stars, setStars] = useState([]);
  const pageRef = useRef(null);
  const successRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    const loadCheckoutUser = async () => {
      try {
        const response = await fetch("/api/auth/profile", {
          credentials: "include",
          cache: "no-store",
        });

        if (!response.ok) {
          router.push("/signin");
          return;
        }

        const result = await response.json();
        const profile = result.user || result;

        if (cancelled) return;

        setUserData(profile);

        if (profile.addresses?.[0]) {
          const address = profile.addresses[0];
          setFormData((previous) => ({
            ...previous,
            road: address.road || "",
            city: address.city || "",
            postalCode: address.postalCode || "",
          }));
        }
      } catch (error) {
        console.error("Checkout profile lookup failed:", error);
        if (!cancelled) router.push("/signin");
      }
    };

    loadCheckoutUser();

    if (productId) {
      fetch(`${backendUrl}/api/products/${productId}`)
        .then((response) => {
          if (!response.ok) throw new Error("Product not found");
          return response.json();
        })
        .then((data) => {
          if (!cancelled) setProduct(data);
        })
        .catch((error) => {
          console.error(error);
          if (!cancelled) toast.error("Failed to load product");
        });
    } else {
      router.push("/404");
    }

    return () => {
      cancelled = true;
    };
  }, [productId, backendUrl, router]);

  // ৩. ইনপুট হ্যান্ডলার ফাংশন
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const designRequiredProducts = [
    "68e240b981e983135a899fcc",
    "68e240b981e983135a899fcd",
  ];

  const showDesignUpload =
    product && designRequiredProducts.includes(product._id);

  const cartItems = product
    ? [
        {
          id: product._id,
          name: product.name,
          price: product.price,
          image: product.images?.[0],
          category: product.category,
        },
      ]
    : [];

  useEffect(() => {
    const starArray = [];
    for (let i = 0; i < 120; i++) {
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

    if (pageRef.current) {
      gsap.fromTo(
        pageRef.current,
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
      );
    }
  }, []);

  useEffect(() => {
    if (orderSuccess && successRef.current) {
      gsap.fromTo(
        successRef.current,
        { scale: 0.8, opacity: 0 },
        { scale: 1, opacity: 1, duration: 0.6, ease: "back.out(1.7)" },
      );
    }
  }, [orderSuccess]);

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size must be less than 10MB");
      return;
    }
    setUploading(true);
    const uploadFormData = new FormData();
    uploadFormData.append("design", file);
    try {
      const response = await fetch(`${backendUrl}/api/orders/upload`, {
        method: "POST",
        credentials: "include",
        body: uploadFormData,
      });
      const result = await response.json();
      if (result.success) {
        setUploadedDesign(result.design);
        toast.success("Design uploaded successfully!");
      } else {
        toast.error(result.message || "Upload failed");
      }
    } catch (error) {
      toast.error("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveDesign = () => {
    setUploadedDesign(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleStepChange = (step) => setActiveStep(step);

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!formData.road || !formData.city || !formData.postalCode) {
      toast.error("Please fill in all shipping details");
      return;
    }
    setLoading(true);
    try {
      const orderData = {
        items: cartItems,
        totalAmount: product.price,
        shippingAddress: {
          road: formData.road,
          city: formData.city,
          postalCode: formData.postalCode,
          state: userData?.addresses?.[0]?.state || "",
          country: userData?.addresses?.[0]?.country || "Bangladesh",
        },
        paymentMethod: "Cash on Delivery",
        design: uploadedDesign,
      };

      const response = await fetch(`${backendUrl}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(orderData),
      });

      const result = await response.json();
      if (result.success) {
        setOrderSuccess(true);
        toast.success("Order Placed Successfully!");
      } else {
        toast.error(result.message || "Order failed");
      }
    } catch (error) {
      toast.error("Order failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const DesignUploadSection = () => {
    if (!showDesignUpload) return null;
    return (
      <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6 mt-6">
        <h3 className="text-lg font-bold text-white mb-4">
          Upload Your Design
        </h3>
        {!uploadedDesign ? (
          <div className="border-2 border-dashed border-gray-600 rounded-xl p-8 text-center hover:border-purple-500 transition-colors duration-300">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".jpg,.jpeg,.png,.pdf,.svg,.ai,.eps,.psd"
              className="hidden"
              id="design-upload"
            />
            <label htmlFor="design-upload" className="cursor-pointer block">
              <div className="w-12 h-12 mx-auto mb-4 bg-purple-500/20 rounded-full flex items-center justify-center border border-purple-500/30">
                <svg
                  className="w-6 h-6 text-purple-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                  />
                </svg>
              </div>
              <p className="text-white font-semibold mb-2">
                Upload Design File
              </p>
              <p className="text-gray-400 text-sm mb-2">
                Supported formats: JPG, PNG, PDF, SVG, AI, EPS, PSD
              </p>
              <p className="text-gray-500 text-xs">Max file size: 10MB</p>
            </label>
            {uploading && (
              <div className="mt-4 flex items-center justify-center space-x-2">
                <div className="w-4 h-4 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-purple-400 text-sm">Uploading...</span>
              </div>
            )}
          </div>
        ) : (
          <div className="border border-green-500/30 rounded-xl p-4 bg-green-500/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-green-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-white font-semibold text-sm">
                    {uploadedDesign.originalName}
                  </p>
                  <p className="text-green-400 text-xs">
                    Successfully uploaded
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleRemoveDesign}
                className="text-red-400 hover:text-red-300 transition-colors"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  if (!product && !loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Loading...
      </div>
    );
  }

  if (orderSuccess) {
    return (
      <div className="relative min-h-screen bg-black overflow-hidden">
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
            />
          ))}
        </div>
        <div
          ref={successRef}
          className="relative z-10 min-h-screen flex items-center justify-center px-4"
        >
          <div className="max-w-md w-full text-center">
            <div className="mb-8">
              <div className="w-24 h-24 mx-auto bg-green-500/20 rounded-full flex items-center justify-center border border-green-500/30">
                <svg
                  className="w-12 h-12 text-green-400"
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
              </div>
            </div>
            <div className="mb-8">
              <h1 className="text-3xl font-bold text-white mb-4">
                Order Confirmed!
              </h1>
              <p className="text-gray-400">
                Thank you for your purchase. Your order will be shipped soon.
              </p>
            </div>
            <div className="mb-8">
              <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6 space-y-3">
                <div className="flex justify-between text-gray-300">
                  <span>Order Number:</span>
                  <span className="text-white font-mono">
                    #{Math.random().toString(36).substr(2, 9).toUpperCase()}
                  </span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Total Amount:</span>
                  <span className="text-white font-bold">
                    BDT {product?.price}
                  </span>
                </div>
                <div className="flex justify-between text-gray-300">
                  <span>Delivery:</span>
                  <span className="text-green-400">3-5 days</span>
                </div>
              </div>
            </div>
            <div className="space-y-3">
              <button
                onClick={() => router.push("/")}
                className="w-full py-3 bg-gray-800 hover:bg-gray-700 text-white rounded-xl font-semibold transition-all duration-300"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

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
          />
        ))}
      </div>
      <div ref={pageRef} className="relative z-10 container mx-auto px-4 py-20">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Checkout</h1>
          <p className="text-gray-500">Complete your purchase</p>
        </div>
        <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-black/40 backdrop-blur-xl flex justify-center rounded-2xl border border-white/10 p-6">
              <div>
                <div className="flex items-center mb-4">
                  {[1, 2].map((step) => (
                    <div key={step} className="flex items-center">
                      <div
                        className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${activeStep >= step ? "bg-purple-600 border-purple-500 text-white" : "border-gray-600 text-gray-400"}`}
                      >
                        {step}
                      </div>
                      {step < 2 && (
                        <div
                          className={`w-12 h-1 mx-3 ${activeStep > step ? "bg-purple-500" : "bg-gray-600"}`}
                        />
                      )}
                    </div>
                  ))}
                </div>
                <div className="flex gap-x-10 text-sm text-gray-400">
                  <span>Shipping</span>
                  <span>Confirmation</span>
                </div>
              </div>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-6">
              {activeStep === 1 && (
                <>
                  <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
                    <h3 className="text-lg font-bold text-white mb-4">
                      Your Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-gray-300 mb-2 text-sm">
                          Email
                        </label>
                        <input
                          type="email"
                          disabled
                          value={userData?.email || ""}
                          className="w-full p-3 rounded-xl bg-black/40 text-gray-400 border border-gray-800"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 mb-2 text-sm">
                          Phone
                        </label>
                        <input
                          type="text"
                          disabled
                          value={userData?.phone || ""}
                          className="w-full p-3 rounded-xl bg-black/40 text-gray-400 border border-gray-800"
                        />
                      </div>
                    </div>

                    <h3 className="text-lg font-bold text-white mb-4">
                      Shipping Address
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* ৪. এই ইনপুটগুলো এখন এডিট করা যাবে */}
                      <div className="md:col-span-2">
                        <label className="block text-gray-300 mb-2 text-sm">
                          Address
                        </label>
                        <input
                          type="text"
                          name="road"
                          placeholder="House, Road, Area..."
                          value={formData.road}
                          onChange={handleInputChange}
                          className="w-full p-3 rounded-xl bg-black/20 text-white border border-gray-800 focus:border-purple-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 mb-2 text-sm">
                          City
                        </label>
                        <input
                          type="text"
                          name="city"
                          placeholder="Your City"
                          value={formData.city}
                          onChange={handleInputChange}
                          className="w-full p-3 rounded-xl bg-black/20 text-white border border-gray-800 focus:border-purple-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-300 mb-2 text-sm">
                          Postal Code
                        </label>
                        <input
                          type="text"
                          name="postalCode"
                          placeholder="Zip Code"
                          value={formData.postalCode}
                          onChange={handleInputChange}
                          className="w-full p-3 rounded-xl bg-black/20 text-white border border-gray-800 focus:border-purple-500 outline-none"
                        />
                      </div>
                    </div>
                  </div>
                  <DesignUploadSection />
                </>
              )}

              {activeStep === 2 && (
                <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
                  <h3 className="text-lg font-bold text-white mb-4">
                    Payment Method
                  </h3>
                  <div className="text-center py-8">
                    <div className="w-16 h-16 mx-auto mb-4 bg-blue-500/20 rounded-full flex items-center justify-center border border-blue-500/30">
                      <svg
                        className="w-8 h-8 text-blue-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                        />
                      </svg>
                    </div>
                    <h4 className="text-xl font-bold text-white mb-2">
                      Cash on Delivery
                    </h4>
                    <p className="text-gray-400">
                      Pay when you receive your order
                    </p>
                  </div>
                </div>
              )}

              <div className="flex justify-between">
                {activeStep > 1 ? (
                  <button
                    type="button"
                    onClick={() => handleStepChange(activeStep - 1)}
                    className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-semibold transition-all"
                  >
                    Back
                  </button>
                ) : (
                  <Link
                    href="/"
                    className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 rounded-xl font-semibold"
                  >
                    Cancel
                  </Link>
                )}
                {activeStep < 2 ? (
                  <button
                    type="button"
                    onClick={() => handleStepChange(activeStep + 1)}
                    className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-semibold transition-all"
                  >
                    Continue
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 text-white rounded-xl font-semibold transition-all flex items-center space-x-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Processing...</span>
                      </>
                    ) : (
                      <span>Place Order</span>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="space-y-6">
            <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-6">
              <h3 className="text-lg font-bold text-white mb-4">
                Order Summary
              </h3>
              {cartItems.map((item) => (
                <div key={item.id} className="flex items-center space-x-3 mb-4">
                  {item.image && (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="text-white font-semibold text-sm">
                      {item.name}
                    </h4>
                    <p className="text-gray-400 text-xs">{item.category}</p>
                  </div>
                  <div className="text-white font-semibold">
                    BDT {item.price}
                  </div>
                </div>
              ))}
              <div className="space-y-2 border-t border-white/10 pt-4">
                <div className="flex justify-between text-gray-300 text-sm">
                  <span>Subtotal</span>
                  <span>BDT {product?.price}</span>
                </div>
                <div className="flex justify-between text-gray-300 text-sm">
                  <span>Shipping</span>
                  <span className="text-green-400">Free</span>
                </div>
                <div className="flex justify-between text-white font-bold border-t border-white/10 pt-3">
                  <span>Total</span>
                  <span>BDT {product?.price}</span>
                </div>
              </div>
            </div>
            <div className="bg-black/40 backdrop-blur-xl rounded-2xl border border-white/10 p-4 text-center">
              <div className="text-green-400 flex justify-center mb-2">
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                  />
                </svg>
              </div>
              <p className="text-gray-400 text-xs">
                Secure checkout. Your information is protected.
              </p>
            </div>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes starMove {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.3; }
          50% { transform: translateY(-10px) scale(1.1); opacity: 0.7; }
        }
        .animate-star { animation: starMove infinite ease-in-out; }
      `}</style>
      <Footer />
    </div>
  );
};

export default function CheckoutPageWrapper() {
  return (
    <React.Suspense
      fallback={
        <div className="min-h-screen bg-black text-white flex justify-center items-center">
          Loading...
        </div>
      }
    >
      <CheckoutPage />
    </React.Suspense>
  );
}
