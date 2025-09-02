
'use client';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signOut, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth, isFirebaseEnabled } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<void>;
  signup: (email: string, pass: string) => Promise<any>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  signup: async () => {},
});

export const AuthProvider = ({ children }: {children: React.ReactNode}) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseEnabled) {
        setLoading(false);
        setUser(null); // Explicitly set user to null if firebase is not enabled
        console.warn("Firebase is not configured. Authentication is disabled.");
        return;
    }
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);
  
  const login = (email: string, pass: string) => {
    if (!isFirebaseEnabled) {
        const error = new Error("Firebase is not configured. Please check your environment variables.");
        console.error(error);
        return Promise.reject(error);
    }
    return signInWithEmailAndPassword(auth, email, pass);
  };
  
  const signup = (email: string, pass: string) => {
    if (!isFirebaseEnabled) {
      const error = new Error("Firebase is not configured. Please check your environment variables.");
      console.error(error);
      return Promise.reject(error);
    }
    return createUserWithEmailAndPassword(auth, email, pass);
  };

  const logout = async () => {
    if (!isFirebaseEnabled) {
        setUser(null);
        return Promise.resolve();
    };
    await signOut(auth);
    setUser(null);
  };
  
  return (
    <AuthContext.Provider value={{ user, loading, login, logout, signup }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
