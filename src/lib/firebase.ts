// Import the functions you need from the SDKs you need
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
const firebaseConfig = {
  "projectId": "lifeline-connect-bexbo",
  "appId": "1:1050612940742:web:60e65f9d806585317f3cc7",
  "storageBucket": "lifeline-connect-bexbo.firebasestorage.app",
  "apiKey": "AIzaSyDeI9NQWUlyrlccSKnOCo_CX4HE3BaDKVY",
  "authDomain": "lifeline-connect-bexbo.firebaseapp.com",
  "measurementId": "",
  "messagingSenderId": "1050612940742"
};

// Initialize Firebase
let app;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApps()[0];
}

const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };
