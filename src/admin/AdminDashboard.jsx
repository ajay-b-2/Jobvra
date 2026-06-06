import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAllJobs, deleteJob } from "../services/jobService";
import ConfirmationModal from "../components/ConfirmationModal";
import { toast } from "react-toastify";
import {
  FaPlus,
  FaEdit,
  FaTrash,
  FaSearch,
  FaBriefcase,
  FaPhoneAlt,
  FaRegCalendarAlt,
  FaSpinner
} from "react-icons/fa";

const AdminDashboard = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  
  // Deletion Modal state
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState(null);
  const [selectedJobTitle, setSelectedJobTitle] = useState("");
  const [deleting, setDeleting] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const data = await getAllJobs();
      setJobs(data);
    } catch (err) {
      console.error(err);
      toast.error("Failed to fetch jobs.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  // Filter jobs
  const filteredJobs = jobs.filter((job) =>
    job.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Trigger Deletion Confirmation Modal
  const handleDeleteClick = (jobId, jobTitle) => {
    setSelectedJobId(jobId);
    setSelectedJobTitle(jobTitle);
    setDeleteModalOpen(true);
  };

  // Perform Delete
  const handleConfirmDelete = async () => {
    if (!selectedJobId) return;

    try {
      setDeleting(true);
      await deleteJob(selectedJobId);
      toast.success("Job post deleted successfully!");
      
      // Update local state list
      setJobs(jobs.filter((j) => j.id !== selectedJobId));
      setDeleteModalOpen(false);
    } catch (err) {
      console.error(err);
      toast.error("Failed to delete the job post.");
    } finally {
      setDeleting(false);
      setSelectedJobId(null);
      setSelectedJobTitle("");
    }
  };

  return (
    <div style={{ animation: "fadeIn 0.5s ease" }}>
      {/* Header and Add Action */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "16px",
          marginBottom: "30px"
        }}
      >
        <div>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, marginBottom: "4px" }}>Admin Dashboard</h1>
          <p style={{ color: "var(--text-secondary)" }}>Manage all active listings, add new opportunities, or modify details.</p>
        </div>
        <Link to="/admin/create-job" className="btn btn-primary">
          <FaPlus /> Post a New Job
        </Link>
      </div>

      {/* Stats Board */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "20px",
          marginBottom: "30px"
        }}
      >
        <div className="card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "50px",
              height: "50px",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--accent-blue-light)",
              color: "var(--accent-blue)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem"
            }}
          >
            <FaBriefcase />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500 }}>Total Job Openings</div>
            <div style={{ fontSize: "1.8rem", fontWeight: 700 }}>{jobs.length}</div>
          </div>
        </div>

        <div className="card" style={{ padding: "20px", display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "50px",
              height: "50px",
              borderRadius: "var(--radius-md)",
              backgroundColor: "var(--success-light)",
              color: "var(--success)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "1.5rem"
            }}
          >
            <FaRegCalendarAlt />
          </div>
          <div>
            <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 500 }}>Active Listings</div>
            <div style={{ fontSize: "1.8rem", fontWeight: 700 }}>{filteredJobs.length}</div>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div
        className="card"
        style={{
          padding: "16px",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "24px"
        }}
      >
        <FaSearch style={{ color: "var(--text-muted)" }} />
        <input
          type="text"
          className="form-control"
          style={{ border: "none", outline: "none", flexGrow: 1, padding: "4px", background: "transparent" }}
          placeholder="Filter jobs by title..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {/* Job list table */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: "80px" }}>
          <FaSpinner className="spin" style={{ fontSize: "2rem", color: "var(--accent-blue)", animation: "spin 1s linear infinite" }} />
        </div>
      ) : filteredJobs.length === 0 ? (
        <div className="card" style={{ padding: "60px", textAlign: "center" }}>
          <FaBriefcase style={{ fontSize: "3rem", color: "var(--text-muted)", marginBottom: "16px" }} />
          <h3>No Job Postings Found</h3>
          <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
            {searchTerm ? `No postings match "${searchTerm}".` : "Get started by creating your first job posting."}
          </p>
        </div>
      ) : (
        <div className="table-container card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Job Title</th>
                <th>Contact Info</th>
                <th>Created By</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredJobs.map((job) => (
                <tr key={job.id}>
                  <td>
                    <div className="admin-job-cell">
                      {job.imageUrl ? (
                        <img src={job.imageUrl} alt={job.title} className="admin-job-img" />
                      ) : (
                        <div
                          className="admin-job-img"
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: "var(--accent-blue-light)",
                            color: "var(--accent-blue)"
                          }}
                        >
                          <FaBriefcase />
                        </div>
                      )}
                      <div>
                        <div style={{ fontWeight: 600 }}>{job.title}</div>
                        <div style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                          {job.id}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <FaPhoneAlt style={{ fontSize: "0.8rem", color: "var(--text-muted)" }} />
                      <span>{job.phoneNumber || "No Phone"}</span>
                    </div>
                  </td>
                  <td>
                    <span style={{ fontSize: "0.9rem", color: "var(--text-secondary)" }}>
                      {job.createdBy || "Admin"}
                    </span>
                  </td>
                  <td>
                    <div className="actions-cell">
                      <Link
                        to={`/admin/edit-job/${job.id}`}
                        className="btn btn-secondary btn-icon"
                        title="Edit Job"
                        style={{ width: "36px", height: "36px" }}
                      >
                        <FaEdit />
                      </Link>
                      <button
                        onClick={() => handleDeleteClick(job.id, job.title)}
                        className="btn btn-secondary btn-icon"
                        title="Delete Job"
                        style={{ width: "36px", height: "36px", color: "var(--danger)" }}
                      >
                        <FaTrash />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={deleteModalOpen}
        onClose={() => !deleting && setDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Job Opening"
        message={`Are you sure you want to delete the job posting for "${selectedJobTitle}"? This will permanently remove the listing from the website.`}
      />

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

export default AdminDashboard;
