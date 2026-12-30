import type { PageRoute } from './Navbar';

interface FooterProps {
  hiddenRoutes?: PageRoute[];
  onNavigate: (route: PageRoute) => void;
}

const FOOTER_LINKS: { route: PageRoute; href: string; label: string }[] = [
  { route: 'home', href: '#/', label: 'হোম' },
  { route: 'billboard', href: '#/billboard', label: 'বিলবোর্ড' },
  { route: 'hall-of-fame', href: '#/hall-of-fame', label: 'হল অফ ফেম' },
  { route: 'roasts', href: '#/roasts', label: 'রোস্ট ওয়াল' },
  { route: 'confessions', href: '#/confessions', label: 'কনফেশন' },
  { route: 'war', href: '#/war', label: 'ডিপার্টমেন্ট ওয়ার' },
  { route: 'developer', href: '#/developer', label: 'ডেভেলপার' },
];

export function Footer({ hiddenRoutes = [], onNavigate }: FooterProps) {
  const visibleLinks = FOOTER_LINKS.filter((item) => !hiddenRoutes.includes(item.route));
  return (
    <footer className="bg-[#0B1020] text-slate-300 border-t border-white/10 py-14">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <p className="text-xl font-bold text-white">ঘোড়ার ডিমের ভার্সিটি</p>
          <p className="font-display text-xs uppercase tracking-widest text-[#FACC15] mt-1">
            Ghorar Dimer Varsity · Officially Unofficial
          </p>
          <p className="text-sm text-slate-400 mt-3 max-w-md leading-relaxed">
            এই ওয়েবসাইটটি সম্পূর্ণ ফ্রি এবং শুধুমাত্র ক্যাম্পাস বিনোদন ও মিম শেয়ারিংয়ের জন্য তৈরি। এখানে কোনো পেমেন্ট, ডোনেশন বা পেইড প্রোমোশন নেই।
          </p>
        </div>

        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-300">
          {visibleLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(item.route);
              }}
              className="hover:text-[#FACC15] transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
        <span>© {new Date().getFullYear()} Ghorar Dimer Varsity. শুধুমাত্র হাসাহাসির উদ্দেশ্যে।</span>
        <span>100% Free Forever · No Tuition · No Attendance Needed</span>
      </div>
    </footer>
  );
}
