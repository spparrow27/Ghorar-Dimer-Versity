import React, { useState } from 'react';
import { Heart, Lock, Send } from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import {
  CONFESSION_CATEGORIES,
  CONFESSION_CATEGORY_BN,
  formatDateBn,
  LIMITS,
} from '../lib/constants';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { ConfessionCategory, ConfessionItem } from '../lib/types';

interface ConfessionBoardProps {
  confessions: ConfessionItem[];
  postingEnabled?: boolean;
  onUpvote: (confession: ConfessionItem) => void;
  onRefresh: () => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export function ConfessionBoard({
  confessions,
  postingEnabled = true,
  onUpvote,
  onRefresh,
  onToast,
}: ConfessionBoardProps) {
  const { user, signInWithGoogle } = useAuth();
  const [filterCat, setFilterCat] = useState<'ALL' | ConfessionCategory>('ALL');
  const [category, setCategory] = useState<ConfessionCategory>('Crush Confession');
  const [content, setContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const visible =
    filterCat === 'ALL'
      ? confessions
      : confessions.filter((c) => c.category === filterCat);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      void signInWithGoogle();
      return;
    }
    const clean = content.trim().slice(0, LIMITS.CONFESSION_MAX);
    if (clean.length < LIMITS.CONFESSION_MIN) {
      onToast('কমপক্ষে ৫ অক্ষরের কনফেশন লিখুন।', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await addDoc(collection(db, 'confessions'), {
        submitterId: user.uid,
        category,
        content: clean,
        status: 'approved',
        likesCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setContent('');
      onRefresh();
      onToast(
        'আপনার গোপন কনফেশন নাম ছাড়াই সরাসরি প্রকাশিত হয়েছে!',
        'success'
      );
    } catch (error) {
      onToast('কনফেশন পাঠানো যায়নি।', 'error');
      try {
        handleFirestoreError(error, OperationType.CREATE, 'confessions');
      } catch {
        // Logged
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="confessions"
      className="py-20 sm:py-24 bg-[#0B1020] text-white border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left: Anonymous Submission Card */}
          <div className="lg:col-span-5 rounded-2xl bg-[#111827] border border-[#F472B6]/40 p-6 sm:p-8 lg:sticky lg:top-24">
            <p className="font-display text-xs font-bold uppercase tracking-widest text-[#F472B6] mb-2">
              Anonymous Confession Box
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-white leading-tight">
              গোপন ক্যাম্পাস কনফেশন
            </h2>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed">
              মনের কথা বলে ফেলুন—পোস্টে আপনার নাম, ছবি বা ইমেইল কোথাও দেখানো হবে না। সাথে সাথেই বেনামে প্রকাশিত হবে!
            </p>

            {postingEnabled ? (
              <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                    ক্যাটাগরি বেছে নিন
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as ConfessionCategory)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-white text-sm focus:outline-none focus:border-[#F472B6]"
                  >
                    {CONFESSION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {CONFESSION_CATEGORY_BN[cat]} ({cat})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-200 mb-1.5">
                    আপনার গোপন কথা *
                  </label>
                  <textarea
                    rows={4}
                    maxLength={LIMITS.CONFESSION_MAX}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="লিফটে দেখা সেই হাসি, অথবা ক্যান্টিনের সিক্রেট..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-[#F472B6] resize-none"
                    required
                  />
                  <div className="mt-1 flex items-center justify-between text-xs text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      পরিচয় গোপন থাকবে
                    </span>
                    <span className="font-mono-nums">
                      {content.length}/{LIMITS.CONFESSION_MAX}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[#F472B6] text-[#111827] font-bold text-sm hover:bg-pink-300 transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Send className="w-4 h-4" />
                  <span>
                    {submitting
                      ? 'পাঠানো হচ্ছে...'
                      : user
                      ? 'গোপনে সরাসরি পোস্ট করুন'
                      : 'লগইন করে গোপনে পোস্ট করুন'}
                  </span>
                </button>
              </form>
            ) : (
              <div className="mt-6 rounded-xl bg-amber-500/10 border border-amber-400/35 p-4 text-sm text-amber-200 leading-relaxed">
                ⏸️ নতুন কনফেশন নেওয়া এখন সাময়িকভাবে বন্ধ রাখা হয়েছে। আগের কনফেশনগুলো পড়তে পারবেন!
              </div>
            )}
          </div>

          {/* Right: Filtered Approved Confessions Feed */}
          <div className="lg:col-span-7">
            <div className="flex flex-wrap gap-2 mb-6">
              <button
                type="button"
                onClick={() => setFilterCat('ALL')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  filterCat === 'ALL'
                    ? 'bg-[#FACC15] text-[#111827]'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                সবগুলো
              </button>
              {CONFESSION_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    filterCat === cat
                      ? 'bg-[#FACC15] text-[#111827]'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {CONFESSION_CATEGORY_BN[cat]}
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <div className="rounded-2xl bg-[#111827] border border-white/10 p-10 text-center text-slate-400">
                এই ক্যাটাগরিতে এখনো কোনো কনফেশন প্রকাশিত হয়নি।
              </div>
            ) : (
              <div className="space-y-4">
                {visible.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-2xl bg-[#111827] border border-white/10 p-6 flex flex-col justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs text-slate-400 mb-3">
                        <span className="text-[#F472B6] font-semibold">
                          {CONFESSION_CATEGORY_BN[item.category]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>অজ্ঞাতনামা</span>
                        <span aria-hidden="true">·</span>
                        <span>{formatDateBn(item.createdAt)}</span>
                      </div>
                      <p className="text-base sm:text-lg text-slate-100 leading-relaxed">
                        “{item.content}”
                      </p>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onUpvote(item)}
                        className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-white/5 hover:bg-pink-500/20 border border-white/10 text-xs font-semibold text-white transition-colors cursor-pointer"
                      >
                        <Heart className="w-3.5 h-3.5 text-[#F472B6]" />
                        <span className="font-mono-nums">{item.likesCount}</span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
