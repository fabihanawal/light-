import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase/config';
import { UserProfile } from '../types';
import { useToast } from './ToastContext';

interface AuthContextValue {
  user: User | null;
  profile: UserProfile | null;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  signInWithGoogle: () => Promise<User | null>;
  signOutUser: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  profile: null,
  authReady: false,
  isAdmin: false,
  signingIn: false,
  signInWithGoogle: async () => null,
  signOutUser: async () => {},
  refreshProfile: async () => {},
});

const DEFAULT_ADMIN_EMAILS = ['tayebkjl@gmail.com'];

function getConfiguredAdminEmails(): string[] {
  const envRaw = String(import.meta.env.VITE_ADMIN_EMAILS || '');
  const envList = envRaw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ADMIN_EMAILS, ...envList]));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const { showToast } = useToast();

  const loadUserProfile = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    const userRef = doc(db, 'users', uid);

    let snap;
    try {
      snap = await getDoc(userRef);
    } catch (err) {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      return;
    }

    if (snap.exists()) {
      setProfile(snap.data() as UserProfile);
    } else {
      const initialData: UserProfile = {
        uid,
        email: (firebaseUser.email || '').trim().toLowerCase(),
        photoURL: (firebaseUser.photoURL || '').slice(0, 1000),
        fullName: '',
        phone: '',
        age: 0,
        institution: '',
        profileComplete: false,
        declarationAccepted: false,
        freeEntriesUsed: 0,
        paidCredits: 0,
        gamesPlayed: 0,
        bestScore: 0,
        bestTimeMs: 0,
        disqualified: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      try {
        await setDoc(userRef, initialData);
        setProfile({
          ...initialData,
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
        return;
      }
    }

    // Check admin status from env allowlist + /admins/{uid}
    const emailLower = (firebaseUser.email || '').toLowerCase();
    const allowlist = getConfiguredAdminEmails();
    if (firebaseUser.emailVerified && allowlist.includes(emailLower)) {
      setIsAdmin(true);
    } else {
      try {
        const adminSnap = await getDoc(doc(db, 'admins', uid));
        setIsAdmin(adminSnap.exists());
      } catch {
        setIsAdmin(false);
      }
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        try {
          await loadUserProfile(firebaseUser);
        } catch {
          // Error already logged by handleFirestoreError
        }
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, [loadUserProfile]);

  const signInWithGoogle = useCallback(async () => {
    setSigningIn(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      showToast('সফলভাবে লগইন হয়েছে!', 'success');
      return cred.user;
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        showToast('লগইন উইন্ডো বন্ধ করা হয়েছে।', 'info');
      } else {
        showToast('লগইন করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'error');
        console.error(err);
      }
      return null;
    } finally {
      setSigningIn(false);
    }
  }, [showToast]);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
    showToast('সফলভাবে লগআউট হয়েছে।', 'info');
  }, [showToast]);

  const refreshProfile = useCallback(async () => {
    if (auth.currentUser) {
      await loadUserProfile(auth.currentUser);
    }
  }, [loadUserProfile]);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        signingIn,
        signInWithGoogle,
        signOutUser,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
