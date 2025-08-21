// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyC2EqmLPnZ4Dl3QPhaOJljRaunHiTlTIWI",
  authDomain: "hsof-blood-donor-finder.firebaseapp.com",
  projectId: "hsof-blood-donor-finder",
  storageBucket: "hsof-blood-donor-finder.firebasestorage.app",
  messagingSenderId: "870843281958",
  appId: "1:870843281958:web:a0b8e1c199e332897aace7",
  measurementId: "G-KBXDC247GC"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);