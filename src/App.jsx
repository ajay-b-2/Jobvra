import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// Auth & Services
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

// Components
import Navbar from "./components/Navbar";

// Pages (User)
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import JobDetails from "./pages/JobDetails";
import SavedJobs from "./pages/SavedJobs";
import UserProfile from "./pages/UserProfile";

// Pages (Admin)
import AdminLogin from "./admin/AdminLogin";
import AdminDashboard from "./admin/AdminDashboard";
import CreateJob from "./admin/CreateJob";
import EditJob from "./admin/EditJob";

// SEO Handler component to dynamically update titles and meta descriptions
const SEOHandler = () => {
  const location = useLocation();

  useEffect(() => {
    let title = "JobSeeker | Find Your Dream Career";
    let description = "Browse verified job openings, save your favorites, and get in touch with hiring managers directly on JobSeeker.";

    const path = location.pathname;

    if (path === "/") {
      title = "JobSeeker | Home - Find Jobs Online";
      description = "Search and apply for senior developer, UI/UX designer, project manager, and marketing jobs on JobSeeker.";
    } else if (path === "/login") {
      title = "Sign In | JobSeeker";
      description = "Access your JobSeeker account to search and apply for jobs.";
    } else if (path === "/register") {
      title = "Register Account | JobSeeker";
      description = "Create a JobSeeker account to save job opportunities and manage your profile.";
    } else if (path.startsWith("/job/")) {
      title = "Job Details | JobSeeker";
      description = "Read full job descriptions, required skills, and direct contact details.";
    } else if (path === "/saved-jobs") {
      title = "My Saved Jobs | JobSeeker";
      description = "View and manage job opportunities you have bookmarked for review.";
    } else if (path === "/profile") {
      title = "My Profile | JobSeeker";
      description = "Manage your contact info and review your saved jobs history.";
    } else if (path === "/admin-login") {
      title = "Admin Portal Login | JobSeeker";
      description = "Authorized access point for JobSeeker administrators.";
    } else if (path === "/admin/dashboard") {
      title = "Admin Dashboard | JobSeeker";
      description = "Create, edit, search, and delete job postings on JobSeeker.";
    } else if (path === "/admin/create-job") {
      title = "Post a New Job | JobSeeker Admin";
      description = "Upload images and create fresh job listings for job seekers.";
    } else if (path.startsWith("/admin/edit-job/")) {
      title = "Modify Job Listing | JobSeeker Admin";
      description = "Edit job descriptions, banner images, and contact phone numbers.";
    }

    document.title = title;
    
    // Update meta description
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }
    metaDescription.setAttribute("content", description);
  }, [location]);

  return null;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="app-container">
          <Navbar />
          
          <main className="main-content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/job/:id" element={<JobDetails />} />
              <Route path="/admin-login" element={<AdminLogin />} />

              {/* Protected User Routes */}
              <Route
                path="/saved-jobs"
                element={
                  <ProtectedRoute>
                    <SavedJobs />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <UserProfile />
                  </ProtectedRoute>
                }
              />

              {/* Protected Admin Routes */}
              <Route
                path="/admin/dashboard"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/create-job"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <CreateJob />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin/edit-job/:id"
                element={
                  <ProtectedRoute adminOnly={true}>
                    <EditJob />
                  </ProtectedRoute>
                }
              />

              {/* Fallback to Home */}
              <Route path="*" element={<Home />} />
            </Routes>
          </main>

          {/* Toast Notification Container */}
          <ToastContainer
            position="bottom-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="colored"
          />

          <SEOHandler />
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
