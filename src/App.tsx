import { useCallback, useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { motion } from 'framer-motion';
import { ArrowLeft, Swords, Trophy, Users } from 'lucide-react';
import deptWarBattleImg from './assets/images/dept_war_battle_cartoon_1798353787239.jpg';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar, type PageRoute } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LiveBillboard } from './components/LiveBillboard';
import { CampusStatsAndDepts } from './components/CampusStatsAndDepts';
import { HallOfFame } from './components/HallOfFame';
import { RoastWall } from './components/RoastWall';
import { ConfessionBoard } from './components/ConfessionBoard';
import { DepartmentWar } from './components/DepartmentWar';
import { BillboardGallery } from './components/BillboardGallery';
import { DeveloperSection } from './components/DeveloperSection';
import { QuizAndSubmitModal } from './components/QuizAndSubmitModal';
import { AdmissionModal } from './components/AdmissionModal';
import { Footer } from './components/Footer';
import { ToastContainer } from './components/Toast';
import {
  DEFAULT_DEVELOPER_CONFIG,
  DEFAULT_SITE_CONFIG,
  DEFAULT_WAR_TALLIES,
  DEPARTMENTS,
  HERO_DEFAULT_IMAGE,
  IDEA_CONTRIBUTOR,
  toMillis,
} from './lib/constants';
import { db } from './lib/firebase';
import type {
  BillboardItem,
  BillboardReactionType,
  CampusConfig,
  ConfessionItem,
  Department,
  DeveloperConfig,
  IdeaContributorConfig,
  RoastItem,
  ToastMessage,
  WarQuestionId,
  WarTally,
} from './lib/types';

function readCachedJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...(JSON.parse(raw) as Partial<T>) };
  } catch {
    return fallback;
  }
}

function writeCachedJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota / privacy mode errors
  }
}

function parseRouteFromHash(): PageRoute {
  if (typeof window === 'undefined') return 'home';
  const raw = window.location.hash.toLowerCase().split('?')[0].replace(/\/+$/, '');
  switch (raw) {
    case '#/billboard':
      return 'billboard';
    case '#/hall-of-fame':
      return 'hall-of-fame';
    case '#/roasts':
      return 'roasts';
    case '#/confessions':
      return 'confessions';
    case '#/war':
      return 'war';
    case '#/developer':
      return 'developer';
    default:
      return 'home';
  }
}

const ROUTE_META: Record<Exclude<PageRoute, 'home'>, { title: string; subtitle: string }> = {
  billboard: {
    title: 'ডিজিটাল ক্যাম্পাস বিলবোর্ড',
    subtitle: 'বিলবোর্ড দখল, ডিপার্টমেন্ট পরিসংখ্যান ও সব পোস্টারের গ্যালারি একসাথে!',
  },
  'hall-of-fame': {
    title: 'হল অফ ফেম · চিরস্মরণীয় কিংবদন্তিরা',
    subtitle: 'আগের বিলবোর্ড বিজয়ীদের সিরিয়াল সম্মাননা তালিকা।',
  },
  roasts: {
    title: 'ক্যাম্পাস রোস্ট ও মিম দেয়াল',
    subtitle: 'পোস্ট করলেই সাথে সাথে লাইভ — কোনো অ্যাপ্রুভাল ওয়েট নাই!',
  },
  confessions: {
    title: 'গোপন ক্যাম্পাস কনফেশন বোর্ড',
    subtitle: 'নাম গোপন রেখে মনের কথা বলুন — সবার সামনে নিরাপদে।',
  },
  war: {
    title: 'ক্যাম্পাস ডিপার্টমেন্ট ওয়ার জোন',
    subtitle: '১৫টি ডিপার্টমেন্ট, ১টি সিংহাসন — ঘুষ ছাড়াই ভোট দিয়ে প্রমাণ করুন!',
  },
  developer: {
    title: 'ডেভেলপার ও আইডিয়া দাতা',
    subtitle: 'যারা প্যাটার্ন-ফ্যাব্রিকের ক্লাস ছেড়ে এই আজব ভার্সিটি বানিয়েছেন!',
  },
};

function CampusApp() {
  const { user, authReady, authError, signInWithGoogle } = useAuth();

  const [campusConfig, setCampusConfig] = useState<CampusConfig>(() => {
    try {
      localStorage.removeItem('gdv_site_cache_v1');
    } catch {
      // ignore
    }
    return readCachedJson<CampusConfig>('gdv_site_cache_v2', DEFAULT_SITE_CONFIG);
  });
  const [developerConfig, setDeveloperConfig] = useState<DeveloperConfig>(() =>
    readCachedJson<DeveloperConfig>('gdv_dev_cache_v1', DEFAULT_DEVELOPER_CONFIG)
  );
  const [ideaConfig, setIdeaConfig] = useState<IdeaContributorConfig>(() =>
    readCachedJson<IdeaContributorConfig>('gdv_idea_cache_v1', IDEA_CONTRIBUTOR)
  );

  const [billboards, setBillboards] = useState<BillboardItem[]>([]);
  const [roasts, setRoasts] = useState<RoastItem[]>([]);
  const [confessions, setConfessions] = useState<ConfessionItem[]>([]);
  const [warTallies, setWarTallies] = useState<Record<WarQuestionId, WarTally>>(() => {
    try {
      // Remove legacy demo tally cache so NIL (0) scores display immediately
      localStorage.removeItem('gdv_tallies_cache_v1');
    } catch {
      // ignore
    }
    return readCachedJson<Record<WarQuestionId, WarTally>>(
      'gdv_tallies_cache_v2',
      DEFAULT_WAR_TALLIES
    );
  });
  const [userVotes, setUserVotes] = useState<Partial<Record<WarQuestionId, Department>>>({});
  const [votingQ, setVotingQ] = useState<WarQuestionId | null>(null);

  // UI states
  const [route, setRoute] = useState<PageRoute>(() => parseRouteFromHash());
  const [admissionOpen, setAdmissionOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [quizInitialStep, setQuizInitialStep] = useState<'quiz' | 'form'>('quiz');
  const [galleryDeptFilter, setGalleryDeptFilter] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const navigateTo = useCallback((nextRoute: PageRoute) => {
    const nextHash = nextRoute === 'home' ? '#/' : `#/${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash;
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const next = parseRouteFromHash();
      setRoute(next);
      if (window.location.hash.startsWith('#/')) {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const pushToast = useCallback(
    (text: string, tone: 'success' | 'info' | 'error' = 'info') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev.slice(-2), { id, text, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4500);
    },
    []
  );

  // Surface any Google Sign-In error clearly (e.g., mobile in-app browser or unauthorized domain)
  useEffect(() => {
    if (authError && !admissionOpen && !quizOpen) {
      pushToast(authError, 'error');
    }
  }, [authError, admissionOpen, quizOpen, pushToast]);

  // Real-time Firestore subscriptions: zero stale data, instant sync across every user & admin update
  useEffect(() => {
    const unsubs = [
      onSnapshot(
        doc(db, 'campusConfig', 'site'),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as Partial<CampusConfig>;
            const next: CampusConfig = {
              heroImageUrl:
                typeof data.heroImageUrl === 'string' && data.heroImageUrl.trim()
                  ? data.heroImageUrl
                  : HERO_DEFAULT_IMAGE,
              announcement:
                typeof data.announcement === 'string' && data.announcement.trim()
                  ? data.announcement
                  : DEFAULT_SITE_CONFIG.announcement,
              seeded: Boolean(data.seeded),
              heroBadge:
                typeof data.heroBadge === 'string' && data.heroBadge.trim()
                  ? data.heroBadge
                  : DEFAULT_SITE_CONFIG.heroBadge,
              heroTitle:
                typeof data.heroTitle === 'string' && data.heroTitle.trim()
                  ? data.heroTitle
                  : DEFAULT_SITE_CONFIG.heroTitle,
              heroSubtitle:
                typeof data.heroSubtitle === 'string' && data.heroSubtitle.trim()
                  ? data.heroSubtitle
                  : DEFAULT_SITE_CONFIG.heroSubtitle,
              heroQuote:
                typeof data.heroQuote === 'string' && data.heroQuote.trim()
                  ? data.heroQuote
                  : DEFAULT_SITE_CONFIG.heroQuote,
              warHeadline:
                typeof data.warHeadline === 'string' && data.warHeadline.trim()
                  ? data.warHeadline
                  : DEFAULT_SITE_CONFIG.warHeadline,
              warSubtext:
                typeof data.warSubtext === 'string' && data.warSubtext.trim()
                  ? data.warSubtext
                  : DEFAULT_SITE_CONFIG.warSubtext,
              allowTakeover:
                typeof data.allowTakeover === 'boolean' ? data.allowTakeover : true,
              allowRoasts:
                typeof data.allowRoasts === 'boolean' ? data.allowRoasts : true,
              allowConfessions:
                typeof data.allowConfessions === 'boolean' ? data.allowConfessions : true,
              allowWarVoting:
                typeof data.allowWarVoting === 'boolean' ? data.allowWarVoting : true,
              showHallOfFame:
                typeof data.showHallOfFame === 'boolean' ? data.showHallOfFame : true,
              showRoasts:
                typeof data.showRoasts === 'boolean' ? data.showRoasts : true,
              showConfessions:
                typeof data.showConfessions === 'boolean' ? data.showConfessions : true,
              showWar: typeof data.showWar === 'boolean' ? data.showWar : true,
              showDeveloper:
                typeof data.showDeveloper === 'boolean' ? data.showDeveloper : true,
              maintenanceMode: Boolean(data.maintenanceMode),
              maintenanceMessage:
                typeof data.maintenanceMessage === 'string' && data.maintenanceMessage.trim()
                  ? data.maintenanceMessage
                  : DEFAULT_SITE_CONFIG.maintenanceMessage,
            };
            setCampusConfig(next);
            const cacheCopy: CampusConfig =
              next.heroImageUrl.startsWith('data:') && next.heroImageUrl.length > 40000
                ? { ...next, heroImageUrl: HERO_DEFAULT_IMAGE }
                : next;
            writeCachedJson('gdv_site_cache_v2', cacheCopy);
          }
        },
        () => undefined
      ),
      onSnapshot(
        doc(db, 'campusConfig', 'developer'),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as Partial<DeveloperConfig>;
            const next: DeveloperConfig = {
              sectionTitle:
                typeof data.sectionTitle === 'string'
                  ? data.sectionTitle
                  : DEFAULT_DEVELOPER_CONFIG.sectionTitle,
              name: typeof data.name === 'string' ? data.name : DEFAULT_DEVELOPER_CONFIG.name,
              department:
                typeof data.department === 'string'
                  ? data.department
                  : DEFAULT_DEVELOPER_CONFIG.department,
              section:
                typeof data.section === 'string' ? data.section : DEFAULT_DEVELOPER_CONFIG.section,
              studentId:
                typeof data.studentId === 'string'
                  ? data.studentId
                  : DEFAULT_DEVELOPER_CONFIG.studentId,
              description:
                typeof data.description === 'string'
                  ? data.description
                  : DEFAULT_DEVELOPER_CONFIG.description,
              phoneNote:
                typeof data.phoneNote === 'string'
                  ? data.phoneNote
                  : DEFAULT_DEVELOPER_CONFIG.phoneNote,
              email: typeof data.email === 'string' ? data.email : DEFAULT_DEVELOPER_CONFIG.email,
              socialLabel:
                typeof data.socialLabel === 'string'
                  ? data.socialLabel
                  : DEFAULT_DEVELOPER_CONFIG.socialLabel,
              socialUrl: typeof data.socialUrl === 'string' ? data.socialUrl : '',
              photoUrl:
                typeof data.photoUrl === 'string'
                  ? data.photoUrl
                  : DEFAULT_DEVELOPER_CONFIG.photoUrl,
            };
            setDeveloperConfig(next);
            // Skip storing huge base64 photos in localStorage; IndexedDB handles those cleanly
            if (!next.photoUrl.startsWith('data:') || next.photoUrl.length < 40000) {
              writeCachedJson('gdv_dev_cache_v1', next);
            }
          }
        },
        () => undefined
      ),
      onSnapshot(
        doc(db, 'campusConfig', 'ideaContributor'),
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as Partial<IdeaContributorConfig>;
            const next: IdeaContributorConfig = {
              badge: typeof data.badge === 'string' ? data.badge : IDEA_CONTRIBUTOR.badge,
              roleTag: typeof data.roleTag === 'string' ? data.roleTag : IDEA_CONTRIBUTOR.roleTag,
              name: typeof data.name === 'string' ? data.name : IDEA_CONTRIBUTOR.name,
              department:
                typeof data.department === 'string' ? data.department : IDEA_CONTRIBUTOR.department,
              studentId:
                typeof data.studentId === 'string' ? data.studentId : IDEA_CONTRIBUTOR.studentId,
              description:
                typeof data.description === 'string'
                  ? data.description
                  : IDEA_CONTRIBUTOR.description,
              funnyNote:
                typeof data.funnyNote === 'string' ? data.funnyNote : IDEA_CONTRIBUTOR.funnyNote,
              photoUrl:
                typeof data.photoUrl === 'string' ? data.photoUrl : IDEA_CONTRIBUTOR.photoUrl,
            };
            setIdeaConfig(next);
            if (!next.photoUrl.startsWith('data:') || next.photoUrl.length < 40000) {
              writeCachedJson('gdv_idea_cache_v1', next);
            }
          }
        },
        () => undefined
      ),
      onSnapshot(
        query(collection(db, 'billboards'), where('status', '==', 'approved'), limit(36)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<BillboardItem, 'id'>) }))
            .sort(
              (a, b) =>
                toMillis(b.approvedAt || b.createdAt) - toMillis(a.approvedAt || a.createdAt)
            );
          setBillboards(items);
        },
        () => undefined
      ),
      onSnapshot(
        query(collection(db, 'roasts'), where('likesCount', '>=', 0), limit(30)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<RoastItem, 'id'>) }))
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          setRoasts(items);
        },
        () => undefined
      ),
      onSnapshot(
        query(collection(db, 'confessions'), where('status', '==', 'approved'), limit(30)),
        (snap) => {
          const items = snap.docs
            .map((d) => ({ id: d.id, ...(d.data() as Omit<ConfessionItem, 'id'>) }))
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          setConfessions(items);
        },
        () => undefined
      ),
      onSnapshot(
        query(collection(db, 'warTallies'), where('totalVotes', '>=', 0), limit(5)),
        (snap) => {
          if (!snap.empty) {
            const nextTallies: Record<WarQuestionId, WarTally> = { ...DEFAULT_WAR_TALLIES };
            snap.docs.forEach((d) => {
              const data = d.data() as WarTally;
              if (data.questionId) {
                nextTallies[data.questionId] = data;
              }
            });
            setWarTallies(nextTallies);
            writeCachedJson('gdv_tallies_cache_v2', nextTallies);
          } else {
            setWarTallies(DEFAULT_WAR_TALLIES);
          }
        },
        () => undefined
      ),
    ];

    return () => {
      unsubs.forEach((unsub) => unsub());
    };
  }, []);

  const loadUserVotes = useCallback(async () => {
    if (!authReady || !user) {
      setUserVotes({});
      return;
    }

    try {
      const voteSnap = await getDocs(
        query(collection(db, 'warVotes'), where('userId', '==', user.uid), limit(10))
      );
      const map: Partial<Record<WarQuestionId, Department>> = {};
      voteSnap.docs.forEach((d) => {
        const v = d.data() as { questionId: WarQuestionId; department: Department };
        map[v.questionId] = v.department;
      });
      setUserVotes(map);
    } catch {
      // Safe fallback
    }
  }, [authReady, user]);

  useEffect(() => {
    void loadUserVotes();
  }, [loadUserVotes]);

  const handleRefreshAll = useCallback(() => {
    // Public feeds sync automatically in real time via onSnapshot; refresh user votes only.
    void loadUserVotes();
  }, [loadUserVotes]);

  const handleShare = async (text: string) => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${text} — ${window.location.href}`);
      }
      pushToast('ক্লিপবোর্ডে কপি হয়েছে! বন্ধুদের শেয়ার করুন।', 'success');
    } catch {
      pushToast('লিঙ্ক কপি করা যায়নি।', 'info');
    }
  };

  const handleBillboardReact = async (
    billboard: BillboardItem,
    type: BillboardReactionType
  ) => {
    if (billboard.isDemo) {
      // Local visual reaction on demo preview card
      setBillboards((prev) =>
        prev.map((b) =>
          b.id === billboard.id
            ? {
                ...b,
                likesCount: b.likesCount + (type === 'like' ? 1 : 0),
                laughCount: b.laughCount + (type === 'laugh' ? 1 : 0),
                fireCount: b.fireCount + (type === 'fire' ? 1 : 0),
              }
            : b
        )
      );
      pushToast('রিয়্যাক্ট যুক্ত হয়েছে!', 'success');
      return;
    }

    if (!user) {
      await signInWithGoogle();
      return;
    }

    const field =
      type === 'like' ? 'likesCount' : type === 'laugh' ? 'laughCount' : 'fireCount';
    try {
      const batch = writeBatch(db);
      const reactionRef = doc(db, 'billboards', billboard.id, 'reactions', user.uid);
      const bbRef = doc(db, 'billboards', billboard.id);
      batch.set(reactionRef, {
        userId: user.uid,
        type,
        createdAt: serverTimestamp(),
      });
      batch.update(bbRef, {
        [field]: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setBillboards((prev) =>
        prev.map((b) =>
          b.id === billboard.id ? { ...b, [field]: b[field] + 1 } : b
        )
      );
      pushToast('রিয়্যাক্ট সেভ হয়েছে!', 'success');
    } catch {
      pushToast('আপনি আগেই এই বিলবোর্ডে রিয়্যাক্ট দিয়েছেন!', 'info');
    }
  };

  const handleRoastReact = async (roast: RoastItem, type: 'like' | 'laugh') => {
    if (roast.isDemo) {
      setRoasts((prev) =>
        prev.map((r) =>
          r.id === roast.id
            ? {
                ...r,
                likesCount: r.likesCount + (type === 'like' ? 1 : 0),
                laughCount: r.laughCount + (type === 'laugh' ? 1 : 0),
              }
            : r
        )
      );
      return;
    }
    if (!user) {
      await signInWithGoogle();
      return;
    }
    const field = type === 'like' ? 'likesCount' : 'laughCount';
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'roasts', roast.id, 'reactions', user.uid), {
        userId: user.uid,
        type,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'roasts', roast.id), {
        [field]: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setRoasts((prev) =>
        prev.map((r) => (r.id === roast.id ? { ...r, [field]: r[field] + 1 } : r))
      );
    } catch {
      pushToast('আপনি আগেই এই রোস্টে রিয়্যাক্ট দিয়েছেন!', 'info');
    }
  };

  const handleConfessionUpvote = async (confession: ConfessionItem) => {
    if (confession.isDemo) {
      setConfessions((prev) =>
        prev.map((c) =>
          c.id === confession.id ? { ...c, likesCount: c.likesCount + 1 } : c
        )
      );
      return;
    }
    if (!user) {
      await signInWithGoogle();
      return;
    }
    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'confessions', confession.id, 'reactions', user.uid), {
        userId: user.uid,
        createdAt: serverTimestamp(),
      });
      batch.update(doc(db, 'confessions', confession.id), {
        likesCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      setConfessions((prev) =>
        prev.map((c) =>
          c.id === confession.id ? { ...c, likesCount: c.likesCount + 1 } : c
        )
      );
    } catch {
      pushToast('আপনি আগেই এই কনফেশনে লাইক দিয়েছেন!', 'info');
    }
  };

  const handleWarVote = async (questionId: WarQuestionId, department: Department) => {
    if (campusConfig.allowWarVoting === false) {
      pushToast('ডিপার্টমেন্ট ওয়ার ভোটিং এখন সাময়িকভাবে বন্ধ রাখা হয়েছে।', 'info');
      return;
    }
    if (!user) {
      await signInWithGoogle();
      return;
    }
    if (userVotes[questionId]) {
      pushToast('এই প্রশ্নে আপনি আগেই ভোট দিয়েছেন!', 'info');
      return;
    }

    setVotingQ(questionId);
    const tallyRef = doc(db, 'warTallies', questionId);
    const voteRef = doc(db, 'warVotes', `${questionId}_${user.uid}`);

    try {
      await runTransaction(db, async (tx) => {
        const voteSnap = await tx.get(voteRef);
        if (voteSnap.exists()) {
          throw new Error('ALREADY_VOTED');
        }
        const tallySnap = await tx.get(tallyRef);
        if (!tallySnap.exists()) {
          throw new Error('TALLY_NOT_SEEDED');
        }
        tx.set(voteRef, {
          userId: user.uid,
          questionId,
          department,
          createdAt: serverTimestamp(),
        });
        tx.update(tallyRef, {
          [department]: increment(1),
          totalVotes: increment(1),
          updatedAt: serverTimestamp(),
        });
      });

      setUserVotes((prev) => ({ ...prev, [questionId]: department }));
      setWarTallies((prev) => {
        const cur = prev[questionId];
        return {
          ...prev,
          [questionId]: {
            ...cur,
            [department]: (cur[department] || 0) + 1,
            totalVotes: (cur.totalVotes || 0) + 1,
          },
        };
      });
      pushToast(`${department} ডিপার্টমেন্টে আপনার ভোট যুক্ত হয়েছে!`, 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (msg === 'ALREADY_VOTED') {
        pushToast('আপনি আগেই এই প্রশ্নে ভোট দিয়েছেন!', 'info');
      } else if (msg === 'TALLY_NOT_SEEDED') {
        // Optimistic local vote when DB not yet seeded
        setUserVotes((prev) => ({ ...prev, [questionId]: department }));
        setWarTallies((prev) => {
          const cur = prev[questionId];
          return {
            ...prev,
            [questionId]: {
              ...cur,
              [department]: (cur[department] || 0) + 1,
              totalVotes: (cur.totalVotes || 0) + 1,
            },
          };
        });
        pushToast(`${department} এ ভোট রেকর্ড হয়েছে (লাইভ ডেটা সিড বাকি)।`, 'info');
      } else {
        pushToast('ভোট দিতে সমস্যা হয়েছে।', 'error');
      }
    } finally {
      setVotingQ(null);
    }
  };

  const totalVotesCount = Object.values(warTallies).reduce(
    (sum, t) => sum + (t?.totalVotes || 0),
    0
  );

  // Only the single latest approved billboard occupies the main billboard (no timer expiry).
  // All previous approved billboards move serially down into Hall of Fame.
  const sortedBillboards = [...billboards].sort(
    (a, b) => toMillis(b.approvedAt || b.createdAt) - toMillis(a.approvedAt || a.createdAt)
  );
  const activeBillboard = sortedBillboards[0] ?? null;
  const previousBillboards = sortedBillboards.slice(1);

  const deptTotals = DEPARTMENTS.reduce<Record<string, number>>((acc, dept) => {
    acc[dept] = Object.values(warTallies).reduce(
      (sum, t) => sum + ((t as unknown as Record<string, number | undefined>)?.[dept] || 0),
      0
    );
    return acc;
  }, {});
  const leadingDeptEntry = Object.entries(deptTotals).sort((a, b) => b[1] - a[1])[0];
  const leadingDeptLabel =
    leadingDeptEntry && leadingDeptEntry[1] > 0 ? leadingDeptEntry[0] : 'এখনও টাই!';

  const subMeta = route !== 'home' ? ROUTE_META[route] : null;
  const hiddenRoutes: PageRoute[] = [
    ...(campusConfig.showHallOfFame === false ? (['hall-of-fame'] as PageRoute[]) : []),
    ...(campusConfig.showRoasts === false ? (['roasts'] as PageRoute[]) : []),
    ...(campusConfig.showConfessions === false ? (['confessions'] as PageRoute[]) : []),
    ...(campusConfig.showWar === false ? (['war'] as PageRoute[]) : []),
    ...(campusConfig.showDeveloper === false ? (['developer'] as PageRoute[]) : []),
  ];

  const openTakeoverFlow = () => {
    if (campusConfig.allowTakeover === false) {
      pushToast('বিলবোর্ড দখল এখন সাময়িকভাবে বন্ধ আছে। পরে চেষ্টা করুন!', 'info');
      return;
    }
    setQuizInitialStep('quiz');
    setQuizOpen(true);
  };

  if (campusConfig.maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#0B1020] text-white flex items-center justify-center px-6 py-12">
        <div className="max-w-lg w-full text-center rounded-3xl bg-[#111827] border border-[#FACC15]/40 p-8 sm:p-10 shadow-2xl">
          <p className="font-display text-xs font-bold uppercase tracking-widest text-[#FACC15] mb-3">
            Campus Break · Maintenance Mode
          </p>
          <h1 className="text-3xl font-extrabold text-white mb-3">
            {campusConfig.heroTitle || 'ঘোড়ার ডিমের ভার্সিটি!'}
          </h1>
          <p className="text-slate-200 text-sm sm:text-base leading-relaxed">
            {campusConfig.maintenanceMessage || DEFAULT_SITE_CONFIG.maintenanceMessage}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1020] text-white flex flex-col">
      <Navbar
        activeRoute={route}
        hiddenRoutes={hiddenRoutes}
        onNavigate={navigateTo}
        onOpenAdmission={() => setAdmissionOpen(true)}
      />

      <main className="flex-1">
        {subMeta && (
          <div className="pt-20 bg-[#0B1020] border-b border-white/10">
            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <button
                  type="button"
                  onClick={() => navigateTo('home')}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FACC15] hover:text-yellow-300 transition-colors cursor-pointer mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>হোম পেজে ফিরুন</span>
                </button>
                <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
                  {subMeta.title}
                </h1>
                <p className="text-sm text-slate-300 mt-1">{subMeta.subtitle}</p>
              </div>
              {route === 'billboard' && (
                <button
                  type="button"
                  onClick={openTakeoverFlow}
                  className="self-start sm:self-center px-5 py-2.5 rounded-xl bg-[#FACC15] text-[#111827] text-sm font-bold hover:bg-yellow-300 transition-colors cursor-pointer whitespace-nowrap"
                >
                  বিলবোর্ড দখল করুন
                </button>
              )}
            </div>
          </div>
        )}

        {route === 'home' && (
          <>
            <HeroSection
              announcement={campusConfig.announcement}
              heroImageUrl={campusConfig.heroImageUrl}
              heroBadge={campusConfig.heroBadge}
              heroTitle={campusConfig.heroTitle}
              heroSubtitle={campusConfig.heroSubtitle}
              heroQuote={campusConfig.heroQuote}
              onStartAdmission={() => setAdmissionOpen(true)}
              onOpenBillboard={() => navigateTo('billboard')}
            />

            <LiveBillboard
              activeBillboard={activeBillboard}
              heroImageUrl={HERO_DEFAULT_IMAGE}
              onReact={(b, type) => void handleBillboardReact(b, type)}
              onTakeoverClick={openTakeoverFlow}
              onShare={(text) => void handleShare(text)}
              onToast={pushToast}
            />

            <CampusStatsAndDepts
              billboardsCount={billboards.length}
              roastsCount={roasts.length}
              confessionsCount={confessions.length}
              totalVotesCount={totalVotesCount}
              onSelectDepartment={(dept) => {
                setGalleryDeptFilter(dept);
                document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            {campusConfig.showHallOfFame !== false && (
              <HallOfFame billboards={previousBillboards} />
            )}

            {campusConfig.showRoasts !== false && (
              <RoastWall
                roasts={roasts}
                postingEnabled={campusConfig.allowRoasts !== false}
                onRefresh={handleRefreshAll}
                onReact={(r, t) => void handleRoastReact(r, t)}
                onShare={(text) => void handleShare(text)}
                onToast={pushToast}
              />
            )}

            {campusConfig.showConfessions !== false && (
              <ConfessionBoard
                confessions={confessions}
                postingEnabled={campusConfig.allowConfessions !== false}
                onUpvote={(c) => void handleConfessionUpvote(c)}
                onRefresh={handleRefreshAll}
                onToast={pushToast}
              />
            )}

            {campusConfig.showWar !== false && (
              <DepartmentWar
                tallies={warTallies}
                userVotes={userVotes}
                votingQuestionId={votingQ}
                votingEnabled={campusConfig.allowWarVoting !== false}
                onVote={(qId, dept) => void handleWarVote(qId, dept)}
              />
            )}

            <BillboardGallery
              billboards={billboards}
              deptFilter={galleryDeptFilter}
              onClearDeptFilter={() => setGalleryDeptFilter(null)}
              onTakeoverClick={openTakeoverFlow}
            />

            {campusConfig.showDeveloper !== false && (
              <DeveloperSection developer={developerConfig} ideaContributor={ideaConfig} />
            )}
          </>
        )}

        {route === 'billboard' && (
          <>
            <LiveBillboard
              activeBillboard={activeBillboard}
              heroImageUrl={HERO_DEFAULT_IMAGE}
              onReact={(b, type) => void handleBillboardReact(b, type)}
              onTakeoverClick={openTakeoverFlow}
              onShare={(text) => void handleShare(text)}
              onToast={pushToast}
            />

            <CampusStatsAndDepts
              billboardsCount={billboards.length}
              roastsCount={roasts.length}
              confessionsCount={confessions.length}
              totalVotesCount={totalVotesCount}
              onSelectDepartment={(dept) => {
                setGalleryDeptFilter(dept);
                document.getElementById('gallery')?.scrollIntoView({ behavior: 'smooth' });
              }}
            />

            <BillboardGallery
              billboards={billboards}
              deptFilter={galleryDeptFilter}
              onClearDeptFilter={() => setGalleryDeptFilter(null)}
              onTakeoverClick={openTakeoverFlow}
            />
          </>
        )}

        {route === 'hall-of-fame' && <HallOfFame billboards={previousBillboards} />}

        {route === 'roasts' && (
          <RoastWall
            roasts={roasts}
            postingEnabled={campusConfig.allowRoasts !== false}
            onRefresh={handleRefreshAll}
            onReact={(r, t) => void handleRoastReact(r, t)}
            onShare={(text) => void handleShare(text)}
            onToast={pushToast}
          />
        )}

        {route === 'confessions' && (
          <ConfessionBoard
            confessions={confessions}
            postingEnabled={campusConfig.allowConfessions !== false}
            onUpvote={(c) => void handleConfessionUpvote(c)}
            onRefresh={handleRefreshAll}
            onToast={pushToast}
          />
        )}

        {route === 'war' && (
          <>
            <section className="relative overflow-hidden bg-gradient-to-br from-blue-950 via-[#0B1020] to-blue-900 border-b border-blue-400/25 py-12">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                {/* Left: Copy + Blue Stats */}
                <div className="lg:col-span-6 space-y-6">
                  <div>
                    <p className="inline-flex items-center gap-2 text-xs font-display font-bold tracking-widest uppercase text-sky-300 mb-2">
                      <Swords className="w-4 h-4 text-[#FACC15]" />
                      <span>Funny Campus War Zone · Live Battle</span>
                    </p>
                    <h2 className="text-3xl sm:text-4xl font-extrabold text-white leading-tight">
                      {campusConfig.warHeadline || 'কোন ডিপার্টমেন্ট আসল ক্যাম্পাস ডন?'}
                    </h2>
                    <p className="text-blue-100/90 mt-3 text-sm sm:text-base leading-relaxed">
                      {campusConfig.warSubtext || DEFAULT_SITE_CONFIG.warSubtext}
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-3 sm:gap-4">
                    <div className="rounded-2xl bg-blue-950/90 border border-blue-400/45 px-4 py-4 text-center shadow-lg shadow-blue-950/40">
                      <Swords className="w-5 h-5 text-sky-300 mx-auto mb-1.5" />
                      <p className="text-xl sm:text-2xl font-extrabold text-white font-mono-nums">
                        {totalVotesCount}
                      </p>
                      <p className="text-[11px] sm:text-xs text-blue-200 mt-0.5">মোট ভোট</p>
                    </div>
                    <div className="rounded-2xl bg-blue-950/90 border border-blue-400/45 px-4 py-4 text-center shadow-lg shadow-blue-950/40">
                      <Users className="w-5 h-5 text-sky-300 mx-auto mb-1.5" />
                      <p className="text-xl sm:text-2xl font-extrabold text-white font-mono-nums">
                        {DEPARTMENTS.length}
                      </p>
                      <p className="text-[11px] sm:text-xs text-blue-200 mt-0.5">ডিপার্টমেন্ট</p>
                    </div>
                    <div className="rounded-2xl bg-blue-950/90 border border-[#FACC15]/55 px-4 py-4 text-center shadow-lg shadow-blue-950/40">
                      <motion.div
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
                      >
                        <Trophy className="w-5 h-5 text-[#FACC15] mx-auto mb-1.5" />
                      </motion.div>
                      <p className="text-sm sm:text-base font-extrabold text-[#FACC15] truncate max-w-[96px] mx-auto">
                        {leadingDeptLabel}
                      </p>
                      <p className="text-[11px] sm:text-xs text-blue-200 mt-1">শীর্ষে</p>
                    </div>
                  </div>
                </div>

                {/* Right: Funny Animated Department War Illustration */}
                <div className="lg:col-span-6 relative">
                  <div className="relative rounded-3xl overflow-hidden border-2 border-blue-400/50 shadow-[0_20px_50px_rgba(37,99,235,0.32)] bg-[#0B1020]">
                    <motion.img
                      src={deptWarBattleImg}
                      alt="ডিপার্টমেন্টের মহাযুদ্ধ — মজার ক্যাম্পাস লড়াই"
                      animate={{ scale: [1, 1.045, 1] }}
                      transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
                      className="w-full aspect-[16/9] object-cover block will-change-transform"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-blue-950/60 via-transparent to-transparent pointer-events-none" />
                  </div>

                  {/* Playful Floating War Stickers */}
                  <motion.div
                    animate={{ y: [0, -7, 0], rotate: [-4, -1, -4] }}
                    transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none select-none absolute -top-3 left-3 sm:-left-3 px-3 py-1.5 rounded-xl bg-blue-600 border border-sky-300 text-white text-xs font-bold shadow-lg"
                  >
                    ⚔️ মহাযুদ্ধ চলছে!
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, 6, 0], rotate: [3, 6, 3] }}
                    transition={{ duration: 4.1, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none select-none absolute -bottom-3 right-3 sm:-right-3 px-3 py-1.5 rounded-xl bg-[#FACC15] text-[#111827] text-xs font-extrabold shadow-lg"
                  >
                    ☕ চা বনাম কোড!
                  </motion.div>
                  <motion.div
                    animate={{ y: [0, -5, 0], rotate: [2, -2, 2] }}
                    transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="hidden sm:block pointer-events-none select-none absolute top-4 -right-3 px-3 py-1.5 rounded-xl bg-[#0B1020]/90 border border-blue-400/60 text-sky-300 text-xs font-bold shadow-lg"
                  >
                    ✂️ ফিতা বনাম স্কেল!
                  </motion.div>
                </div>
              </div>
            </section>

            <DepartmentWar
              tallies={warTallies}
              userVotes={userVotes}
              votingQuestionId={votingQ}
              votingEnabled={campusConfig.allowWarVoting !== false}
              onVote={(qId, dept) => void handleWarVote(qId, dept)}
            />
          </>
        )}

        {route === 'developer' && (
          <DeveloperSection developer={developerConfig} ideaContributor={ideaConfig} />
        )}
      </main>

      <Footer hiddenRoutes={hiddenRoutes} onNavigate={navigateTo} />

      <AdmissionModal
        open={admissionOpen}
        onClose={() => setAdmissionOpen(false)}
        onToast={pushToast}
      />

      <QuizAndSubmitModal
        open={quizOpen}
        initialStep={quizInitialStep}
        onClose={() => setQuizOpen(false)}
        onSubmitted={handleRefreshAll}
        onToast={pushToast}
      />

      <ToastContainer toasts={toasts} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <CampusApp />
      </AuthProvider>
    </ErrorBoundary>
  );
}
