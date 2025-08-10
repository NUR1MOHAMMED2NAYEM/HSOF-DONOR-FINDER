// src/OTPVerify.js
import React, { useState } from "react";
import { auth, db } from "./firebase";
import { useLocation, useNavigate } from "react-router-dom";
import { signInWithCredential, PhoneAuthProvider } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";

export default function OTPVerify() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { name, phone } = location.state || {};

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // if using confirmationResult (preferred)
      if (window.confirmationResult) {
        const result = await window.confirmationResult.confirm(otp);
        const user = result.user;
        // Save user extra data to Firestore
        await setDoc(doc(db, "users", user.uid), {
          name: name || "",
          phone: phone || user.phoneNumber || "",
          createdAt: new Date().toISOString()
        });
        navigate("/profile");
        return;
      }
      // fallback using credential (if you have verificationId)
      // const credential = PhoneAuthProvider.credential(verificationId, otp);
      // const result = await signInWithCredential(auth, credential);
    } catch (err) {
      alert("OTP verification failed: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "auto", padding: 16 }}>
      <h2>Enter OTP</h2>
      <form onSubmit={handleVerify}>
        <input
          type="text"
          placeholder="Enter OTP"
          value={otp}
          onChange={(e) => setOtp(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Verifying..." : "Verify OTP"}
        </button>
      </form>
    </div>
  );
}
