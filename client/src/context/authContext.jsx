"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = () => {
    // Check if we are in the browser
    if (typeof window === "undefined") return false;

    const token = localStorage.getItem("token");
    
    if (!token) {
      setIsLoggedIn(false);
      setUserName("");
      setIsLoading(false);
      return false;
    }

    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const isExpired = Date.now() >= payload.exp * 1000;
      
      if (isExpired) {
        setIsLoggedIn(false);
        setUserName("");
        localStorage.removeItem("token");
        localStorage.removeItem("userId");
        localStorage.removeItem("userData");
        setIsLoading(false);
        return false;
      } else {
        setIsLoggedIn(true);
        const userData = localStorage.getItem("userData");
        if (userData) {
          const user = JSON.parse(userData);
          setUserName(user.firstName || "User");
        }
        setIsLoading(false);
        return true;
      }
    } catch {
      setIsLoggedIn(false);
      setUserName("");
      localStorage.removeItem("token");
      localStorage.removeItem("userId");
      localStorage.removeItem("userData");
      setIsLoading(false);
      return false;
    }
  };

  const login = (token, userData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("userData", JSON.stringify(userData));
    setIsLoggedIn(true);
    setUserName(userData.firstName);
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userData");
    setIsLoggedIn(false);
    setUserName("");
  };

  useEffect(() => {
    checkAuth();
    const interval = setInterval(checkAuth, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AuthContext.Provider value={{ 
      isLoggedIn, 
      userName, 
      isLoading,
      checkAuth,
      login,
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};