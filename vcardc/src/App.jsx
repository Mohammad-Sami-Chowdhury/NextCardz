import React from "react";
import { Routes, Route } from "react-router-dom";
import VCard from "./pages/VCard";
import AdminDashboard from "./pages/Admin";

const RedirectComponent = ({ to }) => {
  React.useEffect(() => {
    window.location.replace(to);
  }, [to]);
  return null;
};

export default function App() {
  return (
    <Routes>
      <Route
        path="/"
        element={<RedirectComponent to="https://www.nextcardz.com" />}
      />
      <Route path="/:id" element={<VCard />} />
      <Route path="/admin" element={<AdminDashboard />} />
    </Routes>
  );
}
