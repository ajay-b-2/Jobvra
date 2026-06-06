import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getJobById } from "../services/jobService";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";
import {
  FaArrowLeft,
  FaCalendarAlt,
  FaUserAlt,
  FaPhoneAlt,
  FaBookmark,
  FaRegBookmark,
  FaBriefcase,
  FaSpinner
} from "react-icons/fa";

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, userDetails, toggleSaveJob } = useAuth();
  
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingSave, setLoadingSave] = useState(false);
  const [showPhone, setShowPhone] = useState(false);

  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const data = await getJobById(id);
        setJob(data);
      } catch (err) {
        console.error(err);
        toast.error("Job post not found or database connection error.");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const isSaved = userDetails?.savedJobs?.includes(id);

  const handleFavoriteToggle = async () => {
    if (!currentUser) {
      toast.warn("Please log in to save jobs.");
      return;
    }

    try {
      setLoadingSave(true);
      await toggleSaveJob(id);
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

  const getFormattedDate = (timestamp) => {
    if (!timestamp) return "Recently";
    let date;
    if (timestamp?.seconds) {
      date = new Date(timestamp.seconds * 1000);
    } else if (timestamp instanceof Date) {
      date = timestamp;
    } else {
      date = new Date(timestamp);
    }
    if (isNaN(date.getTime())) return "Recently";
    return date.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric"
    });
  };

  if (loading) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <Link to="/" className="btn btn-secondary" style={{ width: "fit-content" }}>
          <FaArrowLeft /> Back to Jobs
        </Link>
        <div className="job-details-grid">
          <div className="skeleton-card" style={{ height: "450px" }}>
            <div className="skeleton skeleton-img" style={{ height: "240px" }}></div>
            <div className="skeleton skeleton-title" style={{ width: "50%", marginTop: "20px" }}></div>
            <div className="skeleton skeleton-text" style={{ marginTop: "15px" }}></div>
            <div className="skeleton skeleton-text"></div>
          </div>
          <div className="skeleton-card" style={{ height: "200px" }}>
            <div className="skeleton skeleton-button" style={{ height: "46px" }}></div>
            <div className="skeleton skeleton-button" style={{ height: "46px", marginTop: "15px" }}></div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div style={{ textAlign: "center", padding: "60px 20px" }}>
        <h2>Job Post Not Found</h2>
        <p style={{ color: "var(--text-secondary)", margin: "12px 0 24px" }}>
          The job listing you are looking for does not exist or has been deleted by an administrator.
        </p>
        <Link to="/" className="btn btn-primary">
          <FaArrowLeft /> Back to Home
        </Link>
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeIn 0.5s ease" }}>
      <Link to="/" className="btn btn-secondary" style={{ width: "fit-content", marginBottom: "20px" }}>
        <FaArrowLeft /> Back to Jobs
      </Link>

      <div className="job-details-grid">
        {/* Main Details Panel */}
        <article className="job-details-main card">
          <div className="job-details-banner">
            {job.imageUrl ? (
              <img src={job.imageUrl} alt={job.title} />
            ) : (
              <div
                style={{
                  height: "100%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  background: "linear-gradient(135deg, var(--accent-blue-light) 0%, var(--bg-tertiary) 100%)",
                  color: "var(--accent-blue)",
                  fontSize: "5rem"
                }}
              >
                <FaBriefcase />
              </div>
            )}
          </div>

          <div className="job-details-header">
            <h1 className="job-details-title">{job.title}</h1>
            
            <div className="job-details-meta">
              <div className="job-card-meta-item" style={{ fontSize: "0.95rem" }}>
                <FaCalendarAlt />
                <span>Posted on: {getFormattedDate(job.createdAt)}</span>
              </div>
              <div className="job-card-meta-item" style={{ fontSize: "0.95rem" }}>
                <FaUserAlt />
                <span>Posted by: {job.createdBy || "Admin"}</span>
              </div>
            </div>
          </div>

          <div className="job-details-body">
            <h3 style={{ fontSize: "1.2rem", fontWeight: 700, marginBottom: "12px" }}>Job Description</h3>
            <div style={{ whiteSpace: "pre-line", color: "var(--text-secondary)" }}>
              {job.description}
            </div>
          </div>
        </article>

        {/* Action Sidebar */}
        <aside className="job-details-sidebar">
          <div className="sidebar-card card">
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "16px" }}>Actions</h3>
            
            <button
              onClick={handleFavoriteToggle}
              className={`btn ${isSaved ? "btn-secondary" : "btn-outline"}`}
              style={{ width: "100%", marginBottom: "12px" }}
              disabled={loadingSave}
            >
              {loadingSave ? (
                <FaSpinner className="spin" style={{ animation: "spin 1s linear infinite" }} />
              ) : isSaved ? (
                <>
                  <FaBookmark style={{ color: "var(--accent-blue)" }} /> Saved to Favorites
                </>
              ) : (
                <>
                  <FaRegBookmark /> Save Job
                </>
              )}
            </button>

            <button
              onClick={() => setShowPhone(!showPhone)}
              className="btn btn-primary"
              style={{ width: "100%" }}
            >
              <FaPhoneAlt />
              {showPhone ? job.phoneNumber || "No number listed" : "Contact Hiring Manager"}
            </button>

            {showPhone && job.phoneNumber && (
              <div
                style={{
                  marginTop: "16px",
                  padding: "12px",
                  backgroundColor: "var(--bg-secondary)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-color)",
                  textAlign: "center",
                  fontWeight: 600,
                  fontSize: "1.1rem"
                }}
              >
                <a href={`tel:${job.phoneNumber}`} style={{ color: "var(--accent-blue)" }}>
                  {job.phoneNumber}
                </a>
              </div>
            )}
          </div>

          <div className="sidebar-card card" style={{ padding: "20px" }}>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 700, marginBottom: "8px" }}>Safety Tips</h4>
            <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", lineHeight: 1.4 }}>
              Never send money or share bank account details with potential employers. If you notice suspicious activity, please report this listing.
            </p>
          </div>
        </aside>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spin {
          animation: spin 1s linear infinite;
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default JobDetails;
