import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getJobById, updateJob, uploadJobImage } from "../services/jobService";
import { toast } from "react-toastify";
import { FaArrowLeft, FaBriefcase, FaPhoneAlt, FaCloudUploadAlt, FaSpinner, FaTimes } from "react-icons/fa";

const EditJob = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Fetch job details on load
  useEffect(() => {
    const fetchJob = async () => {
      try {
        setLoading(true);
        const data = await getJobById(id);
        setTitle(data.title || "");
        setDescription(data.description || "");
        setPhoneNumber(data.phoneNumber || "");
        setImageUrl(data.imageUrl || "");
        setImagePreview(data.imageUrl || "");
      } catch (err) {
        console.error(err);
        toast.error("Failed to load job listing details.");
        navigate("/admin/dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id, navigate]);

  // Handle Image Selection and Preview
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please upload an image file.");
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image file size must be less than 5MB.");
      return;
    }

    setImageFile(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  // Clear Selected Image / Revert to original
  const handleClearImage = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setImageFile(null);
    setImagePreview(imageUrl); // revert to the original saved image url (if any)
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Remove original image entirely
  const handleRemoveImageEntirely = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setImageFile(null);
    setImagePreview("");
    setImageUrl("");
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
      setUpdating(true);

      // 1. Upload new image if selected
      let finalImageUrl = imageUrl;
      if (imageFile) {
        toast.info("Uploading new image... Please wait.");
        finalImageUrl = await uploadJobImage(imageFile);
      } else if (!imagePreview) {
        // Image was removed completely
        finalImageUrl = "";
      }

      // 2. Submit modifications to db
      const updatedFields = {
        title,
        description,
        phoneNumber,
        imageUrl: finalImageUrl
      };

      await updateJob(id, updatedFields);
      toast.success("Job posting updated successfully!");
      navigate("/admin/dashboard");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Failed to update job listing. Please try again.");
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", padding: "100px" }}>
        <FaSpinner className="spin" style={{ fontSize: "2.5rem", color: "var(--accent-blue)", animation: "spin 1s linear infinite" }} />
      </div>
    );
  }

  return (
    <div style={{ animation: "fadeIn 0.5s ease", maxWidth: "700px", margin: "0 auto" }}>
      <Link to="/admin/dashboard" className="btn btn-secondary" style={{ width: "fit-content", marginBottom: "20px" }}>
        <FaArrowLeft /> Back to Dashboard
      </Link>

      <div className="card" style={{ padding: "30px" }}>
        <h1 style={{ fontSize: "1.8rem", fontWeight: 800, marginBottom: "8px" }}>Edit Job Listing</h1>
        <p style={{ color: "var(--text-secondary)", marginBottom: "24px" }}>
          Modify the fields below to update the job posting.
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
                  onClick={handleRemoveImageEntirely}
                  className="btn btn-danger btn-icon"
                  style={{
                    position: "absolute",
                    top: "10px",
                    right: "10px",
                    width: "30px",
                    height: "30px",
                    zIndex: 20
                  }}
                  title="Remove image completely"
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
                disabled={updating}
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
                disabled={updating}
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
              placeholder="Provide job details, responsibilities..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={updating}
              required
            />
          </div>

          {/* Submit Action */}
          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: "100%", height: "46px" }}
            disabled={updating}
          >
            {updating ? (
              <FaSpinner className="spin" style={{ animation: "spin 1s linear infinite" }} />
            ) : (
              "Save Changes"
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

export default EditJob;
