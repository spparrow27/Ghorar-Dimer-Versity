import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  getRedirectResult,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider, testConnection } from '../lib/firebase';
import { ADMIN_EMAIL } from '../lib/constants';
import type { Department } from '../lib/types';

export interface StudentProfile {
  displayName: string;
  nickname: string;
  username: string;
  phone: string;
  department: Department;
  campusTitle: string;
}

export interface RegisterPayload {
  realName: string;
  funnyName: string;
  username: string;
  email: string;
  password: string;
  phone?: string;
  department: Department;
  campusTitle: string;
}

export interface UpdateProfilePayload {
  realName: string;
  funnyName: string;
  phone?: string;
  department: Department;
  campusTitle: string;
}

interface AuthContextValue {
  user: User | null;
  studentProfile: StudentProfile;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  authError: string;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<User | null>;
  registerWithUsername: (payload: RegisterPayload) => Promise<User | null>;
  signInWithUsername: (usernameOrEmail: string, password: string) => Promise<User | null>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  updateStudentProfile: (payload: UpdateProfilePayload, targetUser?: User) => Promise<boolean>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const SYNTHETIC_DOMAIN = 'gdv-campus.app';

const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  displayName: '',
  nickname: '',
  username: '',
  phone: '',
  department: 'AMT',
  campusTitle: 'Backbench Legend',
};

function readLocalProfile(expectedUid?: string): StudentProfile {
  try {
    const cachedUid = localStorage.getItem('gdv_student_uid') || '';
    if (expectedUid && cachedUid && cachedUid !== expectedUid) {
      return DEFAULT_STUDENT_PROFILE;
    }
    return {
      displayName: localStorage.getItem('gdv_student_real_name') || '',
      nickname: localStorage.getItem('gdv_student_nick') || '',
      username: localStorage.getItem('gdv_student_username') || '',
      phone: localStorage.getItem('gdv_student_phone') || '',
      department: (localStorage.getItem('gdv_student_dept') as Department) || 'AMT',
      campusTitle: localStorage.getItem('gdv_student_title') || 'Backbench Legend',
    };
  } catch {
    return DEFAULT_STUDENT_PROFILE;
  }
}

function saveLocalProfile(p: Partial<StudentProfile>, uid?: string): void {
  try {
    if (uid !== undefined) localStorage.setItem('gdv_student_uid', uid);
    if (p.displayName !== undefined) localStorage.setItem('gdv_student_real_name', p.displayName);
    if (p.nickname !== undefined) localStorage.setItem('gdv_student_nick', p.nickname);
    if (p.username !== undefined) localStorage.setItem('gdv_student_username', p.username);
    if (p.phone !== undefined) localStorage.setItem('gdv_student_phone', p.phone);
    if (p.department !== undefined) localStorage.setItem('gdv_student_dept', p.department);
    if (p.campusTitle !== undefined) localStorage.setItem('gdv_student_title', p.campusTitle);
  } catch {
    // Ignore storage errors
  }
}

function clearLocalProfile(): void {
  try {
    localStorage.removeItem('gdv_student_uid');
    localStorage.removeItem('gdv_student_real_name');
    localStorage.removeItem('gdv_student_nick');
    localStorage.removeItem('gdv_student_username');
    localStorage.removeItem('gdv_student_phone');
    localStorage.removeItem('gdv_student_dept');
    localStorage.removeItem('gdv_student_title');
  } catch {
    // Ignore storage errors
  }
}

export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_.-]/g, '');
}

function resolveIdentifierToEmail(raw: string): { email: string; username: string } | null {
  const trimmed = raw.trim().toLowerCase();
  if (!trimmed) return null;
  if (trimmed.includes('@')) {
    return { email: trimmed, username: trimmed.split('@')[0] || '' };
  }
  const cleanUser = normalizeUsername(trimmed);
  if (cleanUser.length < 3 || cleanUser.length > 24) return null;
  return { email: `${cleanUser}@${SYNTHETIC_DOMAIN}`, username: cleanUser };
}

export function isSyntheticEmail(email: string | null | undefined): boolean {
  return Boolean(email && email.toLowerCase().endsWith(`@${SYNTHETIC_DOMAIN}`));
}

function isInIframe(): boolean {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

function isInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger|Twitter|Snapchat|LinkedIn|; wv\)/i.test(
    ua
  );
}

function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(navigator.userAgent || '');
}

function mapAuthError(error: unknown, isGoogle = true): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';

  switch (code) {
    case 'auth/unauthorized-domain':
      return `এই ডোমেইন (${host}) Firebase-এ অনুমোদিত নয়। Firebase Console → Authentication → Settings → Authorized domains-এ "${host}" যোগ করুন।`;
    case 'auth/popup-blocked':
      return 'ব্রাউজার পপ-আপ ব্লক করেছে। পপ-আপ অনুমোদন করুন অথবা Chrome/Safari ব্রাউজারে খুলুন।';
    case 'auth/popup-closed-by-user':
      return 'Google লগইন উইন্ডো বন্ধ হয়ে গেছে। আবার চেষ্টা করুন।';
    case 'auth/cancelled-popup-request':
      return '';
    case 'auth/network-request-failed':
      return 'ইন্টারনেট সংযোগ সমস্যা। নেটওয়ার্ক চেক করে আবার চেষ্টা করুন।';
    case 'auth/operation-not-allowed':
      return 'ইউজারনেম ও পাসওয়ার্ড রেজিস্ট্রেশন চালু করতে Firebase Console → Authentication → Sign-in method থেকে "Email/Password" অন করুন (অথবা Google দিয়ে লগইন করুন)।';
    case 'auth/email-already-in-use':
      return 'এই Gmail / ইমেইল দিয়ে আগেই অ্যাকাউন্ট খোলা আছে! লগইন করুন অথবা "পাসওয়ার্ড ভুলে গেছেন?" দিয়ে রিসেট করুন।';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Gmail / ইউজারনেম অথবা পাসওয়ার্ড সঠিক নয়। ভুলে গেলে নিচে থেকে রিসেট করুন।';
    case 'auth/missing-email':
    case 'auth/invalid-email':
      return 'সঠিক Gmail / ইমেইল ঠিকানা লিখুন (যেমন: example@gmail.com)।';
    case 'auth/weak-password':
      return 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
    case 'auth/too-many-requests':
      return 'অনেকবার ভুল চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।';
    case 'auth/operation-not-supported-in-this-environment':
    case 'auth/web-storage-unsupported':
      return 'এই ব্রাউজারে লগইন সাপোর্ট করছে না। অনুগ্রহ করে Chrome বা Safari দিয়ে সাইটটি খুলুন।';
    case 'auth/user-disabled':
      return 'এই অ্যাকাউন্টটি সাময়িকভাবে বন্ধ আছে।';
    default:
      if (isGoogle) {
        return code
          ? `Google লগইন সম্পন্ন হয়নি (${code})। অনুগ্রহ করে Chrome বা Safari ব্রাউজারে আবার চেষ্টা করুন।`
          : 'Google লগইন সম্পন্ন হয়নি। অনুগ্রহ করে Chrome বা Safari ব্রাউজারে আবার চেষ্টা করুন।';
      }
      return code
        ? `সমস্যা হয়েছে (${code})। আবার চেষ্টা করুন।`
        : 'রেজিস্ট্রেশন / লগইন সম্পন্ন হয়নি। আবার চেষ্টা করুন।';
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() => readLocalProfile());
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const manualSyncRef = useRef(false);

  const clearAuthError = useCallback(() => setAuthError(''), []);

  const syncUserDocs = useCallback(async (u: User, overrides?: Partial<StudentProfile>) => {
    const local = readLocalProfile(u.uid);
    const displayName = (
      overrides?.displayName !== undefined
        ? overrides.displayName
        : u.displayName || local.displayName || 'Campus Student'
    )
      .trim()
      .slice(0, 80) || 'Campus Student';
    const nickname = (overrides?.nickname !== undefined ? overrides.nickname : local.nickname)
      .trim()
      .slice(0, 50);
    const username = (
      overrides?.username !== undefined
        ? overrides.username
        : local.username || (isSyntheticEmail(u.email) ? (u.email || '').split('@')[0] : '')
    )
      .trim()
      .slice(0, 40);
    const phone = (overrides?.phone !== undefined ? overrides.phone : local.phone)
      .trim()
      .slice(0, 24);
    const department = (
      overrides?.department !== undefined ? overrides.department : local.department || 'AMT'
    ) as Department;
    const campusTitle = (
      overrides?.campusTitle !== undefined
        ? overrides.campusTitle
        : local.campusTitle || 'Backbench Legend'
    )
      .trim()
      .slice(0, 60) || 'Backbench Legend';

    const privatePayload = {
      uid: u.uid,
      email: (u.email || '').slice(0, 200),
      displayName,
      photoURL: (u.photoURL || '').slice(0, 500),
      username,
      phone,
      updatedAt: serverTimestamp(),
    };

    const directoryPayload = {
      ...privatePayload,
      nickname,
      department,
      campusTitle,
    };

    await setDoc(doc(db, 'users', u.uid, 'private', 'profile'), privatePayload, { merge: true });
    await setDoc(doc(db, 'registeredUsers', u.uid), directoryPayload, { merge: true });

    saveLocalProfile({ displayName, nickname, username, phone, department, campusTitle }, u.uid);
    setStudentProfile({ displayName, nickname, username, phone, department, campusTitle });
  }, []);

  useEffect(() => {
    void testConnection();

    void getRedirectResult(auth)
      .then((result) => {
        if (result?.user) {
          setAuthError('');
        }
      })
      .catch((error) => {
        const msg = mapAuthError(error, true);
        if (msg) setAuthError(msg);
      });

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        setAuthError('');
        const emailMatch =
          currentUser.emailVerified && currentUser.email === ADMIN_EMAIL;
        if (emailMatch) {
          setIsAdmin(true);
        } else {
          try {
            const adminSnap = await getDoc(doc(db, 'admins', currentUser.uid));
            setIsAdmin(adminSnap.exists() && currentUser.emailVerified);
          } catch {
            setIsAdmin(false);
          }
        }

        // Skip auto-sync while registerWithUsername or signInWithGoogle is explicitly writing overrides
        if (!manualSyncRef.current) {
          try {
            const snap = await getDoc(doc(db, 'registeredUsers', currentUser.uid));
            if (snap.exists()) {
              const data = snap.data() as Partial<StudentProfile>;
              const merged: StudentProfile = {
                displayName:
                  (typeof data.displayName === 'string' && data.displayName) ||
                  currentUser.displayName ||
                  'Campus Student',
                nickname: typeof data.nickname === 'string' ? data.nickname : '',
                username:
                  typeof data.username === 'string' && data.username
                    ? data.username
                    : isSyntheticEmail(currentUser.email)
                    ? (currentUser.email || '').split('@')[0]
                    : '',
                phone: typeof data.phone === 'string' ? data.phone : '',
                department: (data.department as Department) || 'AMT',
                campusTitle:
                  typeof data.campusTitle === 'string' && data.campusTitle
                    ? data.campusTitle
                    : 'Backbench Legend',
              };
              saveLocalProfile(merged, currentUser.uid);
              setStudentProfile(merged);
            } else {
              await syncUserDocs(currentUser);
            }
          } catch {
            // Non-blocking profile sync fallback
            setStudentProfile((prev) => ({
              ...prev,
              displayName: currentUser.displayName || prev.displayName || 'Campus Student',
            }));
          }
        }
      } else {
        setIsAdmin(false);
        setStudentProfile(DEFAULT_STUDENT_PROFILE);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [syncUserDocs]);

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthError('');

    if (!isInIframe() && isInAppBrowser()) {
      setAuthError(
        'Messenger/Facebook/Instagram ইন-অ্যাপ ব্রাউজারে Google লগইন হয় না। উপরের মেনু (⋮) থেকে "Open in Chrome / Safari" দিয়ে খুলুন, অথবা ইউজারনেম ও পাসওয়ার্ড দিয়ে ভর্তি হন!'
      );
      return null;
    }

    setSigningIn(true);
    manualSyncRef.current = true;
    try {
      const result = await signInWithPopup(auth, googleProvider);
      setAuthError('');
      const snap = await getDoc(doc(db, 'registeredUsers', result.user.uid));
      if (snap.exists()) {
        const data = snap.data() as Partial<StudentProfile>;
        const merged: StudentProfile = {
          displayName:
            (typeof data.displayName === 'string' && data.displayName) ||
            result.user.displayName ||
            'Campus Student',
          nickname: typeof data.nickname === 'string' ? data.nickname : '',
          username: typeof data.username === 'string' ? data.username : '',
          phone: typeof data.phone === 'string' ? data.phone : '',
          department: (data.department as Department) || 'AMT',
          campusTitle:
            typeof data.campusTitle === 'string' && data.campusTitle
              ? data.campusTitle
              : 'Backbench Legend',
        };
        saveLocalProfile(merged, result.user.uid);
        setStudentProfile(merged);
        // Refresh last updatedAt, displayName, and photoURL without wiping custom saved fields
        await syncUserDocs(result.user, merged);
      } else {
        await syncUserDocs(result.user, {
          displayName: result.user.displayName || 'Campus Student',
          nickname: '',
          username: '',
          phone: '',
        });
      }
      return result.user;
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code: unknown }).code)
          : '';

      const shouldFallbackToRedirect =
        !isInIframe() &&
        (code === 'auth/popup-blocked' ||
          code === 'auth/operation-not-supported-in-this-environment' ||
          code === 'auth/web-storage-unsupported' ||
          (isMobileDevice() && code === 'auth/internal-error'));

      if (shouldFallbackToRedirect) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return null;
        } catch (redirectError) {
          const msg = mapAuthError(redirectError, true);
          if (msg) setAuthError(msg);
          return null;
        }
      }

      const msg = mapAuthError(error, true);
      if (msg) setAuthError(msg);
      return null;
    } finally {
      manualSyncRef.current = false;
      setSigningIn(false);
    }
  };

  const registerWithUsername = async (payload: RegisterPayload): Promise<User | null> => {
    setAuthError('');
    const cleanRealName = payload.realName.trim().slice(0, 80);
    const cleanFunnyName = payload.funnyName.trim().slice(0, 50);
    const cleanPhone = (payload.phone || '').trim().slice(0, 24);
    const cleanEmail = payload.email.trim().toLowerCase().slice(0, 200);
    const cleanUsername = normalizeUsername(payload.username).slice(0, 40);

    if (!cleanRealName) {
      setAuthError('আপনার আসল নাম লিখুন।');
      return null;
    }
    if (cleanUsername.length < 3) {
      setAuthError('ইউজারনেম কমপক্ষে ৩ অক্ষরের দিন (ইংরেজি অক্ষর, সংখ্যা, _ বা . ব্যবহার করুন)।');
      return null;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setAuthError('সঠিক Gmail / ইমেইল দিন (পাসওয়ার্ড ভুলে গেলে এই ইমেইলেই রিসেট লিংক যাবে)।');
      return null;
    }
    if (payload.password.length < 6) {
      setAuthError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।');
      return null;
    }

    setSigningIn(true);
    manualSyncRef.current = true;
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, payload.password);
      await updateProfile(cred.user, {
        displayName: cleanRealName,
      });
      await syncUserDocs(cred.user, {
        displayName: cleanRealName,
        nickname: cleanFunnyName,
        username: cleanUsername,
        phone: cleanPhone,
        department: payload.department,
        campusTitle: payload.campusTitle,
      });
      setAuthError('');
      return cred.user;
    } catch (error) {
      setAuthError(mapAuthError(error, false));
      return null;
    } finally {
      manualSyncRef.current = false;
      setSigningIn(false);
    }
  };

  const signInWithUsername = async (
    usernameOrEmail: string,
    password: string
  ): Promise<User | null> => {
    setAuthError('');
    const resolved = resolveIdentifierToEmail(usernameOrEmail);
    if (!resolved) {
      setAuthError('সঠিক Gmail / ইমেইল অথবা ইউজারনেম লিখুন।');
      return null;
    }
    if (!password) {
      setAuthError('পাসওয়ার্ড লিখুন।');
      return null;
    }
    setSigningIn(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, resolved.email, password);
      setAuthError('');
      return cred.user;
    } catch (error) {
      setAuthError(mapAuthError(error, false));
      return null;
    } finally {
      setSigningIn(false);
    }
  };

  const sendPasswordReset = async (
    email: string
  ): Promise<{ ok: boolean; message: string }> => {
    setAuthError('');
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      const msg = 'রিসেট লিংক পেতে আপনার নিবন্ধিত সঠিক Gmail / ইমেইল ঠিকানা লিখুন।';
      setAuthError(msg);
      return { ok: false, message: msg };
    }
    if (isSyntheticEmail(cleanEmail)) {
      const msg = 'এই পুরনো ইউজারনেম অ্যাকাউন্টে আসল Gmail যুক্ত নেই। নতুন Gmail দিয়ে ভর্তি হন অথবা অ্যাডমিনের সাহায্য নিন।';
      setAuthError(msg);
      return { ok: false, message: msg };
    }

    setSigningIn(true);
    try {
      await sendPasswordResetEmail(auth, cleanEmail);
      return {
        ok: true,
        message: `"${cleanEmail}"-এ পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে! ইনবক্স (অথবা Spam ফোল্ডার) চেক করে নতুন পাসওয়ার্ড সেট করুন।`,
      };
    } catch (error) {
      const msg = mapAuthError(error, false);
      setAuthError(msg);
      return { ok: false, message: msg };
    } finally {
      setSigningIn(false);
    }
  };

  const updateStudentProfile = async (
    payload: UpdateProfilePayload,
    targetUser?: User
  ): Promise<boolean> => {
    const active = targetUser || auth.currentUser || user;
    if (!active) return false;
    setAuthError('');
    const cleanRealName = payload.realName.trim().slice(0, 80);
    if (!cleanRealName) {
      setAuthError('নাম খালি রাখা যাবে না।');
      return false;
    }
    const cleanFunnyName = payload.funnyName.trim().slice(0, 50);
    const cleanPhone = (payload.phone || '').trim().slice(0, 24);

    setSigningIn(true);
    try {
      await updateProfile(active, { displayName: cleanRealName });
      await syncUserDocs(active, {
        displayName: cleanRealName,
        nickname: cleanFunnyName,
        phone: cleanPhone,
        department: payload.department,
        campusTitle: payload.campusTitle,
      });
      return true;
    } catch (error) {
      setAuthError(mapAuthError(error, false));
      return false;
    } finally {
      setSigningIn(false);
    }
  };

  const logout = async (): Promise<void> => {
    await signOut(auth);
    clearLocalProfile();
    setStudentProfile(DEFAULT_STUDENT_PROFILE);
    setIsAdmin(false);
    setAuthError('');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        studentProfile,
        authReady,
        isAdmin,
        signingIn,
        authError,
        clearAuthError,
        signInWithGoogle,
        registerWithUsername,
        signInWithUsername,
        sendPasswordReset,
        updateStudentProfile,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
