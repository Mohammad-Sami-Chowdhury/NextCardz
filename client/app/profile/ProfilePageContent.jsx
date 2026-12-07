"use client";

import React, { useState, useEffect, useRef } from "react";
import Navbar from "../../src/components/Navbar";
import Link from "next/link";
import { Edit, Home, LogOut, User, UserPen, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import Footer from "../../src/components/Footer";
import { useAuth } from "../../src/context/authContext";

function ProfileSkeleton() {
  const [stars, setStars] = useState([]);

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
        opacity: Math.random() * 0.8 + 0.2,
      });
    }
    // Random decorative stars are initialized after hydration to avoid SSR mismatches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStars(starArray);
  }, []);

  return (
    <div className="relative min-h-screen bg-black text-white overflow-hidden flex items-center justify-center">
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
      <div className="absolute top-20 -left-20 w-96 h-96 bg-purple-900/5 rounded-full blur-3xl animate-pulse"></div>
      <div className="absolute bottom-20 -right-20 w-96 h-96 bg-blue-900/5 rounded-full blur-3xl animate-pulse delay-1000"></div>
      <div className="relative z-10 container mx-auto px-4 py-8 w-full max-w-7xl">
        <div className="grid grid-cols-1 mt-20 gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
          <div className="lg:col-span-1 bg-gray-900/50 h-96 rounded-3xl animate-pulse"></div>
          <div className="lg:col-span-3 bg-gray-900/50 h-96 rounded-3xl animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}

export default function ProfilePageContent() {
  const backendUrl = "";
  const router = useRouter();
  const { logout } = useAuth();

  const [userData, setUserData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    bio: "",
    company: "",
    position: "",
    website: "",
    profilePicture: "",
    addresses: [],
  });
  const [addresses, setAddresses] = useState([]);
  const [profileImage, setProfileImage] = useState(null);
  const [profilePreview, setProfilePreview] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const fileInputRef = useRef(null);
  const [stars, setStars] = useState([]);
  const [loading, setLoading] = useState(true);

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
        opacity: Math.random() * 0.8 + 0.2,
      });
    }
    // Random decorative stars are initialized after hydration to avoid SSR mismatches.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setStars(starArray);
  }, []);



  useEffect(() => {
    const fetchUser = async () => {
      if (typeof window === "undefined") return;

      try {
        const res = await fetch(`${backendUrl}/api/auth/profile`, {
          credentials: "include",
        });
        if (!res.ok) throw new Error("Failed to fetch user");
        const data = await res.json();

        const user = data.user || data;

        setUserData(user);
        setAddresses(user.addresses || []);

        if (user.profilePicture) {
          const profilePicUrl = user.profilePicture.startsWith("http")
            ? user.profilePicture
            : `${backendUrl}/${user.profilePicture}`;
          setProfilePreview(profilePicUrl);
        } else {
          setProfilePreview("");
        }

        setLoading(false);
      } catch (err) {
        console.error(err);
        setLoading(false);
      }
    };
    fetchUser();
  }, [backendUrl]);

  useEffect(() => {
    const fetchOrders = async () => {
      if (typeof window === "undefined") return;
      if (activeTab !== "orders") return;

      setOrdersLoading(true);
      try {
        const res = await fetch(`${backendUrl}/api/orders`, {
          credentials: "include",
        });

        if (!res.ok) throw new Error("Failed to fetch orders");
        const data = await res.json();

        if (Array.isArray(data)) {
          setOrders(data);
        } else if (data && Array.isArray(data.orders)) {
          setOrders(data.orders);
        } else if (data && data.data && Array.isArray(data.data)) {
          setOrders(data.data);
        } else {
          setOrders([]);
        }
      } catch (err) {
        console.error("Error fetching orders:", err);
      } finally {
        setOrdersLoading(false);
      }
    };

    fetchOrders();
  }, [activeTab, backendUrl]);

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Unable to sign out. Please try again.");
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onloadend = () => setProfilePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setProfileImage(null);
    setProfilePreview(
      userData.profilePicture
        ? userData.profilePicture.startsWith("http")
          ? userData.profilePicture
          : `${backendUrl}/${userData.profilePicture}`
        : ""
    );
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const triggerFileInput = () => fileInputRef.current?.click();

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddressChange = (index, e) => {
    const { name, value } = e.target;
    const newAddresses = [...addresses];
    newAddresses[index][name] = value;
    setAddresses(newAddresses);
  };

  const setPrimaryAddress = (index) => {
    setAddresses(addresses.map((a, i) => ({ ...a, isPrimary: i === index })));
  };

  const addAddress = () => {
    setAddresses([
      ...addresses,
      {
        type: "Other",
        road: "",
        city: "",
        state: "",
        division: "",
        postalCode: "",
        country: "",
        isPrimary: false,
      },
    ]);
  };

  const removeAddress = (index) => {
    const newAddresses = addresses.filter((_, i) => i !== index);
    if (addresses[index]?.isPrimary && newAddresses.length > 0)
      newAddresses[0].isPrimary = true;
    setAddresses(newAddresses);
  };

  const handleSave = async () => {
    try {
      const formData = new FormData();

      // Append basic fields
      [
        "firstName",
        "lastName",
        "email",
        "phone",
        "bio",
        "company",
        "position",
        "website",
      ].forEach((key) => {
        formData.append(key, userData[key] || "");
      });

      formData.append("addresses", JSON.stringify(addresses));
      if (profileImage) formData.append("profileImage", profileImage);

      const res = await fetch(`${backendUrl}/api/auth/profile`, {
        method: "PUT",
        credentials: "include",
        body: formData,
      });

      if (!res.ok) throw new Error("Update failed");

      const data = await res.json();
      const updatedUser = data.user || data;

      setUserData(updatedUser);
      setAddresses(updatedUser.addresses || []);

      if (updatedUser.profilePicture) {
        const profilePicUrl = updatedUser.profilePicture.startsWith("http")
          ? updatedUser.profilePicture
          : `${backendUrl}/${updatedUser.profilePicture}`;
        setProfilePreview(profilePicUrl);
      }

      toast.success("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to update profile");
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    setAddresses(userData.addresses || []);
    if (userData.profilePicture) {
      const profilePicUrl = userData.profilePicture.startsWith("http")
        ? userData.profilePicture
        : `${backendUrl}/${userData.profilePicture}`;
      setProfilePreview(profilePicUrl);
    } else {
      setProfilePreview("");
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "delivered":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "confirmed":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "pending":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "shipped":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "cancelled":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  const renderOrders = () => {
    if (ordersLoading)
      return (
        <div className="text-center py-8">
          <p className="text-gray-400">Loading orders...</p>
        </div>
      );

    if (orders.length === 0) {
      return (
        <div className="text-center py-8">
          <ShoppingBag className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <p className="text-gray-400 text-lg">No orders found</p>
          <button
            onClick={() => router.push("/#card")}
            className="mt-4 px-6 py-3 bg-neutral-800 hover:bg-neutral-700 text-white rounded-xl border border-gray-700"
          >
            Start Shopping
          </button>
        </div>
      );
    }

    return (
      <div className="space-y-6">
        {orders.map((order) => (
          <div
            key={order._id || order.id}
            className="p-6 bg-black/40 rounded-2xl border border-gray-800"
          >
            <div className="lg:flex lg:justify-between lg:items-start mb-4">
              <h4 className="text-white font-semibold">
                Order #{order.orderId || order._id}
              </h4>
              <p className="text-gray-400 text-sm">
                Placed on {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="space-y-3">
              {(order.items || []).map((item, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center py-2 border-b border-gray-800 last:border-b-0"
                >
                  <div className="flex items-center gap-3">
                    {item.image && (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-12 h-12 rounded-lg object-cover"
                      />
                    )}
                    <p className="text-white font-medium">{item.name}</p>
                  </div>
                  <p className="text-white font-semibold">${item.price}</p>
                </div>
              ))}
            </div>
            <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-800">
              <div>
                <p className="text-gray-400 text-sm">Total Amount</p>
                <p className="text-white font-bold text-lg">
                  ${order.totalAmount}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-lg text-sm font-medium border ${getStatusColor(
                  order.status
                )}`}
              >
                {(order.status || "pending").charAt(0).toUpperCase() +
                  (order.status || "pending").slice(1)}
              </span>
            </div>
          </div>
        ))}
      </div>
    );
  };

  if (loading) return <ProfileSkeleton />;

  return (
    <div className="profile-page relative min-h-screen bg-black overflow-hidden">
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
      <div className="relative z-10 container mx-auto px-4 py-8">
        <div className="mx-auto max-w-7xl">
          <Navbar />
          <div className="mt-24 mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="mb-2 text-xs font-semibold uppercase tracking-[.2em] text-[#b7df83]">Your workspace</p><h1 className="text-3xl font-semibold tracking-[-.05em] text-white sm:text-4xl">Account overview</h1><p className="mt-2 text-sm text-neutral-500">Manage your personal details, saved addresses and orders.</p></div>
            <Link href="/security" className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-200 hover:bg-white/10 transition-colors">Account security</Link></div>
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[320px_minmax(0,1fr)] lg:mb-20">
            <div className="min-w-0">
              <div className="profile-panel bg-[#090909] rounded-[26px] border border-white/10 p-6">
                <div className="text-center mb-6">
                  <div className="relative inline-block group">
                    <div
                      className="w-32 h-32 rounded-2xl border-2 border-gray-800 bg-black/40 flex items-center justify-center overflow-hidden cursor-pointer mx-auto"
                      onClick={isEditing ? triggerFileInput : undefined}
                    >
                      {profilePreview ? (
                        <img
                          src={profilePreview}
                          alt="Profile"
                          className="w-full h-full object-cover rounded-2xl"
                        />
                      ) : (
                        <div className="text-center">
                          <div className="w-16 h-16 bg-neutral-800 rounded-full flex items-center justify-center mx-auto mb-2">
                            <span className="text-xl font-bold text-gray-300">
                              {userData.firstName?.[0]}
                            </span>
                          </div>
                          <span className="text-xs text-gray-500">
                            No image
                          </span>
                        </div>
                      )}
                      {isEditing && (
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl flex items-center justify-center">
                          <Edit className="w-6 h-6 text-white" />
                        </div>
                      )}
                    </div>
                    {isEditing && profilePreview && (
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="absolute -top-2 -right-2 w-6 h-6 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center transition-all"
                      >
                        <svg
                          className="w-3 h-3 text-white"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M6 18L18 6M6 6l12 12"
                          />
                        </svg>
                      </button>
                    )}
                  </div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />

                  <h2 className="text-2xl font-bold text-white mt-4">
                    {userData.firstName} {userData.lastName}
                  </h2>
                  <p className="text-gray-400">{userData.position}</p>
                  <p className="text-gray-500 text-sm mt-1">
                    Member since{" "}
                    {new Date(
                      userData.createdAt || Date.now()
                    ).toLocaleDateString()}
                  </p>
                </div>

                <nav className="space-y-2">
                  {[
                    {
                      id: "profile",
                      label: "Profile Information",
                      icon: <User />,
                    },
                    { id: "address", label: "Addresses", icon: <Home /> },
                    { id: "orders", label: "My Orders", icon: <ShoppingBag /> },
                  ].map((item) => (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex text-left px-4 py-3 rounded-xl transition-all ${
                        activeTab === item.id
                          ? "bg-gray-800 text-white border border-gray-700"
                          : "text-gray-400 hover:bg-gray-800/50"
                      }`}
                    >
                      <span className="mr-3">{item.icon}</span>
                      {item.label}
                    </button>
                  ))}
                </nav>

                <div className="mt-6 space-y-3">
                  {!isEditing ? (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="w-full py-3 bg-neutral-800 text-white rounded-xl flex items-center justify-center gap-2 border border-gray-700"
                    >
                      <UserPen /> Edit Profile
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <button
                        onClick={handleSave}
                        className="w-full py-3 bg-green-600 text-white rounded-xl"
                      >
                        Save Changes
                      </button>
                      <button
                        onClick={handleCancel}
                        className="w-full py-3 bg-gray-800 text-gray-300 rounded-xl border border-gray-700"
                      >
                        Cancel
                      </button>
                    </div>
                  )}
                  <button
                    onClick={handleLogout}
                    className="w-full py-3 bg-red-500 text-white rounded-xl flex items-center justify-center gap-2"
                  >
                    <LogOut /> Logout
                  </button>
                </div>
              </div>
            </div>
            <div className="min-w-0">
              {activeTab === "profile" && (
                <div className="profile-panel bg-[#090909] rounded-[26px] border border-white/10 p-7 sm:p-9">
                  <h3 className="text-2xl font-bold text-white mb-6">
                    Profile Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[
                      "firstName",
                      "lastName",
                      "email",
                      "phone",
                      "company",
                      "position",
                      "website",
                    ].map((field) => (
                      <div
                        key={field}
                        className={
                          ["company", "position", "website"].includes(field)
                            ? "md:col-span-2"
                            : ""
                        }
                      >
                        <label className="block mb-2 text-gray-300 font-medium capitalize">
                          {field}
                        </label>
                        <input
                          type={field === "email" ? "email" : "text"}
                          name={field}
                          value={userData[field] || ""}
                          onChange={handleInputChange}
                          disabled={!isEditing}
                          className="w-full p-4 rounded-2xl bg-black/40 text-white border border-gray-800 focus:border-gray-600 transition-all disabled:opacity-50"
                        />
                      </div>
                    ))}
                    <div className="md:col-span-2">
                      <label className="block mb-2 text-gray-300 font-medium">
                        Bio
                      </label>
                      <textarea
                        name="bio"
                        value={userData.bio || ""}
                        onChange={handleInputChange}
                        disabled={!isEditing}
                        rows="4"
                        className="w-full p-4 rounded-2xl bg-black/40 text-white border border-gray-800 focus:border-gray-600 transition-all disabled:opacity-50 resize-none"
                      />
                    </div>
                  </div>
                </div>
              )}
              {activeTab === "address" && (
                <div className="profile-panel bg-[#090909] rounded-[26px] border border-white/10 p-7 sm:p-9">
                  <div className="flex justify-between items-center mb-6">
                    <h3 className="text-2xl font-bold text-white">Addresses</h3>
                    {isEditing && (
                      <button
                        onClick={addAddress}
                        className="px-6 py-3 bg-gray-800 text-white rounded-xl border border-gray-700 flex items-center gap-2"
                      >
                        + Add Address
                      </button>
                    )}
                  </div>
                  <div className="space-y-6">
                    {addresses.map((address, idx) => (
                      <div
                        key={idx}
                        className="p-6 bg-black/40 rounded-2xl border border-gray-800 space-y-4"
                      >
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-gray-800 text-gray-300 rounded-lg text-sm">
                              {address.type}
                            </span>
                            {address.isPrimary && (
                              <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-sm border border-green-500/30">
                                Primary
                              </span>
                            )}
                          </div>
                          {isEditing && (
                            <div className="flex gap-2">
                              {!address.isPrimary && (
                                <button
                                  onClick={() => setPrimaryAddress(idx)}
                                  className="px-3 py-1 text-xs bg-blue-500/20 text-blue-400 rounded-lg border border-blue-500/30"
                                >
                                  Set Primary
                                </button>
                              )}
                              {addresses.length > 1 && (
                                <button
                                  onClick={() => removeAddress(idx)}
                                  className="px-3 py-1 text-xs bg-red-500/20 text-red-400 rounded-lg border border-red-500/30"
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {[
                            "type",
                            "road",
                            "city",
                            "state",
                            "division",
                            "postalCode",
                            "country",
                          ].map((field) => (
                            <div
                              key={field}
                              className={
                                field === "country" ? "md:col-span-2" : ""
                              }
                            >
                              <label className="block mb-2 text-gray-400 text-sm capitalize">
                                {field}
                              </label>
                              <input
                                type="text"
                                name={field}
                                value={address[field]}
                                onChange={(e) => handleAddressChange(idx, e)}
                                disabled={!isEditing}
                                className="w-full p-3 rounded-xl bg-black/30 text-white border border-gray-800 focus:border-gray-600 disabled:opacity-50"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {activeTab === "orders" && (
                <div className="bg-black/60 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/5 p-8">
                  <h3 className="text-2xl font-bold text-white mb-6">
                    My Orders
                  </h3>
                  {renderOrders()}
                </div>
              )}
            </div>
          </div>
        </div>
        <Footer />
      </div>
      <style>{`.animate-star { animation: starMove 3s infinite ease-in-out; } @keyframes starMove { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.8; } }`}</style>
    </div>
  );
}
