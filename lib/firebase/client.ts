"use client";

import { initializeApp, getApp, getApps, type FirebaseApp } from "firebase/app";
import {
  GoogleAuthProvider,
  browserLocalPersistence,
  connectAuthEmulator,
  getAuth,
  setPersistence,
  type Auth,
} from "firebase/auth";
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore,
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

export const isFirebaseConfigured = Object.values(firebaseConfig).every(Boolean);
export const useAuthEmulator =
  process.env.NEXT_PUBLIC_USE_FIREBASE_AUTH_EMULATOR === "true" ||
  (process.env.NEXT_PUBLIC_USE_FIREBASE_AUTH_EMULATOR == null &&
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true");
export const useFirestoreEmulator =
  process.env.NEXT_PUBLIC_USE_FIRESTORE_EMULATOR === "true" ||
  (process.env.NEXT_PUBLIC_USE_FIRESTORE_EMULATOR == null &&
    process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true");

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let firestore: Firestore | null = null;
let hasConnectedAuthEmulator = false;
let hasConnectedFirestoreEmulator = false;
let hasSetPersistence = false;

function getFirebaseApp() {
  if (!isFirebaseConfigured) {
    throw new Error("Firebase environment variables are missing.");
  }

  if (app) {
    return app;
  }

  app = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return app;
}

export function getFirebaseAuth() {
  if (auth) {
    return auth;
  }

  auth = getAuth(getFirebaseApp());

  if (useAuthEmulator && !hasConnectedAuthEmulator) {
    connectAuthEmulator(auth, "http://127.0.0.1:9099", {
      disableWarnings: true,
    });
    hasConnectedAuthEmulator = true;
  }

  if (!hasSetPersistence) {
    void setPersistence(auth, browserLocalPersistence);
    hasSetPersistence = true;
  }

  return auth;
}

export function getFirebaseDb() {
  if (firestore) {
    return firestore;
  }

  firestore = initializeFirestore(getFirebaseApp(), {
    localCache: persistentLocalCache({
      tabManager: persistentMultipleTabManager(),
    }),
    ignoreUndefinedProperties: true,
  });

  if (useFirestoreEmulator && !hasConnectedFirestoreEmulator) {
    connectFirestoreEmulator(firestore, "127.0.0.1", 8080);
    hasConnectedFirestoreEmulator = true;
  }

  return firestore;
}

export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
