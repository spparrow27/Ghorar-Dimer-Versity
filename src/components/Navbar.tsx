import { useEffect, useRef, useState } from 'react';
import { GraduationCap, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

export type PageRoute =
  | 'home'
  | 'billboard'
  | 'hall-of-fame'
  | 'roasts'
  | 'confessions'
  | 'war'
  | 'developer';

interface NavbarProps {
  activeRoute: PageRoute;
  hiddenRoutes?: PageRoute[];
  onNavigate: (route: PageRoute) => void;
  onOpenAdmission: () => void;
}

const NAV_LINKS: { route: PageRoute; href: string; label: string }[] = [
  { route: 'billboard', href: '#/billboard', label: 'বিলবোর্ড' },
  { route: 'hall-of-fame', href: '#/hall-of-fame', label: 'হল অফ ফেম' },
  { route: 'roasts', href: '#/roasts', label: 'রোস্ট' },
  { route: 'confessions', href: '#/confessions', label: 'কনফেশন' },
  { route: 'war', href: '#/war', label: 'ওয়ার' },
  { route: 'developer', href: '#/developer', label: 'ডেভেলপার' },
];

export function Navbar({ activeRoute, hiddenRoutes = [], onNavigate, onOpenAdmission }: NavbarProps) {
  const { user, studentProfile, logout } = useAuth();
  const visibleLinks = NAV_LINKS.filter((item) => !hiddenRoutes.includes(item.route));
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const navDisplayLabel =
    studentProfile.nickname.trim() ||
    studentProfile.displayName.split(' ')[0] ||
    user?.displayName?.split(' ')[0] ||
    'স্টুডেন্ট';
  const menuPrimaryName =
    studentProfile.nickname.trim() ||
    studentProfile.displayName ||
    user?.displayName ||
    'Campus Student';
  const menuSecondary = studentProfile.username
    ? `@${studentProfile.username}`
    : user?.email || '';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const solidHeader = scrolled || activeRoute !== 'home' || mobileOpen;

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-colors duration-200 ${
        solidHeader
          ? 'bg-[#0B1020]/95 backdrop-blur-md border-b border-white/10'
          : 'bg-gradient-to-b from-[#0B1020]/80 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-6">
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            setMobileOpen(false);
            onNavigate('home');
          }}
          className="text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0 hover:text-[#FACC15] transition-colors"
        >
          ঘোড়ার ডিমের ভার্সিটি
        </a>

        <nav className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-slate-200">
          {visibleLinks.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(item.route);
                }}
                className={`relative py-1 transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'text-[#FACC15] font-bold'
                    : 'text-slate-200 hover:text-[#FACC15]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-1 h-0.5 rounded-full bg-[#FACC15]" />
                )}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {!user ? (
            <button
              type="button"
              onClick={onOpenAdmission}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FACC15] text-[#111827] text-sm font-bold hover:bg-yellow-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>ভর্তি হন</span>
            </button>
          ) : (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={menuPrimaryName}
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover"
                  />
                ) : (
                  <UserIcon className="w-4 h-4 text-[#FACC15]" />
                )}
                <span className="max-w-[120px] truncate hidden sm:inline">
                  {navDisplayLabel}
                </span>
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl bg-[#111827] border border-white/15 shadow-2xl overflow-hidden py-1">
                  <div className="px-4 py-2.5 border-b border-white/10">
                    <p className="text-sm font-semibold text-white truncate">
                      {menuPrimaryName}
                    </p>
                    {studentProfile.nickname && studentProfile.displayName && (
                      <p className="text-[11px] text-slate-300 truncate">
                        {studentProfile.displayName}
                      </p>
                    )}
                    <p className="text-xs text-slate-400 truncate mt-0.5">
                      {menuSecondary}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      onOpenAdmission();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-slate-100 hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    নাম ও প্রোফাইল পরিবর্তন করুন
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void logout();
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm text-rose-300 hover:bg-white/10 flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    লগআউট
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden bg-[#0B1020]/98 backdrop-blur-md border-b border-white/10 px-5 py-4 space-y-1">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              setMobileOpen(false);
              onNavigate('home');
            }}
            className={`block py-2.5 px-3 rounded-lg text-base font-medium transition-colors ${
              activeRoute === 'home'
                ? 'bg-[#6D28D9]/30 text-[#FACC15] font-bold'
                : 'text-slate-100 hover:bg-white/5 hover:text-[#FACC15]'
            }`}
          >
            হোম
          </a>
          {visibleLinks.map((item) => {
            const isActive = activeRoute === item.route;
            return (
              <a
                key={item.href}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileOpen(false);
                  onNavigate(item.route);
                }}
                className={`block py-2.5 px-3 rounded-lg text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-[#6D28D9]/30 text-[#FACC15] font-bold'
                    : 'text-slate-100 hover:bg-white/5 hover:text-[#FACC15]'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </div>
      )}
    </header>
  );
}
