import React, { useState, useEffect } from "react";
import { getAllJobs } from "../services/jobService";
import JobCard from "../components/JobCard";
import SkeletonCard from "../components/SkeletonCard";
import { FaSearch, FaBriefcase, FaTimesCircle } from "react-icons/fa";

const Home = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const jobsPerPage = 3; // Great for showing pagination with 5+ jobs

  // Fetch jobs
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoading(true);
        const data = await getAllJobs();
        setJobs(data);
      } catch (err) {
        console.error("Error fetching jobs: ", err);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  // Filter jobs based on title search
  const filteredJobs = jobs.filter((job) =>
    job.title?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Pagination logic
  const indexOfLastJob = currentPage * jobsPerPage;
  const indexOfFirstJob = indexOfLastJob - jobsPerPage;
  const currentJobs = filteredJobs.slice(indexOfFirstJob, indexOfLastJob);
  const totalPages = Math.ceil(filteredJobs.length / jobsPerPage);

  // Reset page when search term changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  const paginate = (pageNumber) => setCurrentPage(pageNumber);

  return (
    <div>
      {/* Hero Header */}
      <section className="hero animate-fade-in">
        <h1 className="hero-title">
          Find Your Dream <span>Job</span> Today
        </h1>
        <p className="hero-subtitle">
          Discover thousands of career opportunities with premium brands, verified salary insights, and simple application flows.
        </p>
      </section>

      {/* Search Container */}
      <div className="search-filter-container">
        <div className="search-input-group">
          <FaSearch className="search-icon" />
          <input
            type="text"
            className="search-control"
            placeholder="Search by job title... (e.g. Developer, Designer)"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              style={{ position: "absolute", right: "16px", color: "var(--text-muted)", fontSize: "1.2rem" }}
              title="Clear search"
            >
              <FaTimesCircle />
            </button>
          )}
        </div>
      </div>

      {/* Main Section */}
      <div className="main-section" style={{ minHeight: "400px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: 700 }}>
            {searchTerm ? `Search Results (${filteredJobs.length})` : "Featured Opportunities"}
          </h2>
          <span style={{ fontSize: "0.9rem", color: "var(--text-muted)" }}>
            Showing {filteredJobs.length > 0 ? indexOfFirstJob + 1 : 0}-
            {Math.min(indexOfLastJob, filteredJobs.length)} of {filteredJobs.length} jobs
          </span>
        </div>

        {loading ? (
          /* Loading Skeletons */
          <div className="jobs-grid">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        ) : filteredJobs.length === 0 ? (
          /* No Jobs Found State */
          <div style={{ textAlign: "center", padding: "80px 20px" }}>
            <FaBriefcase style={{ fontSize: "4rem", color: "var(--text-muted)", marginBottom: "16px" }} />
            <h3>No Jobs Found</h3>
            <p style={{ color: "var(--text-secondary)", marginTop: "8px" }}>
              We couldn't find any jobs matching "{searchTerm}". Try checking your spelling or searching for a different title.
            </p>
          </div>
        ) : (
          /* Rendered Jobs List */
          <>
            <div className="jobs-grid">
              {currentJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  className="pagination-btn"
                  onClick={() => paginate(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Prev
                </button>
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((number) => (
                  <button
                    key={number}
                    className={`pagination-btn ${currentPage === number ? "active" : ""}`}
                    onClick={() => paginate(number)}
                  >
                    {number}
                  </button>
                ))}

                <button
                  className="pagination-btn"
                  onClick={() => paginate(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </div>

      <style>{`
        .animate-fade-in {
          animation: fadeIn 0.8s ease-out;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
};

export default Home;
