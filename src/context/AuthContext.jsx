import React, { createContext, useState, useEffect } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  arrayUnion,
  arrayRemove
} from "firebase/firestore";
import { auth, db, isFirebaseConfigured } from "../services/firebase";

export const AuthContext = createContext();

// Pre-seeded mock accounts for Demo Mode
const MOCK_ADMIN = {
  uid: "mock-admin-id",
  name: "Admin User",
  email: "admin@jobseeker.com",
  role: "admin",
  savedJobs: []
};

const MOCK_USER = {
  uid: "mock-user-id",
  name: "Jane Doe",
  email: "user@jobseeker.com",
  role: "user",
  savedJobs: ["mock-job-1"]
};

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  // Load user from Firebase or Mock LocalStorage on mount
  useEffect(() => {
    if (isFirebaseConfigured) {
      const unsubscribe = onAuthStateChanged(auth, async (user) => {
        if (user) {
          setCurrentUser(user);
          // Fetch additional user details (role, name, savedJobs) from Firestore
          try {
            const userDocRef = doc(db, "users", user.uid);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
              setUserDetails(userDoc.data());
            } else {
              // Fallback if doc doesn't exist
              const newDetails = {
                uid: user.uid,
                name: user.displayName || "User",
                email: user.email,
                role: "user",
                savedJobs: []
              };
              await setDoc(userDocRef, newDetails);
              setUserDetails(newDetails);
            }
          } catch (err) {
            console.error("Error fetching user details from Firestore: ", err);
          }
        } else {
          setCurrentUser(null);
          setUserDetails(null);
        }
        setLoading(false);
      });

      return unsubscribe;
    } else {
      // Demo Mode auth state restoration
      const storedUser = localStorage.getItem("demo_current_user");
      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
        setCurrentUser({ uid: parsedUser.uid, email: parsedUser.email });
        setUserDetails(parsedUser);
      }
      setLoading(false);
    }
  }, []);

  // REGISTER Function
  const registerUser = async (email, password, name, role = "user") => {
    if (isFirebaseConfigured) {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      const newDetails = {
        uid: user.uid,
        name: name,
        email: email,
        role: role,
        savedJobs: []
      };

      // Write details to Firestore
      await setDoc(doc(db, "users", user.uid), newDetails);
      setUserDetails(newDetails);
      setCurrentUser(user);
      return newDetails;
    } else {
      // Demo Mode Registration
      const mockUsers = JSON.parse(localStorage.getItem("demo_users") || "[]");
      if (mockUsers.some(u => u.email === email)) {
        throw new Error("Email already registered in Demo Mode.");
      }

      const newMockUser = {
        uid: `mock-uid-${Date.now()}`,
        name: name,
        email: email,
        role: role,
        savedJobs: []
      };

      mockUsers.push(newMockUser);
      localStorage.setItem("demo_users", JSON.stringify(mockUsers));
      localStorage.setItem("demo_current_user", JSON.stringify(newMockUser));
      
      setCurrentUser({ uid: newMockUser.uid, email: newMockUser.email });
      setUserDetails(newMockUser);
      return newMockUser;
    }
  };

  // LOGIN Function
  const loginUser = async (email, password) => {
    if (isFirebaseConfigured) {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Fetch user details from Firestore
      const userDocRef = doc(db, "users", user.uid);
      const userDoc = await getDoc(userDocRef);
      if (userDoc.exists()) {
        setUserDetails(userDoc.data());
      }
      setCurrentUser(user);
      return user;
    } else {
      // Demo Mode Login
      // Check pre-seeded mock users or localStorage registered users
      const demoUsers = JSON.parse(localStorage.getItem("demo_users") || "[]");
      
      // Combine pre-seeded and registered
      const allUsers = [MOCK_ADMIN, MOCK_USER, ...demoUsers];
      const match = allUsers.find(u => u.email === email);

      if (match) {
        // Simple password check (accepting any password for pre-seeded, or checking "admin123"/"user123")
        if (
          (match.email === MOCK_ADMIN.email && password !== "admin123") ||
          (match.email === MOCK_USER.email && password !== "user123")
        ) {
          throw new Error("Invalid password for pre-seeded demo user.");
        }
        
        localStorage.setItem("demo_current_user", JSON.stringify(match));
        setCurrentUser({ uid: match.uid, email: match.email });
        setUserDetails(match);
        return match;
      } else {
        throw new Error("User not found in Demo Mode. Try admin@jobseeker.com (admin123) or register a new account.");
      }
    }
  };

  // LOGOUT Function
  const logoutUser = async () => {
    if (isFirebaseConfigured) {
      await signOut(auth);
    } else {
      localStorage.removeItem("demo_current_user");
      setCurrentUser(null);
      setUserDetails(null);
    }
  };

  // TOGGLE FAVORITE JOB Function
  const toggleSaveJob = async (jobId) => {
    if (!currentUser) {
      throw new Error("Authentication required to save jobs.");
    }

    const isSaved = userDetails?.savedJobs?.includes(jobId);

    if (isFirebaseConfigured) {
      const userDocRef = doc(db, "users", currentUser.uid);
      await updateDoc(userDocRef, {
        savedJobs: isSaved ? arrayRemove(jobId) : arrayUnion(jobId)
      });

      // Update local state
      setUserDetails(prev => ({
        ...prev,
        savedJobs: isSaved 
          ? prev.savedJobs.filter(id => id !== jobId) 
          : [...(prev.savedJobs || []), jobId]
      }));
    } else {
      // Demo Mode update
      const updatedDetails = {
        ...userDetails,
        savedJobs: isSaved
          ? userDetails.savedJobs.filter(id => id !== jobId)
          : [...(userDetails.savedJobs || []), jobId]
      };

      setUserDetails(updatedDetails);
      localStorage.setItem("demo_current_user", JSON.stringify(updatedDetails));

      // Also sync back to registered users list in localStorage
      const demoUsers = JSON.parse(localStorage.getItem("demo_users") || "[]");
      const updatedUsers = demoUsers.map(u => u.uid === userDetails.uid ? updatedDetails : u);
      localStorage.setItem("demo_users", JSON.stringify(updatedUsers));
    }
  };

  const isAdmin = userDetails?.role === "admin";

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userDetails,
        loading,
        isFirebaseConfigured,
        isAdmin,
        registerUser,
        loginUser,
        logoutUser,
        toggleSaveJob
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
