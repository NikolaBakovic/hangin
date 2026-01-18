import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBGYYLKPr2sT_L5ZHdgNFi7fR-56qvyQFM",
  authDomain: "hangin-71cc9.firebaseapp.com",
  projectId: "hangin-71cc9",
  storageBucket: "hangin-71cc9.firebasestorage.app",
  messagingSenderId: "108189080751",
  appId: "1:108189080751:web:feec5b4833301db4ed485a",
  measurementId: "G-4L3JR1MR95"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);