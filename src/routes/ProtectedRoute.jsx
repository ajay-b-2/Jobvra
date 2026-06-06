import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ProtectedRoute = ({ children, adminOnly = false }) => {
  const { currentUser, userDetails, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}>
        <div className="skeleton" style={{ width: "80px", height: "80px", borderRadius: "50%" }}></div>
      </div>
    );
  }

  // Not logged in
  if (!currentUser) {
    // If trying to access admin route, redirect to admin-login
    if (adminOnly || location.pathname.startsWith("/admin")) {
      return <Navigate to="/admin-login" state={{ from: location }} replace />;
    }
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Logged in but requires admin role
  if (adminOnly && !isAdmin) {
    console.warn("Access denied. User is not an admin.");
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
