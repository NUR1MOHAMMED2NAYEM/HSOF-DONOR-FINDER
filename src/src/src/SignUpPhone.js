// src/SignUpPhone.js
import React, { useState } from "react";
import { auth, db, getRecaptchaVerifier } from "./firebase";
import { signInWithPhoneNumber } from "firebase/auth";
import { doc, setDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";

export default function SignUpPhone() {
  const [phone, setPhone] = useState(""); // controlled
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // ensure recaptcha exists; it will be invisible by default
      const verifier = getRecaptchaVerifier("recaptcha-container");
      const confirmationResult = await signInWithPhoneNumber(auth, phone, verifier);
      // store confirmationResult in window to use in OTP verify page
      window.confirmationResult = confirmationResult;
      // navigate to OTP verify page (you can pass name/phone via state or save temporarily)
      navigate("/verify-otp", { state: { name, phone } });
    } catch (err) {
      alert("OTP পাঠাতে সমস্যা: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 420, margin: "auto", padding: 16 }}>
      <h2>Sign up with Phone</h2>
      <form onSubmit={handleSendOtp}>
        <input
          type="text"
          placeholder="+8801712345678"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Full name (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <div id="recaptcha-container" /> {/* recaptcha container */}
        <button type="submit" disabled={loading}>
          {loading ? "Sending..." : "Send OTP"}
        </button>
      </form>
    </div>
  );
}
