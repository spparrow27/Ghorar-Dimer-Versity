import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Crown,
  Download,
  ExternalLink,
  Flame,
  Laugh,
  Share2,
  ThumbsUp,
} from 'lucide-react';
import type { BillboardItem, BillboardReactionType } from '../lib/types';
import { formatDateBn } from '../lib/constants';
import { downloadWantedPosterPng } from '../lib/downloadPoster';

interface LiveBillboardProps {
  activeBillboard: BillboardItem | null;
  heroImageUrl: string;
  onReact: (billboard: BillboardItem, type: BillboardReactionType) => void;
  onTakeoverClick: () => void;
  onShare: (text: string) => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

const RULER_TICKS = [2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1, 1, 2];

function getCaseNumberBn(item: BillboardItem): string {
  let hash = 7;
  for (let i = 0; i < item.id.length; i += 1) {
    hash = (hash * 31 + item.id.charCodeAt(i)) % 9000;
  }
  const num = String(100 + (hash % 899)).padStart(4, '0');
  const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return num.replace(/\d/g, (d) => bnDigits[Number(d)]);
}

function EggMascot() {
  return (
    <svg
      viewBox="0 0 92 104"
      className="w-16 h-18 sm:w-20 sm:h-24 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] select-none pointer-events-none"
      aria-hidden="true"
    >
      <path d="M17 65 C6 68, 5 80, 15 84 C11 76, 17 72, 22 72 Z" fill="#7C4A2D" />
      <path d="M36 21 C34 8, 43 4, 48 14 C50 6, 58 8, 56 20 Z" fill="#8C5332" />
      <path
        d="M46 16 C25 16, 14 48, 16 70 C18 86, 31 93, 46 93 C61 93, 74 86, 76 70 C78 48, 67 16, 46 16 Z"
        fill="url(#eggGrad)"
        stroke="#6B442A"
        strokeWidth="1.2"
      />
      <ellipse cx="26" cy="75" rx="4" ry="2.5" fill="#B67B52" opacity="0.5" />
      <ellipse cx="64" cy="78" rx="4.5" ry="2.5" fill="#B67B52" opacity="0.45" />
      <ellipse cx="66" cy="64" rx="2.5" ry="1.8" fill="#B67B52" opacity="0.45" />
      <ellipse cx="36" cy="94" rx="6.5" ry="5" fill="#A0623B" />
      <ellipse cx="56" cy="94" rx="6.5" ry="5" fill="#A0623B" />
      <ellipse cx="20" cy="64" rx="5.5" ry="3.5" transform="rotate(-18 20 64)" fill="#F3E6D3" stroke="#9B6E4A" strokeWidth="1" />
      <ellipse cx="72" cy="64" rx="5.5" ry="3.5" transform="rotate(18 72 64)" fill="#F3E6D3" stroke="#9B6E4A" strokeWidth="1" />
      <ellipse cx="38" cy="49" rx="5.5" ry="6.2" fill="#FFFFFF" stroke="#2D1A12" strokeWidth="1.2" />
      <ellipse cx="54" cy="49" rx="5.5" ry="6.2" fill="#FFFFFF" stroke="#2D1A12" strokeWidth="1.2" />
      <circle cx="40" cy="50" r="2.6" fill="#1E1410" />
      <circle cx="56" cy="50" r="2.6" fill="#1E1410" />
      <path d="M31 44 Q38 40 44 45" fill="none" stroke="#3D2216" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M48 45 Q54 40 61 44" fill="none" stroke="#3D2216" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M40 61 Q47 65 54 59" fill="none" stroke="#3D2216" strokeWidth="2.2" strokeLinecap="round" />
      <defs>
        <radialGradient id="eggGrad" cx="38%" cy="30%" r="72%">
          <stop offset="0%" stopColor="#FFFBF4" />
          <stop offset="65%" stopColor="#F1DEC7" />
          <stop offset="100%" stopColor="#C9A27E" />
        </radialGradient>
      </defs>
    </svg>
  );
}

function RedChili() {
  return (
    <svg
      viewBox="0 0 64 38"
      className="w-11 h-7 sm:w-14 sm:h-8 drop-shadow-[0_3px_5px_rgba(0,0,0,0.35)] -rotate-12 select-none pointer-events-none"
      aria-hidden="true"
    >
      <path d="M12 14 C8 7, 15 3, 19 8" fill="none" stroke="#15803D" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M12 13 C22 10, 42 18, 56 30 C44 33, 24 27, 11 21 C7 19, 8 15, 12 13 Z"
        fill="#DC2626"
        stroke="#7F1D1D"
        strokeWidth="1.5"
      />
      <path d="M18 16 C27 16, 38 21, 47 27" fill="none" stroke="#FCA5A5" strokeWidth="1.8" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
}

function OverheadLamp() {
  return (
    <div className="flex flex-col items-center relative">
      <svg viewBox="0 0 46 58" className="w-10 h-12 sm:w-12 sm:h-14" aria-hidden="true">
        <path d="M23 58 L23 20 Q23 5 11 8 Q2 10 8 24" fill="none" stroke="#5C3120" strokeWidth="4.5" strokeLinecap="round" />
        <path d="M23 58 L23 20 Q23 5 11 8" fill="none" stroke="#9A5B3A" strokeWidth="1.5" opacity="0.6" />
      </svg>
      <div className="w-14 sm:w-20 h-6 sm:h-7 -mt-6 rounded-t-full wanted-rust border-b-2 border-[#2C150C] shadow-[0_8px_16px_rgba(0,0,0,0.45)]" />
      <div
        className="w-28 sm:w-40 h-16 -mt-1 pointer-events-none opacity-45"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(254, 240, 138, 0.55), transparent 72%)',
        }}
      />
    </div>
  );
}

export function LiveBillboard({
  activeBillboard,
  heroImageUrl,
  onReact,
  onTakeoverClick,
  onShare,
  onToast,
}: LiveBillboardProps) {
  const [downloading, setDownloading] = useState(false);

  const current = activeBillboard;
  const caseNo = current ? getCaseNumberBn(current) : '';

  const handleDownload = async () => {
    if (!current || downloading) return;
    setDownloading(true);
    try {
      await downloadWantedPosterPng(current, caseNo);
      onToast('“ধরিয়ে দিন” পোস্টার ডাউনলোড হয়েছে!', 'success');
    } catch {
      onToast('পোস্টার ডাউনলোড করা যায়নি, আবার চেষ্টা করুন।', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const tapeText = 'পুলিশ লাইন প্রবেশ নিষেধ   POLICE LINE DO NOT CROSS   '.repeat(6);

  return (
    <section
      id="billboard"
      className="relative py-20 sm:py-24 bg-[#0B1020] overflow-hidden"
    >
      <div className="absolute inset-0 opacity-25 pointer-events-none">
        <img
          src={heroImageUrl}
          alt=""
          aria-hidden="true"
          className="w-full h-full object-cover object-center blur-[1.5px]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1020] via-[#1B2D45]/70 to-[#0B1020]" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-display text-xs font-semibold uppercase tracking-widest text-[#FACC15] mb-2">
              Live Campus Signboard · 100% Free Takeover
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
              ডিজিটাল ক্যাম্পাস বিলবোর্ড
            </h2>
            <p className="mt-2 text-slate-300 text-base max-w-xl">
              নতুন কেউ বিলবোর্ড দখল করলেই শুধু তাঁর নামটাই এখানে থাকবে, আর আগেরগুলো নিচে “ক্যাম্পাসের চিরস্মরণীয় কিংবদন্তিরা” অংশে সিরিয়ালি জমা থাকবে!
            </p>
          </div>

          <button
            type="button"
            onClick={onTakeoverClick}
            className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FACC15] text-[#111827] font-bold text-base hover:bg-yellow-300 active:scale-[0.98] transition-all shadow-[0_10px_28px_rgba(250,204,21,0.22)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Flame className="w-5 h-5" />
            <span>আমি বিলবোর্ড দখল করতে চাই!</span>
          </button>
        </div>

        {/* Simple Owner Status Bar (Timer Removed) */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 mb-8 rounded-xl bg-[#111827]/90 border border-white/10 text-xs text-slate-300 backdrop-blur-sm">
          <div className="flex items-center gap-2.5 font-medium">
            <span className="font-display font-bold text-[#FACC15] tracking-wide">
              GDV MAIN BILLBOARD
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1.5 text-slate-200">
              <Crown className="w-3.5 h-3.5 text-[#FACC15]" />
              {current
                ? `বর্তমান দখলদার: ${current.nickname}`
                : 'বর্তমানে বিলবোর্ড খালি আছে'}
            </span>
          </div>

          {current && (
            <span className="text-slate-400">
              নতুন কেউ দখল না নেওয়া পর্যন্ত ফিক্সড
            </span>
          )}
        </div>

        {/* Overhead Rusted Lamp Rail */}
        <div className="relative z-20 max-w-3xl mx-auto px-4 -mb-14 pointer-events-none">
          <div className="h-5 sm:h-6 w-full wanted-rust rounded-sm border border-[#2C150C] shadow-lg" />
          <div className="flex items-start justify-around -mt-12">
            <OverheadLamp />
            <OverheadLamp />
            <OverheadLamp />
          </div>
        </div>

        {/* Outer Steel-Blue Bolted Billboard Frame */}
        <div className="relative z-10 rounded-lg wanted-steel-board p-4 sm:p-9 pt-8 sm:pt-10 pb-10 sm:pb-12 border-[3px] border-[#64748B]/75 shadow-[0_26px_70px_rgba(0,0,0,0.68)]">
          <span className="wanted-bolt absolute top-3 left-3 w-3.5 h-3.5 rounded-full" aria-hidden="true" />
          <span className="wanted-bolt absolute top-3 right-3 w-3.5 h-3.5 rounded-full" aria-hidden="true" />
          <span className="wanted-bolt absolute bottom-3 left-3 w-3.5 h-3.5 rounded-full" aria-hidden="true" />
          <span className="wanted-bolt absolute bottom-3 right-3 w-3.5 h-3.5 rounded-full" aria-hidden="true" />

          <div className="absolute -top-12 sm:-top-16 right-4 sm:right-10 z-30">
            <EggMascot />
          </div>

          <div className="relative -rotate-[0.7deg] drop-shadow-[0_14px_24px_rgba(0,0,0,0.55)]">
            <div className="wanted-parchment px-5 sm:px-10 py-6 sm:py-8 text-[#111827] min-h-[370px] flex flex-col justify-between">
              {current ? (
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="w-full"
                >
                  <div className="text-center">
                    <h3
                      className="font-bold text-[#9B1C1C] tracking-wide leading-none drop-shadow-[1px_1px_0_rgba(127,29,29,0.2)]"
                      style={{ fontSize: 'clamp(2.35rem, 5.4vw, 3.6rem)' }}
                    >
                      ধরিয়ে দিন
                    </h3>
                    <div className="mt-3 border-t-2 border-[#1F2937] pt-2 pb-2 border-b-2">
                      <p className="text-base sm:text-xl font-bold text-[#111827] tracking-tight">
                        যেখানেই পাবেন, এঁকে ধরিয়ে দিন
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 sm:mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-8 items-center">
                    <div className="md:col-span-5 flex items-center justify-center">
                      <div className="relative flex items-stretch gap-2.5">
                        <div className="flex flex-col justify-between py-2 shrink-0 select-none" aria-hidden="true">
                          {RULER_TICKS.map((size, idx) => (
                            <span key={idx} className={`block bg-[#1F2937] h-[2px] ${size === 2 ? 'w-5' : 'w-3'}`} />
                          ))}
                        </div>

                        <div className="relative bg-white p-2 pb-2.5 shadow-[0_8px_20px_rgba(0,0,0,0.28)] w-[210px] sm:w-[235px]">
                          <div className="absolute -top-4 -left-7 z-20">
                            <RedChili />
                          </div>

                          <div className="absolute -top-2 -right-5 z-20 rotate-[14deg] bg-white/95 border-[3px] border-[#DC2626] px-3 py-1 rounded-sm shadow-md">
                            <span className="text-lg sm:text-2xl font-extrabold text-[#DC2626] leading-none tracking-wide">
                              পলাতক
                            </span>
                          </div>

                          <div className="relative aspect-[4/5] w-full overflow-hidden bg-slate-200 group">
                            {current.imageUrl ? (
                              <img
                                src={current.imageUrl}
                                alt={current.nickname}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-center grayscale contrast-125 group-hover:grayscale-0 group-hover:contrast-100 transition-all duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-slate-800 text-[#FACC15] font-display text-4xl font-extrabold">
                                {current.nickname.slice(0, 2)}
                              </div>
                            )}

                            <div className="absolute inset-x-2 bottom-2 bg-[#111827]/85 border border-white/25 px-2.5 py-2 text-center backdrop-blur-[2px]">
                              <p className="text-sm font-bold text-white truncate">
                                {current.nickname}
                              </p>
                              <p className="text-[11px] font-medium text-slate-200 mt-0.5">
                                মামলা নং {caseNo}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-7 flex flex-col justify-center gap-4 text-left">
                      <div className="text-xs sm:text-sm font-semibold text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span>শেষ শোনা গেছে বলতে</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#9B1C1C] font-bold">
                          {current.funnyTitle} ({current.department})
                        </span>
                      </div>

                      <p className="text-xl sm:text-2xl font-extrabold text-[#111827] leading-[1.45]">
                        {current.caption}
                      </p>

                      <p className="text-xs text-slate-600 font-medium">
                        তারিখ: {formatDateBn(current.approvedAt || current.createdAt)} · তাকে ধরিয়ে দিতে সহায়তা করুন!
                      </p>

                      <div className="pt-1 flex flex-wrap items-center gap-4">
                        <div className="inline-flex items-center gap-3 px-4 py-2 rounded bg-gradient-to-b from-[#DDD6C3] to-[#C2B9A1] border border-[#9E947B] shadow-[inset_0_1px_0_rgba(255,255,255,0.6),0_3px_8px_rgba(0,0,0,0.2)]">
                          <span className="w-2 h-2 rounded-full bg-slate-600 shadow-inner shrink-0" aria-hidden="true" />
                          <span className="font-bold text-sm sm:text-base text-[#111827] tracking-tight">
                            {current.nickname}
                          </span>
                          <span className="w-2 h-2 rounded-full bg-slate-600 shadow-inner shrink-0" aria-hidden="true" />
                        </div>

                        {current.socialUrl && current.socialUrl.startsWith('https://') && (
                          <a
                            href={current.socialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6D28D9] hover:underline"
                          >
                            <span>প্রোফাইল দেখুন</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <div className="py-16 text-center">
                  <p className="text-3xl font-extrabold text-[#9B1C1C] mb-2">
                    বিলবোর্ড এখন খালি!
                  </p>
                  <p className="text-slate-700 font-medium mb-6">
                    প্রথম দখলদার হিসেবে নিজের ছবি ও নাম লাগান — একদম ফ্রি!
                  </p>
                  <button
                    type="button"
                    onClick={onTakeoverClick}
                    className="px-6 py-3 rounded-xl bg-[#9B1C1C] text-white font-bold cursor-pointer hover:bg-red-800 transition-colors"
                  >
                    আমি বিলবোর্ড দখল করতে চাই!
                  </button>
                </div>
              )}
            </div>
          </div>

          <div
            className="police-tape absolute -left-6 -right-6 -bottom-3 sm:-bottom-4 z-30 -rotate-[1.2deg] py-1.5 overflow-hidden select-none pointer-events-none"
            aria-hidden="true"
          >
            <div className="whitespace-nowrap text-[11px] sm:text-xs font-extrabold tracking-wider text-[#111827] uppercase text-center">
              {tapeText}
            </div>
          </div>
        </div>

        <div className="flex justify-around max-w-2xl mx-auto px-6 -mt-1 pointer-events-none" aria-hidden="true">
          {[0, 1].map((leg) => (
            <svg key={leg} viewBox="0 0 110 56" className="w-24 sm:w-36 h-12 sm:h-16 opacity-90">
              <line x1="8" y1="0" x2="8" y2="56" stroke="#7C4830" strokeWidth="6" />
              <line x1="102" y1="0" x2="102" y2="56" stroke="#7C4830" strokeWidth="6" />
              <line x1="8" y1="0" x2="55" y2="56" stroke="#5C3120" strokeWidth="3.5" />
              <line x1="55" y1="0" x2="8" y2="56" stroke="#5C3120" strokeWidth="3.5" />
              <line x1="55" y1="0" x2="102" y2="56" stroke="#5C3120" strokeWidth="3.5" />
              <line x1="102" y1="0" x2="55" y2="56" stroke="#5C3120" strokeWidth="3.5" />
              <line x1="55" y1="0" x2="55" y2="56" stroke="#7C4830" strokeWidth="4" />
            </svg>
          ))}
        </div>

        {current && (
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onReact(current, 'like')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111827] hover:bg-[#6D28D9]/40 border border-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              <ThumbsUp className="w-4 h-4 text-[#FACC15]" />
              <span className="font-mono-nums">{current.likesCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onReact(current, 'laugh')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111827] hover:bg-[#F472B6]/25 border border-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              <Laugh className="w-4 h-4 text-[#F472B6]" />
              <span className="font-mono-nums">{current.laughCount}</span>
            </button>
            <button
              type="button"
              onClick={() => onReact(current, 'fire')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111827] hover:bg-amber-500/25 border border-white/15 text-sm font-semibold text-white transition-colors cursor-pointer"
            >
              <Flame className="w-4 h-4 text-amber-400" />
              <span className="font-mono-nums">{current.fireCount}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                onShare(
                  `ঘোড়ার ডিমের ভার্সিটির "ধরিয়ে দিন" বিলবোর্ডে "${current.nickname}" (${current.department}): "${current.caption}"`
                )
              }
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#111827] hover:bg-white/15 border border-white/15 text-sm font-medium text-slate-200 transition-colors cursor-pointer"
            >
              <Share2 className="w-4 h-4" />
              <span>শেয়ার</span>
            </button>
            <button
              type="button"
              disabled={downloading}
              onClick={() => void handleDownload()}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FACC15] hover:bg-yellow-300 text-[#111827] text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
            >
              <Download className="w-4 h-4" />
              <span>{downloading ? 'ডাউনলোড হচ্ছে...' : 'ডাউনলোড করুন'}</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
