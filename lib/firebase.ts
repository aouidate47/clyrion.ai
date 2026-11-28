
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAnalytics, isSupported, type Analytics } from "firebase/analytics";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

export const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

let analytics: Analytics | null = null;

export async function getFirebaseAnalytics() {
  if (typeof window === "undefined") return null;

  try {
    if (!(await isSupported())) return null;

    if (!analytics) {
      analytics = getAnalytics(app);
    }

    return analytics;
  } catch (error) {
    console.error("Firebase Analytics initialization failed:", error);
    return null;
  }
}