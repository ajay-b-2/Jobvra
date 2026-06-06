import React, { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { getAllJobs } from "../services/jobService";
import JobCard from "../components/JobCard";
import SkeletonCard from "../components/SkeletonCard";
import { FaUser, FaEnvelope, FaShieldAlt, FaBookmark } from "react-icons/fa";

const UserProfile = () => {
  const { userDetails } = useAuth();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      if (!userDetails?.savedJobs || userDetails.savedJobs.length === 0) {
        setSavedJobs([]);
        setLoadingJobs(false);
        return;
      }
      
      try {
        setLoadingJobs(true);
        const allJobs = await getAllJobs();
        const filtered = allJobs.filter((job) => userDetails.savedJobs.includes(job.id));
        setSavedJobs(filtered);
      } catch (err) {
        console.error("Error loading saved jobs for profile:", err);
      } finally {
        setLoadingJobs(false);
      }
    };

    fetchSavedJobs();
  }, [userDetails?.savedJobs]);

  // Extract initials for the profile avatar
  const getInitials = (name) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div style={{ animation: "fadeIn 0.5s ease" }} className="profile-container">
      {/* Profile Info Header */}
      <div className="profile-card card">
        <div className="profile-avatar">
          {getInitials(userDetails?.name)}
        </div>
        <h2 className="profile-name">{userDetails?.name || "Job Seeker"}</h2>
        
        <div style={{ display: "flex", alignItems: "center", gap: "8px", justifyContent: "center", margin: "10px 0" }}>
          <FaEnvelope style={{ color: "var(--text-muted)" }} />
          <span className="profile-email">{userDetails?.email}</span>
        </div>

        <span className={`profile-badge ${userDetails?.role === "admin" ? "profile-badge-admin" : "profile-badge-user"}`}>
          <FaShieldAlt style={{ marginRight: "4px" }} />
          {userDetails?.role || "User"}
        </span>
      </div>

      {/* Saved Jobs List in Profile */}
      <div style={{ marginTop: "50px" }}>
        <h2 style={{ fontSize: "1.6rem", fontWeight: 700, display: "flex", alignItems: "center", gap: "10px", marginBottom: "20px" }}>
          <FaBookmark style={{ color: "var(--accent-blue)" }} />
          Saved Jobs Directory ({savedJobs.length})
        </h2>

        {loadingJobs ? (
          <div className="jobs-grid">
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : savedJobs.length === 0 ? (
          <div className="card" style={{ padding: "40px", textAlign: "center", color: "var(--text-secondary)" }}>
            <p>You haven't saved any jobs yet. Browse the home page to add jobs here.</p>
          </div>
        ) : (
          <div className="jobs-grid">
            {savedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        )}
      </div>

      <style>{`
        .profile-container {
          max-width: 900px;
          margin: 0 auto;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default UserProfile;
