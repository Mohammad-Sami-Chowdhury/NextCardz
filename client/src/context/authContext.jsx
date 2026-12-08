"use client";

import React, { createContext, useContext } from "react";
import { authClient } from "../../lib/auth-client.js";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const { data: session, isPending, refetch } = authClient.useSession();

  const user = session?.user || null;
  const isLoggedIn = Boolean(user);
  const userName =
    user?.firstName ||
    user?.name?.trim()?.split(/\s+/)?.[0] ||
    "User";

  const logout = async () => {
    const { error } = await authClient.signOut();
    if (error) throw error;

    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("userData");
    }
    await refetch();
  };

  const checkAuth = async () => {
    const result = await refetch();
    return Boolean(result?.data?.user);
  };

  return (
    <AuthContext.Provider
      value={{
        isLoggedIn,
        userName,
        user,
        session,
        isLoading: isPending,
        checkAuth,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};
