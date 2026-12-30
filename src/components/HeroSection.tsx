import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowDown, Flame, GraduationCap } from 'lucide-react';
import { HERO_DEFAULT_IMAGE, HERO_FLOATING_LABELS } from '../lib/constants';

interface HeroSectionProps {
  announcement: string;
  heroImageUrl?: string;
  heroBadge?: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroQuote?: string;
  onStartAdmission: () => void;
  onOpenBillboard: () => void;
}

const STICKER_POSITIONS = [
  'top-[22%] left-[4%] -rotate-6 hidden lg:block',
  'top-[18%] right-[5%] rotate-3 hidden lg:block',
  'bottom-[24%] left-[5%] rotate-2 hidden lg:block',
  'bottom-[28%] right-[4%] -rotate-3 hidden lg:block',
  'top-[52%] right-[6%] rotate-6 hidden xl:block',
];

export function HeroSection({
  announcement,
  heroImageUrl,
  heroBadge,
  heroTitle,
  heroSubtitle,
  heroQuote,
  onStartAdmission,
  onOpenBillboard,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.1]);

  const activePhoto =
    heroImageUrl &&
    (heroImageUrl.startsWith('https://') || heroImageUrl.startsWith('data:image/'))
      ? heroImageUrl
      : HERO_DEFAULT_IMAGE;

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative min-h-[100svh] w-full flex flex-col justify-between overflow-hidden bg-[#0B1020]"
    >
      {/* Parallax Real Campus Building Photo */}
      <motion.div
        style={{ y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        <img
          src={activePhoto}
          alt={heroTitle || 'ঘোড়ার ডিমের ভার্সিটি ক্যাম্পাস'}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        {/* Measured scrim preserving the illustration while ensuring crisp text legibility */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B1020]/70 via-[#0B1020]/45 to-[#0B1020]/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B1020]/65 via-transparent to-[#0B1020]/55" />
      </motion.div>

      {/* Playful Floating Campus Stickers */}
      {HERO_FLOATING_LABELS.map((label, idx) => (
        <motion.div
          key={label}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: [0, idx % 2 === 0 ? -7 : 7, 0] }}
          transition={{
            opacity: { duration: 0.5, delay: 0.25 + idx * 0.08 },
            y: { duration: 4.5 + idx * 0.6, repeat: Infinity, ease: 'easeInOut' },
          }}
          className={`pointer-events-none select-none absolute z-10 ${STICKER_POSITIONS[idx]}`}
        >
          <div className="font-display text-xs font-bold tracking-tight px-3.5 py-2 rounded-lg bg-[#111827]/85 backdrop-blur-md border border-[#FACC15]/45 text-[#FACC15] shadow-lg whitespace-nowrap">
            {label}
          </div>
        </motion.div>
      ))}

      {/* Spacer for fixed header */}
      <div className="h-20 shrink-0" />

      {/* Center Hero Copy */}
      <div className="relative z-10 max-w-5xl mx-auto px-5 sm:px-8 text-center py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#6D28D9]/85 backdrop-blur-md border border-white/20 text-sm font-semibold text-white mb-6"
        >
          <GraduationCap className="w-4 h-4 text-[#FACC15]" />
          <span>{heroBadge || 'ভর্তি চলছে — আজীবন! · ১০০% ফ্রি'}</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.06 }}
          className="font-extrabold tracking-tight text-[#FACC15] leading-[1.08] [text-wrap:balance] drop-shadow-[0_6px_28px_rgba(0,0,0,0.75)]"
          style={{ fontSize: 'clamp(3rem, 7.8vw, 6.25rem)' }}
        >
          {heroTitle || 'ঘোড়ার ডিমের ভার্সিটি!'}
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.14 }}
          className="mt-5 text-lg sm:text-2xl font-medium text-slate-100 max-w-2xl mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]"
        >
          {heroSubtitle || 'এই ক্যাম্পাসে ডিগ্রির চেয়ে ফাঁকিবাজির মূল্য বেশি!'}
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          className="mt-2.5 text-sm sm:text-base text-slate-300"
        >
          {heroQuote || '“যেখানে পড়াশোনা ঐচ্ছিক, ফাঁকিবাজি বাধ্যতামূলক!”'}
        </motion.p>

        {/* Two Prominent CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, delay: 0.24 }}
          className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={onStartAdmission}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#FACC15] text-[#111827] text-base font-bold hover:bg-yellow-300 active:scale-[0.98] transition-all shadow-[0_12px_32px_rgba(250,204,21,0.28)] cursor-pointer whitespace-nowrap"
          >
            <GraduationCap className="w-5 h-5" />
            <span>ভর্তি হন</span>
          </button>

          <a
            href="#/billboard"
            onClick={(e) => {
              e.preventDefault();
              onOpenBillboard();
            }}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#6D28D9] text-white text-base font-bold hover:bg-[#5B21B6] active:scale-[0.98] transition-all border border-white/15 shadow-[0_12px_32px_rgba(109,40,217,0.38)] cursor-pointer whitespace-nowrap"
          >
            <Flame className="w-5 h-5 text-[#FACC15]" />
            <span>বিলবোর্ড দখল করুন</span>
          </a>
        </motion.div>
      </div>

      {/* Bottom Notice + Scroll Indicator + Admin Photo Swap */}
      <div className="relative z-10 w-full">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 pb-6 flex flex-col items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => document.getElementById('billboard')?.scrollIntoView({ behavior: 'smooth' })}
            className="inline-flex flex-col items-center gap-1.5 text-sm text-slate-200 hover:text-[#FACC15] transition-colors cursor-pointer"
          >
            <span className="font-medium">নিচে নামুন, আপনার ভবিষ্যৎ আরও অন্ধকার!</span>
            <motion.span
              animate={{ y: [0, 5, 0] }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="w-4 h-4 text-[#FACC15]" />
            </motion.span>
          </button>
        </div>

        {/* Funny Admission Announcement Ribbon */}
        <div className="bg-[#FACC15] text-[#111827] border-y border-[#111827]/15">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 py-2.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm font-bold text-center">
            <span>{announcement}</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span className="font-display text-xs uppercase tracking-wider">
              100% Free Billboard · Zero Tuition · No Payment Ever
            </span>
          </div>
        </div>

      </div>
    </section>
  );
}
