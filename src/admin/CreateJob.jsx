import React, { useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { createJob, uploadJobImage } from "../services/jobService";
import { useAuth } from "../hooks/useAuth";
import { toast } from "react-toastify";
import { FaArrowLeft, FaBriefcase, FaPhoneAlt, FaCloudUploadAlt, FaSpinner, FaTimes } from "react-icons/fa";

const CreateJob = () => {
  const { userDetails } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  
  const [loading, setLoading] = useState(false);

  // Handle Image Selection and Preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Verify file size and type
    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB.");
      return;
    }

    setImageFile(file);

    // Create a local object URL for instant browser preview
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  // Clear Image
  const handleClearImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setImageFile(null);
    setImagePreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Form Submit handler
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!title || !description || !phoneNumber) {
      toast.error("Please fill in all required fields (Title, Description, Contact Number).");
      return;
    }

    try {
      setLoading(true);

      // 1. Upload image to Storage (returns empty string if no image)
      let imageUrl = "";
      if (imageFile) {
        toast.info("Uploading image... Please wait.");
        imageUrl = await uploadJobImage(imageFile);
      }

      // 2. Submit job record to Firestore
      const jobData = {
        title,
        description,
        phoneNumber,
        imageUrl,
        createdBy: userDetails?.name || userDetails?.email || "Admin"
      };

      await createJob(jobData);
      toast.success("Job posting created successfully!");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to create job posting. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ animation: "fadeIn 0.5s ease", maxWidth: "700px", margin: "0 auto" }}>
      <Link to="/admin/dashboard" className="btn btn-secondary" style={{ width: "fit-content", marginBottom: "20px" }}>
        <FaArrowLeft /> Back to Dashboard
      </Link>

      <div className="card" style={{ padding: "30px" }}>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "8px" }}>Post a New Job</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
          Fill in the details below to publish a new job opening.
        </p>

        <form onSubmit={handleSubmit}>
          {/* Image Upload Input */}
          <div className="form-group">
            <label className="form-label">Job Banner Image</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              ref={fileInputRef}
              style={{ display: "none" }}
            />
            
            {imagePreview ? (
              <div
                className="image-upload-preview"
                style={{ position: "relative" }}
                onClick={() => fileInputRef.current.click()}
              >
                <img src={imagePreview} alt="Preview" />
                <button
                  onClick={handleClearImage}
                  className="btn btn-danger btn-icon"
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    width: "30px",
                    height: "30px",
                    zIndex: 20
                  }}
                  title="Remove image"
                >
                  <FaTimes style={{ fontSize: "0.8rem" }} />
                </button>
              </div>
            ) : (
              <div className="image-upload-preview" onClick={() => fileInputRef.current.click()}>
                <FaCloudUploadAlt className="image-upload-icon" />
                <div style={{ fontWeight: 600 }}>Click to upload an image</div>
                <div style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "4px" }}>
                  PNG, JPG or WEBP (Max 5MB)
                </div>
              </div>
            )}
          </div>

          {/* Job Title */}
          <div className="form-group">
            <label className="form-label" htmlFor="title">
              Job Title <span style={{ color: "var(--danger)" }}>*</span>
            </label>
            <div style={{ position: "relative" }}>
              <FaBriefcase style={{ position: "absolute", left: "14px", top: "15px", color: "var(--text-muted)" }} />
              <input
                type="text"
                id="title"
                className="form-control"
                style={{ paddingLeft: "42px", width: "100%" }}
                placeholder="e.g. Senior Software Engineer"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          {/* Contact Number */}
          <div className="form-group">
            <label className="form-label" htmlFor="phone">
              Contact Number <span style={{ color: "var(--danger)" }}>*</span>
            </label>
            <div style={{ position: "relative" }}>
              <FaPhoneAlt style={{ position: "absolute", left: "14px", top: "15px", color: "var(--text-muted)", fontSize: "0.9rem" }} />
              <input
                type="tel"
                id="phone"
                className="form-control"
                style={{ paddingLeft: "42px", width: "100%" }}
                placeholder="e.g. +1 (555) 019-2834"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          {/* Job Description */}
          <div className="form-group" style={{ marginBottom: "24px" }}>
            <label className="form-label" htmlFor="description">
              Job Description <span style={{ color: "var(--danger)" }}>*</span>
            </label>
            <textarea
              id="description"
              className="form-control"
              style={{ minHeight: "180px", resize: "vertical", width: "100%" }}
              placeholder="Provide a comprehensive job description, including duties, key requirements, salary details, and benefits..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={loading}
              required
            />
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", height: "46px" }}
            disabled={loading}
          >
            {loading ? (
              <FaSpinner className="spin" style={{ animation: "spin 1s linear infinite" }} />
            ) : (
              "Publish Job Listing"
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
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default CreateJob;
