import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

// Replace these with your actual Firebase config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyDoRr6x04LwcvtVUy6aKdxZqK95MFyKuvE",
  authDomain: "digiattend-2c1bf.firebaseapp.com",
  projectId: "digiattend-2c1bf",
  storageBucket: "digiattend-2c1bf.firebasestorage.app",
  messagingSenderId: "1082031012739",
  appId: "1:1082031012739:web:eff1968b21f43f97ca54b6",
};
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export { messaging, getToken, onMessage };