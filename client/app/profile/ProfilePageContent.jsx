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


  return (
    <div className="relative min-h-screen bg-black text-white overflow-hidden flex items-center justify-center">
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
  const [loading, setLoading] = useState(true);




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

  const fullName = [userData.firstName, userData.lastName].filter(Boolean).join(" ") || "Your name";
  const initials = [userData.firstName?.[0], userData.lastName?.[0]].filter(Boolean).join("").toUpperCase() || "U";
  const memberSince = new Date(userData.createdAt || Date.now()).toLocaleDateString(undefined, { month: "short", year: "numeric" });
  const tabs = [
    { id: "profile", label: "Personal information", icon: <User className="h-4 w-4" /> },
    { id: "address", label: "Saved addresses", icon: <Home className="h-4 w-4" /> },
    { id: "orders", label: "Order history", icon: <ShoppingBag className="h-4 w-4" /> },
  ];

  return (
    <main className="profile-page min-h-screen bg-black text-white">
      <div className="mx-auto min-h-screen w-full max-w-[1440px] px-4 pb-10 pt-4 sm:px-6 lg:px-10">
        <Navbar />
        <header className="mb-8 mt-24 flex flex-col gap-5 border-b border-white/10 pb-7 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-[#b6e36a]"><span className="h-1.5 w-1.5 rounded-full bg-[#b6e36a]" /> Account center</div>
            <h1 className="text-3xl font-semibold tracking-[-.055em] text-white sm:text-4xl">Your account</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-400">Keep your details up to date and manage your activity in one place.</p>
          </div>
          <Link href="/security" className="inline-flex h-11 items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/[.04] px-4 text-sm font-medium text-neutral-200 transition hover:border-white/25 hover:bg-white/[.08] md:self-auto">Account security <span aria-hidden="true">↗</span></Link>
        </header>

        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[280px_minmax(0,1fr)] xl:gap-8">
          <aside className="overflow-hidden rounded-2xl border border-white/10 bg-[#080808]">
            <div className="p-5 sm:p-6">
              <div className="flex items-center gap-4 lg:flex-col lg:items-start">
                <button type="button" onClick={isEditing ? triggerFileInput : undefined} aria-label={isEditing ? "Change profile photo" : "Profile photo"} className={"group relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#151515] " + (isEditing ? "cursor-pointer" : "cursor-default")}>
                  {profilePreview ? <img src={profilePreview} alt="Profile" className="h-full w-full object-cover" /> : <span className="flex h-full w-full items-center justify-center text-2xl font-semibold tracking-tight text-[#b6e36a]">{initials}</span>}
                  {isEditing && <span className="absolute inset-0 flex items-center justify-center bg-black/65 text-white opacity-0 transition group-hover:opacity-100"><Edit className="h-5 w-5" /></span>}
                </button>
                <input type="file" ref={fileInputRef} onChange={handleImageUpload} accept="image/*" className="hidden" />
                <div className="min-w-0"><h2 className="truncate text-lg font-semibold tracking-tight text-white">{fullName}</h2><p className="mt-1 truncate text-sm text-neutral-400">{userData.email || "Add your email address"}</p><p className="mt-2 text-xs text-neutral-500">{userData.position || "Member"} · Since {memberSince}</p></div>
              </div>
              {isEditing && <div className="mt-4 flex flex-wrap gap-2"><button type="button" onClick={triggerFileInput} className="rounded-lg border border-white/15 px-3 py-2 text-xs font-medium text-neutral-200 transition hover:bg-white/[.06]">Change photo</button>{profilePreview && <button type="button" onClick={handleRemoveImage} className="rounded-lg border border-red-500/25 px-3 py-2 text-xs font-medium text-red-300 transition hover:bg-red-500/10">Remove photo</button>}</div>}
            </div>
            <div className="border-y border-white/10 px-3 py-3">
              <p className="px-3 pb-2 pt-1 text-[10px] font-semibold uppercase tracking-[.18em] text-neutral-600">Workspace</p>
              <nav className="space-y-1" aria-label="Account sections">
                {tabs.map((item) => <button key={item.id} type="button" onClick={() => setActiveTab(item.id)} aria-current={activeTab === item.id ? "page" : undefined} className={"flex min-h-11 w-full items-center gap-3 rounded-xl border px-3 text-left text-sm transition " + (activeTab === item.id ? "border-[#b6e36a]/20 bg-[#b6e36a]/[.09] text-[#d5f2a9]" : "border-transparent text-neutral-400 hover:bg-white/[.045] hover:text-white")}><span className={activeTab === item.id ? "text-[#b6e36a]" : "text-neutral-500"}>{item.icon}</span><span className="flex-1">{item.label}</span>{activeTab === item.id && <span className="h-1.5 w-1.5 rounded-full bg-[#b6e36a]" />}</button>)}
              </nav>
            </div>
            <div className="space-y-2 p-3">
              {!isEditing ? <button type="button" onClick={() => setIsEditing(true)} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#b6e36a] px-4 text-sm font-semibold text-[#10150b] transition hover:bg-[#c8ed8e]"><UserPen className="h-4 w-4" /> Edit profile</button> : <><button type="button" onClick={handleSave} className="h-11 w-full rounded-xl bg-[#b6e36a] px-4 text-sm font-semibold text-[#10150b] transition hover:bg-[#c8ed8e]">Save changes</button><button type="button" onClick={handleCancel} className="h-10 w-full rounded-xl border border-white/15 px-4 text-sm font-medium text-neutral-300 transition hover:bg-white/[.06]">Cancel editing</button></>}
              <button type="button" onClick={handleLogout} className="flex h-10 w-full items-center justify-center gap-2 rounded-xl px-4 text-sm font-medium text-neutral-500 transition hover:bg-red-500/[.08] hover:text-red-300"><LogOut className="h-4 w-4" /> Sign out</button>
            </div>
          </aside>

          <section className="min-w-0">
            <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-[#080808] p-4"><p className="text-xs text-neutral-500">Account status</p><p className="mt-2 flex items-center gap-2 text-sm font-medium text-neutral-100"><span className="h-2 w-2 rounded-full bg-[#b6e36a]" /> Active account</p></div>
              <div className="rounded-2xl border border-white/10 bg-[#080808] p-4"><p className="text-xs text-neutral-500">Saved addresses</p><p className="mt-2 text-xl font-semibold tracking-tight text-white">{addresses.length.toString().padStart(2, "0")}</p></div>
              <div className="rounded-2xl border border-white/10 bg-[#080808] p-4"><p className="text-xs text-neutral-500">Orders placed</p><p className="mt-2 text-xl font-semibold tracking-tight text-white">{orders.length.toString().padStart(2, "0")}</p></div>
            </div>

            {activeTab === "profile" && <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080808]">
              <div className="flex flex-col gap-3 border-b border-white/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7"><div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#b6e36a]">Personal details</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-white">Profile information</h3><p className="mt-1 text-sm text-neutral-500">Your name and contact information.</p></div><span className={"w-fit rounded-full border px-3 py-1 text-[11px] font-medium " + (isEditing ? "border-[#b6e36a]/25 bg-[#b6e36a]/10 text-[#c8ed8e]" : "border-white/10 bg-white/[.04] text-neutral-400")}>{isEditing ? "Editing enabled" : "Read only"}</span></div>
              <div className="grid grid-cols-1 gap-x-5 gap-y-5 p-5 sm:grid-cols-2 sm:p-7">
                {[
                  ["firstName", "First name"], ["lastName", "Last name"], ["email", "Email address"], ["phone", "Phone number"], ["company", "Company"], ["position", "Job title"], ["website", "Website"],
                ].map(([field, label]) => <div key={field} className={["company", "position", "website"].includes(field) ? "sm:col-span-2" : ""}><label htmlFor={"profile-" + field} className="mb-2 block text-xs font-medium text-neutral-400">{label}</label><input id={"profile-" + field} type={field === "email" ? "email" : "text"} name={field} value={userData[field] || ""} onChange={handleInputChange} disabled={!isEditing} placeholder={"Enter " + label.toLowerCase()} className="h-11 w-full rounded-xl border border-white/10 bg-[#030303] px-3.5 text-sm text-white outline-none transition placeholder:text-neutral-700 focus:border-[#b6e36a]/60 focus:ring-2 focus:ring-[#b6e36a]/10 disabled:cursor-not-allowed disabled:text-neutral-500" /></div>)}
                <div className="sm:col-span-2"><label htmlFor="profile-bio" className="mb-2 block text-xs font-medium text-neutral-400">About you</label><textarea id="profile-bio" name="bio" value={userData.bio || ""} onChange={handleInputChange} disabled={!isEditing} rows={4} placeholder="Write a short introduction..." className="w-full resize-y rounded-xl border border-white/10 bg-[#030303] px-3.5 py-3 text-sm leading-6 text-white outline-none transition placeholder:text-neutral-700 focus:border-[#b6e36a]/60 focus:ring-2 focus:ring-[#b6e36a]/10 disabled:cursor-not-allowed disabled:text-neutral-500" /></div>
              </div>
            </div>}

            {activeTab === "address" && <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080808]">
              <div className="flex flex-col gap-3 border-b border-white/10 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-7"><div><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#b6e36a]">Delivery details</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-white">Saved addresses</h3><p className="mt-1 text-sm text-neutral-500">Manage where your orders should be delivered.</p></div>{isEditing && <button type="button" onClick={addAddress} className="inline-flex h-10 items-center justify-center rounded-xl border border-white/15 px-4 text-sm font-medium text-neutral-200 transition hover:bg-white/[.06]">+ Add address</button>}</div>
              <div className="space-y-4 p-5 sm:p-7">
                {addresses.length === 0 && <div className="rounded-xl border border-dashed border-white/15 px-5 py-12 text-center"><Home className="mx-auto h-7 w-7 text-neutral-600" /><p className="mt-3 text-sm font-medium text-neutral-300">No saved addresses yet</p><p className="mt-1 text-xs text-neutral-600">Add an address when editing your profile.</p></div>}
                {addresses.map((address, idx) => <article key={idx} className="rounded-xl border border-white/10 bg-[#030303] p-4 sm:p-5"><div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div className="flex items-center gap-2"><span className="rounded-lg bg-white/[.07] px-3 py-1.5 text-xs font-medium text-neutral-300">{address.type || "Address"}</span>{address.isPrimary && <span className="rounded-lg border border-[#b6e36a]/20 bg-[#b6e36a]/[.08] px-3 py-1.5 text-xs font-medium text-[#c8ed8e]">Primary</span>}</div>{isEditing && <div className="flex gap-2">{!address.isPrimary && <button type="button" onClick={() => setPrimaryAddress(idx)} className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-neutral-300 hover:bg-white/[.06]">Make primary</button>}{addresses.length > 1 && <button type="button" onClick={() => removeAddress(idx)} className="rounded-lg border border-red-500/20 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/10">Remove</button>}</div>}</div><div className="grid grid-cols-1 gap-4 sm:grid-cols-2">{["type", "road", "city", "state", "division", "postalCode", "country"].map((field) => <div key={field} className={field === "country" ? "sm:col-span-2" : ""}><label className="mb-1.5 block text-xs capitalize text-neutral-500">{field === "postalCode" ? "Postal code" : field}</label><input type="text" name={field} value={address[field] || ""} onChange={(e) => handleAddressChange(idx, e)} disabled={!isEditing} className="h-10 w-full rounded-lg border border-white/10 bg-[#080808] px-3 text-sm text-white outline-none focus:border-[#b6e36a]/60 disabled:text-neutral-500" /></div>)}</div></article>)}
              </div>
            </div>}

            {activeTab === "orders" && <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#080808]"><div className="border-b border-white/10 px-5 py-5 sm:px-7"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#b6e36a]">Your activity</p><h3 className="mt-1 text-xl font-semibold tracking-tight text-white">Order history</h3><p className="mt-1 text-sm text-neutral-500">Review your recent purchases and delivery status.</p></div><div className="p-5 sm:p-7">{renderOrders()}</div></div>}
          </section>
        </div>
        <Footer />
      </div>
    </main>
  );
}
