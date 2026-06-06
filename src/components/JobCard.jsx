import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";
import {
  FaBookmark,
  FaRegBookmark,
  FaPhoneAlt,
  FaCalendarAlt,
  FaUserAlt,
  FaBriefcase
} from "react-icons/fa";

const JobCard = ({ job }) => {
  const { currentUser, userDetails, toggleSaveJob } = useAuth();
  const [showPhone, setShowPhone] = useState(false);
  const [loadingSave, setLoadingSave] = useState(false);

  const isSaved = userDetails?.savedJobs?.includes(job.id);

  const handleFavoriteToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!currentUser) {
      toast.warn("Please log in to save jobs.");
      return;
    }

    try {
      setLoadingSave(true);
      await toggleSaveJob(job.id);
      if (isSaved) {
        toast.info("Job removed from favorites.");
      } else {
        toast.success("Job saved to favorites!");
      }
    } catch (err) {
      toast.error(err.message || "Failed to update favorites.");
    } finally {
      setLoadingSave(false);
    }
  };

  const handleContactClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowPhone(!showPhone);
  };

  // Helper to format date
  const getFormattedDate = (timestamp) => {
    if (!timestamp) return "Just now";
    
    // Firestore Timestamp conversion
    let date;
    if (timestamp?.seconds) {
      date = new Date(timestamp.seconds * 1000);
    } else if (timestamp instanceof Date) {
      date = timestamp;
    } else {
      date = new Date(timestamp);
    }

    if (isNaN(date.getTime())) return "Recently";

    const diffTime = Math.abs(new Date() - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays <= 1) return "Today";
    if (diffDays === 2) return "Yesterday";
    return `${diffDays} days ago`;
  };

  return (
    <div className="card job-card">
      <div className="job-card-img-container">
        {job.imageUrl ? (
          <img src={job.imageUrl} alt={job.title} className="job-card-img" />
        ) : (
          <div className="job-card-placeholder">
            <FaBriefcase />
          </div>
        )}
        
        {/* Favorite Bookmark Button */}
        <button
          onClick={handleFavoriteToggle}
          className="btn-icon job-card-favorite"
          title={isSaved ? "Remove from Favorites" : "Save to Favorites"}
          disabled={loadingSave}
        >
          {isSaved ? (
            <FaBookmark style={{ color: "var(--accent-blue)" }} />
          ) : (
            <FaRegBookmark />
          )}
        </button>
      </div>

      <div className="job-card-content">
        <h3 className="job-card-title">{job.title}</h3>
        <p className="job-card-desc">{job.description}</p>

        <div className="job-card-meta">
          <div className="job-card-meta-item">
            <FaCalendarAlt />
            <span>Posted: {getFormattedDate(job.createdAt)}</span>
          </div>
          <div className="job-card-meta-item">
            <FaUserAlt />
            <span>By: {job.createdBy || "Admin"}</span>
          </div>
        </div>

        <div className="job-card-actions">
          <Link to={`/job/${job.id}`} className="btn btn-secondary" style={{ flexGrow: 1, padding: "8px 12px", fontSize: "0.85rem" }}>
            Details
          </Link>
          
          <button
            onClick={handleContactClick}
            className={`btn ${showPhone ? "btn-primary" : "btn-outline"}`}
            style={{ flexGrow: 1.2, padding: "8px 12px", fontSize: "0.85rem" }}
          >
            <FaPhoneAlt />
            {showPhone ? job.phoneNumber || "N/A" : "Contact"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default JobCard;
