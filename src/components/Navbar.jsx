import React, { useState, useEffect } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";
import {
  FaBriefcase,
  FaHome,
  FaBookmark,
  FaUser,
  FaUserShield,
  FaSignOutAlt,
  FaSignInAlt,
  FaSun,
  FaMoon,
  FaBars,
  FaTimes,
  FaExclamationTriangle
} from "react-icons/fa";

const Navbar = () => {
  const { currentUser, userDetails, logoutUser, isFirebaseConfigured, isAdmin } = useAuth();
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Initialize Dark Mode state from localStorage or system preference
  useEffect(() => {
    const isDark = localStorage.getItem("theme") === "dark" || 
      (!localStorage.getItem("theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    
    setDarkMode(isDark);
    if (isDark) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    if (newDarkMode) {
      document.body.classList.add("dark-mode");
      localStorage.setItem("theme", "dark");
    } else {
      document.body.classList.remove("dark-mode");
      localStorage.setItem("theme", "light");
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
      toast.success("Successfully logged out.");
      navigate("/login");
      setMobileMenuOpen(false);
    } catch (error) {
      toast.error("Logout failed: " + error.message);
    }
  };

  return (
    <>
      {/* Demo Warning Banner if Firebase is not configured */}
      {!isFirebaseConfigured && (
        <div className="config-warning-banner">
          <FaExclamationTriangle />
          <span>
            Firebase is not configured. Running in <strong>Demo Mode</strong> (Local Storage). Use <strong>admin@jobseeker.com</strong> (pwd: <strong>admin123</strong>) to access Admin Panel.
          </span>
        </div>
      )}

      <nav className="navbar" style={{ top: !isFirebaseConfigured ? "41px" : "0" }}>
        <div className="navbar-inner">
          {/* Logo / Brand */}
          <Link to="/" className="navbar-brand" onClick={() => setMobileMenuOpen(false)}>
            <FaBriefcase />
            <span>Job<span style={{ color: "var(--accent-blue)" }}>Seeker</span></span>
          </Link>

          {/* Desktop Nav */}
          <div className="navbar-nav">
            <NavLink to="/" className={({ active }) => `nav-link ${active ? "active" : ""}`} end>
              <FaHome /> Home
            </NavLink>

            {currentUser && (
              <>
                <NavLink to="/saved-jobs" className={({ active }) => `nav-link ${active ? "active" : ""}`}>
                  <FaBookmark /> Saved Jobs
                </NavLink>
                <NavLink to="/profile" className={({ active }) => `nav-link ${active ? "active" : ""}`}>
                  <FaUser /> Profile
                </NavLink>
              </>
            )}

            {currentUser && isAdmin && (
              <NavLink to="/admin/dashboard" className={({ active }) => `nav-link ${active ? "active" : ""}`}>
                <FaUserShield /> Admin Panel
              </NavLink>
            )}

            {/* Dark Mode Toggle */}
            <button onClick={toggleDarkMode} className="btn-icon" title="Toggle Theme" style={{ margin: "0 8px" }}>
              {darkMode ? <FaSun style={{ color: "#f59e0b" }} /> : <FaMoon />}
            </button>

            {currentUser ? (
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <span style={{ fontSize: "0.9rem", fontWeight: 500, color: "var(--text-secondary)" }}>
                  Hi, {userDetails?.name || "User"}
                </span>
                <button onClick={handleLogout} className="btn btn-outline" style={{ padding: "8px 16px" }}>
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", gap: "10px" }}>
                <Link to="/login" className="btn btn-secondary" style={{ padding: "8px 16px" }}>
                  <FaSignInAlt /> Login
                </Link>
                <Link to="/register" className="btn btn-primary" style={{ padding: "8px 16px" }}>
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Actions */}
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }} className="mobile-only-flex">
            {/* Dark Mode Toggle */}
            <button onClick={toggleDarkMode} className="btn-icon" title="Toggle Theme">
              {darkMode ? <FaSun style={{ color: "#f59e0b" }} /> : <FaMoon />}
            </button>

            {/* Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="btn-icon"
              style={{ fontSize: "1.3rem" }}
            >
              {mobileMenuOpen ? <FaTimes /> : <FaBars />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div
            style={{
              position: "fixed",
              top: !isFirebaseConfigured ? "111px" : "70px",
              left: 0,
              right: 0,
              backgroundColor: "var(--bg-primary)",
              borderBottom: "1px solid var(--border-color)",
              padding: "20px",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
              zIndex: 99
            }}
          >
            <NavLink
              to="/"
              className={({ active }) => `nav-link ${active ? "active" : ""}`}
              onClick={() => setMobileMenuOpen(false)}
              end
            >
              <FaHome /> Home
            </NavLink>

            {currentUser && (
              <>
                <NavLink
                  to="/saved-jobs"
                  className={({ active }) => `nav-link ${active ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <FaBookmark /> Saved Jobs
                </NavLink>
                <NavLink
                  to="/profile"
                  className={({ active }) => `nav-link ${active ? "active" : ""}`}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <FaUser /> Profile
                </NavLink>
              </>
            )}

            {currentUser && isAdmin && (
              <NavLink
                to="/admin/dashboard"
                className={({ active }) => `nav-link ${active ? "active" : ""}`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <FaUserShield /> Admin Panel
              </NavLink>
            )}

            <hr style={{ border: "0", borderTop: "1px solid var(--border-color)", margin: "8px 0" }} />

            {currentUser ? (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <span style={{ fontSize: "0.95rem", fontWeight: 500, alignSelf: "center", color: "var(--text-secondary)" }}>
                  Logged in as {userDetails?.name}
                </span>
                <button onClick={handleLogout} className="btn btn-danger" style={{ width: "100%" }}>
                  <FaSignOutAlt /> Logout
                </button>
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <Link
                  to="/login"
                  className="btn btn-secondary"
                  style={{ width: "100%" }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <FaSignInAlt /> Login
                </Link>
                <Link
                  to="/register"
                  className="btn btn-primary"
                  style={{ width: "100%" }}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>
        )}
      </nav>
      {/* Spacer to push content down when warning is active */}
      {!isFirebaseConfigured && <div style={{ height: "41px" }} />}
    </>
  );
};

// Simple helper to apply display classes via inline styling or CSS
const styleSheet = document.createElement("style");
styleSheet.innerText = `
  .mobile-only-flex { display: none; }
  @media (max-width: 768px) {
    .navbar-nav { display: none !important; }
    .mobile-only-flex { display: flex !important; }
  }
`;
document.head.appendChild(styleSheet);

export default Navbar;
