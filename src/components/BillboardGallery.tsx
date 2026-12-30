import { useMemo, useState } from 'react';
import { Flame, Laugh, Shuffle, ThumbsUp } from 'lucide-react';
import { formatDateBn, toMillis } from '../lib/constants';
import type { BillboardItem } from '../lib/types';

type SortMode = 'latest' | 'popular' | 'funny' | 'random';

interface BillboardGalleryProps {
  billboards: BillboardItem[];
  deptFilter: string | null;
  onClearDeptFilter: () => void;
  onTakeoverClick: () => void;
}

export function BillboardGallery({
  billboards,
  deptFilter,
  onClearDeptFilter,
  onTakeoverClick,
}: BillboardGalleryProps) {
  const [sort, setSort] = useState<SortMode>('latest');
  const [randomTick, setRandomTick] = useState(0);

  const sorted = useMemo(() => {
    const base = deptFilter
      ? billboards.filter((b) => b.department === deptFilter)
      : [...billboards];

    if (sort === 'latest') {
      return [...base].sort((a, b) => toMillis(b.approvedAt || b.createdAt) - toMillis(a.approvedAt || a.createdAt));
    }
    if (sort === 'popular') {
      return [...base].sort(
        (a, b) =>
          b.likesCount + b.fireCount + b.laughCount - (a.likesCount + a.fireCount + a.laughCount)
      );
    }
    if (sort === 'funny') {
      return [...base].sort((a, b) => b.laughCount - a.laughCount);
    }
    // Random Legends
    return [...base].sort(() => {
      const seed = randomTick + 1;
      return Math.sin(seed * Math.random() * 1000) - 0.5;
    });
  }, [billboards, deptFilter, sort, randomTick]);

  const sortButtons: { key: SortMode; label: string }[] = [
    { key: 'latest', label: 'Latest Legends' },
    { key: 'popular', label: 'Most Popular' },
    { key: 'funny', label: 'Most Funny' },
    { key: 'random', label: 'Random Legends' },
  ];

  return (
    <section
      id="gallery"
      className="py-20 sm:py-24 bg-[#111827] text-white"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-widest text-[#FACC15] mb-2">
              Past & Active Billboard Owners
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white [text-wrap:balance]">
              ক্যাম্পাসের কিংবদন্তিরা
            </h2>
            <p className="mt-2 text-slate-300 max-w-xl">
              যাঁরা সম্পূর্ণ ফ্রি-তে ঘোড়ার ডিমের ভার্সিটির বিলবোর্ড দখল করে ইতিহাসের পাতায় নাম লিখিয়েছেন।
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {deptFilter && (
              <button
                type="button"
                onClick={onClearDeptFilter}
                className="px-3 py-2 rounded-lg bg-[#F472B6]/20 border border-[#F472B6]/50 text-xs font-bold text-pink-200 hover:bg-[#F472B6]/30 cursor-pointer"
              >
                {deptFilter} ফিল্টার মুছুন ×
              </button>
            )}
            <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#0B1020] border border-white/10">
              {sortButtons.map((btn) => (
                <button
                  key={btn.key}
                  type="button"
                  onClick={() => {
                    setSort(btn.key);
                    if (btn.key === 'random') setRandomTick((t) => t + 1);
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    sort === btn.key
                      ? 'bg-[#6D28D9] text-white'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {btn.key === 'random' && <Shuffle className="w-3 h-3" />}
                  <span>{btn.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {sorted.length === 0 ? (
          <div className="rounded-2xl bg-[#0B1020] border border-white/10 p-12 text-center">
            <p className="text-lg font-bold text-white mb-2">
              এই বিভাগে এখনো কোনো বিলবোর্ড কিংবদন্তি নেই!
            </p>
            <button
              type="button"
              onClick={onTakeoverClick}
              className="mt-3 px-6 py-2.5 rounded-xl bg-[#FACC15] text-[#111827] font-bold text-sm cursor-pointer"
            >
              প্রথম হন — FREE!
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sorted.map((item) => (
              <article
                key={item.id}
                className="rounded-2xl bg-[#0B1020] border border-[#6D28D9]/70 overflow-hidden flex flex-col justify-between shadow-lg hover:-translate-y-1 transition-transform duration-200"
              >
                <div>
                  {/* University ID card header bar */}
                  <div className="px-5 py-2.5 bg-[#6D28D9] text-white flex items-center justify-between text-xs font-semibold">
                    <span className="font-display tracking-wide">GDV STUDENT ID</span>
                    <span className="font-mono-nums">{item.department}</span>
                  </div>

                  <div className="p-5">
                    <div className="flex items-center gap-4 mb-4">
                      {item.imageUrl ? (
                        <img
                          src={item.imageUrl}
                          alt={item.nickname}
                          referrerPolicy="no-referrer"
                          className="w-16 h-16 rounded-xl object-cover border-2 border-[#FACC15] shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-xl bg-[#6D28D9]/30 border-2 border-[#FACC15] flex items-center justify-center font-display font-bold text-xl text-[#FACC15] shrink-0">
                          {item.nickname.slice(0, 2)}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#F472B6] truncate">
                          {item.funnyTitle}
                        </p>
                        <h3 className="text-lg font-bold text-white truncate">
                          {item.nickname}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {formatDateBn(item.approvedAt || item.createdAt)}
                        </p>
                      </div>
                    </div>

                    <p className="text-sm text-slate-200 leading-relaxed line-clamp-3">
                      “{item.caption}”
                    </p>
                  </div>
                </div>

                <div className="px-5 py-3 bg-white/[0.03] border-t border-white/10 flex items-center gap-4 text-xs text-slate-300 font-mono-nums">
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="w-3.5 h-3.5 text-[#FACC15]" />
                    {item.likesCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Laugh className="w-3.5 h-3.5 text-[#F472B6]" />
                    {item.laughCount}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Flame className="w-3.5 h-3.5 text-amber-400" />
                    {item.fireCount}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
