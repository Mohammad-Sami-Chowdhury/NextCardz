"use client";

import ProtectedRoute from "../../src/components/ProtectedRoute";
import ProfilePageContent from "./ProfilePageContent";

export default function Profile() {
  return (
    <ProtectedRoute>
      <ProfilePageContent />
    </ProtectedRoute>
  );
}
