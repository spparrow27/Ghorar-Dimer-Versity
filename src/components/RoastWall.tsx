import React, { useRef, useState } from 'react';
import {
  ImagePlus,
  Laugh,
  MessageSquare,
  Send,
  Share2,
  ThumbsUp,
  Trash2,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  increment,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  DEPARTMENTS,
  formatDateBn,
  LIMITS,
  toMillis,
} from '../lib/constants';
import { compressImageToDataUrl } from '../lib/imageUtils';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { useAuth } from '../contexts/AuthContext';
import type { Department, RoastComment, RoastItem } from '../lib/types';

interface RoastWallProps {
  roasts: RoastItem[];
  postingEnabled?: boolean;
  onRefresh: () => void;
  onReact: (roast: RoastItem, type: 'like' | 'laugh') => void;
  onShare: (text: string) => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export function RoastWall({
  roasts,
  postingEnabled = true,
  onRefresh,
  onReact,
  onShare,
  onToast,
}: RoastWallProps) {
  const { user, signInWithGoogle } = useAuth();
  const [showComposer, setShowComposer] = useState(false);
  const [caption, setCaption] = useState('');
  const [department, setDepartment] = useState<Department>('CSE');
  const [imageUrl, setImageUrl] = useState('');
  const [compressing, setCompressing] = useState(false);
  const [posting, setPosting] = useState(false);

  // Comments drawer per roast
  const [openCommentsId, setOpenCommentsId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, RoastComment[]>>({});
  const [commentText, setCommentText] = useState('');
  const [loadingComments, setLoadingComments] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageSelect = async (file: File | undefined) => {
    if (!file) return;
    setCompressing(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 640, 130000);
      setImageUrl(dataUrl);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'ছবি আপলোড করা যায়নি।', 'error');
    } finally {
      setCompressing(false);
    }
  };

  const handlePostRoast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      void signInWithGoogle();
      return;
    }
    const clean = caption.trim().slice(0, LIMITS.ROAST_CAPTION_MAX);
    if (!clean) {
      onToast('একটা মজার ক্যাপশন বা রোস্ট লিখুন!', 'error');
      return;
    }
    setPosting(true);
    try {
      await addDoc(collection(db, 'roasts'), {
        authorId: user.uid,
        authorName: (user.displayName || 'Campus Roaster').slice(0, LIMITS.NICKNAME_MAX),
        department,
        caption: clean,
        imageUrl,
        likesCount: 0,
        laughCount: 0,
        commentsCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setCaption('');
      setImageUrl('');
      setShowComposer(false);
      onRefresh();
      onToast('রোস্ট ওয়ালে আপনার পোস্ট যুক্ত হয়েছে!', 'success');
    } catch (error) {
      onToast('পোস্ট করতে সমস্যা হয়েছে।', 'error');
      try {
        handleFirestoreError(error, OperationType.CREATE, 'roasts');
      } catch {
        // Logged
      }
    } finally {
      setPosting(false);
    }
  };

  const handleDeleteRoast = async (roastId: string) => {
    try {
      await deleteDoc(doc(db, 'roasts', roastId));
      onRefresh();
      onToast('রোস্ট মুছে ফেলা হয়েছে।', 'info');
    } catch {
      onToast('মুছে ফেলতে অনুমতি নেই।', 'error');
    }
  };

  const toggleComments = async (roast: RoastItem) => {
    if (openCommentsId === roast.id) {
      setOpenCommentsId(null);
      return;
    }
    setOpenCommentsId(roast.id);
    if (roast.isDemo) return;
    setLoadingComments(true);
    try {
      const q = query(
        collection(db, 'roasts', roast.id, 'comments'),
        where('createdAt', '>', new Date(0)),
        limit(30)
      );
      const snap = await getDocs(q);
      const loaded = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RoastComment, 'id'>) }))
        .sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
      setCommentsMap((prev) => ({ ...prev, [roast.id]: loaded }));
    } catch {
      // Safe fallback
    } finally {
      setLoadingComments(false);
    }
  };

  const handleAddComment = async (roast: RoastItem) => {
    if (roast.isDemo) {
      onToast('এটি নমুনা পোস্ট। নিজের রোস্ট পোস্ট করে কমেন্ট করুন!', 'info');
      return;
    }
    if (!user) {
      void signInWithGoogle();
      return;
    }
    const clean = commentText.trim().slice(0, LIMITS.COMMENT_MAX);
    if (!clean) return;
    setSubmittingComment(true);
    try {
      await addDoc(collection(db, 'roasts', roast.id, 'comments'), {
        authorId: user.uid,
        authorName: (user.displayName || 'Student').slice(0, LIMITS.NICKNAME_MAX),
        text: clean,
        createdAt: serverTimestamp(),
      });
      await updateDoc(doc(db, 'roasts', roast.id), {
        commentsCount: increment(1),
        updatedAt: serverTimestamp(),
      });
      setCommentText('');
      // Refresh comments & roast counts
      const q = query(
        collection(db, 'roasts', roast.id, 'comments'),
        where('createdAt', '>', new Date(0)),
        limit(30)
      );
      const snap = await getDocs(q);
      const loaded = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<RoastComment, 'id'>) }))
        .sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
      setCommentsMap((prev) => ({ ...prev, [roast.id]: loaded }));
      onRefresh();
    } catch {
      onToast('কমেন্ট জমা দেওয়া যায়নি।', 'error');
    } finally {
      setSubmittingComment(false);
    }
  };

  return (
    <section
      id="roast-wall"
      className="py-20 sm:py-24 bg-[#F6F5F9] text-[#111827] border-b border-slate-200"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-widest text-[#6D28D9] mb-2">
              Campus Roast Wall
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] [text-wrap:balance]">
              ক্যাম্পাস রোস্ট ও মিম দেয়াল
            </h2>
            <p className="mt-2 text-slate-600 max-w-xl">
              ক্যান্টিনের চা থেকে অ্যাসাইনমেন্টের কান্না—ক্যাম্পাসের সেরা মিম ও রোস্ট এখানে শেয়ার করুন!
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!postingEnabled) {
                onToast('নতুন রোস্ট পোস্ট এখন সাময়িকভাবে বন্ধ রাখা হয়েছে।', 'info');
                return;
              }
              setShowComposer((prev) => !prev);
            }}
            className={`inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              postingEnabled
                ? 'bg-[#6D28D9] text-white hover:bg-[#5B21B6]'
                : 'bg-slate-200 text-slate-600'
            }`}
          >
            <ImagePlus className={`w-4 h-4 ${postingEnabled ? 'text-[#FACC15]' : 'text-slate-500'}`} />
            <span>
              {!postingEnabled
                ? 'পোস্ট সাময়িকভাবে বন্ধ'
                : showComposer
                ? 'ফর্ম বন্ধ করুন'
                : 'নতুন রোস্ট পোস্ট করুন'}
            </span>
          </button>
        </div>

        {/* Inline Roast Composer */}
        {postingEnabled && showComposer && (
          <form
            onSubmit={(e) => void handlePostRoast(e)}
            className="mb-10 rounded-2xl bg-white border border-[#6D28D9]/40 p-6 shadow-sm space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  রোস্ট বা মিমের ক্যাপশন *
                </label>
                <textarea
                  rows={2}
                  maxLength={LIMITS.ROAST_CAPTION_MAX}
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  placeholder="আজকের সেরা ক্যাম্পাস ট্র্যাজেডি কী?"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#111827] text-sm focus:outline-none focus:border-[#6D28D9] resize-none"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-800 mb-1">
                  ডিপার্টমেন্ট
                </label>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as Department)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-[#111827] text-sm focus:outline-none focus:border-[#6D28D9]"
                >
                  {DEPARTMENTS.map((dept) => (
                    <option key={dept} value={dept}>
                      {dept}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => void handleImageSelect(e.target.files?.[0])}
                />
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-sm font-medium text-slate-800 cursor-pointer"
                >
                  <ImagePlus className="w-4 h-4 text-[#6D28D9]" />
                  <span>{compressing ? 'প্রসেস হচ্ছে...' : imageUrl ? 'ছবি পরিবর্তন করুন' : 'মিম ছবি দিন (ঐচ্ছিক)'}</span>
                </button>
                {imageUrl && (
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-10 h-10 rounded-lg object-cover border border-slate-200"
                  />
                )}
              </div>

              <button
                type="submit"
                disabled={posting || compressing}
                className="px-6 py-2.5 rounded-xl bg-[#111827] text-[#FACC15] font-bold text-sm hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
              >
                {posting ? 'পোস্ট হচ্ছে...' : user ? 'ওয়ালে ছাড়ুন' : 'লগইন করে পোস্ট করুন'}
              </button>
            </div>
          </form>
        )}

        {/* Roast Masonry / Grid */}
        {roasts.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center shadow-sm">
            <p className="text-lg font-bold text-[#111827] mb-1.5">
              এখনো কোনো রোস্ট বা মিম পোস্ট করা হয়নি!
            </p>
            <p className="text-sm text-slate-500">
              “নতুন রোস্ট পোস্ট করুন” বাটনে ক্লিক করে প্রথম পোস্টটি দিন।
            </p>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {roasts.map((roast) => {
            const commentsOpen = openCommentsId === roast.id;
            const roastComments = commentsMap[roast.id] || [];
            const canDelete = !roast.isDemo && user?.uid === roast.authorId;

            return (
              <article
                key={roast.id}
                className="rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="px-5 pt-5 pb-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#111827] truncate">
                        {roast.authorName}
                      </p>
                      <p className="text-xs text-slate-500">
                        {roast.department} · {formatDateBn(roast.createdAt)}
                        {roast.isDemo ? ' · নমুনা পোস্ট' : ''}
                      </p>
                    </div>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => void handleDeleteRoast(roast.id)}
                        className="p-2 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        aria-label="Delete Roast"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <p className="px-5 pb-4 text-base text-slate-800 leading-relaxed">
                    {roast.caption}
                  </p>

                  {roast.imageUrl && (
                    <div className="px-5 pb-4">
                      <img
                        src={roast.imageUrl}
                        alt={roast.caption.slice(0, 60)}
                        referrerPolicy="no-referrer"
                        className="w-full h-64 object-cover rounded-xl border border-slate-200"
                      />
                    </div>
                  )}
                </div>

                <div>
                  <div className="px-5 py-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onReact(roast, 'like')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-purple-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                      >
                        <ThumbsUp className="w-3.5 h-3.5 text-[#6D28D9]" />
                        <span className="font-mono-nums">{roast.likesCount}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onReact(roast, 'laugh')}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-pink-100 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                      >
                        <Laugh className="w-3.5 h-3.5 text-pink-600" />
                        <span className="font-mono-nums">{roast.laughCount}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleComments(roast)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-slate-600" />
                        <span className="font-mono-nums">{roast.commentsCount}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onShare(`GDV Roast Wall (${roast.department}): "${roast.caption}"`)
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      <span>শেয়ার</span>
                    </button>
                  </div>

                  {/* Comments Drawer */}
                  {commentsOpen && (
                    <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 space-y-3">
                      {loadingComments ? (
                        <p className="text-xs text-slate-500">কমেন্ট লোড হচ্ছে...</p>
                      ) : roastComments.length === 0 ? (
                        <p className="text-xs text-slate-500">
                          {roast.isDemo
                            ? 'নমুনা পোস্টে কমেন্ট বন্ধ।'
                            : 'প্রথম কমেন্ট করে রোস্ট শুরু করুন!'}
                        </p>
                      ) : (
                        <div className="space-y-2 max-h-44 overflow-y-auto">
                          {roastComments.map((c) => (
                            <div
                              key={c.id}
                              className="text-xs bg-white rounded-lg border border-slate-200 px-3 py-2"
                            >
                              <span className="font-bold text-[#6D28D9]">
                                {c.authorName}:{' '}
                              </span>
                              <span className="text-slate-700">{c.text}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      {!roast.isDemo && (
                        <div className="flex gap-2">
                          <input
                            type="text"
                            maxLength={LIMITS.COMMENT_MAX}
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="মজার কিছু লিখুন..."
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !submittingComment) {
                                e.preventDefault();
                                void handleAddComment(roast);
                              }
                            }}
                            className="flex-1 px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs text-[#111827] focus:outline-none focus:border-[#6D28D9]"
                          />
                          <button
                            type="button"
                            disabled={submittingComment}
                            onClick={() => void handleAddComment(roast)}
                            className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#6D28D9] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                          >
                            <Send className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>
        )}
      </div>
    </section>
  );
}
