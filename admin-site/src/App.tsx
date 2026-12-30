import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { deleteApp, getApps, initializeApp } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  EmailAuthProvider,
  getAuth,
  getRedirectResult,
  linkWithCredential,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Code2,
  Download,
  Eye,
  EyeOff,
  Flame,
  ImagePlus,
  KeyRound,
  LayoutDashboard,
  Lightbulb,
  Lock,
  LogIn,
  LogOut,
  MailCheck,
  MessageSquareHeart,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Swords,
  Trash2,
  UserPlus,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  DEFAULT_HERO_IMAGE,
  firebaseConfig,
  googleProvider,
} from './lib/firebase';
import {
  DEFAULT_DEVELOPER_CONFIG,
  DEFAULT_IDEA_CONTRIBUTOR,
  DEFAULT_SITE_CONFIG_FIELDS,
  DEFAULT_WAR_TALLIES,
  DEPARTMENTS,
  DEVELOPER_TITLE_SUGGESTIONS,
  WAR_QUESTIONS,
  type BillboardDoc,
  type CampusConfigDoc,
  type ConfessionDoc,
  type ContentStatus,
  type Department,
  type DeveloperConfigDoc,
  type IdeaContributorConfigDoc,
  type RegisteredUserDoc,
  type RoastDoc,
  type WarQuestionId,
  type WarTallyDoc,
} from './lib/types';

type TabKey =
  | 'overview'
  | 'users'
  | 'billboards'
  | 'roasts'
  | 'confessions'
  | 'war'
  | 'developer'
  | 'settings';

async function compressPhotoToDataUrl(file: File, maxDim = 520, maxBytes = 125000): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('শুধুমাত্র ছবির ফাইল (JPG, PNG, WebP) নির্বাচন করুন।');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('ছবিটি লোড করা যায়নি।'));
      el.src = objectUrl;
    });
    const ratio = Math.min(1, maxDim / Math.max(img.width, img.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(img.width * ratio));
    canvas.height = Math.max(1, Math.round(img.height * ratio));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('ক্যানভাস সাপোর্ট পাওয়া যায়নি।');
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    for (const quality of [0.82, 0.7, 0.56, 0.42]) {
      const out = canvas.toDataURL('image/webp', quality);
      if (out.length <= maxBytes && out.startsWith('data:image/webp;base64,')) {
        return out;
      }
    }
    const jpegFallback = canvas.toDataURL('image/jpeg', 0.55);
    if (jpegFallback.length <= maxBytes) return jpegFallback;
    throw new Error('ছবিটি অনেক বড়। আরেকটু ছোট বা হালকা ছবি দিন।');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function toMillis(val: unknown): number {
  if (!val) return 0;
  if (typeof val === 'number') return val;
  if (val instanceof Date) return val.getTime();
  if (
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  return 0;
}

function formatDateTime(val: unknown): string {
  const ms = toMillis(val);
  if (!ms) return '—';
  try {
    return new Intl.DateTimeFormat('bn-BD', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ms));
  } catch {
    return new Date(ms).toLocaleString();
  }
}

function escapeCsvCell(value: unknown): string {
  const str = String(value ?? '').replace(/"/g, '""');
  return `"${str}"`;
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
  return /FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\/|MicroMessenger|Twitter|Snapchat|LinkedIn|; wv\)/i.test(
    navigator.userAgent || ''
  );
}

function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile|Opera Mini|IEMobile/i.test(navigator.userAgent || '');
}

function mapAuthError(err: unknown): string {
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code: unknown }).code)
      : '';
  const host = typeof window !== 'undefined' ? window.location.hostname : '';
  if (code === 'auth/unauthorized-domain') {
    return `এই ডোমেইন (${host}) Firebase-এ অনুমোদিত নয়। Firebase Console → Authentication → Settings → Authorized domains-এ "${host}" যোগ করুন।`;
  }
  if (code === 'auth/popup-blocked') {
    return 'ব্রাউজার পপ-আপ ব্লক করেছে। পপ-আপ অনুমোদন করুন অথবা Chrome/Safari ব্রাউজারে খুলুন।';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google লগইন উইন্ডো বন্ধ হয়ে গেছে। আবার চেষ্টা করুন।';
  }
  if (code === 'auth/cancelled-popup-request') {
    return '';
  }
  if (code === 'auth/network-request-failed') {
    return 'ইন্টারনেট সংযোগ সমস্যা। নেটওয়ার্ক চেক করে আবার চেষ্টা করুন।';
  }
  if (
    code === 'auth/operation-not-supported-in-this-environment' ||
    code === 'auth/web-storage-unsupported'
  ) {
    return 'এই ব্রাউজারে Google লগইন সাপোর্ট করছে না। অনুগ্রহ করে Chrome বা Safari ব্রাউজারে খুলুন।';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Firebase Console → Authentication → Sign-in method থেকে "Email/Password" চালু করুন।';
  }
  if (
    code === 'auth/invalid-credential' ||
    code === 'auth/wrong-password' ||
    code === 'auth/user-not-found'
  ) {
    return 'ইউজারনেম (ইমেইল) অথবা পাসওয়ার্ড সঠিক নয়।';
  }
  if (code === 'auth/invalid-email') {
    return 'সঠিক ইমেইল ঠিকানা লিখুন।';
  }
  if (code === 'auth/too-many-requests') {
    return 'অনেকবার ভুল চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।';
  }
  if (code === 'auth/requires-recent-login') {
    return 'নিরাপত্তার জন্য সাইন আউট করে আবার লগইন করুন, তারপর পাসওয়ার্ড পরিবর্তন করুন।';
  }
  if (code === 'auth/weak-password') {
    return 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।';
  }
  if (code === 'auth/provider-already-linked') {
    return 'এই অ্যাকাউন্টে আগে থেকেই পাসওয়ার্ড যুক্ত আছে।';
  }
  return err instanceof Error ? err.message : 'লগইন সম্পন্ন হয়নি।';
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const [newAdminPass, setNewAdminPass] = useState('');
  const [confirmAdminPass, setConfirmAdminPass] = useState('');
  const [savingPassword, setSavingPassword] = useState(false);
  const [hasAdminRole, setHasAdminRole] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  // Custom Username Shortcut (maps a custom username -> Firebase email locally; never stores password)
  const [customUsernameDraft, setCustomUsernameDraft] = useState('');
  // Create New Custom Admin Account (email + password -> /admins/{uid})
  const [newAccountEmail, setNewAccountEmail] = useState('');
  const [newAccountPassword, setNewAccountPassword] = useState('');
  const [creatingAdminAccount, setCreatingAdminAccount] = useState(false);

  const [tab, setTab] = useState<TabKey>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [banner, setBanner] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);
  const [pendingDelete, setPendingDelete] = useState<{
    col: string;
    id: string;
    label: string;
  } | null>(null);

  // Firestore Collections
  const [users, setUsers] = useState<RegisteredUserDoc[]>([]);
  const [billboards, setBillboards] = useState<BillboardDoc[]>([]);
  const [roasts, setRoasts] = useState<RoastDoc[]>([]);
  const [confessions, setConfessions] = useState<ConfessionDoc[]>([]);
  const [warTallies, setWarTallies] = useState<WarTallyDoc[]>([]);
  const [siteForm, setSiteForm] = useState<CampusConfigDoc>({
    heroImageUrl: DEFAULT_HERO_IMAGE,
    seeded: false,
    ...DEFAULT_SITE_CONFIG_FIELDS,
  });
  const [compressingHeroPhoto, setCompressingHeroPhoto] = useState(false);
  const [savingConfig, setSavingConfig] = useState(false);
  const [devForm, setDevForm] = useState<DeveloperConfigDoc>(DEFAULT_DEVELOPER_CONFIG);
  const [savingDev, setSavingDev] = useState(false);
  const [compressingDevPhoto, setCompressingDevPhoto] = useState(false);
  const [ideaForm, setIdeaForm] = useState<IdeaContributorConfigDoc>(DEFAULT_IDEA_CONTRIBUTOR);
  const [savingIdea, setSavingIdea] = useState(false);
  const [compressingIdeaPhoto, setCompressingIdeaPhoto] = useState(false);
  const [warDrafts, setWarDrafts] = useState<Record<WarQuestionId, Record<Department, number>>>(() => ({
    laziest: DEPARTMENTS.reduce((acc, d) => ({ ...acc, [d]: 0 }), {} as Record<Department, number>),
    best_memes: DEPARTMENTS.reduce((acc, d) => ({ ...acc, [d]: 0 }), {} as Record<Department, number>),
    most_legends: DEPARTMENTS.reduce((acc, d) => ({ ...acc, [d]: 0 }), {} as Record<Department, number>),
  }));
  const [dirtyWarQ, setDirtyWarQ] = useState<Partial<Record<WarQuestionId, boolean>>>({});
  const dirtyWarQRef = useRef<Partial<Record<WarQuestionId, boolean>>>({});
  useEffect(() => {
    dirtyWarQRef.current = dirtyWarQ;
  }, [dirtyWarQ]);
  const [savingWarQ, setSavingWarQ] = useState<WarQuestionId | null>(null);
  const [seedingWar, setSeedingWar] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [busyId, setBusyId] = useState<string | null>(null);

  const isAdmin = Boolean(user && user.emailVerified && hasAdminRole);

  const notify = (text: string, tone: 'success' | 'error' = 'success') => {
    setBanner({ text, tone });
    window.setTimeout(() => {
      setBanner((prev) => (prev?.text === text ? null : prev));
    }, 4500);
  };

  useEffect(() => {
    void getRedirectResult(auth)
      .then((res) => {
        if (res?.user) setAuthError('');
      })
      .catch((err) => {
        setAuthError(mapAuthError(err));
      });

    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (!currentUser) {
        setHasAdminRole(false);
        setCheckingRole(false);
        return;
      }
      if (currentUser.email === ADMIN_EMAIL) {
        setHasAdminRole(true);
        setCheckingRole(false);
        return;
      }
      setCheckingRole(true);
      void getDoc(doc(db, 'admins', currentUser.uid))
        .then((snap) => setHasAdminRole(snap.exists()))
        .catch(() => setHasAdminRole(false))
        .finally(() => setCheckingRole(false));
    });
    return unsub;
  }, []);

  useEffect(() => {
    try {
      const savedRaw = localStorage.getItem('gdv_admin_user_aliases');
      if (savedRaw && user?.email) {
        const map = JSON.parse(savedRaw) as Record<string, string>;
        const match = Object.entries(map).find(
          ([, email]) => email.toLowerCase() === user.email?.toLowerCase()
        );
        if (match) setCustomUsernameDraft(match[0]);
      }
    } catch {
      // ignore storage errors
    }
  }, [user?.email]);

  const loadAllData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [
        usersSnap,
        billboardsSnap,
        roastsSnap,
        confessionsSnap,
        warSnap,
        configSnap,
        devSnap,
        ideaSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'registeredUsers'), limit(500))),
        getDocs(query(collection(db, 'billboards'), limit(200))),
        getDocs(query(collection(db, 'roasts'), where('likesCount', '>=', 0), limit(200))),
        getDocs(query(collection(db, 'confessions'), limit(200))),
        getDocs(query(collection(db, 'warTallies'), where('totalVotes', '>=', 0), limit(10))),
        getDoc(doc(db, 'campusConfig', 'site')),
        getDoc(doc(db, 'campusConfig', 'developer')),
        getDoc(doc(db, 'campusConfig', 'ideaContributor')),
      ]);

      const nextUsers = usersSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RegisteredUserDoc, 'id'>) }))
        .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
      setUsers(nextUsers);

      const nextBillboards = billboardsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<BillboardDoc, 'id'>) }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      setBillboards(nextBillboards);

      const nextRoasts = roastsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RoastDoc, 'id'>) }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      setRoasts(nextRoasts);

      const nextConfessions = confessionsSnap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<ConfessionDoc, 'id'>) }))
        .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
      setConfessions(nextConfessions);

      const nextWar: WarTallyDoc[] = warSnap.docs.map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          ...data,
          id: d.id as WarQuestionId,
          questionId: (data.questionId as WarQuestionId) || (d.id as WarQuestionId),
          totalVotes: Number(data.totalVotes) || 0,
        };
      });
      setWarTallies(nextWar);
      setWarDrafts((prev) => {
        const updated = { ...prev };
        for (const q of WAR_QUESTIONS) {
          const found = nextWar.find((w) => w.id === q.id);
          const scores = {} as Record<Department, number>;
          for (const dept of DEPARTMENTS) {
            scores[dept] = found ? Math.max(0, Math.floor(Number(found[dept]) || 0)) : 0;
          }
          updated[q.id] = scores;
        }
        return updated;
      });
      setDirtyWarQ({});

      if (configSnap.exists()) {
        const cfg = configSnap.data() as Partial<CampusConfigDoc>;
        setSiteForm({
          heroImageUrl: cfg.heroImageUrl || DEFAULT_HERO_IMAGE,
          seeded: Boolean(cfg.seeded),
          announcement:
            typeof cfg.announcement === 'string'
              ? cfg.announcement
              : DEFAULT_SITE_CONFIG_FIELDS.announcement,
          heroBadge:
            typeof cfg.heroBadge === 'string' ? cfg.heroBadge : DEFAULT_SITE_CONFIG_FIELDS.heroBadge,
          heroTitle:
            typeof cfg.heroTitle === 'string' ? cfg.heroTitle : DEFAULT_SITE_CONFIG_FIELDS.heroTitle,
          heroSubtitle:
            typeof cfg.heroSubtitle === 'string'
              ? cfg.heroSubtitle
              : DEFAULT_SITE_CONFIG_FIELDS.heroSubtitle,
          heroQuote:
            typeof cfg.heroQuote === 'string' ? cfg.heroQuote : DEFAULT_SITE_CONFIG_FIELDS.heroQuote,
          warHeadline:
            typeof cfg.warHeadline === 'string'
              ? cfg.warHeadline
              : DEFAULT_SITE_CONFIG_FIELDS.warHeadline,
          warSubtext:
            typeof cfg.warSubtext === 'string'
              ? cfg.warSubtext
              : DEFAULT_SITE_CONFIG_FIELDS.warSubtext,
          allowTakeover:
            typeof cfg.allowTakeover === 'boolean' ? cfg.allowTakeover : true,
          allowRoasts: typeof cfg.allowRoasts === 'boolean' ? cfg.allowRoasts : true,
          allowConfessions:
            typeof cfg.allowConfessions === 'boolean' ? cfg.allowConfessions : true,
          allowWarVoting:
            typeof cfg.allowWarVoting === 'boolean' ? cfg.allowWarVoting : true,
          showHallOfFame:
            typeof cfg.showHallOfFame === 'boolean' ? cfg.showHallOfFame : true,
          showRoasts: typeof cfg.showRoasts === 'boolean' ? cfg.showRoasts : true,
          showConfessions:
            typeof cfg.showConfessions === 'boolean' ? cfg.showConfessions : true,
          showWar: typeof cfg.showWar === 'boolean' ? cfg.showWar : true,
          showDeveloper:
            typeof cfg.showDeveloper === 'boolean' ? cfg.showDeveloper : true,
          maintenanceMode: Boolean(cfg.maintenanceMode),
          maintenanceMessage:
            typeof cfg.maintenanceMessage === 'string'
              ? cfg.maintenanceMessage
              : DEFAULT_SITE_CONFIG_FIELDS.maintenanceMessage,
        });
      }

      if (devSnap.exists()) {
        const d = devSnap.data() as Partial<DeveloperConfigDoc>;
        setDevForm({
          sectionTitle:
            typeof d.sectionTitle === 'string'
              ? d.sectionTitle
              : DEFAULT_DEVELOPER_CONFIG.sectionTitle,
          name: typeof d.name === 'string' ? d.name : DEFAULT_DEVELOPER_CONFIG.name,
          department:
            typeof d.department === 'string' ? d.department : DEFAULT_DEVELOPER_CONFIG.department,
          section: typeof d.section === 'string' ? d.section : DEFAULT_DEVELOPER_CONFIG.section,
          studentId:
            typeof d.studentId === 'string' ? d.studentId : DEFAULT_DEVELOPER_CONFIG.studentId,
          description:
            typeof d.description === 'string' ? d.description : DEFAULT_DEVELOPER_CONFIG.description,
          phoneNote:
            typeof d.phoneNote === 'string' ? d.phoneNote : DEFAULT_DEVELOPER_CONFIG.phoneNote,
          email: typeof d.email === 'string' ? d.email : DEFAULT_DEVELOPER_CONFIG.email,
          socialLabel:
            typeof d.socialLabel === 'string' ? d.socialLabel : DEFAULT_DEVELOPER_CONFIG.socialLabel,
          socialUrl: typeof d.socialUrl === 'string' ? d.socialUrl : '',
          photoUrl:
            typeof d.photoUrl === 'string' ? d.photoUrl : DEFAULT_DEVELOPER_CONFIG.photoUrl,
        });
      }

      if (ideaSnap.exists()) {
        const ic = ideaSnap.data() as Partial<IdeaContributorConfigDoc>;
        setIdeaForm({
          badge: typeof ic.badge === 'string' ? ic.badge : DEFAULT_IDEA_CONTRIBUTOR.badge,
          roleTag: typeof ic.roleTag === 'string' ? ic.roleTag : DEFAULT_IDEA_CONTRIBUTOR.roleTag,
          name: typeof ic.name === 'string' ? ic.name : DEFAULT_IDEA_CONTRIBUTOR.name,
          department:
            typeof ic.department === 'string' ? ic.department : DEFAULT_IDEA_CONTRIBUTOR.department,
          studentId:
            typeof ic.studentId === 'string' ? ic.studentId : DEFAULT_IDEA_CONTRIBUTOR.studentId,
          description:
            typeof ic.description === 'string'
              ? ic.description
              : DEFAULT_IDEA_CONTRIBUTOR.description,
          funnyNote:
            typeof ic.funnyNote === 'string' ? ic.funnyNote : DEFAULT_IDEA_CONTRIBUTOR.funnyNote,
          photoUrl:
            typeof ic.photoUrl === 'string' ? ic.photoUrl : DEFAULT_IDEA_CONTRIBUTOR.photoUrl,
        });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'ডাটা লোড করা যায়নি।';
      notify(msg, 'error');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  // Live real-time sync in Admin Panel whenever any user registers, posts, votes, or edits
  useEffect(() => {
    if (!isAdmin) return;
    const unsubs = [
      onSnapshot(
        query(collection(db, 'registeredUsers'), limit(500)),
        (snap) => {
          setUsers(
            snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<RegisteredUserDoc, 'id'>) }))
              .sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt))
          );
        },
        () => undefined
      ),
      onSnapshot(
        query(collection(db, 'billboards'), limit(200)),
        (snap) => {
          setBillboards(
            snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<BillboardDoc, 'id'>) }))
              .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
          );
        },
        () => undefined
      ),
      onSnapshot(
        query(collection(db, 'roasts'), where('likesCount', '>=', 0), limit(200)),
        (snap) => {
          setRoasts(
            snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<RoastDoc, 'id'>) }))
              .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
          );
        },
        () => undefined
      ),
      onSnapshot(
        query(collection(db, 'confessions'), limit(200)),
        (snap) => {
          setConfessions(
            snap.docs
              .map((d) => ({ id: d.id, ...(d.data() as Omit<ConfessionDoc, 'id'>) }))
              .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt))
          );
        },
        () => undefined
      ),
      onSnapshot(
        query(collection(db, 'warTallies'), where('totalVotes', '>=', 0), limit(10)),
        (snap) => {
          const nextWar: WarTallyDoc[] = snap.docs.map((d) => {
            const data = d.data() as Record<string, unknown>;
            return {
              ...data,
              id: d.id as WarQuestionId,
              questionId: (data.questionId as WarQuestionId) || (d.id as WarQuestionId),
              totalVotes: Number(data.totalVotes) || 0,
            };
          });
          setWarTallies(nextWar);
          setWarDrafts((prev) => {
            const updated = { ...prev };
            for (const q of WAR_QUESTIONS) {
              if (dirtyWarQRef.current[q.id]) continue;
              const found = nextWar.find((w) => w.id === q.id);
              const scores = {} as Record<Department, number>;
              for (const dept of DEPARTMENTS) {
                scores[dept] = found ? Math.max(0, Math.floor(Number(found[dept]) || 0)) : 0;
              }
              updated[q.id] = scores;
            }
            return updated;
          });
        },
        () => undefined
      ),
      onSnapshot(
        doc(db, 'campusConfig', 'site'),
        (snap) => {
          if (snap.exists()) {
            const cfg = snap.data() as Partial<CampusConfigDoc>;
            setSiteForm({
              heroImageUrl: cfg.heroImageUrl || DEFAULT_HERO_IMAGE,
              seeded: Boolean(cfg.seeded),
              announcement:
                typeof cfg.announcement === 'string'
                  ? cfg.announcement
                  : DEFAULT_SITE_CONFIG_FIELDS.announcement,
              heroBadge:
                typeof cfg.heroBadge === 'string'
                  ? cfg.heroBadge
                  : DEFAULT_SITE_CONFIG_FIELDS.heroBadge,
              heroTitle:
                typeof cfg.heroTitle === 'string'
                  ? cfg.heroTitle
                  : DEFAULT_SITE_CONFIG_FIELDS.heroTitle,
              heroSubtitle:
                typeof cfg.heroSubtitle === 'string'
                  ? cfg.heroSubtitle
                  : DEFAULT_SITE_CONFIG_FIELDS.heroSubtitle,
              heroQuote:
                typeof cfg.heroQuote === 'string'
                  ? cfg.heroQuote
                  : DEFAULT_SITE_CONFIG_FIELDS.heroQuote,
              warHeadline:
                typeof cfg.warHeadline === 'string'
                  ? cfg.warHeadline
                  : DEFAULT_SITE_CONFIG_FIELDS.warHeadline,
              warSubtext:
                typeof cfg.warSubtext === 'string'
                  ? cfg.warSubtext
                  : DEFAULT_SITE_CONFIG_FIELDS.warSubtext,
              allowTakeover:
                typeof cfg.allowTakeover === 'boolean' ? cfg.allowTakeover : true,
              allowRoasts: typeof cfg.allowRoasts === 'boolean' ? cfg.allowRoasts : true,
              allowConfessions:
                typeof cfg.allowConfessions === 'boolean' ? cfg.allowConfessions : true,
              allowWarVoting:
                typeof cfg.allowWarVoting === 'boolean' ? cfg.allowWarVoting : true,
              showHallOfFame:
                typeof cfg.showHallOfFame === 'boolean' ? cfg.showHallOfFame : true,
              showRoasts: typeof cfg.showRoasts === 'boolean' ? cfg.showRoasts : true,
              showConfessions:
                typeof cfg.showConfessions === 'boolean' ? cfg.showConfessions : true,
              showWar: typeof cfg.showWar === 'boolean' ? cfg.showWar : true,
              showDeveloper:
                typeof cfg.showDeveloper === 'boolean' ? cfg.showDeveloper : true,
              maintenanceMode: Boolean(cfg.maintenanceMode),
              maintenanceMessage:
                typeof cfg.maintenanceMessage === 'string'
                  ? cfg.maintenanceMessage
                  : DEFAULT_SITE_CONFIG_FIELDS.maintenanceMessage,
            });
          }
        },
        () => undefined
      ),
      onSnapshot(
        doc(db, 'campusConfig', 'developer'),
        (snap) => {
          if (snap.exists()) {
            const d = snap.data() as Partial<DeveloperConfigDoc>;
            setDevForm({
              sectionTitle:
                typeof d.sectionTitle === 'string'
                  ? d.sectionTitle
                  : DEFAULT_DEVELOPER_CONFIG.sectionTitle,
              name: typeof d.name === 'string' ? d.name : DEFAULT_DEVELOPER_CONFIG.name,
              department:
                typeof d.department === 'string' ? d.department : DEFAULT_DEVELOPER_CONFIG.department,
              section: typeof d.section === 'string' ? d.section : DEFAULT_DEVELOPER_CONFIG.section,
              studentId:
                typeof d.studentId === 'string' ? d.studentId : DEFAULT_DEVELOPER_CONFIG.studentId,
              description:
                typeof d.description === 'string' ? d.description : DEFAULT_DEVELOPER_CONFIG.description,
              phoneNote:
                typeof d.phoneNote === 'string' ? d.phoneNote : DEFAULT_DEVELOPER_CONFIG.phoneNote,
              email: typeof d.email === 'string' ? d.email : DEFAULT_DEVELOPER_CONFIG.email,
              socialLabel:
                typeof d.socialLabel === 'string' ? d.socialLabel : DEFAULT_DEVELOPER_CONFIG.socialLabel,
              socialUrl: typeof d.socialUrl === 'string' ? d.socialUrl : '',
              photoUrl:
                typeof d.photoUrl === 'string' ? d.photoUrl : DEFAULT_DEVELOPER_CONFIG.photoUrl,
            });
          }
        },
        () => undefined
      ),
      onSnapshot(
        doc(db, 'campusConfig', 'ideaContributor'),
        (snap) => {
          if (snap.exists()) {
            const ic = snap.data() as Partial<IdeaContributorConfigDoc>;
            setIdeaForm({
              badge: typeof ic.badge === 'string' ? ic.badge : DEFAULT_IDEA_CONTRIBUTOR.badge,
              roleTag: typeof ic.roleTag === 'string' ? ic.roleTag : DEFAULT_IDEA_CONTRIBUTOR.roleTag,
              name: typeof ic.name === 'string' ? ic.name : DEFAULT_IDEA_CONTRIBUTOR.name,
              department:
                typeof ic.department === 'string' ? ic.department : DEFAULT_IDEA_CONTRIBUTOR.department,
              studentId:
                typeof ic.studentId === 'string' ? ic.studentId : DEFAULT_IDEA_CONTRIBUTOR.studentId,
              description:
                typeof ic.description === 'string'
                  ? ic.description
                  : DEFAULT_IDEA_CONTRIBUTOR.description,
              funnyNote:
                typeof ic.funnyNote === 'string' ? ic.funnyNote : DEFAULT_IDEA_CONTRIBUTOR.funnyNote,
              photoUrl:
                typeof ic.photoUrl === 'string' ? ic.photoUrl : DEFAULT_IDEA_CONTRIBUTOR.photoUrl,
            });
          }
        },
        () => undefined
      ),
    ];
    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, [isAdmin]);

  const resolveLoginEmail = (rawInput: string): string => {
    const trimmed = rawInput.trim();
    if (trimmed.includes('@')) return trimmed;
    try {
      const savedRaw = localStorage.getItem('gdv_admin_user_aliases');
      if (savedRaw) {
        const map = JSON.parse(savedRaw) as Record<string, string>;
        const found = map[trimmed.toLowerCase()];
        if (found) return found;
      }
    } catch {
      // ignore storage parse error
    }
    return '';
  };

  const handlePasswordSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    const raw = loginEmail.trim();
    if (!raw || !loginPassword) {
      setAuthError('ইউজারনেম (বা ইমেইল) ও পাসওয়ার্ড দুটিই লিখুন।');
      return;
    }
    const resolvedEmail = resolveLoginEmail(raw);
    if (!resolvedEmail) {
      setAuthError(
        `"${raw}" ইউজারনেমটি এই ব্রাউজারে সেট করা নেই। আপনার অ্যাডমিন ইমেইল দিয়ে লগইন করে সাইট সেটিংস থেকে কাস্টম ইউজারনেম সেট করুন।`
      );
      return;
    }
    setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, resolvedEmail, loginPassword);
      setLoginPassword('');
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleResetPassword = async () => {
    setAuthError('');
    setAuthInfo('');
    const resolvedEmail = resolveLoginEmail(loginEmail);
    if (!resolvedEmail) {
      setAuthError('পাসওয়ার্ড রিসেট করতে আগে ঘরে আপনার অ্যাডমিন ইমেইল লিখুন।');
      return;
    }
    setSigningIn(true);
    try {
      await sendPasswordResetEmail(auth, resolvedEmail);
      setAuthInfo('পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে।');
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setSigningIn(false);
    }
  };

  const handleSaveCustomUsername = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.email) return;
    const clean = customUsernameDraft.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
    if (clean.length < 3) {
      notify('ইউজারনেম কমপক্ষে ৩ অক্ষরের (ইংরেজি অক্ষর/সংখ্যা) দিন।', 'error');
      return;
    }
    try {
      const savedRaw = localStorage.getItem('gdv_admin_user_aliases');
      const map = savedRaw ? (JSON.parse(savedRaw) as Record<string, string>) : {};
      // Remove old alias for this same email
      for (const [k, v] of Object.entries(map)) {
        if (v.toLowerCase() === user.email.toLowerCase()) delete map[k];
      }
      map[clean] = user.email;
      localStorage.setItem('gdv_admin_user_aliases', JSON.stringify(map));
      setCustomUsernameDraft(clean);
      notify(`এখন থেকে এই ব্রাউজারে "${clean}" ইউজারনেম ও আপনার পাসওয়ার্ড দিয়ে লগইন করতে পারবেন!`);
    } catch {
      notify('ইউজারনেম সেভ করা যায়নি।', 'error');
    }
  };

  const handleCreateCustomAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    const email = newAccountEmail.trim();
    const pass = newAccountPassword;
    if (!email || !email.includes('@')) {
      notify('একটি সঠিক ইমেইল ঠিকানা দিন।', 'error');
      return;
    }
    if (pass.length < 8) {
      notify('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন।', 'error');
      return;
    }
    setCreatingAdminAccount(true);
    const secondaryName = 'gdv-admin-creator';
    let secondaryApp = getApps().find((a) => a.name === secondaryName);
    let created = false;
    try {
      if (!secondaryApp) {
        secondaryApp = initializeApp(firebaseConfig, secondaryName);
        created = true;
      }
      const secondaryAuth = getAuth(secondaryApp);
      const cred = await createUserWithEmailAndPassword(secondaryAuth, email, pass);
      const newUid = cred.user.uid;
      await setDoc(doc(db, 'admins', newUid), {
        uid: newUid,
        grantedAt: serverTimestamp(),
      });
      await sendEmailVerification(cred.user);
      await signOut(secondaryAuth);
      setNewAccountEmail('');
      setNewAccountPassword('');
      notify(
        `"${email}" অ্যাডমিন তৈরি হয়েছে! ইমেইল ইনবক্সে যাওয়া ভেরিফিকেশন লিংকে ক্লিক করে লগইন করুন।`
      );
    } catch (err) {
      notify(mapAuthError(err), 'error');
    } finally {
      if (created && secondaryApp) {
        await deleteApp(secondaryApp).catch(() => undefined);
      }
      setCreatingAdminAccount(false);
    }
  };

  const handleSignIn = async () => {
    setAuthError('');
    setAuthInfo('');
    if (!isInIframe() && isInAppBrowser()) {
      setAuthError(
        'Messenger/Facebook/Instagram ইন-অ্যাপ ব্রাউজারে Google লগইন হয় না। উপরের মেনু (⋮) থেকে "Open in Chrome / Safari" দিয়ে খুলুন।'
      );
      return;
    }
    setSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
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
          return;
        } catch (redirectErr) {
          setAuthError(mapAuthError(redirectErr));
          return;
        }
      }
      const msg = mapAuthError(err);
      if (msg) setAuthError(msg);
    } finally {
      setSigningIn(false);
    }
  };

  const handleSendVerification = async () => {
    if (!user) return;
    setVerifyingEmail(true);
    setAuthError('');
    setAuthInfo('');
    try {
      await sendEmailVerification(user);
      setAuthInfo('ভেরিফিকেশন লিংক আপনার ইমেইলে পাঠানো হয়েছে। ইনবক্স/স্প্যাম চেক করুন।');
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleReloadUser = async () => {
    if (!user) return;
    setVerifyingEmail(true);
    try {
      await user.reload();
      if (auth.currentUser) {
        setUser(auth.currentUser);
      }
    } catch (err) {
      setAuthError(mapAuthError(err));
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleSetOrChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    if (newAdminPass.length < 8) {
      notify('পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের দিন।', 'error');
      return;
    }
    if (newAdminPass !== confirmAdminPass) {
      notify('দুটি পাসওয়ার্ড এক হয়নি।', 'error');
      return;
    }
    setSavingPassword(true);
    try {
      const hasPasswordProvider = user.providerData.some((p) => p.providerId === 'password');
      if (hasPasswordProvider) {
        await updatePassword(user, newAdminPass);
        notify('অ্যাডমিন পাসওয়ার্ড সফলভাবে পরিবর্তন করা হয়েছে!');
      } else {
        const credential = EmailAuthProvider.credential(user.email, newAdminPass);
        await linkWithCredential(user, credential);
        notify('আপনার অ্যাকাউন্টে নিরাপদ পাসওয়ার্ড যুক্ত করা হয়েছে!');
      }
      setNewAdminPass('');
      setConfirmAdminPass('');
    } catch (err) {
      notify(mapAuthError(err), 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setUsers([]);
    setBillboards([]);
    setRoasts([]);
    setConfessions([]);
    setWarTallies([]);
    setAuthError('');
    setAuthInfo('');
  };

  const handleUpdateBillboardStatus = async (id: string, status: ContentStatus) => {
    setBusyId(id);
    try {
      const payload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (status === 'approved') {
        payload.approvedAt = serverTimestamp();
      }
      await updateDoc(doc(db, 'billboards', id), payload);
      setBillboards((prev) => prev.map((b) => (b.id === id ? { ...b, status } : b)));
      notify(`বিলবোর্ড স্ট্যাটাস "${status}" করা হয়েছে।`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'আপডেট ব্যর্থ হয়েছে।', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateConfessionStatus = async (id: string, status: ContentStatus) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, 'confessions', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setConfessions((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
      notify(`কনফেশন স্ট্যাটাস "${status}" করা হয়েছে।`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'আপডেট ব্যর্থ হয়েছে।', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    const { col, id } = pendingDelete;
    setBusyId(id);
    try {
      await deleteDoc(doc(db, col, id));
      if (col === 'registeredUsers') setUsers((p) => p.filter((x) => x.id !== id));
      if (col === 'billboards') setBillboards((p) => p.filter((x) => x.id !== id));
      if (col === 'roasts') setRoasts((p) => p.filter((x) => x.id !== id));
      if (col === 'confessions') setConfessions((p) => p.filter((x) => x.id !== id));
      setPendingDelete(null);
      notify('সফলভাবে মুছে ফেলা হয়েছে।');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'ডিলিট করা যায়নি।', 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleExportUsersCsv = () => {
    const header = [
      'UID',
      'Name',
      'Username',
      'Email',
      'Phone',
      'Nickname',
      'Department',
      'Title',
      'UpdatedAt',
    ];
    const rows = filteredUsers.map((u) => [
      escapeCsvCell(u.uid),
      escapeCsvCell(u.displayName),
      escapeCsvCell(u.username || ''),
      escapeCsvCell(u.email),
      escapeCsvCell(u.phone || ''),
      escapeCsvCell(u.nickname || ''),
      escapeCsvCell(u.department || ''),
      escapeCsvCell(u.campusTitle || ''),
      escapeCsvCell(formatDateTime(u.updatedAt)),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gdv-registered-users-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleSaveSiteConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const payload: CampusConfigDoc = {
        heroImageUrl: siteForm.heroImageUrl || DEFAULT_HERO_IMAGE,
        seeded: Boolean(siteForm.seeded),
        announcement: siteForm.announcement.trim().slice(0, 180),
        heroBadge: siteForm.heroBadge.trim().slice(0, 80),
        heroTitle: siteForm.heroTitle.trim().slice(0, 100),
        heroSubtitle: siteForm.heroSubtitle.trim().slice(0, 180),
        heroQuote: siteForm.heroQuote.trim().slice(0, 180),
        warHeadline: siteForm.warHeadline.trim().slice(0, 120),
        warSubtext: siteForm.warSubtext.trim().slice(0, 260),
        allowTakeover: Boolean(siteForm.allowTakeover),
        allowRoasts: Boolean(siteForm.allowRoasts),
        allowConfessions: Boolean(siteForm.allowConfessions),
        allowWarVoting: Boolean(siteForm.allowWarVoting),
        showHallOfFame: Boolean(siteForm.showHallOfFame),
        showRoasts: Boolean(siteForm.showRoasts),
        showConfessions: Boolean(siteForm.showConfessions),
        showWar: Boolean(siteForm.showWar),
        showDeveloper: Boolean(siteForm.showDeveloper),
        maintenanceMode: Boolean(siteForm.maintenanceMode),
        maintenanceMessage: siteForm.maintenanceMessage.trim().slice(0, 240),
      };
      await setDoc(doc(db, 'campusConfig', 'site'), {
        ...payload,
        updatedAt: serverTimestamp(),
      });
      setSiteForm(payload);
      notify('সব সাইট কাস্টমাইজেশন ও ফাংশন সেটিংস লাইভ আপডেট হয়েছে!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'সেভ করতে সমস্যা হয়েছে।', 'error');
    } finally {
      setSavingConfig(false);
    }
  };

  const handleSeedWarTallies = async () => {
    setSeedingWar(true);
    try {
      for (const q of WAR_QUESTIONS) {
        const base = DEFAULT_WAR_TALLIES[q.id];
        await setDoc(doc(db, 'warTallies', q.id), {
          questionId: q.id,
          ...base,
          updatedAt: serverTimestamp(),
        });
      }
      setDirtyWarQ({});
      await loadAllData();
      notify('ডিপার্টমেন্ট ওয়ারের সব প্রশ্নের সব বিভাগের স্কোর ০ (NIL) করা হয়েছে!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'রিসেট করা যায়নি।', 'error');
    } finally {
      setSeedingWar(false);
    }
  };

  const handleResetQuestionToNil = async (qId: WarQuestionId) => {
    setSavingWarQ(qId);
    try {
      const zeroScores = DEPARTMENTS.reduce(
        (acc, d) => ({ ...acc, [d]: 0 }),
        {} as Record<Department, number>
      );
      await setDoc(doc(db, 'warTallies', qId), {
        questionId: qId,
        ...zeroScores,
        totalVotes: 0,
        updatedAt: serverTimestamp(),
      });
      setWarDrafts((prev) => ({ ...prev, [qId]: zeroScores }));
      setDirtyWarQ((prev) => ({ ...prev, [qId]: false }));
      notify('এই প্রশ্নের সব বিভাগের স্কোর ০ (NIL) করা হয়েছে!');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'রিসেট করা যায়নি।', 'error');
    } finally {
      setSavingWarQ(null);
    }
  };

  const handleSaveQuestionScores = async (qId: WarQuestionId) => {
    setSavingWarQ(qId);
    try {
      const draft = warDrafts[qId];
      const cleaned = {} as Record<Department, number>;
      let totalVotes = 0;
      for (const dept of DEPARTMENTS) {
        const n = Math.max(0, Math.min(1000000, Math.floor(Number(draft[dept]) || 0)));
        cleaned[dept] = n;
        totalVotes += n;
      }
      totalVotes = Math.min(1000000, totalVotes);
      await setDoc(doc(db, 'warTallies', qId), {
        questionId: qId,
        ...cleaned,
        totalVotes,
        updatedAt: serverTimestamp(),
      });
      setDirtyWarQ((prev) => ({ ...prev, [qId]: false }));
      notify(`স্কোর সেভ হয়েছে! মোট ভোট: ${totalVotes}`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'স্কোর সেভ করা যায়নি।', 'error');
    } finally {
      setSavingWarQ(null);
    }
  };

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.displayName?.toLowerCase().includes(q) ||
        u.username?.toLowerCase().includes(q) ||
        u.phone?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.nickname?.toLowerCase().includes(q) ||
        u.department?.toLowerCase().includes(q) ||
        u.campusTitle?.toLowerCase().includes(q)
    );
  }, [users, userSearch]);

  const totalWarVotes = useMemo(
    () => warTallies.reduce((sum, w) => sum + (Number(w.totalVotes) || 0), 0),
    [warTallies]
  );

  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d16] text-slate-300">
        লোড হচ্ছে...
      </div>
    );
  }

  // Signed-out login screen (Username/Email + Password + optional Google Sign-In)
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d16] px-4 py-8">
        <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0f1626] p-7 sm:p-8 shadow-2xl">
          <div className="text-center mb-6">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center mb-4">
              <Lock className="w-7 h-7 text-amber-300" />
            </div>
            <h1 className="text-2xl font-bold text-white">GDV অ্যাডমিন লগইন</h1>
            <p className="text-sm text-slate-400 mt-1.5 leading-relaxed">
              আপনার পছন্দের অ্যাডমিন ইউজারনেম অথবা ইমেইল এবং পাসওয়ার্ড দিয়ে লগইন করুন।
            </p>
          </div>

          {authError && (
            <p className="mb-4 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-3 leading-relaxed">
              {authError}
            </p>
          )}
          {authInfo && (
            <p className="mb-4 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-3 leading-relaxed">
              {authInfo}
            </p>
          )}

          <form onSubmit={(e) => void handlePasswordSignIn(e)} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                ইউজারনেম অথবা ইমেইল
              </label>
              <input
                type="text"
                autoComplete="username"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder="যেমন: boss বা admin@example.com"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                required
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-slate-300">পাসওয়ার্ড</label>
                <button
                  type="button"
                  onClick={() => void handleResetPassword()}
                  disabled={signingIn}
                  className="text-[11px] text-amber-300 hover:underline cursor-pointer"
                >
                  পাসওয়ার্ড ভুলে গেছেন?
                </button>
              </div>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-3.5 pr-10 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={signingIn}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              <KeyRound className="w-4 h-4" />
              <span>{signingIn ? 'যাচাই হচ্ছে...' : 'লগইন করুন'}</span>
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-800" />
            <span className="text-[11px] text-slate-500">অথবা</span>
            <div className="h-px flex-1 bg-slate-800" />
          </div>

          <button
            type="button"
            onClick={() => void handleSignIn()}
            disabled={signingIn}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
          >
            <LogIn className="w-4 h-4" />
            <span>Google দিয়ে লগইন করুন</span>
          </button>

          <p className="mt-5 text-center text-[11px] text-slate-500 font-mono-nums">
            Protected by Firebase Auth &amp; Security Rules
          </p>
        </div>
      </div>
    );
  }

  // Admin email signed in, but email not yet verified
  if (hasAdminRole && !user.emailVerified) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d16] px-4">
        <div className="w-full max-w-md rounded-2xl border border-amber-500/40 bg-[#0f1626] p-8 text-center">
          <MailCheck className="w-10 h-10 text-amber-300 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-white">ইমেইল ভেরিফিকেশন প্রয়োজন</h1>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">
            নিরাপত্তার জন্য <span className="text-white font-semibold">{user.email}</span> ইমেইলটি ভেরিফাই করতে হবে। ভেরিফাই না হওয়া পর্যন্ত ডাটা অ্যাক্সেস বন্ধ থাকবে।
          </p>
          {authError && (
            <p className="mt-4 text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg p-2.5">
              {authError}
            </p>
          )}
          {authInfo && (
            <p className="mt-4 text-xs text-emerald-300 bg-emerald-500/10 border border-emerald-500/30 rounded-lg p-2.5">
              {authInfo}
            </p>
          )}
          <div className="mt-6 flex flex-col gap-2.5">
            <button
              type="button"
              disabled={verifyingEmail}
              onClick={() => void handleSendVerification()}
              className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm cursor-pointer disabled:opacity-60"
            >
              ভেরিফিকেশন ইমেইল পাঠান
            </button>
            <button
              type="button"
              disabled={verifyingEmail}
              onClick={() => void handleReloadUser()}
              className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
            >
              ভেরিফাই করেছি — রিফ্রেশ করুন
            </button>
            <button
              type="button"
              onClick={() => void handleSignOut()}
              className="w-full py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              সাইন আউট
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Signed-in non-admin gate
  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#090d16] px-4">
        <div className="w-full max-w-md rounded-2xl border border-rose-500/40 bg-[#0f1626] p-8 text-center">
          <AlertTriangle className="w-10 h-10 text-rose-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-white">প্রবেশাধিকার নেই (Access Denied)</h1>
          <p className="text-sm text-slate-300 mt-2">
            আপনি <span className="text-white font-semibold">{user.email}</span> দিয়ে লগইন আছেন, যা অনুমোদিত অ্যাডমিন অ্যাকাউন্ট নয়।
          </p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>সাইন আউট</span>
          </button>
        </div>
      </div>
    );
  }

  const navItems: { key: TabKey; label: string; icon: React.ReactNode; count?: number }[] = [
    { key: 'overview', label: 'ওভারভিউ', icon: <LayoutDashboard className="w-4 h-4" /> },
    { key: 'users', label: 'ভর্তিকৃত ছাত্ররা', icon: <Users className="w-4 h-4" />, count: users.length },
    { key: 'billboards', label: 'বিলবোর্ড', icon: <Flame className="w-4 h-4" />, count: billboards.length },
    { key: 'roasts', label: 'রোস্ট ওয়াল', icon: <MessageSquareHeart className="w-4 h-4" />, count: roasts.length },
    { key: 'confessions', label: 'কনফেশন', icon: <ShieldCheck className="w-4 h-4" />, count: confessions.length },
    { key: 'war', label: 'ডিপার্টমেন্ট ওয়ার', icon: <BarChart3 className="w-4 h-4" />, count: warTallies.length },
    { key: 'developer', label: 'ডেভেলপার ও টিম', icon: <Code2 className="w-4 h-4" /> },
    { key: 'settings', label: 'কাস্টমাইজ ও সেটিংস', icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 shrink-0 border-b lg:border-b-0 lg:border-r border-slate-800 bg-[#0d1321] p-4 flex flex-col gap-4">
        <div className="flex items-center justify-between lg:block">
          <div>
            <p className="text-[11px] font-mono-nums uppercase tracking-widest text-amber-400">
              Private Admin
            </p>
            <h1 className="text-lg font-bold text-white leading-tight mt-0.5">
              ঘোড়ার ডিমের ভার্সিটি
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="lg:hidden p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white cursor-pointer"
            aria-label="Sign out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {navItems.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`shrink-0 flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                tab === item.key
                  ? 'bg-amber-400 text-slate-950 font-bold'
                  : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <span className="inline-flex items-center gap-2.5">
                {item.icon}
                <span>{item.label}</span>
              </span>
              {typeof item.count === 'number' && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-mono-nums ${
                    tab === item.key
                      ? 'bg-slate-950/15 text-slate-950'
                      : 'bg-slate-800 text-slate-300'
                  }`}
                >
                  {item.count}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="hidden lg:block mt-auto pt-4 border-t border-slate-800">
          <p className="text-xs text-slate-400 truncate" title={user.email || ''}>
            {user.email}
          </p>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="mt-3 w-full inline-flex items-center justify-center gap-2 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm text-slate-200 font-medium cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>সাইন আউট</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
        {/* Top Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">
              {navItems.find((n) => n.key === tab)?.label}
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              মূল ওয়েবসাইটের লাইভ Firestore ডাটাবেসের সাথে সরাসরি যুক্ত
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadAllData()}
            disabled={loadingData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-sm font-semibold text-white cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${loadingData ? 'animate-spin' : ''}`} />
            <span>রিফ্রেশ</span>
          </button>
        </div>

        {/* Toast Banner */}
        {banner && (
          <div
            className={`mb-5 px-4 py-3 rounded-xl border text-sm flex items-center justify-between gap-3 ${
              banner.tone === 'success'
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
            }`}
          >
            <span>{banner.text}</span>
            <button
              type="button"
              onClick={() => setBanner(null)}
              className="text-current opacity-80 hover:opacity-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Inline Delete Confirmation */}
        {pendingDelete && (
          <div className="mb-5 p-4 rounded-xl bg-rose-500/15 border border-rose-500/50 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-rose-100">
              নিশ্চিতভাবে <strong>{pendingDelete.label}</strong> স্থায়ীভাবে মুছে ফেলতে চান?
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPendingDelete(null)}
                className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 text-xs font-semibold cursor-pointer"
              >
                বাতিল
              </button>
              <button
                type="button"
                onClick={() => void handleConfirmDelete()}
                disabled={busyId === pendingDelete.id}
                className="px-3 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold cursor-pointer"
              >
                হ্যাঁ, মুছে ফেলুন
              </button>
            </div>
          </div>
        )}

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { label: 'ভর্তিকৃত ছাত্র', val: users.length, tone: 'text-amber-300' },
                { label: 'বিলবোর্ড পোস্ট', val: billboards.length, tone: 'text-sky-300' },
                { label: 'রোস্ট পোস্ট', val: roasts.length, tone: 'text-orange-300' },
                { label: 'কনফেশন', val: confessions.length, tone: 'text-purple-300' },
                { label: 'মোট ওয়ার ভোট', val: totalWarVotes, tone: 'text-emerald-300' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-800 bg-[#0f1626] p-5"
                >
                  <p className="text-xs text-slate-400">{stat.label}</p>
                  <p className={`text-3xl font-bold font-mono-nums mt-2 ${stat.tone}`}>
                    {stat.val}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0f1626] p-5">
              <h3 className="text-base font-bold text-white mb-3">সাম্প্রতিক ভর্তিকৃত ছাত্ররা</h3>
              {users.length === 0 ? (
                <p className="text-sm text-slate-400">এখনও কেউ ভর্তি বা লগইন করেনি।</p>
              ) : (
                <div className="divide-y divide-slate-800">
                  {users.slice(0, 5).map((u) => (
                    <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {u.photoURL ? (
                          <img
                            src={u.photoURL}
                            alt=""
                            className="w-9 h-9 rounded-full object-cover border border-slate-700 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-xs font-bold shrink-0">
                            {(u.displayName || 'U').slice(0, 1)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-white truncate">
                            {u.nickname || u.displayName}{' '}
                            {u.department && (
                              <span className="text-amber-300 text-xs font-normal">
                                ({u.department})
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-400 truncate">
                            {u.username ? `@${u.username}` : u.email}
                            {u.phone ? ` · ${u.phone}` : ''}
                          </p>
                        </div>
                      </div>
                      <span className="text-[11px] text-slate-500 whitespace-nowrap">
                        {formatDateTime(u.updatedAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="নাম, ইউজারনেম, ফোন, ইমেইল, নিকনেম বা ডিপার্টমেন্ট খুঁজুন..."
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-[#0f1626] border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <button
                type="button"
                onClick={handleExportUsersCsv}
                disabled={filteredUsers.length === 0}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>CSV ডাউনলোড</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-[#0f1626]">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-900/70 text-slate-400 text-xs uppercase">
                  <tr>
                    <th className="py-3 px-4">ছাত্র / আসল নাম</th>
                    <th className="py-3 px-4">ইউজারনেম / ইমেইল / ফোন</th>
                    <th className="py-3 px-4">নিকনেম ও পদবি</th>
                    <th className="py-3 px-4">ডিপার্টমেন্ট</th>
                    <th className="py-3 px-4">সময়</th>
                    <th className="py-3 px-4 text-right">অ্যাকশন</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-400">
                        কোনো ইউজার পাওয়া যায়নি।
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((u) => (
                      <tr key={u.id} className="hover:bg-slate-800/30">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            {u.photoURL ? (
                              <img
                                src={u.photoURL}
                                alt=""
                                className="w-8 h-8 rounded-full object-cover shrink-0 border border-slate-700"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs shrink-0">
                                {(u.displayName || 'U').slice(0, 1)}
                              </div>
                            )}
                            <span className="font-semibold text-white whitespace-nowrap">
                              {u.displayName || '—'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4 text-slate-300 text-xs">
                          {u.username && (
                            <p className="font-mono-nums text-sky-300 font-semibold">@{u.username}</p>
                          )}
                          {(!u.username || !u.email?.endsWith('@gdv-campus.app')) && u.email && (
                            <p className="font-mono-nums text-slate-300 mt-0.5">{u.email}</p>
                          )}
                          {u.phone && (
                            <p className="font-mono-nums text-emerald-300/90 mt-0.5">{u.phone}</p>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <p className="text-white">{u.nickname || '—'}</p>
                          {u.campusTitle && (
                            <p className="text-xs text-slate-400">{u.campusTitle}</p>
                          )}
                        </td>
                        <td className="py-3 px-4 text-amber-300 font-semibold">
                          {u.department || '—'}
                        </td>
                        <td className="py-3 px-4 text-xs text-slate-400 whitespace-nowrap">
                          {formatDateTime(u.updatedAt)}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({
                                col: 'registeredUsers',
                                id: u.id,
                                label: u.email,
                              })
                            }
                            className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                            title="Delete user entry"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* BILLBOARDS */}
        {tab === 'billboards' && (
          <div className="space-y-4">
            {billboards.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0f1626] p-8 text-center text-slate-400">
                কোনো বিলবোর্ড পোস্ট পাওয়া যায়নি।
              </div>
            ) : (
              billboards.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-slate-800 bg-[#0f1626] p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
                >
                  {b.imageUrl ? (
                    <img
                      src={b.imageUrl}
                      alt={b.nickname}
                      className="w-full sm:w-28 h-28 rounded-xl object-cover border border-slate-700 shrink-0"
                    />
                  ) : (
                    <div className="w-full sm:w-28 h-28 rounded-xl bg-slate-800 flex items-center justify-center text-xs text-slate-400 shrink-0">
                      ছবি নেই
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-white text-base">
                          {b.nickname}{' '}
                          <span className="text-xs font-semibold text-amber-300">
                            · {b.department}
                          </span>
                        </h3>
                        <p className="text-xs text-slate-400">{b.funnyTitle}</p>
                      </div>
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg ${
                          b.status === 'approved'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : b.status === 'rejected'
                            ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        }`}
                      >
                        {b.status === 'approved'
                          ? 'লাইভ'
                          : b.status === 'rejected'
                          ? 'হাইড / রিজেক্ট'
                          : 'পেন্ডিং'}
                      </span>
                    </div>
                    <p className="text-sm text-slate-200 mt-2">{b.caption}</p>
                    <p className="text-xs text-slate-500 mt-2 font-mono-nums">
                      ❤️ {b.likesCount} · 😂 {b.laughCount} · 🔥 {b.fireCount} · {formatDateTime(b.createdAt)}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-3">
                      {b.status !== 'approved' && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => void handleUpdateBillboardStatus(b.id, 'approved')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-xs font-semibold cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>লাইভ করুন</span>
                        </button>
                      )}
                      {b.status !== 'rejected' && (
                        <button
                          type="button"
                          disabled={busyId === b.id}
                          onClick={() => void handleUpdateBillboardStatus(b.id, 'rejected')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold cursor-pointer"
                        >
                          <EyeOff className="w-3.5 h-3.5" />
                          <span>লুকিয়ে রাখুন</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({ col: 'billboards', id: b.id, label: b.nickname })
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>ডিলিট</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* ROASTS */}
        {tab === 'roasts' && (
          <div className="space-y-4">
            {roasts.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0f1626] p-8 text-center text-slate-400">
                কোনো রোস্ট পোস্ট পাওয়া যায়নি।
              </div>
            ) : (
              roasts.map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border border-slate-800 bg-[#0f1626] p-4 sm:p-5 flex flex-col sm:flex-row gap-4"
                >
                  {r.imageUrl && (
                    <img
                      src={r.imageUrl}
                      alt={r.authorName}
                      className="w-full sm:w-28 h-28 rounded-xl object-cover border border-slate-700 shrink-0"
                    />
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-bold text-white">
                          {r.authorName}{' '}
                          <span className="text-xs text-amber-300 font-semibold">
                            · {r.department}
                          </span>
                        </p>
                        <p className="text-sm text-slate-200 mt-1">{r.caption}</p>
                        <p className="text-xs text-slate-500 mt-2 font-mono-nums">
                          ❤️ {r.likesCount} · 😂 {r.laughCount} · 💬 {r.commentsCount} ·{' '}
                          {formatDateTime(r.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setPendingDelete({ col: 'roasts', id: r.id, label: r.authorName })
                        }
                        className="p-2 rounded-lg text-rose-400 hover:bg-rose-500/15 shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* CONFESSIONS */}
        {tab === 'confessions' && (
          <div className="space-y-4">
            {confessions.length === 0 ? (
              <div className="rounded-2xl border border-slate-800 bg-[#0f1626] p-8 text-center text-slate-400">
                কোনো কনফেশন পাওয়া যায়নি।
              </div>
            ) : (
              confessions.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-slate-800 bg-[#0f1626] p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="text-xs font-semibold text-purple-300">{c.category}</span>
                    <span
                      className={`text-xs font-bold px-2.5 py-0.5 rounded-lg ${
                        c.status === 'approved'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {c.status === 'approved' ? 'লাইভ' : c.status}
                    </span>
                  </div>
                  <p className="text-sm text-white leading-relaxed">{c.content}</p>
                  <p className="text-xs text-slate-500 mt-2 font-mono-nums">
                    ❤️ {c.likesCount} · {formatDateTime(c.createdAt)}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    {c.status !== 'approved' && (
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() => void handleUpdateConfessionStatus(c.id, 'approved')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 text-xs font-semibold cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>লাইভ করুন</span>
                      </button>
                    )}
                    {c.status !== 'rejected' && (
                      <button
                        type="button"
                        disabled={busyId === c.id}
                        onClick={() => void handleUpdateConfessionStatus(c.id, 'rejected')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-xs font-semibold cursor-pointer"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        <span>লুকিয়ে রাখুন</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        setPendingDelete({
                          col: 'confessions',
                          id: c.id,
                          label: 'এই কনফেশনটি',
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-semibold cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>ডিলিট</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* DEPARTMENT WAR */}
        {tab === 'war' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-500/40 bg-rose-500/10 p-5">
              <div>
                <h3 className="font-bold text-white flex items-center gap-2">
                  <Swords className="w-4 h-4 text-sky-300" />
                  <span>সব ডিপার্টমেন্টের স্কোর নিয়ন্ত্রণ ও ০ (NIL) রিসেট</span>
                </h3>
                <p className="text-xs sm:text-sm text-slate-300 mt-1">
                  নিচে যেকোনো ডিপার্টমেন্টের ভোট সরাসরি এডিট করে সেভ করুন অথবা এক ক্লিকেই সব স্কোর ০ (NIL) করে দিন।
                </p>
              </div>
              <button
                type="button"
                onClick={() => void handleSeedWarTallies()}
                disabled={seedingWar}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-sm font-bold cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{seedingWar ? '০ হচ্ছে...' : 'সব স্কোর ০ (NIL) করুন'}</span>
              </button>
            </div>

            {WAR_QUESTIONS.map((q) => {
              const draft = warDrafts[q.id];
              const draftTotal = DEPARTMENTS.reduce(
                (sum, dept) => sum + Math.max(0, Math.floor(Number(draft?.[dept]) || 0)),
                0
              );
              const isSaving = savingWarQ === q.id;
              return (
                <div
                  key={q.id}
                  className="rounded-2xl border border-slate-800 bg-[#0f1626] p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold text-white text-base">{q.label}</h3>
                      <p className="text-xs text-amber-300 font-mono-nums mt-0.5">
                        মোট ভোট: {draftTotal}
                        {dirtyWarQ[q.id] && (
                          <span className="ml-2 text-sky-300">· পরিবর্তন সেভ করা হয়নি</span>
                        )}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleResetQuestionToNil(q.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-rose-300 text-xs font-semibold cursor-pointer disabled:opacity-60"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>এই প্রশ্ন ০ করুন</span>
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => void handleSaveQuestionScores(q.id)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-60"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>{isSaving ? 'সেভ হচ্ছে...' : 'স্কোর সেভ করুন'}</span>
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                    {DEPARTMENTS.map((dept) => (
                      <label
                        key={dept}
                        className="rounded-xl bg-slate-900/80 border border-slate-700/80 px-3 py-2 flex items-center justify-between gap-2 focus-within:border-amber-400"
                      >
                        <span className="text-xs font-bold text-slate-300 shrink-0">{dept}</span>
                        <input
                          type="number"
                          min={0}
                          max={1000000}
                          value={draft?.[dept] ?? 0}
                          onChange={(e) => {
                            const val = Math.max(0, Math.floor(Number(e.target.value) || 0));
                            setWarDrafts((prev) => ({
                              ...prev,
                              [q.id]: { ...prev[q.id], [dept]: val },
                            }));
                            setDirtyWarQ((prev) => ({ ...prev, [q.id]: true }));
                          }}
                          className="w-16 text-right bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-sm font-bold text-sky-300 font-mono-nums focus:outline-none focus:border-sky-400"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* SITE SETTINGS & FULL CUSTOMIZATION */}
        {tab === 'settings' && (
          <div className="space-y-6 max-w-3xl">
            <form
              onSubmit={(e) => void handleSaveSiteConfig(e)}
              className="rounded-2xl border border-slate-800 bg-[#0f1626] p-6 space-y-6"
            >
              <div>
                <h3 className="text-lg font-bold text-white">ওয়েবসাইট কাস্টমাইজেশন ও ফাংশন কন্ট্রোল</h3>
                <p className="text-xs text-slate-400 mt-1">
                  এখান থেকে মূল ওয়েবসাইটের ব্যানার, লেখা, ছবি, ওয়ার জোন ও যেকোনো ফাংশন সাথে সাথে লাইভ পরিবর্তন বা চালু/বন্ধ করুন।
                </p>
              </div>

              {/* Announcement */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                  হলুদ অ্যানাউন্সমেন্ট রিবন টেক্সট (সর্বোচ্চ ১৮০ অক্ষর)
                </label>
                <textarea
                  rows={2}
                  maxLength={180}
                  value={siteForm.announcement}
                  onChange={(e) => setSiteForm((p) => ({ ...p, announcement: e.target.value }))}
                  placeholder="মূল ওয়েবসাইটের উপরের অ্যানাউন্সমেন্টে যা দেখাতে চান..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              {/* Hero Image Upload / Reset */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  হিরো ব্যাকগ্রাউন্ড ছবি
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-28 h-16 rounded-xl overflow-hidden bg-slate-950 border border-slate-700 shrink-0">
                    <img
                      src={siteForm.heroImageUrl || DEFAULT_HERO_IMAGE}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <label className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer">
                      {compressingHeroPhoto ? 'ছবি ছোট হচ্ছে...' : 'নতুন ব্যাকগ্রাউন্ড আপলোড'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setCompressingHeroPhoto(true);
                          try {
                            const url = await compressPhotoToDataUrl(file, 960, 145000);
                            setSiteForm((prev) => ({ ...prev, heroImageUrl: url }));
                            notify('ছবি প্রস্তুত! নিচে সেভ বাটনে ক্লিক করুন।');
                          } catch (err) {
                            notify(err instanceof Error ? err.message : 'ছবি নেওয়া যায়নি।', 'error');
                          } finally {
                            setCompressingHeroPhoto(false);
                            e.target.value = '';
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setSiteForm((prev) => ({ ...prev, heroImageUrl: DEFAULT_HERO_IMAGE }))
                      }
                      className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-amber-300 cursor-pointer"
                    >
                      ডিফল্ট ফানি ছবি ব্যবহার করুন
                    </button>
                  </div>
                </div>
              </div>

              {/* Hero Copy */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    হিরো ব্যাজ লেখা
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={siteForm.heroBadge}
                    onChange={(e) => setSiteForm((p) => ({ ...p, heroBadge: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    বড় মেইন হেডলাইন
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={siteForm.heroTitle}
                    onChange={(e) => setSiteForm((p) => ({ ...p, heroTitle: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    সাবটাইটেল
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={siteForm.heroSubtitle}
                    onChange={(e) => setSiteForm((p) => ({ ...p, heroSubtitle: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    মজার কোট লাইন
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={siteForm.heroQuote}
                    onChange={(e) => setSiteForm((p) => ({ ...p, heroQuote: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* War Zone Banner Copy */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <p className="text-sm font-bold text-sky-300">ডিপার্টমেন্ট ওয়ার পেজ ব্যানার</p>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    ওয়ার ব্যানার হেডলাইন
                  </label>
                  <input
                    type="text"
                    maxLength={120}
                    value={siteForm.warHeadline}
                    onChange={(e) => setSiteForm((p) => ({ ...p, warHeadline: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    ওয়ার ব্যানার বর্ণনা
                  </label>
                  <textarea
                    rows={2}
                    maxLength={260}
                    value={siteForm.warSubtext}
                    onChange={(e) => setSiteForm((p) => ({ ...p, warSubtext: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400 resize-none"
                  />
                </div>
              </div>

              {/* Feature & Section Visibility Toggles */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <p className="text-sm font-bold text-amber-300">
                  সব ফাংশন চালু / বন্ধ (ON/OFF কন্ট্রোল)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(
                    [
                      ['allowTakeover', 'বিলবোর্ড দখল চালু'],
                      ['allowWarVoting', 'ডিপার্টমেন্ট ওয়ার ভোটিং চালু'],
                      ['allowRoasts', 'নতুন রোস্ট পোস্ট চালু'],
                      ['allowConfessions', 'নতুন কনফেশন পোস্ট চালু'],
                      ['showHallOfFame', 'হল অফ ফেম সেকশন দেখান'],
                      ['showRoasts', 'রোস্ট ওয়াল সেকশন দেখান'],
                      ['showConfessions', 'কনফেশন সেকশন দেখান'],
                      ['showWar', 'ডিপার্টমেন্ট ওয়ার সেকশন দেখান'],
                      ['showDeveloper', 'ডেভেলপার ও আইডিয়া দাতা দেখান'],
                    ] as [keyof CampusConfigDoc, string][]
                  ).map(([key, label]) => {
                    const checked = Boolean(siteForm[key]);
                    return (
                      <label
                        key={key}
                        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-100'
                            : 'bg-slate-900/70 border-slate-800 text-slate-400'
                        }`}
                      >
                        <span className="text-xs sm:text-sm font-semibold">{label}</span>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setSiteForm((p) => ({ ...p, [key]: e.target.checked }))
                          }
                          className="w-4 h-4 accent-amber-400 cursor-pointer"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Maintenance Mode */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-500/35 cursor-pointer">
                  <div>
                    <p className="text-sm font-bold text-rose-200">মেইনটেন্যান্স মোড (সাইট সাময়িক বন্ধ)</p>
                    <p className="text-xs text-rose-200/75">
                      চালু করলে ভিজিটররা শুধু নিচের বার্তাটি দেখতে পাবে।
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={siteForm.maintenanceMode}
                    onChange={(e) =>
                      setSiteForm((p) => ({ ...p, maintenanceMode: e.target.checked }))
                    }
                    className="w-4 h-4 accent-rose-400 cursor-pointer"
                  />
                </label>
                <input
                  type="text"
                  maxLength={240}
                  value={siteForm.maintenanceMessage}
                  onChange={(e) =>
                    setSiteForm((p) => ({ ...p, maintenanceMessage: e.target.value }))
                  }
                  placeholder="মেইনটেন্যান্স মোডের বার্তা..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <p className="text-xs text-slate-400">
                  সংযুক্ত প্রজেক্ট:{' '}
                  <span className="text-slate-200 font-mono-nums">independent-sylph-b6t0w</span>
                </p>
                <button
                  type="submit"
                  disabled={savingConfig || compressingHeroPhoto}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-4 h-4" />
                  <span>{savingConfig ? 'সেভ হচ্ছে...' : 'সব কাস্টমাইজেশন সেভ করুন'}</span>
                </button>
              </div>
            </form>

            {/* Admin Password Setup / Change via Firebase Auth */}
            <form
              onSubmit={(e) => void handleSetOrChangePassword(e)}
              className="rounded-2xl border border-slate-800 bg-[#0f1626] p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <KeyRound className="w-5 h-5 text-amber-300" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    {user.providerData.some((p) => p.providerId === 'password')
                      ? 'অ্যাডমিন পাসওয়ার্ড পরিবর্তন করুন'
                      : 'অ্যাডমিন পাসওয়ার্ড সেট করুন'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    পাসওয়ার্ডটি নিরাপদভাবে Firebase Authentication-এ সংরক্ষিত থাকে (কোডে কোথাও লেখা থাকে না)।
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)
                  </label>
                  <input
                    type="password"
                    minLength={8}
                    value={newAdminPass}
                    onChange={(e) => setNewAdminPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    পাসওয়ার্ড নিশ্চিত করুন
                  </label>
                  <input
                    type="password"
                    minLength={8}
                    value={confirmAdminPass}
                    onChange={(e) => setConfirmAdminPass(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingPassword}
                className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {savingPassword
                  ? 'সংরক্ষণ হচ্ছে...'
                  : user.providerData.some((p) => p.providerId === 'password')
                  ? 'পাসওয়ার্ড আপডেট করুন'
                  : 'পাসওয়ার্ড সেট করুন'}
              </button>
            </form>

            {/* Custom Short Username Shortcut */}
            <form
              onSubmit={handleSaveCustomUsername}
              className="rounded-2xl border border-slate-800 bg-[#0f1626] p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-emerald-300" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    কাস্টম ইউজারনেম সেট করুন
                  </h3>
                  <p className="text-xs text-slate-400">
                    আপনার পছন্দের যেকোনো ছোট ইউজারনেম (যেমন: <span className="text-slate-200">boss</span> বা <span className="text-slate-200">gdv_admin</span>) সেট করুন। এই ব্রাউজারে সেই ইউজারনেম ও আপনার Firebase পাসওয়ার্ড দিয়েই লগইন করতে পারবেন।
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={customUsernameDraft}
                  onChange={(e) => setCustomUsernameDraft(e.target.value)}
                  placeholder="যেমন: myadmin07"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  required
                />
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm cursor-pointer whitespace-nowrap"
                >
                  ইউজারনেম সেভ করুন
                </button>
              </div>
            </form>

            {/* Create New Custom Admin Account (Any Email + Password) */}
            <form
              onSubmit={(e) => void handleCreateCustomAdmin(e)}
              className="rounded-2xl border border-slate-800 bg-[#0f1626] p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5">
                <UserPlus className="w-5 h-5 text-sky-300" />
                <div>
                  <h3 className="text-base font-bold text-white">
                    নতুন অ্যাডমিন অ্যাকাউন্ট যোগ করুন
                  </h3>
                  <p className="text-xs text-slate-400">
                    আপনার ইচ্ছামত যেকোনো ইমেইল ও পাসওয়ার্ড দিয়ে নতুন অ্যাডমিন তৈরি করুন। এটি স্বয়ংক্রিয়ভাবে ডাটাবেসের <span className="font-mono-nums text-slate-200">/admins</span> তালিকায় যুক্ত হবে।
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    নতুন অ্যাডমিন ইমেইল
                  </label>
                  <input
                    type="email"
                    value={newAccountEmail}
                    onChange={(e) => setNewAccountEmail(e.target.value)}
                    placeholder="customadmin@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)
                  </label>
                  <input
                    type="password"
                    minLength={8}
                    value={newAccountPassword}
                    onChange={(e) => setNewAccountPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                    required
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={creatingAdminAccount}
                className="px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {creatingAdminAccount ? 'তৈরি হচ্ছে...' : 'নতুন অ্যাডমিন তৈরি করুন'}
              </button>
            </form>
          </div>
        )}
        {/* DEVELOPER CARD CONFIG */}
        {tab === 'developer' && (
          <div className="space-y-6 max-w-3xl">
            {/* Live Preview Card */}
            <div className="rounded-2xl border border-amber-400/30 bg-[#0f1626] p-5 sm:p-6">
              <p className="text-[11px] font-mono-nums uppercase tracking-widest text-amber-300 mb-3">
                লাইভ প্রিভিউ (পাবলিক ওয়েবসাইটে যেমন দেখাবে)
              </p>
              <div className="flex flex-col sm:flex-row gap-5 items-start">
                <div className="w-28 h-28 rounded-2xl overflow-hidden bg-slate-900 border-2 border-amber-400/50 flex items-center justify-center shrink-0">
                  {devForm.photoUrl ? (
                    <img src={devForm.photoUrl} alt="" className="w-full h-full object-cover object-top" />
                  ) : (
                    <UserRound className="w-10 h-10 text-slate-600" />
                  )}
                </div>
                <div className="space-y-1.5 min-w-0">
                  <p className="text-xs font-bold text-amber-300">{devForm.sectionTitle || '—'}</p>
                  <h3 className="text-xl font-bold text-white">{devForm.name || 'আপনার নাম'}</h3>
                  <p className="text-xs text-slate-300">
                    {devForm.department}
                    {devForm.section ? ` · সেশন: ${devForm.section}` : ''}
                    {devForm.studentId ? ` · আইডি: ${devForm.studentId}` : ''}
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed pt-1">{devForm.description}</p>
                  <p className="text-xs text-rose-300 pt-1">ফোন: {devForm.phoneNote}</p>
                  {devForm.email && <p className="text-xs text-sky-300 font-mono-nums">জিমেইল: {devForm.email}</p>}
                </div>
              </div>
            </div>

            {/* Config Form */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const cleanSocialUrl = devForm.socialUrl.trim().slice(0, 200);
                if (cleanSocialUrl && !cleanSocialUrl.startsWith('https://')) {
                  notify('লিংক অবশ্যই https:// দিয়ে শুরু হতে হবে।', 'error');
                  return;
                }
                setSavingDev(true);
                try {
                  const payload: DeveloperConfigDoc = {
                    sectionTitle: devForm.sectionTitle.trim().slice(0, 100),
                    name: devForm.name.trim().slice(0, 80),
                    department: devForm.department.trim().slice(0, 80),
                    section: devForm.section.trim().slice(0, 40),
                    studentId: devForm.studentId.trim().slice(0, 40),
                    description: devForm.description.trim().slice(0, 420),
                    phoneNote: devForm.phoneNote.trim().slice(0, 160),
                    email: devForm.email.trim().slice(0, 160),
                    socialLabel: devForm.socialLabel.trim().slice(0, 60),
                    socialUrl: cleanSocialUrl,
                    photoUrl: devForm.photoUrl,
                  };
                  await setDoc(doc(db, 'campusConfig', 'developer'), {
                    ...payload,
                    updatedAt: serverTimestamp(),
                  });
                  setDevForm(payload);
                  notify('ডেভেলপার কার্ড মূল ওয়েবসাইটে লাইভ আপডেট হয়েছে!');
                } catch (err) {
                  notify(err instanceof Error ? err.message : 'সেভ করতে সমস্যা হয়েছে।', 'error');
                } finally {
                  setSavingDev(false);
                }
              }}
              className="rounded-2xl border border-slate-800 bg-[#0f1626] p-6 space-y-5"
            >
              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-2">
                  আপনার নরমাল ছবি
                </label>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-slate-950 border border-slate-700 flex items-center justify-center shrink-0">
                    {devForm.photoUrl ? (
                      <img src={devForm.photoUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <ImagePlus className="w-6 h-6 text-slate-500" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer">
                      {compressingDevPhoto ? 'ছবি ছোট হচ্ছে...' : 'ছবি আপলোড করুন'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setCompressingDevPhoto(true);
                          try {
                            const url = await compressPhotoToDataUrl(file);
                            setDevForm((prev) => ({ ...prev, photoUrl: url }));
                            notify('ছবি প্রস্তুত! নিচে সেভ বাটনে ক্লিক করুন।');
                          } catch (err) {
                            notify(err instanceof Error ? err.message : 'ছবি নেওয়া যায়নি।', 'error');
                          } finally {
                            setCompressingDevPhoto(false);
                            e.target.value = '';
                          }
                        }}
                      />
                    </label>
                    {devForm.photoUrl && (
                      <button
                        type="button"
                        onClick={() => setDevForm((prev) => ({ ...prev, photoUrl: '' }))}
                        className="px-3 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold cursor-pointer"
                      >
                        ছবি সরান
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Funny Title Suggestions */}
              <div>
                <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                  ফানি ডেভেলপার টাইটেল (এক ক্লিকে বেছে নিন অথবা নিজে লিখুন)
                </label>
                <div className="flex flex-wrap gap-2 mb-2.5">
                  {DEVELOPER_TITLE_SUGGESTIONS.map((sugg) => (
                    <button
                      key={sugg}
                      type="button"
                      onClick={() => setDevForm((prev) => ({ ...prev, sectionTitle: sugg }))}
                      className={`text-xs px-3 py-1.5 rounded-lg border transition-colors cursor-pointer ${
                        devForm.sectionTitle === sugg
                          ? 'bg-amber-400 text-slate-950 border-amber-400 font-bold'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-400/60'
                      }`}
                    >
                      {sugg}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  maxLength={100}
                  value={devForm.sectionTitle}
                  onChange={(e) => setDevForm((prev) => ({ ...prev, sectionTitle: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Name & Dept */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    আপনার নাম
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={devForm.name}
                    onChange={(e) => setDevForm((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder="যেমন: মো. আপনার নাম"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    ডিপার্টমেন্ট
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={devForm.department}
                    onChange={(e) => setDevForm((prev) => ({ ...prev, department: e.target.value }))}
                    placeholder="AMT (এপারেল ম্যানুফ্যাকচার এন্ড টেকনোলজি)"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Section & ID */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    সেশন
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={devForm.section}
                    onChange={(e) => setDevForm((prev) => ({ ...prev, section: e.target.value }))}
                    placeholder="যেমন: ২০২৪-২০২৬"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    স্টুডেন্ট আইডি নম্বর
                  </label>
                  <input
                    type="text"
                    maxLength={40}
                    value={devForm.studentId}
                    onChange={(e) => setDevForm((prev) => ({ ...prev, studentId: e.target.value }))}
                    placeholder="যেমন: 221-XXXX-XXX"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Funny Description */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  ছোট ফানি ডেসক্রিপশন (সর্বোচ্চ ৪২০ অক্ষর)
                </label>
                <textarea
                  rows={3}
                  maxLength={420}
                  value={devForm.description}
                  onChange={(e) => setDevForm((prev) => ({ ...prev, description: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400 resize-none"
                />
              </div>

              {/* Phone Funny Note */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  ফোন নাম্বারের বদলে ফানি কমেন্ট (সর্বোচ্চ ১৬০ অক্ষর)
                </label>
                <input
                  type="text"
                  maxLength={160}
                  value={devForm.phoneNote}
                  onChange={(e) => setDevForm((prev) => ({ ...prev, phoneNote: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Gmail & Social Link */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    জিমেইল ঠিকানা
                  </label>
                  <input
                    type="email"
                    maxLength={160}
                    value={devForm.email}
                    onChange={(e) => setDevForm((prev) => ({ ...prev, email: e.target.value }))}
                    placeholder="yourname@gmail.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    লিংক বাটনের লেখা
                  </label>
                  <input
                    type="text"
                    maxLength={60}
                    value={devForm.socialLabel}
                    onChange={(e) => setDevForm((prev) => ({ ...prev, socialLabel: e.target.value }))}
                    placeholder="ফেসবুক প্রোফাইল"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    লিংক (https:// দিয়ে শুরু)
                  </label>
                  <input
                    type="url"
                    maxLength={200}
                    value={devForm.socialUrl}
                    onChange={(e) => setDevForm((prev) => ({ ...prev, socialUrl: e.target.value }))}
                    placeholder="https://facebook.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingDev || compressingDevPhoto}
                className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm cursor-pointer disabled:opacity-60"
              >
                {savingDev ? 'সেভ হচ্ছে...' : 'ডেভেলপার কার্ড সেভ ও লাইভ করুন'}
              </button>
            </form>

            {/* Idea Contributor Card Live Editor */}
            <div className="pt-4 border-t border-slate-800 space-y-5">
              <div className="rounded-2xl border border-purple-400/35 bg-[#0f1626] p-5 sm:p-6">
                <p className="text-[11px] font-mono-nums uppercase tracking-widest text-purple-300 mb-3 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
                  <span>আইডিয়া দাতা কার্ড — লাইভ প্রিভিউ</span>
                </p>
                <div className="flex flex-col sm:flex-row gap-5 items-start">
                  <div className="w-24 h-24 rounded-2xl overflow-hidden bg-white border-2 border-amber-400/60 flex items-center justify-center shrink-0">
                    {ideaForm.photoUrl ? (
                      <img src={ideaForm.photoUrl} alt="" className="w-full h-full object-cover object-top" />
                    ) : (
                      <UserRound className="w-9 h-9 text-slate-400" />
                    )}
                  </div>
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-bold text-pink-300">{ideaForm.badge}</p>
                    <h3 className="text-xl font-bold text-white">{ideaForm.name}</h3>
                    <p className="text-xs text-amber-300">
                      Dept: {ideaForm.department}
                      {ideaForm.studentId ? ` · ID: ${ideaForm.studentId}` : ''}
                    </p>
                    <p className="text-sm text-slate-200 pt-1 leading-relaxed">
                      {ideaForm.description}
                    </p>
                    {ideaForm.funnyNote && (
                      <p className="text-xs text-amber-300/90 pt-1">{ideaForm.funnyNote}</p>
                    )}
                  </div>
                </div>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSavingIdea(true);
                  try {
                    const payload: IdeaContributorConfigDoc = {
                      badge: ideaForm.badge.trim().slice(0, 80),
                      roleTag: ideaForm.roleTag.trim().slice(0, 80),
                      name: ideaForm.name.trim().slice(0, 80),
                      department: ideaForm.department.trim().slice(0, 100),
                      studentId: ideaForm.studentId.trim().slice(0, 40),
                      description: ideaForm.description.trim().slice(0, 420),
                      funnyNote: ideaForm.funnyNote.trim().slice(0, 180),
                      photoUrl: ideaForm.photoUrl,
                    };
                    await setDoc(doc(db, 'campusConfig', 'ideaContributor'), {
                      ...payload,
                      updatedAt: serverTimestamp(),
                    });
                    setIdeaForm(payload);
                    notify('আইডিয়া দাতা কার্ড মূল ওয়েবসাইটে লাইভ আপডেট হয়েছে!');
                  } catch (err) {
                    notify(err instanceof Error ? err.message : 'সেভ করতে সমস্যা হয়েছে।', 'error');
                  } finally {
                    setSavingIdea(false);
                  }
                }}
                className="rounded-2xl border border-slate-800 bg-[#0f1626] p-6 space-y-4"
              >
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-300" />
                  <span>আইডিয়া দাতা কার্ড এডিট করুন</span>
                </h3>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-slate-700 flex items-center justify-center shrink-0">
                    {ideaForm.photoUrl ? (
                      <img src={ideaForm.photoUrl} alt="" className="w-full h-full object-cover object-top" />
                    ) : (
                      <ImagePlus className="w-6 h-6 text-slate-500" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-bold text-white cursor-pointer">
                      {compressingIdeaPhoto ? 'ছবি ছোট হচ্ছে...' : 'ছবি আপলোড করুন'}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setCompressingIdeaPhoto(true);
                          try {
                            const url = await compressPhotoToDataUrl(file);
                            setIdeaForm((prev) => ({ ...prev, photoUrl: url }));
                            notify('ছবি প্রস্তুত! নিচে সেভ বাটনে ক্লিক করুন।');
                          } catch (err) {
                            notify(err instanceof Error ? err.message : 'ছবি নেওয়া যায়নি।', 'error');
                          } finally {
                            setCompressingIdeaPhoto(false);
                            e.target.value = '';
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setIdeaForm(DEFAULT_IDEA_CONTRIBUTOR)}
                      className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-amber-300 text-xs font-semibold cursor-pointer"
                    >
                      ডিফল্ট তথ্য রিসেট
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">নাম</label>
                    <input
                      type="text"
                      maxLength={80}
                      value={ideaForm.name}
                      onChange={(e) => setIdeaForm((p) => ({ ...p, name: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      স্টুডেন্ট আইডি (ID)
                    </label>
                    <input
                      type="text"
                      maxLength={40}
                      value={ideaForm.studentId}
                      onChange={(e) => setIdeaForm((p) => ({ ...p, studentId: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      ডিপার্টমেন্ট
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={ideaForm.department}
                      onChange={(e) => setIdeaForm((p) => ({ ...p, department: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      ফানি ট্যাগ / পদবি
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={ideaForm.roleTag}
                      onChange={(e) => setIdeaForm((p) => ({ ...p, roleTag: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    ব্যাজ লাইন
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={ideaForm.badge}
                    onChange={(e) => setIdeaForm((p) => ({ ...p, badge: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    মজার বর্ণনা
                  </label>
                  <textarea
                    rows={3}
                    maxLength={420}
                    value={ideaForm.description}
                    onChange={(e) => setIdeaForm((p) => ({ ...p, description: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400 resize-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    নিচের ফানি নোট
                  </label>
                  <input
                    type="text"
                    maxLength={180}
                    value={ideaForm.funnyNote}
                    onChange={(e) => setIdeaForm((p) => ({ ...p, funnyNote: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-sm text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <button
                  type="submit"
                  disabled={savingIdea || compressingIdeaPhoto}
                  className="px-6 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-sm cursor-pointer disabled:opacity-60"
                >
                  {savingIdea ? 'সেভ হচ্ছে...' : 'আইডিয়া দাতা কার্ড সেভ ও লাইভ করুন'}
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
