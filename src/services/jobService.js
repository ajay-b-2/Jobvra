import {
  collection,
  addDoc,
  getDocs,
  doc,
  getDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, isFirebaseConfigured } from "./firebase";

// Mock Jobs for Demo Mode
const MOCK_JOBS = [
  {
    id: "mock-job-1",
    title: "Senior React Developer",
    description: "We are seeking a talented Senior React.js Developer to build next-generation web platforms. You will collaborate with design and product teams to implement high-performance, fluid, and accessible web experiences. Requirements: 5+ years of React experience, state management, and modern CSS architectures.",
    phoneNumber: "+1 (555) 019-2834",
    imageUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800&auto=format&fit=crop&q=60",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    createdBy: "Admin User"
  },
  {
    id: "mock-job-2",
    title: "Product Designer (UI/UX)",
    description: "Join our design studio and craft beautiful, user-centered digital products. We value simplicity, clean typography, and outstanding user research. You will lead the transition from mockups to high-fidelity clickable prototype designs. Mastery of Figma and interactive prototyping is required.",
    phoneNumber: "+1 (555) 014-9876",
    imageUrl: "https://images.unsplash.com/photo-1561070791-26c113006238?w=800&auto=format&fit=crop&q=60",
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), // 5 days ago
    createdBy: "Admin User"
  },
  {
    id: "mock-job-3",
    title: "Full Stack Engineer",
    description: "Looking for a versatile Full Stack Developer skilled in Node.js, Express, and React. You will own features end-to-end, design RESTful APIs, and configure relational and non-relational database schemas. Familiarity with cloud services (AWS/GCP) and CI/CD pipelines is a huge plus.",
    phoneNumber: "+1 (555) 012-3456",
    imageUrl: "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=60",
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
    createdBy: "Admin User"
  },
  {
    id: "mock-job-4",
    title: "Digital Marketing Specialist",
    description: "Grow our digital presence and drive lead generation. The candidate will run paid advertisement campaigns (Google Ads, Meta Ads), optimize search engine discovery (SEO), and analyze customer journey analytics. Strong data visualization and copywriting skills required.",
    phoneNumber: "+1 (555) 015-8822",
    imageUrl: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&auto=format&fit=crop&q=60",
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(), // 10 days ago
    createdBy: "Admin User"
  },
  {
    id: "mock-job-5",
    title: "Mobile App Developer (Flutter)",
    description: "Develop high-performance native iOS and Android apps using Flutter. You will work closely with native platform APIs, design reusable widgets, optimize rendering frames, and publish updates to App Store and Google Play. Requirements: 3+ years in Flutter and Dart.",
    phoneNumber: "+1 (555) 017-7733",
    imageUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=800&auto=format&fit=crop&q=60",
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000).toISOString(), // 12 days ago
    createdBy: "Admin User"
  }
];

// Helper to initialize local storage jobs if empty
const initDemoJobs = () => {
  if (!localStorage.getItem("demo_jobs")) {
    localStorage.setItem("demo_jobs", JSON.stringify(MOCK_JOBS));
  }
};

// Image upload utility
export const uploadJobImage = async (file) => {
  if (!file) return "";
  
  if (isFirebaseConfigured) {
    const fileRef = ref(storage, `job_images/${Date.now()}_${file.name}`);
    await uploadBytes(fileRef, file);
    return await getDownloadURL(fileRef);
  } else {
    // In Demo Mode, convert file to base64 for local persistence preview
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }
};

// GET ALL JOBS
export const getAllJobs = async () => {
  if (isFirebaseConfigured) {
    const jobsCol = collection(db, "jobs");
    const q = query(jobsCol, orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } else {
    initDemoJobs();
    // Simulate delay
    return new Promise((resolve) => {
      setTimeout(() => {
        const jobs = JSON.parse(localStorage.getItem("demo_jobs") || "[]");
        // Sort by createdAt descending
        const sorted = [...jobs].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        resolve(sorted);
      }, 700);
    });
  }
};

// GET JOB BY ID
export const getJobById = async (id) => {
  if (isFirebaseConfigured) {
    const docRef = doc(db, "jobs", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    throw new Error("Job not found");
  } else {
    initDemoJobs();
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const jobs = JSON.parse(localStorage.getItem("demo_jobs") || "[]");
        const job = jobs.find(j => j.id === id);
        if (job) {
          resolve(job);
        } else {
          reject(new Error("Job not found"));
        }
      }, 500);
    });
  }
};

// CREATE JOB
export const createJob = async (jobData) => {
  const newJob = {
    ...jobData,
    createdAt: isFirebaseConfigured ? new Date() : new Date().toISOString()
  };

  if (isFirebaseConfigured) {
    const docRef = await addDoc(collection(db, "jobs"), newJob);
    return { id: docRef.id, ...newJob };
  } else {
    initDemoJobs();
    return new Promise((resolve) => {
      setTimeout(() => {
        const jobs = JSON.parse(localStorage.getItem("demo_jobs") || "[]");
        const createdJob = {
          id: `mock-job-${Date.now()}`,
          ...newJob
        };
        jobs.push(createdJob);
        localStorage.setItem("demo_jobs", JSON.stringify(jobs));
        resolve(createdJob);
      }, 500);
    });
  }
};

// UPDATE JOB
export const updateJob = async (id, updatedData) => {
  if (isFirebaseConfigured) {
    const docRef = doc(db, "jobs", id);
    await updateDoc(docRef, updatedData);
    return { id, ...updatedData };
  } else {
    initDemoJobs();
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const jobs = JSON.parse(localStorage.getItem("demo_jobs") || "[]");
        const index = jobs.findIndex(j => j.id === id);
        if (index !== -1) {
          const original = jobs[index];
          const updated = { ...original, ...updatedData };
          jobs[index] = updated;
          localStorage.setItem("demo_jobs", JSON.stringify(jobs));
          resolve(updated);
        } else {
          reject(new Error("Job not found"));
        }
      }, 500);
    });
  }
};

// DELETE JOB
export const deleteJob = async (id) => {
  if (isFirebaseConfigured) {
    const docRef = doc(db, "jobs", id);
    await deleteDoc(docRef);
    return id;
  } else {
    initDemoJobs();
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const jobs = JSON.parse(localStorage.getItem("demo_jobs") || "[]");
        const filtered = jobs.filter(j => j.id !== id);
        if (filtered.length !== jobs.length) {
          localStorage.setItem("demo_jobs", JSON.stringify(filtered));
          resolve(id);
        } else {
          reject(new Error("Job not found"));
        }
      }, 500);
    });
  }
};
