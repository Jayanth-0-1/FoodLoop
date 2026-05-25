import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyD21NVDuAxiBIIp4gUYongoDDAUirdbGiU",
  authDomain: "foodloop-e9cfd.firebaseapp.com",
  projectId: "foodloop-e9cfd",
  storageBucket: "foodloop-e9cfd.firebasestorage.app",
  messagingSenderId: "562123882228",
  appId: "1:562123882228:web:1c018f5e6e43d8ed23a8a1"
};


export const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);

export const auth = getAuth(app);