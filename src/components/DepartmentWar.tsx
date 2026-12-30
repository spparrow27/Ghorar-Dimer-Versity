import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Crown,
  Flame,
  Megaphone,
  Share2,
  Sparkles,
  Swords,
  Trophy,
} from 'lucide-react';
import { DEPARTMENTS, WAR_QUESTIONS } from '../lib/constants';
import type { Department, WarQuestionId, WarTally } from '../lib/types';

interface DepartmentWarProps {
  tallies: Record<WarQuestionId, WarTally>;
  userVotes: Partial<Record<WarQuestionId, Department>>;
  votingQuestionId: WarQuestionId | null;
  votingEnabled?: boolean;
  onVote: (questionId: WarQuestionId, department: Department) => void;
}

const DEPT_ROAST_TAGLINES: Record<Department, string> = {
  AMT: 'প্যাটার্ন, ফিতা ও চায়ের বাদশাহ',
  FDT: 'র‍্যাম্প-ওয়াক ও রঙ-তুলির জাদুকর',
  TE: 'সুতা-প্যাঁচানো দার্শনিক',
  CSE: 'কপি-পেস্ট ও বাগ-নির্মাতা',
  BBA: 'স্যুট-কোট পরা ভবিষ্যৎ সিইও',
  EEE: 'শর্ট-সার্কিট ভুক্তভোগী দল',
  English: 'শেক্সপিয়রের চা-সঙ্গী',
  Law: 'কথায় কথায় অবজেকশন',
  Architecture: 'ঘুমহীন নিশাচর জোট',
  ME: 'রেঞ্চ হাতে সবকিছুর মেরামত',
  CE: 'হেলমেট পরা ব্রিজ নির্মাতা',
  NAME: 'জ্যামের মধ্যে জাহাজের স্বপ্ন',
  Bangla: 'চা আর ছন্দের কারিগর',
  JMS: 'ক্যাম্পাসের ব্রেকিং নিউজ',
  GED: 'সব বিষয়ে একটু একটু জ্ঞান',
};

const QUESTION_CROWN_TITLES: Record<WarQuestionId, { first: string; second: string; third: string; slogan: string }> = {
  laziest: {
    first: 'অফিসিয়াল অলস সম্রাট',
    second: 'ঘুমের রৌপ্য পদক',
    third: 'কুড়েমিতে তৃতীয়',
    slogan: 'সকাল ৮টার ক্লাস? অ্যালার্মও আজ হাসে!',
  },
  best_memes: {
    first: 'মিম ফ্যাক্টরির মালিক',
    second: 'ট্রল সেনাপতি',
    third: 'হিডেন মেমার',
    slogan: 'ক্লাসে না থাকলেও গ্রুপ চ্যাটে এঁরাই রাজা!',
  },
  most_legends: {
    first: 'কিংবদন্তি সরবরাহকারী',
    second: 'রানিং লেজেন্ডস',
    third: 'উদীয়মান ফাঁকিবাজ',
    slogan: 'ক্যাম্পাসের দেয়ালে দেয়ালে এঁদেরই গল্প!',
  },
};

const LIVE_COMMENTARY: Record<WarQuestionId, string[]> = {
  laziest: [
    'ব্রেকিং নিউজ: ভোট দেওয়ার জন্যও অনেকেই বিছানা ছাড়তে রাজি না!',
    'সূত্রের খবর: প্রথম বেঞ্চের লোকেরা লুকিয়ে নিজের ডিপার্টমেন্টকেই ভোট দিচ্ছে!',
    'ক্যান্টিন মামার দাবি: "সবাই সমান আলসে, শুধু চা বাকির পরিমাণ আলাদা!"',
    'সতর্কতা: ক্লাস ক্যাপ্টেন জানতে পারলে আপনার প্রক্সি বাতিল হতে পারে!',
  ],
  best_memes: [
    'টানটান উত্তেজনা: পরীক্ষার আগের রাতে তৈরি করা মিমগুলো আজ কাজে লাগছে!',
    'বিশেষ ঘোষণা: যার ফোনে স্টিকার কালেকশন বেশি, সেই ডিপার্টমেন্ট আজ জিতবে!',
    'গোপন তথ্য: গ্রুপ চ্যাটের অ্যাডমিনরা ভোট বাড়াতে চা খাওয়ানোর অফার দিচ্ছে!',
    'স্যাররাও নাকি লুকিয়ে এই পোল চেক করে হাসছেন!',
  ],
  most_legends: [
    'ইতিহাস রচিত হচ্ছে! ব্যাকবেঞ্চ থেকে আসছে ভোটের সুনামি!',
    'ক্যাম্পাসের দেয়ালে ফিসফাস: আসল কিংবদন্তি তো চা-দোকানে বসে আছে!',
    'নোট কপি করে পাশ করা সব বীর আজ একজোট হয়ে ভোট দিচ্ছে!',
    'চরম প্রতিদ্বন্দ্বিতা: এক ভোটের ব্যবধানেও মানসম্মান চলে যেতে পারে!',
  ],
};

export function DepartmentWar({
  tallies,
  userVotes,
  votingQuestionId,
  votingEnabled = true,
  onVote,
}: DepartmentWarProps) {
  const [activeQ, setActiveQ] = useState<WarQuestionId>('laziest');
  const [banterIdx, setBanterIdx] = useState(0);
  const [copiedBanner, setCopiedBanner] = useState(false);

  const currentMeta = WAR_QUESTIONS.find((q) => q.id === activeQ) ?? WAR_QUESTIONS[0];
  const crownInfo = QUESTION_CROWN_TITLES[activeQ];
  const currentTally = tallies[activeQ];
  const myVote = userVotes[activeQ];

  const ranked = useMemo(
    () =>
      [...DEPARTMENTS]
        .map((dept) => ({
          dept,
          votes: currentTally ? (currentTally[dept] ?? 0) : 0,
        }))
        .sort((a, b) => b.votes - a.votes),
    [currentTally]
  );

  const totalVotes = Math.max(1, currentTally?.totalVotes || 0);
  const leader = ranked[0];
  const runnerUp = ranked[1];
  const third = ranked[2];
  const leadGap = leader && runnerUp ? leader.votes - runnerUp.votes : 0;

  const banterList = LIVE_COMMENTARY[activeQ];
  const activeBanter = banterList[banterIdx % banterList.length];

  const handleNextBanter = () => {
    setBanterIdx((prev) => (prev + 1) % banterList.length);
  };

  const handleShareResult = async () => {
    const text = `ঘোড়ার ডিমের ভার্সিটি — ডিপার্টমেন্ট ওয়ার (${currentMeta.questionBn})! শীর্ষে: ${leader?.dept} (${leader?.votes} ভোট), ২য়: ${runnerUp?.dept} (${runnerUp?.votes} ভোট)। মোট ভোট: ${currentTally?.totalVotes || 0}!`;
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${text} — ${window.location.href}`);
      }
      setCopiedBanner(true);
      setTimeout(() => setCopiedBanner(false), 2200);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <section
      id="department-war"
      className="py-20 sm:py-24 bg-[#F6F5F9] text-[#111827] border-b border-slate-200 paper-grid-bg"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <p className="inline-flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-widest text-blue-600 mb-2">
            <Swords className="w-3.5 h-3.5" />
            Inter-Department Battle Arena
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] [text-wrap:balance]">
            ডিপার্টমেন্ট ওয়ার — মহাযুদ্ধ!
          </h2>
          <p className="mt-2 text-slate-600">
            নিজের ডিপার্টমেন্টকে বাঁচান অথবা অন্যদের খোঁচা মারুন। প্রতি প্রশ্নে একজন ১টি ভোট দিতে পারবেন।
          </p>
        </div>

        {/* Question Selector Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {WAR_QUESTIONS.map((q) => (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setActiveQ(q.id);
                setBanterIdx(0);
              }}
              className={`px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
                activeQ === q.id
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-500/25 -translate-y-0.5'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-blue-500 hover:text-blue-700'
              }`}
            >
              {q.questionBn}
            </button>
          ))}
        </div>

        {!votingEnabled && (
          <div className="mb-6 rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-center text-sm font-semibold text-amber-900">
            ⏸️ ডিপার্টমেন্ট ওয়ারের ভোটিং এখন সাময়িকভাবে বন্ধ রাখা হয়েছে। স্কোরবোর্ড লাইভ দেখতে পারবেন!
          </div>
        )}

        {/* Top 3 Funny Podium */}
        {leader && runnerUp && third && (currentTally?.totalVotes || 0) > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
            {/* #2 Runner-Up */}
            <div className="order-2 sm:order-1 rounded-2xl bg-white border border-slate-200 p-4 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="font-mono-nums font-bold">#2 রানার-আপ</span>
                <span>{crownInfo.second}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-[#111827]">
                  {runnerUp.dept}
                </span>
                <span className="font-mono-nums text-sm font-bold text-slate-600">
                  {runnerUp.votes} ভোট
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 truncate">
                {DEPT_ROAST_TAGLINES[runnerUp.dept]}
              </p>
            </div>

            {/* #1 Champion Crown */}
            <div className="order-1 sm:order-2 rounded-2xl bg-gradient-to-br from-blue-950 via-[#0F172A] to-blue-900 text-white border-2 border-blue-400 p-5 flex flex-col justify-between shadow-lg shadow-blue-900/20 sm:-mt-2">
              <div className="flex items-center justify-between text-xs text-sky-300 mb-2">
                <span className="inline-flex items-center gap-1 font-bold">
                  <Crown className="w-4 h-4 text-[#FACC15]" />
                  #1 শীর্ষে
                </span>
                <span className="font-medium">{crownInfo.first}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-sky-300">
                  {leader.dept}
                </span>
                <span className="font-mono-nums text-sm font-bold text-white">
                  {leader.votes} ভোট
                </span>
              </div>
              <p className="text-xs text-blue-100/80 mt-1 truncate">
                {DEPT_ROAST_TAGLINES[leader.dept]}
              </p>
            </div>

            {/* #3 Bronze */}
            <div className="order-3 rounded-2xl bg-white border border-slate-200 p-4 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="font-mono-nums font-bold">#3 তৃতীয়</span>
                <span>{crownInfo.third}</span>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-[#111827]">
                  {third.dept}
                </span>
                <span className="font-mono-nums text-sm font-bold text-blue-600">
                  {third.votes} ভোট
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 truncate">
                {DEPT_ROAST_TAGLINES[third.dept]}
              </p>
            </div>
          </div>
        )}

        {/* Funny Live Commentary Strip */}
        <div className="mb-6 rounded-xl bg-blue-950 text-white px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-blue-500/40">
          <div className="flex items-center gap-2.5 min-w-0">
            <Megaphone className="w-4 h-4 text-[#FACC15] shrink-0" />
            <AnimatePresence mode="wait">
              <motion.p
                key={`${activeQ}-${banterIdx}`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="text-sm font-medium text-slate-100 leading-snug"
              >
                {activeBanter}
              </motion.p>
            </AnimatePresence>
          </div>
          <button
            type="button"
            onClick={handleNextBanter}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FACC15] text-[#111827] text-xs font-bold hover:bg-yellow-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>আরও উসকানি</span>
          </button>
        </div>

        {/* Main Voting Board */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-slate-100">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-[#111827]">
                {currentMeta.questionBn}
              </h3>
              <p className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <span>{crownInfo.slogan}</span>
                <span aria-hidden="true">·</span>
                <span>
                  মোট ভোট:{' '}
                  <strong className="font-mono-nums text-[#111827]">
                    {currentTally?.totalVotes || 0}
                  </strong>
                </span>
                {leadGap >= 0 && leader && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="inline-flex items-center gap-1 text-blue-600 font-semibold">
                      <Flame className="w-3.5 h-3.5" />
                      {leadGap === 0
                        ? 'সমান সমান লড়াই!'
                        : `${leader.dept} এগিয়ে ${leadGap} ভোটে`}
                    </span>
                  </>
                )}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {leader && leader.votes > 0 && (
                <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FACC15]/20 border border-[#FACC15] text-xs sm:text-sm font-bold text-[#111827]">
                  <Trophy className="w-4 h-4 text-amber-600" />
                  <span>{leader.dept}</span>
                </div>
              )}
              <button
                type="button"
                onClick={() => void handleShareResult()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs sm:text-sm font-semibold text-slate-800 transition-colors cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>{copiedBanner ? 'কপি হয়েছে!' : 'শেয়ার'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {ranked.map((row, idx) => {
              const pct = currentTally?.totalVotes
                ? Math.round((row.votes / totalVotes) * 100)
                : 0;
              const isMyPick = myVote === row.dept;
              const isDisabled = !votingEnabled || Boolean(myVote) || votingQuestionId === activeQ;
              const isLast = idx === ranked.length - 1 && (currentTally?.totalVotes || 0) > 0;

              return (
                <button
                  key={row.dept}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => onVote(activeQ, row.dept)}
                  className={`w-full text-left rounded-xl border p-4 transition-all ${
                    isMyPick
                      ? 'border-blue-600 bg-blue-50/95 shadow-sm shadow-blue-500/15'
                      : isDisabled
                      ? 'border-slate-200 bg-slate-50/70 cursor-default'
                      : 'border-blue-100 hover:border-blue-500 hover:bg-blue-50/50 hover:-translate-y-0.5 cursor-pointer'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <div className="flex flex-wrap items-center gap-2 min-w-0">
                      <span
                        className={`font-mono-nums text-xs font-extrabold w-6 ${
                          idx === 0 ? 'text-blue-600' : 'text-slate-400'
                        }`}
                      >
                        #{idx + 1}
                      </span>
                      <span className="text-base font-extrabold text-[#111827]">
                        {row.dept}
                      </span>
                      <span className="text-xs text-slate-500 hidden sm:inline">
                        · {DEPT_ROAST_TAGLINES[row.dept]}
                      </span>
                      {isMyPick && (
                        <motion.span
                          initial={{ scale: 0.7, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-600 text-white text-[11px] font-bold"
                        >
                          <Check className="w-3 h-3" />
                          ভোট গৃহীত!
                        </motion.span>
                      )}
                      {isLast && !isMyPick && (
                        <span className="text-[11px] font-medium text-rose-500">
                          · ঘুম থেকে উঠুন!
                        </span>
                      )}
                    </div>

                    <div className="flex items-baseline gap-2 font-mono-nums shrink-0">
                      <span className="text-sm font-extrabold text-blue-600">
                        {pct}%
                      </span>
                      <span className="text-xs font-semibold text-blue-700/80">
                        ({row.votes})
                      </span>
                    </div>
                  </div>

                  <div className="h-3 w-full rounded-full bg-blue-100/75 overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                      className={`h-full rounded-full ${
                        idx === 0
                          ? 'bg-gradient-to-r from-blue-700 via-blue-500 to-sky-400'
                          : isMyPick
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-400'
                          : 'bg-blue-400/85'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
