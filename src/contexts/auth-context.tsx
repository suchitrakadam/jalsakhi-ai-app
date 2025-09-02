'use client';
import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import {
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
} from 'firebase/auth';
import { auth, isFirebaseEnabled } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';
import { Logo } from '@/components/icons';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, pass: string) => Promise<any>;
  signup: (email: string, pass: string) => Promise<any>;
  logout: () => Promise<any>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isFirebaseEnabled) {
      setLoading(false);
      // No automatic redirection from here to avoid server/client mismatch
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (loading) return; // Don't do anything until auth state is confirmed

    const isAuthPage = pathname === '/login' || pathname === '/signup';

    if (!user && !isAuthPage) {
      router.push('/login');
    } else if (user && isAuthPage) {
      router.push('/chat');
    }
  }, [user, loading, pathname, router]);

  const login = (email: string, pass: string) => {
    if (!isFirebaseEnabled) return Promise.reject(new Error("Firebase is not configured. Please check your environment variables."));
    return signInWithEmailAndPassword(auth, email, pass);
  };

  const signup = (email: string, pass: string) => {
     if (!isFirebaseEnabled) return Promise.reject(new Error("Firebase is not configured. Please check your environment variables."));
    return createUserWithEmailAndPassword(auth, email, pass);
  };

  const logout = () => {
     if (!isFirebaseEnabled) return Promise.reject(new Error("Firebase is not configured. Please check your environment variables."));
    return signOut(auth);
  };

  if (loading) {
    return (
        <div className="flex h-screen w-full items-center justify-center bg-background">
            <div className="flex flex-col items-center gap-4">
                <Logo className="w-12 h-12 text-primary animate-pulse" />
                <div className="flex flex-col items-center gap-2">
                    <Skeleton className="h-4 w-[150px]" />
                    <Skeleton className="h-4 w-[200px]" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);