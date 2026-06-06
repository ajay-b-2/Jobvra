import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { getAllJobs } from "../services/jobService";
import JobCard from "../components/JobCard";
import SkeletonCard from "../components/SkeletonCard";
import { FaBookmark, FaArrowRight } from "react-icons/fa";

const SavedJobs = () => {
  const { userDetails } = useAuth();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      try {
        setLoading(true);
        const allJobs = await getAllJobs();
        // Filter jobs whose IDs are stored in the user's savedJobs array
        const userSavedIds = userDetails?.savedJobs || [];
        const filtered = allJobs.filter((job) => userSavedIds.includes(job.id));
        setSavedJobs(filtered);
      } catch (err) {
        console.error("Error fetching saved jobs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSavedJobs();
  }, [userDetails?.savedJobs]);

  return (
    <div style={{ animation: "fadeIn 0.5s ease" }}>
      <div style={{ marginBottom: "30px" }}>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "8px" }}>Saved Jobs</h1>
        <p style={{ color: "var(--text-secondary)" }}>
          Keep track of positions you are interested in.
        </p>
      </div>

      {loading ? (
        <div className="jobs-grid">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : savedJobs.length === 0 ? (
        <div className="card" style={{ textAlign: "center", padding: "60px 20px" }}>
          <FaBookmark style={{ fontSize: "4rem", color: "var(--text-muted)", marginBottom: "16px" }} />
          <h3>No Saved Jobs</h3>
          <p style={{ color: "var(--text-secondary)", margin: "8px 0 24px" }}>
            You haven't saved any jobs yet. When you find a job you like, click the bookmark icon to save it here.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Jobs <FaArrowRight />
          </Link>
        </div>
      ) : (
        <div className="jobs-grid">
          {savedJobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default SavedJobs;
