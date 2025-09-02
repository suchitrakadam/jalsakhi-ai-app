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
      if (!['/login', '/signup'].includes(pathname)) {
        router.push('/login');
      }
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
      if (!user) {
        if (!['/login', '/signup'].includes(pathname)) {
          router.push('/login');
        }
      } else {
         if (['/login', '/signup'].includes(pathname)) {
          router.push('/chat');
        }
      }
    });

    return () => unsubscribe();
  }, [router, pathname]);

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
        <div className="flex items-center justify-center h-screen">
            <div className="flex flex-col items-center gap-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                    <Skeleton className="h-4 w-[250px]" />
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
