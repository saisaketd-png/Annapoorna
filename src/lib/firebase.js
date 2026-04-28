// Firebase v10 modular SDK
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, doc, setDoc, onSnapshot } from 'firebase/firestore';

// ---------------------------------------------------------------
// TODO: Replace with your Firebase project credentials from
//       https://console.firebase.google.com → Project Settings
// ---------------------------------------------------------------
const firebaseConfig = {
  apiKey:            "YOUR_API_KEY",
  authDomain:        "YOUR_PROJECT.firebaseapp.com",
  projectId:         "YOUR_PROJECT_ID",
  storageBucket:     "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId:             "YOUR_APP_ID",
};

const app = initializeApp(firebaseConfig);
export const db  = getFirestore(app);
export { collection, doc, setDoc, onSnapshot };
