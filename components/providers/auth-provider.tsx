"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { toast } from "sonner";
import { googleProvider, getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase/client";
import { ensureBoardlyBootstrap } from "@/lib/firestore/bootstrap";

interface AuthContextValue {
  user: User | null;
  status: "loading" | "authenticated" | "unauthenticated" | "error";
  error: string | null;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (name: string, email: string, password: string) => Promise<void>;
  logOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthContextValue["status"]>(() =>
    isFirebaseConfigured ? "loading" : "error",
  );
  const [error, setError] = useState<string | null>(() =>
    isFirebaseConfigured
      ? null
      : "Firebase is not configured. Add the environment variables from .env.example.",
  );

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }

    const unsubscribe = onAuthStateChanged(getFirebaseAuth(), async (nextUser) => {
      if (!nextUser) {
        setUser(null);
        setStatus("unauthenticated");
        return;
      }

      setStatus("loading");
      setUser(nextUser);

      try {
        await ensureBoardlyBootstrap(nextUser);
        setStatus("authenticated");
        setError(null);
      } catch (bootstrapError) {
        console.error(bootstrapError);
        setStatus("error");
        setError(
          bootstrapError instanceof Error
            ? bootstrapError.message
            : "Unable to initialize your workspace.",
        );
      }
    });

    return unsubscribe;
  }, []);

  async function signInWithGoogle() {
    try {
      await signInWithPopup(getFirebaseAuth(), googleProvider);
    } catch (signInError) {
      toast.error("Google sign-in failed.");
      throw signInError;
    }
  }

  async function signInWithEmail(email: string, password: string) {
    await signInWithEmailAndPassword(getFirebaseAuth(), email, password);
  }

  async function signUpWithEmail(name: string, email: string, password: string) {
    const credentials = await createUserWithEmailAndPassword(
      getFirebaseAuth(),
      email,
      password,
    );
    await updateProfile(credentials.user, { displayName: name });
  }

  async function logOut() {
    await signOut(getFirebaseAuth());
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        status,
        error,
        signInWithGoogle,
        signInWithEmail,
        signUpWithEmail,
        logOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider.");
  }

  return context;
}
