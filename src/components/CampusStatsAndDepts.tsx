import { FUNNY_DEPARTMENTS } from '../lib/constants';
import type { Department } from '../lib/types';

interface CampusStatsAndDeptsProps {
  billboardsCount: number;
  roastsCount: number;
  confessionsCount: number;
  totalVotesCount: number;
  onSelectDepartment: (dept: Department) => void;
}

export function CampusStatsAndDepts({
  billboardsCount,
  roastsCount,
  confessionsCount,
  totalVotesCount,
  onSelectDepartment,
}: CampusStatsAndDeptsProps) {
  const stats = [
    { label: 'অনুমোদিত বিলবোর্ড', value: billboardsCount, unit: 'টি' },
    { label: 'ক্যাম্পাস রোস্ট ও মিম', value: roastsCount, unit: 'টি' },
    { label: 'প্রকাশিত কনফেশন', value: confessionsCount, unit: 'টি' },
    { label: 'মোট ডিপার্টমেন্ট ভোট', value: totalVotesCount, unit: 'টি' },
  ];

  return (
    <section className="bg-[#F6F5F9] text-[#111827] py-16 sm:py-20 border-b border-slate-200 paper-grid-bg">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        {/* Live Campus Statistics Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-16">
          {stats.map((item) => (
            <div
              key={item.label}
              className="rounded-xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm"
            >
              <p className="text-xs sm:text-sm font-medium text-slate-600 mb-2">
                {item.label}
              </p>
              <div className="flex items-baseline gap-1.5">
                <span className="font-mono-nums text-3xl sm:text-4xl font-bold text-[#6D28D9]">
                  {item.value.toLocaleString('en-US')}
                </span>
                <span className="text-sm font-semibold text-slate-500">
                  {item.unit}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Funny Departments */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-widest text-[#6D28D9] mb-2">
              Faculties of Fun
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-[#111827] [text-wrap:balance]">
              আমাদের গৌরবময় ডিপার্টমেন্টসমূহ
            </h2>
          </div>
          <p className="text-sm text-slate-600 max-w-md">
            কোনোটাতেই সিলেবাস শেষ হয় না, কিন্তু চা খাওয়া ও আড্ডায় প্রতিটি ডিপার্টমেন্ট ১০০ তে ১০০!
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FUNNY_DEPARTMENTS.map((dept, index) => (
            <button
              key={dept.code}
              type="button"
              onClick={() => onSelectDepartment(dept.code)}
              className="text-left group rounded-xl bg-white border border-slate-200 hover:border-[#6D28D9] p-6 transition-all shadow-sm hover:shadow-md cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500 mb-3">
                <span className="font-mono-nums font-semibold text-[#6D28D9]">
                  {String(index + 1).padStart(2, '0')} · {dept.code}
                </span>
                <span>উপস্থিতি: {dept.attendance}</span>
              </div>
              <h3 className="text-lg font-bold text-[#111827] group-hover:text-[#6D28D9] transition-colors">
                {dept.bnName}
              </h3>
              <p className="mt-2 text-sm text-slate-700 leading-relaxed">
                {dept.tagline}
              </p>
              <p className="mt-3 text-xs text-slate-500 pt-3 border-t border-slate-100">
                বিশেষত্ব: {dept.specialty}
              </p>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
