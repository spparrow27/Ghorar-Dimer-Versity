import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  Flame,
  ImagePlus,
  LogIn,
  RotateCcw,
  SkipForward,
  Upload,
  X,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import {
  DEPARTMENTS,
  DURATION_OPTIONS,
  LIMITS,
  QUIZ_BANK,
} from '../lib/constants';
import { compressImageToDataUrl } from '../lib/imageUtils';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { Department } from '../lib/types';

type ModalStep = 'quiz' | 'passed' | 'form' | 'success';

interface QuizAndSubmitModalProps {
  open: boolean;
  initialStep?: 'quiz' | 'form';
  onClose: () => void;
  onSubmitted: () => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

function pickRandomQuiz() {
  const shuffled = [...QUIZ_BANK].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, 3);
}

export function QuizAndSubmitModal({
  open,
  initialStep = 'quiz',
  onClose,
  onSubmitted,
  onToast,
}: QuizAndSubmitModalProps) {
  const { user, signInWithGoogle, signingIn, authError } = useAuth();
  const [step, setStep] = useState<ModalStep>(initialStep);
  const [quizSeed, setQuizSeed] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [selectedReply, setSelectedReply] = useState<string | null>(null);

  // Form states
  const [nickname, setNickname] = useState('');
  const [department, setDepartment] = useState<Department>('CSE');
  const [funnyTitle, setFunnyTitle] = useState('Backbench Legend');
  const [caption, setCaption] = useState('');
  const [socialUrl, setSocialUrl] = useState('');
  const [durationHours, setDurationHours] = useState<24 | 72 | 168>(72);
  const [imageDataUrl, setImageDataUrl] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset step when opened cleanly
  React.useEffect(() => {
    if (open) {
      setStep(initialStep);
      setQIndex(0);
      setSelectedReply(null);
      setFormError('');
      const savedDept = localStorage.getItem('gdv_student_dept') as Department | null;
      const savedTitle = localStorage.getItem('gdv_student_title');
      const savedNick = localStorage.getItem('gdv_student_nick');
      if (savedDept && DEPARTMENTS.includes(savedDept)) setDepartment(savedDept);
      if (savedTitle) setFunnyTitle(savedTitle);
      if (savedNick) setNickname((cur) => cur || savedNick);
    }
  }, [open, initialStep]);

  const activeQuestions = useMemo(() => pickRandomQuiz(), [quizSeed]);
  const currentQ = activeQuestions[qIndex] ?? activeQuestions[0];

  const handleRetryQuiz = () => {
    setQuizSeed((s) => s + 1);
    setQIndex(0);
    setSelectedReply(null);
    setStep('quiz');
  };

  const handleAnswer = (reply: string) => {
    setSelectedReply(reply);
  };

  const handleNextQ = () => {
    setSelectedReply(null);
    if (qIndex + 1 < activeQuestions.length) {
      setQIndex((prev) => prev + 1);
    } else {
      setStep('passed');
    }
  };

  const handleImagePick = async (file: File | undefined) => {
    if (!file) return;
    setFormError('');
    setCompressing(true);
    try {
      const compressed = await compressImageToDataUrl(file, 600, 125000);
      setImageDataUrl(compressed);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।');
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    if (!user) {
      setFormError('আগে Google দিয়ে লগইন করুন — সম্পূর্ণ ফ্রি!');
      return;
    }

    const cleanNick = nickname.trim().slice(0, LIMITS.NICKNAME_MAX);
    const cleanTitle = funnyTitle.trim().slice(0, LIMITS.FUNNY_TITLE_MAX);
    const cleanCaption = caption.trim().slice(0, LIMITS.BILLBOARD_CAPTION_MAX);
    const cleanSocial = socialUrl.trim().slice(0, LIMITS.SOCIAL_URL_MAX);

    if (!cleanNick) {
      setFormError('একটি মজার নিকনেম দিন।');
      return;
    }
    if (!cleanTitle) {
      setFormError('একটি ফানি টাইটেল লিখুন।');
      return;
    }
    if (!cleanCaption) {
      setFormError('বিলবোর্ডের জন্য মজার ক্যাপশন লিখুন।');
      return;
    }
    if (cleanSocial && !cleanSocial.startsWith('https://')) {
      setFormError('সোশ্যাল লিংক অবশ্যই https:// দিয়ে শুরু হতে হবে।');
      return;
    }
    if (!agreed) {
      setFormError('ফাঁকিবাজির স্বীকারোক্তি চেকবক্সে টিক দিন!');
      return;
    }

    setSubmitting(true);
    const path = 'billboards';
    try {
      await addDoc(collection(db, path), {
        ownerId: user.uid,
        nickname: cleanNick,
        department,
        funnyTitle: cleanTitle,
        caption: cleanCaption,
        imageUrl: imageDataUrl,
        socialUrl: cleanSocial,
        durationHours,
        status: 'approved',
        likesCount: 0,
        laughCount: 0,
        fireCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        approvedAt: serverTimestamp(),
        expiresAt: Timestamp.fromMillis(Date.now() + 365 * 24 * 3600000),
      });
      setStep('success');
      setNickname('');
      setCaption('');
      setSocialUrl('');
      setImageDataUrl('');
      setAgreed(false);
      onSubmitted();
      onToast('অভিনন্দন! আপনার বিলবোর্ড এখন সরাসরি লাইভ!', 'success');
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      setFormError(
        msg.includes('permission') || msg.includes('PERMISSION')
          ? 'জমা দিতে অনুমতি পাওয়া যায়নি। দয়া করে আবার লগইন করে চেষ্টা করুন।'
          : 'আবেদন জমা দিতে সমস্যা হয়েছে। আবার চেষ্টা করুন।'
      );
      try {
        handleFirestoreError(error, OperationType.CREATE, path);
      } catch {
        // Logged cleanly by handleFirestoreError
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6 bg-[#0B1020]/80 backdrop-blur-sm overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-xl rounded-2xl bg-[#111827] border border-[#6D28D9]/50 shadow-2xl overflow-hidden my-auto"
        >
          {/* Top Modal Header */}
          <div className="flex items-center justify-between gap-4 px-6 py-4 bg-[#1B1236] border-b border-white/10">
            <div>
              <p className="text-xs font-display font-bold text-[#FACC15] tracking-wider uppercase">
                Free Billboard Takeover
              </p>
              <h2 className="text-lg sm:text-xl font-bold text-white">
                {step === 'quiz'
                  ? 'বিলবোর্ড দখলের আগে আপনার যোগ্যতা যাচাই করা হবে!'
                  : step === 'passed'
                  ? 'ফলাফল প্রকাশিত!'
                  : step === 'form'
                  ? 'বিলবোর্ড সাবমিশন ফর্ম (১০০% ফ্রি)'
                  : 'আবেদন জমা হয়েছে!'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {/* Stage 1: Funny Quiz */}
            {step === 'quiz' && (
              <div>
                <div className="flex items-center justify-between text-xs text-slate-400 mb-4">
                  <span className="font-mono-nums">
                    প্রশ্ন {qIndex + 1} / {activeQuestions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep('form')}
                    className="inline-flex items-center gap-1 text-[#FACC15] hover:underline font-medium cursor-pointer"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    <span>স্কিপ করে ফর্মে যান</span>
                  </button>
                </div>

                <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden mb-6">
                  <div
                    className="h-full bg-[#FACC15] transition-all duration-300"
                    style={{
                      width: `${((qIndex + (selectedReply ? 1 : 0)) / activeQuestions.length) * 100}%`,
                    }}
                  />
                </div>

                <h3 className="text-xl font-bold text-white mb-5">
                  {currentQ.question}
                </h3>

                <div className="space-y-3">
                  {currentQ.options.map((opt) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => handleAnswer(opt.reply)}
                      className={`w-full text-left px-4 py-3.5 rounded-xl border text-base font-medium transition-all cursor-pointer ${
                        selectedReply === opt.reply
                          ? 'bg-[#6D28D9] border-[#FACC15] text-white'
                          : 'bg-white/5 border-white/10 text-slate-100 hover:bg-white/10'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {selectedReply && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-5 p-4 rounded-xl bg-[#FACC15]/15 border border-[#FACC15]/40 text-sm text-[#FACC15] font-medium flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <span>{selectedReply}</span>
                    <button
                      type="button"
                      onClick={handleNextQ}
                      className="px-4 py-2 rounded-lg bg-[#FACC15] text-[#111827] font-bold hover:bg-yellow-300 whitespace-nowrap cursor-pointer"
                    >
                      {qIndex + 1 < activeQuestions.length ? 'পরবর্তী প্রশ্ন' : 'ফলাফল দেখুন'}
                    </button>
                  </motion.div>
                )}

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    onClick={handleRetryQuiz}
                    className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>অন্য প্রশ্ন আনুন</span>
                  </button>
                </div>
              </div>
            )}

            {/* Stage 2: Funny Certificate Pass */}
            {step === 'passed' && (
              <div className="text-center py-4">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-[#FACC15]/20 border border-[#FACC15] flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-9 h-9 text-[#FACC15]" />
                </div>
                <h3 className="text-2xl sm:text-3xl font-bold text-white leading-snug">
                  অভিনন্দন!
                </h3>
                <p className="mt-3 text-lg text-[#FACC15] font-semibold max-w-md mx-auto">
                  আপনি ঘোড়ার ডিমের ভার্সিটির একজন স্বীকৃত ফাঁকিবাজ!
                </p>
                <p className="mt-2 text-sm text-slate-300">
                  কোনো টাকা লাগবে না। আপনার বিলবোর্ড স্লট এখন সম্পূর্ণ ফ্রি!
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setStep('form')}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#FACC15] text-[#111827] font-bold hover:bg-yellow-300 transition-colors cursor-pointer"
                  >
                    <Flame className="w-5 h-5" />
                    <span>বিলবোর্ড দখল করুন — FREE!</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleRetryQuiz}
                    className="w-full sm:w-auto px-5 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-slate-200 cursor-pointer"
                  >
                    আবার কুইজ খেলুন
                  </button>
                </div>
              </div>
            )}

            {/* Stage 3: Billboard Submission Form */}
            {step === 'form' && (
              <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
                {!user && (
                  <div className="space-y-2">
                    <div className="p-4 rounded-xl bg-[#6D28D9]/25 border border-[#6D28D9]/60 flex flex-col sm:flex-row items-center justify-between gap-3">
                      <p className="text-sm text-slate-100">
                        বিলবোর্ডে পোস্ট জমা দিতে Google দিয়ে ফ্রি লগইন করুন।
                      </p>
                      <button
                        type="button"
                        onClick={() => void signInWithGoogle()}
                        disabled={signingIn}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FACC15] text-[#111827] text-sm font-bold whitespace-nowrap cursor-pointer"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>{signingIn ? 'লগইন হচ্ছে...' : 'Google লগইন'}</span>
                      </button>
                    </div>
                    {authError && (
                      <p className="text-xs text-rose-200 bg-rose-500/15 border border-rose-400/35 rounded-lg px-3 py-2 leading-relaxed">
                        {authError}
                      </p>
                    )}
                  </div>
                )}

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                    আপনার ছবি আপলোড করুন (ঐচ্ছিক, কম্প্রেস হবে)
                  </label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => void handleImagePick(e.target.files?.[0])}
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer rounded-xl border border-dashed border-purple-400/50 hover:border-[#FACC15] bg-white/5 p-4 flex items-center gap-4 transition-colors"
                  >
                    {imageDataUrl ? (
                      <img
                        src={imageDataUrl}
                        alt="Preview"
                        className="w-16 h-16 rounded-lg object-cover border border-white/15 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-lg bg-[#6D28D9]/30 flex items-center justify-center shrink-0">
                        {compressing ? (
                          <Upload className="w-6 h-6 text-[#FACC15] animate-pulse" />
                        ) : (
                          <ImagePlus className="w-6 h-6 text-[#FACC15]" />
                        )}
                      </div>
                    )}
                    <div className="text-sm">
                      <p className="font-semibold text-white">
                        {compressing
                          ? 'ছবি ছোট করা হচ্ছে...'
                          : imageDataUrl
                          ? 'ছবি যুক্ত হয়েছে (বদলাতে ক্লিক করুন)'
                          : 'ছবি বেছে নিতে ক্লিক করুন'}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        JPG, PNG বা WebP · সম্পূর্ণ ফ্রি আপলোড
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-1">
                      ফানি নিকনেম *
                    </label>
                    <input
                      type="text"
                      maxLength={LIMITS.NICKNAME_MAX}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="যেমন: তানভীর দ্য ব্যাকবেঞ্চার"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FACC15]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-1">
                      ডিপার্টমেন্ট *
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value as Department)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-white text-sm focus:outline-none focus:border-[#FACC15]"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-1">
                    ফানি টাইটেল *
                  </label>
                  <input
                    type="text"
                    maxLength={LIMITS.FUNNY_TITLE_MAX}
                    value={funnyTitle}
                    onChange={(e) => setFunnyTitle(e.target.value)}
                    placeholder="যেমন: Canteen VIP / Last Night Hero"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FACC15]"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-1">
                    মজার ক্যাপশন *
                  </label>
                  <textarea
                    rows={3}
                    maxLength={LIMITS.BILLBOARD_CAPTION_MAX}
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="বিলবোর্ডে সবাই যা পড়বে..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FACC15] resize-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-1">
                    সোশ্যাল প্রোফাইল লিংক (ঐচ্ছিক, https://)
                  </label>
                  <input
                    type="url"
                    maxLength={LIMITS.SOCIAL_URL_MAX}
                    value={socialUrl}
                    onChange={(e) => setSocialUrl(e.target.value)}
                    placeholder="https://facebook.com/..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#FACC15]"
                  />
                </div>

                {/* Fixed Until Replaced Note (Timer Off) */}
                <div className="rounded-xl bg-[#0B1020] border border-white/10 px-4 py-3 text-xs text-slate-300">
                  নতুন কেউ বিলবোর্ড দখল না নেওয়া পর্যন্ত আপনার নাম ও ছবিই মূল বিলবোর্ডে ফিক্সড থাকবে — একদম <strong className="text-[#FACC15]">ফ্রি!</strong>
                </div>

                {/* Funny Agreement Checkbox */}
                <label className="flex items-start gap-3 p-3.5 rounded-xl bg-white/5 border border-white/10 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-1 accent-[#FACC15] w-4 h-4 shrink-0"
                  />
                  <span className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                    আমি স্বীকার করছি যে আমি একজন স্বীকৃত ফাঁকিবাজ এবং আমার পোস্ট ক্যাম্পাসের সবাই দেখতে পারবে।
                  </span>
                </label>

                {formError && (
                  <p className="text-sm text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-lg px-3.5 py-2">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting || compressing}
                  className="w-full py-3.5 rounded-xl bg-[#FACC15] text-[#111827] font-bold text-base hover:bg-yellow-300 transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'জমা হচ্ছে...' : 'বিলবোর্ডে নিজের নাম লাগাও!'}
                </button>
              </form>
            )}

            {/* Stage 4: Submission Success */}
            {step === 'success' && (
              <div className="text-center py-6">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-[#6D28D9]/30 border border-[#FACC15] flex items-center justify-center mb-5">
                  <CheckCircle2 className="w-9 h-9 text-[#FACC15]" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">
                  বিলবোর্ড দখল সম্পন্ন হয়েছে!
                </h3>
                <p className="text-base text-slate-200 leading-relaxed max-w-md mx-auto">
                  অ্যাডমিনের অপেক্ষা নেই! আপনার ছবি ও নাম <strong className="text-[#FACC15]">এখনই সরাসরি</strong> মূল বিলবোর্ডে প্রকাশিত হয়েছে।
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="mt-7 px-7 py-3 rounded-xl bg-[#FACC15] text-[#111827] font-bold hover:bg-yellow-300 cursor-pointer"
                >
                  দারুণ! বিলবোর্ডে দেখুন
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
