import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  GoogleAuthProvider,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
// Auth SANS résolveur popup/redirect : Firebase ne charge plus l'iframe
// /__/auth/iframe.js (~93 Ko, ~1,5 s de chaîne critique) au démarrage de chaque
// page. Le résolveur (browserPopupRedirectResolver) est fourni uniquement au
// moment d'une connexion Google (voir AuthContext). La session déjà enregistrée
// est relue depuis IndexedDB sans iframe.
function createAuth() {
  if (typeof window === "undefined") return getAuth(app);
  try {
    return initializeAuth(app, {
      persistence: [indexedDBLocalPersistence, browserLocalPersistence, browserSessionPersistence],
    });
  } catch {
    // Déjà initialisé (rechargement à chaud, etc.)
    return getAuth(app);
  }
}
export const auth = createAuth();
export const db = getFirestore(app);
export const googleProvider = new GoogleAuthProvider();
