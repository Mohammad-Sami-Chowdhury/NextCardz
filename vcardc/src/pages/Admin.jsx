import React, { useState, useEffect } from "react";
import {
  Plus, Edit, Trash2, Eye, CreditCard, TrendingUp, Activity,
  Search, Filter, X, Loader, CheckCircle, AlertCircle, LogOut,
  Home, Upload, Save, Lock, Copy, ExternalLink, Menu,
  Image as ImageIcon, FileText, ShoppingCart,
} from "lucide-react";

const API_URL = `${import.meta.env.VITE_BACKEND_URL}/api`;

const AdminDashboard = () => {
  // ==========================================
  // 1. STATE MANAGEMENT
  // ==========================================

  const [activeView, setActiveView] = useState("dashboard");
  const [token, setToken] = useState(localStorage.getItem("adminToken") || "");
  const [user, setUser] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [loginLoading, setLoginLoading] = useState(false);

  const [stats, setStats] = useState({
    total: 0, active: 0, inactive: 0, recentCreated: 0, recentUpdates: 0,
  });
  const [statsLoading, setStatsLoading] = useState(false);

  const [vcards, setVcards] = useState([]);
  const [vcardsLoading, setVcardsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState("create");
  const [selectedVCard, setSelectedVCard] = useState(null);
  const [formLoading, setFormLoading] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);

  const [formData, setFormData] = useState({
    name: "", title: "", company: "", email: "", phone: "",
    location: "", website: "", pin: "", theme: "dark", colorScheme: "professional",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [coverImageFile, setCoverImageFile] = useState(null);
  const [coverImagePreview, setCoverImagePreview] = useState(null);
  const [cvFile, setCvFile] = useState(null);
  const [cvUrl, setCvUrl] = useState(null);

  // Dynamic Lists State
  const [skills, setSkills] = useState([]);
  const [newSkill, setNewSkill] = useState({ name: "", level: 50 });
  const [services, setServices] = useState([]);
  const [newService, setNewService] = useState({ title: "", description: "", features: "" });
  const [socialLinks, setSocialLinks] = useState([]);
  const [newSocial, setNewSocial] = useState({ icon: "Linkedin", platform: "", url: "" });

  // ==========================================
  // 2. LIFECYCLE & AUTH
  // ==========================================

  useEffect(() => { if (token) verifyToken(); }, [token]);

  useEffect(() => {
    if (isLoggedIn) {
      if (activeView === "dashboard") fetchStats();
      if (activeView === "vcards") fetchVCards();
      if (activeView === "orders") fetchOrders();
    }
  }, [isLoggedIn, activeView, currentPage, searchTerm, statusFilter]);

  const verifyToken = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } });
      if (response.ok) setIsLoggedIn(true);
      else handleLogout();
    } catch (err) { console.error(err); }
  };

  const handleLogin = async (e) => {
    e.preventDefault(); setLoginLoading(true); setLoginError("");
    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(loginForm),
      });
      const data = await response.json();
      if (data.success) {
        setToken(data.data.token); setUser(data.data.user);
        localStorage.setItem("adminToken", data.data.token); setIsLoggedIn(true);
      } else setLoginError(data.message || "Login failed");
    } catch (err) { setLoginError("Connection error."); } finally { setLoginLoading(false); }
  };

  const handleLogout = () => { localStorage.removeItem("adminToken"); setToken(""); setIsLoggedIn(false); setUser(null); };

  // ==========================================
  // 3. API FETCH FUNCTIONS
  // ==========================================

  const fetchStats = async () => {
    setStatsLoading(true);
    try {
      const res = await fetch(`${API_URL}/admin/stats`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json(); if (data.success) setStats(data.data);
    } catch (err) { console.error(err); } finally { setStatsLoading(false); }
  };

  const fetchVCards = async () => {
    setVcardsLoading(true);
    try {
      const params = new URLSearchParams({ page: currentPage, limit: 10, search: searchTerm, status: statusFilter });
      const res = await fetch(`${API_URL}/admin/vcards?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) { setVcards(data.data.vcards); setTotalPages(data.data.pagination.totalPages); }
    } catch (err) { console.error(err); } finally { setVcardsLoading(false); }
  };

  const fetchOrders = async () => {
    setOrdersLoading(true);
    try {
      const res = await fetch(`${API_URL}/order/orders`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json(); if (data.success) setOrders(data.data || []);
    } catch (err) { console.error(err); } finally { setOrdersLoading(false); }
  };

  // ==========================================
  // 4. ACTION HANDLERS
  // ==========================================

  const handleOrderStatusUpdate = async (orderId, newStatus) => {
    try {
      const res = await fetch(`${API_URL}/order/orders/${orderId}/status`, {
        method: "PUT", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setOrders(orders.map((o) => o._id === orderId ? { ...o, status: newStatus } : o));
      } else alert(data.message || "Update failed");
    } catch (err) { alert("Error updating status"); }
  };

  const handleOrderDelete = async (orderId) => {
    if (!window.confirm("Are you sure you want to delete this Order?")) return;
    try {
      const res = await fetch(`${API_URL}/order/orders/${orderId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) setOrders(orders.filter(o => o._id !== orderId));
      else alert(data.message || "Delete failed");
    } catch (err) { alert("Error deleting order"); }
  };

  const handleDeleteVCard = async (id) => {
    if (!window.confirm("Are you sure you want to delete this VCard?")) return;
    try {
      const res = await fetch(`${API_URL}/vcards/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (data.success) { fetchVCards(); fetchStats(); } else alert(data.message || "Delete failed");
    } catch (err) { alert("Error deleting VCard"); }
  };

  const copyVCardLink = (id) => {
    navigator.clipboard.writeText(`${window.location.origin}/vcard/${id}`);
    alert("VCard link copied to clipboard!");
  };

  // ==========================================
  // 5. MODAL & FORM HANDLERS
  // ==========================================

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) { setImageFile(file); setImagePreview(URL.createObjectURL(file)); }
  };

  const handleCoverImageChange = (e) => {
    const file = e.target.files[0];
    if (file) { setCoverImageFile(file); setCoverImagePreview(URL.createObjectURL(file)); }
  };

  const handleCVChange = (e) => {
    const file = e.target.files[0];
    if (file) setCvFile(file);
  };

  const addSkill = () => {
    if (newSkill.name) { setSkills([...skills, newSkill]); setNewSkill({ name: "", level: 50 }); }
  };
  const removeSkill = (index) => setSkills(skills.filter((_, i) => i !== index));

  const addService = () => {
    if (newService.title) {
      setServices([...services, { icon: "Code", title: newService.title, description: newService.description, features: newService.features.split(",").map(f => f.trim()).filter(f => f) }]);
      setNewService({ title: "", description: "", features: "" });
    }
  };
  const removeService = (index) => setServices(services.filter((_, i) => i !== index));

  const addSocialLink = () => {
    if (newSocial.platform && newSocial.url) {
      setSocialLinks([...socialLinks, newSocial]); setNewSocial({ icon: "Linkedin", platform: "", url: "" });
    }
  };
  const removeSocialLink = (index) => setSocialLinks(socialLinks.filter((_, i) => i !== index));

  const resetForm = () => {
    setFormData({ name: "", title: "", company: "", email: "", phone: "", location: "", website: "", pin: "", theme: "dark", colorScheme: "professional" });
    setSkills([]); setServices([]); setSocialLinks([]);
    setImageFile(null); setImagePreview(null); setCoverImageFile(null); setCoverImagePreview(null); setCvFile(null); setCvUrl(null);
  };

  const openCreateModal = () => {
    setModalMode("create"); setSelectedVCard(null); resetForm(); setShowModal(true);
  };

  const openEditModal = (vcard) => {
    setModalMode("edit"); setSelectedVCard(vcard);
    setFormData({
      name: vcard.name, title: vcard.title, company: vcard.company || "", email: vcard.email, phone: vcard.phone,
      location: vcard.location || "", website: vcard.website || "", pin: "", theme: vcard.theme || "dark", colorScheme: vcard.colorScheme || "professional",
    });
    setSkills(vcard.skills || []); setServices(vcard.services || []); setSocialLinks(vcard.socialLinks || []);
    setImagePreview(vcard.profileImage?.url || null); setCoverImagePreview(vcard.coverImage?.url || null); setCvUrl(vcard.cvFile?.url || null);
    setImageFile(null); setCoverImageFile(null); setCvFile(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setFormLoading(true); setFormSuccess(false);
    try {
      const formDataToSend = new FormData();
      Object.keys(formData).forEach((key) => { if (formData[key]) formDataToSend.append(key, formData[key]); });
      if (imageFile) formDataToSend.append("profileImage", imageFile);
      if (coverImageFile) formDataToSend.append("coverImage", coverImageFile);
      if (cvFile) formDataToSend.append("cvFile", cvFile);

      formDataToSend.append("skills", JSON.stringify(skills));
      formDataToSend.append("services", JSON.stringify(services));
      formDataToSend.append("socialLinks", JSON.stringify(socialLinks));

      const url = modalMode === "create" ? `${API_URL}/vcards` : `${API_URL}/vcards/${selectedVCard._id}`;
      const res = await fetch(url, { method: modalMode === "create" ? "POST" : "PUT", headers: { Authorization: `Bearer ${token}` }, body: formDataToSend });
      const data = await res.json();

      if (data.success) {
        setFormSuccess(true);
        setTimeout(() => { setShowModal(false); fetchVCards(); if (activeView === "dashboard") fetchStats(); }, 1500);
      } else alert(data.message || "Operation failed");
    } catch (err) { alert("Error: " + err.message); } finally { setFormLoading(false); }
  };

  // ==========================================
  // 6. RENDER - LOGIN VIEW
  // ==========================================

  if (!isLoggedIn) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center p-4">
        <div className="bg-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 max-w-md w-full border border-slate-700">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Lock className="text-white" size={32} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">NEXTCARDZ LTD</h1>
            <p className="text-slate-400">Sign in to manage VCards & Orders</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
              <input type="email" value={loginForm.email} onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })} className="w-full p-3 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 transition-all" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
              <input type="password" value={loginForm.password} onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })} className="w-full p-3 rounded-lg bg-slate-700 border border-slate-600 text-white placeholder-slate-400 focus:ring-2 focus:ring-blue-500 transition-all" required />
            </div>
            {loginError && <div className="flex items-center gap-2 text-red-400 text-sm bg-red-500/10 p-3 rounded-lg"><AlertCircle size={16} />{loginError}</div>}
            <button type="submit" disabled={loginLoading} className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-4">
              {loginLoading ? <Loader className="animate-spin" size={20} /> : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ==========================================
  // 7. RENDER - MAIN DASHBOARD
  // ==========================================

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 to-slate-800">
      {isSidebarOpen && <div className="fixed inset-0 bg-black/60 z-30 lg:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />}

      <div className={`fixed left-0 top-0 h-full w-64 bg-slate-800 border-r border-slate-700 p-6 z-40 transition-transform duration-300 lg:translate-x-0 ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="mb-8 flex justify-between items-center lg:block">
          <div>
            <h2 className="text-2xl font-bold text-white mb-1">NEXTCARDZ</h2>
            <p className="text-slate-400 text-sm truncate">{user?.email}</p>
          </div>
          <button onClick={() => setIsSidebarOpen(false)} className="lg:hidden text-slate-400 hover:text-white"><X size={24} /></button>
        </div>
        <nav className="space-y-2">
          <button onClick={() => { setActiveView("dashboard"); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeView === "dashboard" ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700"}`}><Home size={20} /> Dashboard</button>
          <button onClick={() => { setActiveView("vcards"); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeView === "vcards" ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700"}`}><CreditCard size={20} /> VCards</button>
          <button onClick={() => { setActiveView("orders"); setIsSidebarOpen(false); }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${activeView === "orders" ? "bg-blue-600 text-white" : "text-slate-300 hover:bg-slate-700"}`}><ShoppingCart size={20} /> Orders</button>
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-500/10 mt-8"><LogOut size={20} /> Logout</button>
        </nav>
      </div>

      <div className="lg:ml-64 p-4 sm:p-6 lg:p-8">
        <div className="flex items-center justify-between lg:hidden mb-6 bg-slate-800 p-4 rounded-xl border border-slate-700">
          <h1 className="text-xl font-bold text-white capitalize">{activeView}</h1>
          <button onClick={() => setIsSidebarOpen(true)} className="text-white p-2 hover:bg-slate-700 rounded-lg"><Menu size={24} /></button>
        </div>

        {/* DASHBOARD VIEW */}
        {activeView === "dashboard" && (
          <div className="animate-in fade-in duration-300">
            <div className="hidden lg:flex justify-between items-center mb-8"><h1 className="text-3xl font-bold text-white">Dashboard Overview</h1></div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6 mb-8">
              {[
                { label: "Total VCards", value: stats.total, icon: CreditCard, color: "blue" },
                { label: "Active VCards", value: stats.active, icon: CheckCircle, color: "green" },
                { label: "Total Orders", value: orders.length || 0, icon: ShoppingCart, color: "purple" },
                { label: "Recent Updates", value: stats.recentUpdates, icon: Activity, color: "orange" },
              ].map((stat, idx) => (
                <div key={idx} className="bg-slate-800 rounded-xl p-6 border border-slate-700 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-4"><div className={`w-12 h-12 bg-${stat.color}-500/10 rounded-lg flex items-center justify-center`}><stat.icon className={`text-${stat.color}-400`} size={24} /></div></div>
                  <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-slate-400 text-sm">{stat.label}</div>
                </div>
              ))}
            </div>
            <div className="bg-slate-800 rounded-xl p-6 border border-slate-700">
              <h2 className="text-xl font-bold text-white mb-4">Quick Actions</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button onClick={openCreateModal} className="p-6 bg-slate-700 rounded-lg hover:bg-slate-600 transition-all text-left group"><Plus className="text-blue-400 mb-3 group-hover:scale-110 transition-transform" size={32} /><h3 className="text-white font-semibold mb-1">Create New VCard</h3><p className="text-slate-400 text-sm">Add a new digital business card</p></button>
                <button onClick={() => setActiveView("vcards")} className="p-6 bg-slate-700 rounded-lg hover:bg-slate-600 transition-all text-left group"><Eye className="text-green-400 mb-3 group-hover:scale-110 transition-transform" size={32} /><h3 className="text-white font-semibold mb-1">View All VCards</h3><p className="text-slate-400 text-sm">Manage existing cards</p></button>
                <button onClick={() => setActiveView("orders")} className="p-6 bg-slate-700 rounded-lg hover:bg-slate-600 transition-all text-left group"><ShoppingCart className="text-purple-400 mb-3 group-hover:scale-110 transition-transform" size={32} /><h3 className="text-white font-semibold mb-1">Manage Orders</h3><p className="text-slate-400 text-sm">View and update customer orders</p></button>
              </div>
            </div>
          </div>
        )}

        {/* VCARDS VIEW */}
        {activeView === "vcards" && (
          <div className="animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6">
              <h1 className="text-2xl sm:text-3xl font-bold text-white">VCards Management</h1>
              <button onClick={openCreateModal} className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700"><Plus size={20} /> <span>Create VCard</span></button>
            </div>
            <div className="bg-slate-800 rounded-xl p-4 sm:p-6 border border-slate-700 mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="relative"><Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} /><input type="text" placeholder="Search cards..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500" /></div>
              <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-full px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white"><option value="all">All Status</option><option value="active">Active</option><option value="inactive">Inactive</option></select>
              <button onClick={fetchVCards} className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white hover:bg-slate-600"><Filter size={20} /> Apply</button>
            </div>
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
              {vcardsLoading ? (<div className="p-12 text-center"><Loader className="animate-spin text-blue-500 mx-auto mb-4" size={40} /><p className="text-slate-400">Loading...</p></div>) : vcards.length === 0 ? (<div className="p-12 text-center"><CreditCard className="text-slate-600 mx-auto mb-4" size={48} /><p className="text-slate-400">No VCards found</p></div>) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[600px]">
                    <thead className="bg-slate-700 border-b border-slate-600">
                      <tr><th className="px-6 py-4 text-sm font-semibold text-slate-300">Profile</th><th className="px-6 py-4 text-sm font-semibold text-slate-300 hidden sm:table-cell">Contact Info</th><th className="px-6 py-4 text-sm font-semibold text-slate-300">Status</th><th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Actions</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                      {vcards.map((vcard) => (
                        <tr key={vcard._id} className="hover:bg-slate-700/50">
                          <td className="px-6 py-4 flex items-center gap-3">
                            {vcard.profileImage?.url ? <img src={vcard.profileImage.url} alt="Profile" className="w-10 h-10 rounded-lg object-cover" /> : <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white font-bold">{vcard.name.charAt(0)}</div>}
                            <div><span className="text-white font-medium block">{vcard.name}</span><span className="text-xs text-slate-400 block sm:hidden">{vcard.title}</span></div>
                          </td>
                          <td className="px-6 py-4 text-slate-300 hidden sm:table-cell"><div>{vcard.title}</div><div className="text-xs text-slate-400">{vcard.email}</div></td>
                          <td className="px-6 py-4"><span className={`px-3 py-1 rounded-full text-xs font-medium ${vcard.isActive ? "bg-green-500/10 text-green-400" : "bg-red-500/10 text-red-400"}`}>{vcard.isActive ? "Active" : "Inactive"}</span></td>
                          <td className="px-6 py-4 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button onClick={() => window.open(`/${vcard._id}`, "_blank")} className="p-2 text-blue-400 hover:bg-blue-500/10 rounded-lg"><ExternalLink size={18} /></button>
                              <button onClick={() => copyVCardLink(vcard._id)} className="p-2 text-green-400 hover:bg-green-500/10 rounded-lg"><Copy size={18} /></button>
                              <button onClick={() => openEditModal(vcard)} className="p-2 text-yellow-400 hover:bg-yellow-500/10 rounded-lg"><Edit size={18} /></button>
                              <button onClick={() => handleDeleteVCard(vcard._id)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"><Trash2 size={18} /></button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ORDERS VIEW */}
        {activeView === "orders" && (
          <div className="animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mb-6"><h1 className="text-2xl sm:text-3xl font-bold text-white">Orders Management</h1></div>
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
              {ordersLoading ? (<div className="p-12 text-center"><Loader className="animate-spin text-blue-500 mx-auto mb-4" size={40} /><p className="text-slate-400">Loading Orders...</p></div>) : orders.length === 0 ? (<div className="p-12 text-center"><ShoppingCart className="text-slate-600 mx-auto mb-4" size={48} /><p className="text-slate-400">No orders found</p></div>) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left min-w-[800px]">
                    <thead className="bg-slate-700 border-b border-slate-600">
                      <tr><th className="px-6 py-4 text-sm font-semibold text-slate-300">Order ID & Date</th><th className="px-6 py-4 text-sm font-semibold text-slate-300">Customer Details</th><th className="px-6 py-4 text-sm font-semibold text-slate-300">Amount</th><th className="px-6 py-4 text-sm font-semibold text-slate-300">Status</th><th className="px-6 py-4 text-right text-sm font-semibold text-slate-300">Actions</th></tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700">
                      {orders.map((order) => (
                        <tr key={order._id} className="hover:bg-slate-700/50">
                          <td className="px-6 py-4"><span className="text-white font-semibold font-mono">#{order.orderNumber || order._id.slice(-6).toUpperCase()}</span><br /><span className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</span><br /><span className="text-xs text-blue-400">{order.items?.length || 0} items</span></td>
                          <td className="px-6 py-4 text-white"><span>{order.shippingAddress?.firstName} {order.shippingAddress?.lastName}</span><br /><span className="text-xs text-slate-400 block max-w-[200px] truncate">{order.shippingAddress?.city}, {order.shippingAddress?.country}</span></td>
                          <td className="px-6 py-4"><div className="text-green-400 font-medium">${order.totalAmount}</div><div className="text-xs text-slate-400 uppercase mt-1 px-2 py-0.5 bg-slate-700 rounded inline-block">{order.paymentMethod}</div></td>
                          <td className="px-6 py-4">
                            <select value={order.status || "pending"} onChange={(e) => handleOrderStatusUpdate(order._id, e.target.value)} className={`px-3 py-1.5 rounded-lg text-sm font-medium border focus:outline-none capitalize cursor-pointer ${order.status === 'pending' ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' : order.status === 'confirmed' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' : order.status === 'processing' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' : order.status === 'shipped' ? 'bg-purple-500/10 text-purple-400 border-purple-500/30' : order.status === 'delivered' ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-red-500/10 text-red-400 border-red-500/30'}`}>
                              <option value="pending" className="bg-slate-800 text-white">Pending</option><option value="confirmed" className="bg-slate-800 text-white">Confirmed</option><option value="processing" className="bg-slate-800 text-white">Processing</option><option value="shipped" className="bg-slate-800 text-white">Shipped</option><option value="delivered" className="bg-slate-800 text-white">Delivered</option><option value="cancelled" className="bg-slate-800 text-white">Cancelled</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 text-right"><button onClick={() => handleOrderDelete(order._id)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"><Trash2 size={18} /></button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ==========================================
          8. CREATE/EDIT VCARD MODAL (FULL RESTORED)
          ========================================== */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 sm:p-6 z-50 overflow-y-auto">
          <div className="bg-slate-800 rounded-2xl w-full max-w-4xl border border-slate-700 my-8 flex flex-col max-h-[90vh]">
            <div className="flex justify-between items-center p-5 sm:p-6 border-b border-slate-700 flex-shrink-0">
              <h2 className="text-xl sm:text-2xl font-bold text-white">{modalMode === "create" ? "Create New VCard" : "Edit VCard"}</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white p-1 bg-slate-700/50 hover:bg-slate-700 rounded-md"><X size={24} /></button>
            </div>

            {formSuccess && (<div className="mx-6 mt-6 flex items-center gap-2 text-green-400 bg-green-500/10 p-4 rounded-lg flex-shrink-0"><CheckCircle size={20} /> VCard {modalMode === "create" ? "created" : "updated"} successfully!</div>)}

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-8 overflow-y-auto flex-1 custom-scrollbar">

              {/* Media Uploads */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-6 border-b border-slate-700">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">Cover Image</label>
                  {coverImagePreview && <img src={coverImagePreview} alt="Cover" className="w-full h-28 object-cover rounded-lg mb-3 border border-slate-600" />}
                  <label className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white hover:bg-slate-600 cursor-pointer"><ImageIcon size={20} /> {coverImagePreview ? 'Change Cover' : 'Upload Cover'}<input type="file" accept="image/*" onChange={handleCoverImageChange} className="hidden" /></label>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">Profile Image & CV</label>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center gap-4">
                      {imagePreview && <img src={imagePreview} alt="Profile" className="w-16 h-16 rounded-lg object-cover border-2 border-slate-600" />}
                      <label className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white hover:bg-slate-600 cursor-pointer"><Upload size={20} /> {imagePreview ? 'Change Profile' : 'Upload Profile'}<input type="file" accept="image/*" onChange={handleImageChange} className="hidden" /></label>
                    </div>
                    <label className="flex items-center justify-center gap-2 px-4 py-3 bg-slate-700 border border-slate-600 rounded-lg text-white hover:bg-slate-600 cursor-pointer"><FileText size={20} className="text-blue-400" /> <span className="truncate">{cvFile ? cvFile.name : "Upload PDF Resume"}</span><input type="file" accept="application/pdf" onChange={handleCVChange} className="hidden" /></label>
                    {cvUrl && !cvFile && <a href={cvUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-400 hover:underline">View Current CV</a>}
                  </div>
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-6 border-b border-slate-700">
                <div><label className="block text-sm text-slate-300 mb-2">Name *</label><input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500" required /></div>
                <div><label className="block text-sm text-slate-300 mb-2">Title *</label><input type="text" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500" required /></div>
                <div><label className="block text-sm text-slate-300 mb-2">Email *</label><input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500" required /></div>
                <div><label className="block text-sm text-slate-300 mb-2">Phone *</label><input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500" required /></div>
                <div><label className="block text-sm text-slate-300 mb-2">Company</label><input type="text" value={formData.company} onChange={(e) => setFormData({ ...formData, company: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500" /></div>
                <div><label className="block text-sm text-slate-300 mb-2">Website</label><input type="text" value={formData.website} onChange={(e) => setFormData({ ...formData, website: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500" /></div>
                <div className="sm:col-span-2"><label className="block text-sm text-slate-300 mb-2">Location</label><input type="text" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500" /></div>
              </div>

              {/* Theme & Design */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pb-6 border-b border-slate-700">
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Theme Layout</label>
                  <select value={formData.theme} onChange={(e) => setFormData({ ...formData, theme: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white"><option value="dark">Dark Theme</option><option value="light">Light Theme</option></select>
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Color Scheme</label>
                  <select value={formData.colorScheme} onChange={(e) => setFormData({ ...formData, colorScheme: e.target.value })} className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white"><option value="professional">Professional (Default)</option><option value="navy">Navy Blue</option><option value="emerald">Emerald Green</option><option value="sapphire">Sapphire</option><option value="bronze">Bronze</option></select>
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm text-slate-300 mb-2">Security PIN {modalMode === 'create' && '*'}</label>
                  <input type="password" maxLength={4} value={formData.pin} onChange={(e) => setFormData({ ...formData, pin: e.target.value.replace(/\D/g, "") })} placeholder="1234" className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white" required={modalMode === "create"} />
                  <p className="text-xs text-slate-400 mt-1">{modalMode === 'create' ? 'Users will need this PIN to edit their card.' : 'Leave blank to keep existing PIN.'}</p>
                </div>
              </div>

              {/* Dynamic Lists (Skills, Services, Socials) */}
              <div className="space-y-8">
                {/* Skills */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Skills</h3>
                  <div className="space-y-3 mb-4">
                    {skills.map((skill, index) => (
                      <div key={index} className="flex items-center gap-3 bg-slate-700 p-3 rounded-lg">
                        <div className="flex-1">
                          <div className="flex justify-between mb-1"><span className="text-white text-sm">{skill.name}</span><span className="text-blue-400 text-sm">{skill.level}%</span></div>
                          <div className="h-1.5 bg-slate-600 rounded-full"><div className="h-full bg-blue-500 rounded-full" style={{ width: `${skill.level}%` }}></div></div>
                        </div>
                        <button type="button" onClick={() => removeSkill(index)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"><X size={18} /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <input type="text" value={newSkill.name} onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })} placeholder="Skill (e.g. React)" className="flex-1 p-3 bg-slate-700 border border-slate-600 rounded-lg text-white" />
                    <div className="flex gap-3">
                      <input type="number" min="0" max="100" value={newSkill.level} onChange={(e) => setNewSkill({ ...newSkill, level: parseInt(e.target.value) || 0 })} placeholder="Level %" className="w-24 p-3 bg-slate-700 border border-slate-600 rounded-lg text-white" />
                      <button type="button" onClick={addSkill} className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><Plus size={20} /></button>
                    </div>
                  </div>
                </div>

                {/* Services */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Services</h3>
                  <div className="space-y-3 mb-4">
                    {services.map((service, index) => (
                      <div key={index} className="bg-slate-700 p-4 rounded-lg flex justify-between items-start">
                        <div>
                          <h4 className="text-white font-medium">{service.title}</h4>
                          <p className="text-slate-400 text-sm mb-2">{service.description}</p>
                          <div className="flex flex-wrap gap-2">{service.features.map((f, i) => <span key={i} className="text-xs bg-slate-600 text-slate-300 px-2 py-1 rounded">{f}</span>)}</div>
                        </div>
                        <button type="button" onClick={() => removeService(index)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"><X size={18} /></button>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-3">
                    <input type="text" value={newService.title} onChange={(e) => setNewService({ ...newService, title: e.target.value })} placeholder="Service Title" className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white" />
                    <input type="text" value={newService.description} onChange={(e) => setNewService({ ...newService, description: e.target.value })} placeholder="Short Description" className="w-full p-3 bg-slate-700 border border-slate-600 rounded-lg text-white" />
                    <div className="flex gap-3">
                      <input type="text" value={newService.features} onChange={(e) => setNewService({ ...newService, features: e.target.value })} placeholder="Features (comma-separated)" className="flex-1 p-3 bg-slate-700 border border-slate-600 rounded-lg text-white" />
                      <button type="button" onClick={addService} className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><Plus size={20} /></button>
                    </div>
                  </div>
                </div>

                {/* Social Links */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Social Links</h3>
                  <div className="space-y-3 mb-4">
                    {socialLinks.map((social, index) => (
                      <div key={index} className="flex items-center justify-between bg-slate-700 p-3 rounded-lg">
                        <div className="text-sm"><span className="text-blue-400 font-medium">{social.icon}:</span> <span className="text-white">{social.platform}</span> <span className="text-slate-400 hidden sm:inline">- {social.url}</span></div>
                        <button type="button" onClick={() => removeSocialLink(index)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-lg"><X size={18} /></button>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-3">
                    <select value={newSocial.icon} onChange={(e) => setNewSocial({ ...newSocial, icon: e.target.value })} className="p-3 bg-slate-700 border border-slate-600 rounded-lg text-white"><option value="Linkedin">LinkedIn</option><option value="Github">GitHub</option><option value="Twitter">Twitter</option><option value="Facebook">Facebook</option><option value="Instagram">Instagram</option><option value="Youtube">YouTube</option><option value="Globe">Website</option></select>
                    <input type="text" value={newSocial.platform} onChange={(e) => setNewSocial({ ...newSocial, platform: e.target.value })} placeholder="Platform Name" className="flex-1 p-3 bg-slate-700 border border-slate-600 rounded-lg text-white" />
                    <input type="text" value={newSocial.url} onChange={(e) => setNewSocial({ ...newSocial, url: e.target.value })} placeholder="URL" className="flex-1 p-3 bg-slate-700 border border-slate-600 rounded-lg text-white" />
                    <button type="button" onClick={addSocialLink} className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"><Plus size={20} /></button>
                  </div>
                </div>
              </div>
            </form>

            <div className="flex justify-end gap-3 p-5 sm:p-6 border-t border-slate-700 flex-shrink-0 bg-slate-800 rounded-b-2xl">
              <button type="button" onClick={() => setShowModal(false)} className="px-6 py-2.5 bg-slate-700 text-white rounded-lg hover:bg-slate-600 transition-colors">Cancel</button>
              <button onClick={handleSubmit} disabled={formLoading} className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
                {formLoading ? <Loader className="animate-spin" size={20} /> : <Save size={20} />} {modalMode === "create" ? "Save VCard" : "Update VCard"}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;