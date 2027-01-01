import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { auth, googleProvider, isVerifiedOwner, testConnection } from './firebase.ts';

interface AuthContextValue {
  user: User | null;
  authReady: boolean;
  isOwner: boolean;
  signInError: string | null;
  signingIn: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  authReady: false,
  isOwner: false,
  signInError: null,
  signingIn: false,
  signInWithGoogle: async () => {},
  signOutUser: async () => {},
  clearError: () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [signInError, setSignInError] = useState<string | null>(null);

  useEffect(() => {
    void testConnection();
    const unsubscribe = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setSignInError(null);
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to sign in with Google right now.';
      if (!message.includes('popup-closed-by-user')) {
        setSignInError(message);
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutUser = useCallback(async () => {
    setSignInError(null);
    await signOut(auth);
  }, []);

  const clearError = useCallback(() => setSignInError(null), []);

  const isOwner = useMemo(() => isVerifiedOwner(user), [user]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      authReady,
      isOwner,
      signInError,
      signingIn,
      signInWithGoogle,
      signOutUser,
      clearError,
    }),
    [user, authReady, isOwner, signInError, signingIn, signInWithGoogle, signOutUser, clearError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
