import React, { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";
import { FaUserShield, FaEnvelope, FaLock, FaSpinner } from "react-icons/fa";

const AdminLogin = () => {
  const { loginUser, logoutUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || "/admin/dashboard";

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);
      const user = await loginUser(email, password);
      
      // Wait for a moment to let context update and sync user role
      // Since context updates state asynchronously, we can inspect user role
      // In Demo Mode it's returned immediately, in Firebase we check details
      // Wait, let's verify if the user role is admin.
      // Let's implement check:
      const storedUser = localStorage.getItem("demo_current_user");
      let isAdminUser = false;
      
      // If Firebase is configured, check details from AuthContext or fetch again
      // We can use a small delay or check role in the returned object
      if (user.role === "admin" || (user.email && user.email.includes("admin"))) {
        isAdminUser = true;
      }
      
      // Give a tiny timeout to check role properly from state if not immediately present
      setTimeout(() => {
        // Double check from localstorage or context
        const userDetailsStr = localStorage.getItem("demo_current_user");
        const detailsObj = userDetailsStr ? JSON.parse(userDetailsStr) : null;
        
        if (user.role === "admin" || detailsObj?.role === "admin") {
          toast.success("Welcome to the Admin Dashboard!");
          navigate(from, { replace: true });
        } else {
          // If not admin, logout and show error
          logoutUser();
          toast.error("Access Denied: You are not authorized as an Administrator.");
        }
      }, 500);

    } catch (err) {
      console.error(err);
      toast.error(err.message || "Invalid Admin credentials. Please try again.");
      setLoading(false);
    } finally {
      // Don't set loading false immediately to let the timeout finish
    }
  };

  return (
    <div className="auth-container">
      <div className="card auth-card" style={{ borderTop: "4px solid var(--warning)" }}>
        <div className="auth-header">
          <div
            style={{
              width: "60px",
              height: "60px",
              borderRadius: "50%",
              backgroundColor: "var(--warning-light)",
              color: "var(--warning)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              fontSize: "1.8rem"
            }}
          >
            <FaUserShield />
          </div>
          <h2 className="auth-title">Admin Console</h2>
          <p className="auth-subtitle">Authorized personnel only</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="email">
              Admin Email
            </label>
            <div style={{ position: "relative" }}>
              <FaEnvelope style={{ position: "absolute", left: "14px", top: "15px", color: "var(--text-muted)" }} />
              <input
                type="email"
                id="email"
                className="form-control"
                style={{ paddingLeft: "42px", width: "100%" }}
                placeholder="admin@jobseeker.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "24px" }}>
            <label className="form-label" htmlFor="password">
              Password
            </label>
            <div style={{ position: "relative" }}>
              <FaLock style={{ position: "absolute", left: "14px", top: "15px", color: "var(--text-muted)" }} />
              <input
                type="password"
                id="password"
                className="form-control"
                style={{ paddingLeft: "42px", width: "100%" }}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-warning"
            style={{ width: "100%", height: "46px", backgroundColor: "var(--warning)", color: "white" }}
            disabled={loading}
          >
            {loading ? (
              <FaSpinner className="spin" style={{ animation: "spin 1s linear infinite" }} />
            ) : (
              <>
                <FaUserShield /> Log In as Admin
              </>
            )}
          </button>
        </form>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
      `}</style>
    </div>
  );
};

export default AdminLogin;
