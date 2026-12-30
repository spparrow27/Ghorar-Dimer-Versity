import { Award } from 'lucide-react';
import { formatDateBn } from '../lib/constants';
import type { BillboardItem } from '../lib/types';

interface HallOfFameProps {
  billboards: BillboardItem[];
}

export function HallOfFame({ billboards }: HallOfFameProps) {
  return (
    <section
      id="hall-of-fame"
      className="py-20 sm:py-24 bg-[#111827] text-white border-b border-white/10"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-widest text-[#FACC15] mb-2">
              Campus Hall of Fame
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white [text-wrap:balance]">
              ক্যাম্পাসের চিরস্মরণীয় কিংবদন্তিরা
            </h2>
          </div>
          <p className="text-sm text-slate-300 max-w-md">
            নতুন কেউ বিলবোর্ড দখল করলে আগের দখলদারের নাম ও কার্ড এখানে সিরিয়ালি জমা হতে থাকবে।
          </p>
        </div>

        {billboards.length === 0 ? (
          <div className="rounded-2xl bg-[#0B1020] border border-[#6D28D9]/45 p-12 text-center">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-[#6D28D9]/25 border border-white/10 flex items-center justify-center mb-4">
              <Award className="w-7 h-7 text-[#FACC15]" />
            </div>
            <p className="text-lg font-bold text-white mb-1.5">
              এখনো কোনো কিংবদন্তি যুক্ত হয়নি!
            </p>
            <p className="text-sm text-slate-400">
              নতুন কেউ ডিজিটাল ক্যাম্পাস বিলবোর্ড দখল করলে আগের নামটি এখানে সিরিয়ালি দেখা যাবে।
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {billboards.map((item, idx) => (
              <article
                key={item.id}
                className={`rounded-2xl bg-[#0B1020] border border-[#6D28D9]/45 overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-1 ${
                  idx === 0 ? 'lg:col-span-2' : ''
                }`}
              >
                <div>
                  {/* University ID Card Top Strip */}
                  <div className="px-5 py-3 bg-[#6D28D9]/25 border-b border-white/10 flex items-center justify-between text-xs">
                    <span className="font-display font-bold text-[#FACC15] tracking-wider truncate">
                      {item.funnyTitle}
                    </span>
                    <span className="font-mono-nums text-slate-300 shrink-0">
                      GDV-{String(idx + 1).padStart(3, '0')}
                    </span>
                  </div>

                  <div className="p-5 flex items-start gap-4">
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={item.nickname}
                        referrerPolicy="no-referrer"
                        className="w-16 h-16 rounded-xl object-cover border border-[#FACC15]/50 shrink-0"
                      />
                    ) : (
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-[#6D28D9]/40 to-[#F472B6]/20 border border-white/15 flex items-center justify-center shrink-0">
                        <Award className="w-7 h-7 text-[#FACC15]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h3 className="text-lg font-bold text-white leading-snug truncate">
                        {item.nickname}
                      </h3>
                      <p className="text-sm font-semibold text-[#FACC15] mt-1">
                        {item.department}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {formatDateBn(item.approvedAt || item.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5 pt-2 border-t border-white/5 text-sm text-slate-300 leading-relaxed line-clamp-2">
                  “{item.caption}”
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
