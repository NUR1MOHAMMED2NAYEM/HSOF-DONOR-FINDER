// Import the functions you nee// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDeI9NQWUlyrlccSKnOCo_CX4HE3BaDKVY",
  authDomain: "lifeline-connect-bexbo.firebaseapp.com",
  projectId: "lifeline-connect-bexbo",
  storageBucket: "lifeline-connect-bexbo.firebasestorage.app",
  messagingSenderId: "1050612940742",
  appId: "1:1050612940742:web:60e65f9d806585317f3cc7"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);


// Exports
export const auth = getAuth(app);
export const db = getFirestore(app);

// Helper to create/return recaptcha verifier (for phone auth)
export function getRecaptchaVerifier(containerId = "recaptcha-container") {
  // Avoid recreating if already exists
  if (typeof window !== "undefined" && !window.recaptchaVerifier) {
    window.recaptchaVerifier = new RecaptchaVerifier(
      containerId,
      {
        size: "invisible", // or "normal" to show widget
        callback: (response) => {
          // reCAPTCHA solved
        }
      },
      auth
    );
  }
  return window.recaptchaVerifier;
}

export default app;