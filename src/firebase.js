// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: "AIzaSyDMODQL8dp4l4TqYj3BNT61mqsGEtCw-3A",
  authDomain: "movego-e5e4e.firebaseapp.com",
  projectId: "movego-e5e4e",
  storageBucket: "movego-e5e4e.appspot.com",  // Aquí corregí el dominio de storage
  messagingSenderId: "660835977825",
  appId: "1:660835977825:web:4136944434914ee825f820",
  measurementId: "G-FQZB6SDDQX"
};

// Inicializa Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const db = getFirestore(app);

export { db };
