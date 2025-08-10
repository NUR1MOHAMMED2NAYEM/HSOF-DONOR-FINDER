// src/App.js
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import SignUpPhone from "./SignUpPhone";
import OTPVerify from "./OTPVerify";
import Profile from "./Profile";

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<SignUpPhone />} />
        <Route path="/verify-otp" element={<OTPVerify />} />
        <Route path="/profile" element={<Profile />} />
      </Routes>
    </Router>
  );
}
