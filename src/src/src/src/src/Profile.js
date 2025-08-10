// src/Profile.js
import React, { useEffect, useState } from "react";
import { auth, db } from "./firebase";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function Profile() {
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const user = auth.currentUser;
      if (!user) {
        navigate("/"); // redirect to signup/login
        return;
      }
      const docRef = doc(db, "users", user.uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        setUserData(docSnap.data());
      } else {
        // if Firestore doc missing, you may create a default or redirect
        setUserData({ name: user.displayName || "", phone: user.phoneNumber || "", email: user.email || "" });
      }
    };
    fetchProfile();
  }, [navigate]);

  if (!userData) return <p>Loading profile...</p>;

  return (
    <div style={{ maxWidth: 640, margin: "auto", padding: 16 }}>
      <h2>My Profile</h2>
      <p><strong>Name:</strong> {userData.name}</p>
      <p><strong>Phone:</strong> {userData.phone}</p>
      <p><strong>Email:</strong> {userData.email || "—"}</p>
    </div>
  );
}
