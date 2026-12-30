import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  LogIn,
  LogOut,
  Mail,
  Save,
  Sparkles,
  UserPlus,
  X,
} from 'lucide-react';
import { DEPARTMENTS } from '../lib/constants';
import { isSyntheticEmail, useAuth } from '../contexts/AuthContext';
import type { Department } from '../lib/types';

const FUNNY_TITLES = [
  'Backbench Legend',
  'Canteen VIP',
  'Professional Fankibaz',
  'Last Night Hero',
  'Proxy Specialist',
  'Official Single',
];

const ADMISSION_PERKS = [
  'ভর্তি ফি: ০ টাকা (চায়ের দামও লাগবে না!)',
  'Attendance: মন চাইলে আসবেন, না চাইলে ঘুমাবেন',
  'CGPA গ্যারান্টি: কেউ জিজ্ঞেস করবে না',
  'একবার লগইন করলে পরবর্তীতে আর লগইন লাগবে না!',
];

type AuthTab = 'register' | 'login' | 'reset';

interface AdmissionModalProps {
  open: boolean;
  onClose: () => void;
  onToast: (text: string, tone?: 'success' | 'info' | 'error') => void;
}

export function AdmissionModal({ open, onClose, onToast }: AdmissionModalProps) {
  const {
    user,
    studentProfile,
    signingIn,
    authError,
    clearAuthError,
    signInWithGoogle,
    registerWithUsername,
    signInWithUsername,
    sendPasswordReset,
    updateStudentProfile,
    logout,
  } = useAuth();

  const [authTab, setAuthTab] = useState<AuthTab>('register');
  const [realName, setRealName] = useState('');
  const [nickname, setNickname] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [phone, setPhone] = useState('');
  const [selectedDept, setSelectedDept] = useState<Department>('AMT');
  const [selectedTitle, setSelectedTitle] = useState<string>(FUNNY_TITLES[0]);
  const [admitted, setAdmitted] = useState(false);
  const [isUpdateMode, setIsUpdateMode] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  useEffect(() => {
    if (open) {
      setAdmitted(false);
      setIsUpdateMode(Boolean(user));
      setPassword('');
      setResetMessage('');
      clearAuthError();
      if (user) {
        setRealName(studentProfile.displayName || user.displayName || '');
        setNickname(studentProfile.nickname || '');
        setPhone(studentProfile.phone || '');
        setEmail(user.email && !isSyntheticEmail(user.email) ? user.email : '');
        setSelectedDept(
          DEPARTMENTS.includes(studentProfile.department) ? studentProfile.department : 'AMT'
        );
        setSelectedTitle(studentProfile.campusTitle || FUNNY_TITLES[0]);
      } else {
        setRealName('');
        setNickname('');
        setEmail('');
        setPhone('');
        setSelectedDept('AMT');
        setSelectedTitle(FUNNY_TITLES[0]);
      }
    }
  }, [open, user, studentProfile, clearAuthError]);

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await registerWithUsername({
      realName,
      funnyName: nickname,
      username,
      email,
      password,
      phone,
      department: selectedDept,
      campusTitle: selectedTitle,
    });
    if (created) {
      setIsUpdateMode(false);
      setAdmitted(true);
      setPassword('');
      onToast(
        `অভিনন্দন ${nickname.trim() || realName.trim()}! আপনার ভর্তি সম্পন্ন হয়েছে!`,
        'success'
      );
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const signed = await signInWithUsername(username, password);
    if (signed) {
      setPassword('');
      onToast('স্বাগতম! আপনি সফলভাবে লগইন করেছেন।', 'success');
      onClose();
    }
  };

  const handleResetSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setResetMessage('');
    const result = await sendPasswordReset(email);
    if (result.ok) {
      setResetMessage(result.message);
      onToast('আপনার Gmail-এ পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে!', 'success');
    }
  };

  const handleGoogleAdmission = async () => {
    const typedRealName = realName.trim();
    const typedNickname = nickname.trim();
    const typedPhone = phone.trim();
    const activeUser = await signInWithGoogle();
    if (activeUser) {
      if (typedRealName || typedNickname || typedPhone) {
        await updateStudentProfile(
          {
            realName: typedRealName || activeUser.displayName || 'Campus Student',
            funnyName: typedNickname,
            phone: typedPhone,
            department: selectedDept,
            campusTitle: selectedTitle,
          },
          activeUser
        );
      }
      setIsUpdateMode(false);
      setAdmitted(true);
      onToast(
        `অভিনন্দন ${typedNickname || activeUser.displayName?.split(' ')[0] || 'ছাত্র'}! ভর্তি সম্পন্ন হয়েছে!`,
        'success'
      );
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updateStudentProfile({
      realName,
      funnyName: nickname,
      phone,
      department: selectedDept,
      campusTitle: selectedTitle,
    });
    if (ok) {
      setIsUpdateMode(true);
      setAdmitted(true);
      onToast('আপনার নাম ও প্রোফাইল তথ্য আপডেট হয়েছে!', 'success');
    }
  };

  if (!open) return null;

  const idCardName =
    nickname.trim() ||
    realName.trim() ||
    studentProfile.nickname ||
    studentProfile.displayName ||
    user?.displayName ||
    'স্বীকৃত ফাঁকিবাজ';

  const idCardRealSub =
    nickname.trim() && (realName.trim() || user?.displayName)
      ? realName.trim() || user?.displayName || ''
      : '';

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6 bg-[#0B1020]/80 backdrop-blur-sm overflow-y-auto"
        role="dialog"
        aria-modal="true"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 14 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.22 }}
          className="relative w-full max-w-lg rounded-2xl bg-[#111827] border border-[#FACC15]/50 shadow-2xl overflow-hidden my-auto"
        >
          {/* Header Banner */}
          <div className="px-6 py-5 bg-gradient-to-r from-[#6D28D9] to-[#4C1D95] border-b border-white/10 flex items-start justify-between gap-4">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-[#FACC15] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                {user
                  ? 'GDV Student Profile · Edit Anytime'
                  : 'Ghorar Dimer Varsity · Free Admission'}
              </p>
              <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                {admitted
                  ? isUpdateMode
                    ? 'প্রোফাইল আপডেট হয়েছে!'
                    : 'আপনার ভর্তি সম্পন্ন হয়েছে!'
                  : user
                  ? 'আমার প্রোফাইল ও নাম পরিবর্তন'
                  : authTab === 'reset'
                  ? 'Gmail দিয়ে পাসওয়ার্ড রিসেট'
                  : authTab === 'login'
                  ? 'ক্যাম্পাসে লগইন করুন!'
                  : 'ঘোড়ার ডিমের ভার্সিটিতে ভর্তি হন!'}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-lg text-white/80 hover:bg-white/10 hover:text-white transition-colors cursor-pointer shrink-0"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 max-h-[80vh] overflow-y-auto">
            {admitted ? (
              <div className="text-center py-4 space-y-4">
                <div className="mx-auto w-16 h-16 rounded-2xl bg-[#FACC15]/20 border border-[#FACC15] flex items-center justify-center">
                  <CheckCircle2 className="w-9 h-9 text-[#FACC15]" />
                </div>

                {/* Funny Digital Student ID Card */}
                <div className="mx-auto max-w-sm rounded-xl bg-[#0B1020] border border-[#6D28D9] overflow-hidden text-left shadow-lg">
                  <div className="px-4 py-2 bg-[#6D28D9] text-xs font-bold text-white flex justify-between">
                    <span>GDV OFFICIAL ID CARD</span>
                    <span className="font-mono-nums">{selectedDept}</span>
                  </div>
                  <div className="p-4 flex items-center gap-3.5">
                    {user?.photoURL ? (
                      <img
                        src={user.photoURL}
                        alt={idCardName}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover border-2 border-[#FACC15] shrink-0"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-xl bg-[#6D28D9]/30 border-2 border-[#FACC15] flex items-center justify-center shrink-0">
                        <GraduationCap className="w-7 h-7 text-[#FACC15]" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-base font-bold text-white truncate">{idCardName}</p>
                      {idCardRealSub && (
                        <p className="text-[11px] text-slate-300 truncate">
                          আসল নাম: {idCardRealSub}
                        </p>
                      )}
                      <p className="text-xs font-semibold text-[#F472B6] truncate">
                        {selectedTitle}
                      </p>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        {studentProfile.username
                          ? `@${studentProfile.username} · লগইন স্থায়ী`
                          : 'মেয়াদ: আজীবন (লগইন সেভ থাকবে)'}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-slate-300 leading-relaxed">
                  পরবর্তীতে সাইটে ঢুকলে আর লগইন লাগবে না। যেকোনো সময় প্রোফাইল থেকে নাম বা ফানি নাম পরিবর্তন করতে পারবেন!
                  {user?.email && !isSyntheticEmail(user.email) && (
                    <span className="block text-xs text-amber-300 mt-1.5">
                      লগইন বা পাসওয়ার্ড রিসেটের জন্য আপনার Gmail: {user.email}
                    </span>
                  )}
                </p>

                <button
                  type="button"
                  onClick={onClose}
                  className="mt-2 px-7 py-3 rounded-xl bg-[#FACC15] text-[#111827] font-bold hover:bg-yellow-300 transition-colors cursor-pointer"
                >
                  ক্যাম্পাসে প্রবেশ করুন!
                </button>
              </div>
            ) : user ? (
              /* LOGGED-IN PROFILE & NAME CHANGE MODE */
              <form onSubmit={(e) => void handleProfileUpdate(e)} className="space-y-4">
                <div className="rounded-xl bg-[#0B1020] border border-[#6D28D9]/60 p-4 flex items-center gap-3.5">
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={idCardName}
                      referrerPolicy="no-referrer"
                      className="w-12 h-12 rounded-xl object-cover border-2 border-[#FACC15] shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#6D28D9]/30 border-2 border-[#FACC15] flex items-center justify-center shrink-0">
                      <GraduationCap className="w-6 h-6 text-[#FACC15]" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">{idCardName}</p>
                    <p className="text-xs text-slate-400 truncate">
                      {studentProfile.username
                        ? `ইউজারনেম: @${studentProfile.username}`
                        : user.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void logout();
                      onToast('সফলভাবে লগআউট হয়েছে।', 'info');
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 text-xs font-semibold cursor-pointer shrink-0"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>লগআউট</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      আসল নাম (Real Name) *
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={realName}
                      onChange={(e) => setRealName(e.target.value)}
                      placeholder="আপনার আসল নাম"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      ফানি নাম / নিকনেম (ঐচ্ছিক)
                    </label>
                    <input
                      type="text"
                      maxLength={50}
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="যেমন: লাস্ট বেঞ্চ বস"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      পছন্দের ডিপার্টমেন্ট
                    </label>
                    <select
                      value={selectedDept}
                      onChange={(e) => setSelectedDept(e.target.value as Department)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FACC15]"
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>
                          {dept}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-200 mb-1">
                      ফোন নাম্বার (ঐচ্ছিক)
                    </label>
                    <input
                      type="tel"
                      maxLength={24}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="না দিলেও চলবে"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                    ক্যাম্পাসে আপনার আসল পরিচয়
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {FUNNY_TITLES.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setSelectedTitle(t)}
                        className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer truncate ${
                          selectedTitle === t
                            ? 'bg-[#6D28D9] border-[#FACC15] text-white'
                            : 'bg-[#0B1020] border-white/15 text-slate-300 hover:bg-white/5'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                {authError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 flex items-start gap-2.5 leading-relaxed"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                    <span className="flex-1">{authError}</span>
                  </div>
                )}

                {resetMessage && (
                  <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 flex items-start gap-2.5 leading-relaxed">
                    <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                    <span className="flex-1">{resetMessage}</span>
                  </div>
                )}

                <div className="pt-2 flex flex-col sm:flex-row gap-3">
                  <button
                    type="submit"
                    disabled={signingIn}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#FACC15] text-[#111827] font-bold text-sm hover:bg-yellow-300 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <Save className="w-4 h-4" />
                    <span>{signingIn ? 'সেভ হচ্ছে...' : 'নাম ও তথ্য সেভ করুন'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 cursor-pointer whitespace-nowrap"
                  >
                    বন্ধ করুন
                  </button>
                </div>

                {user.email && !isSyntheticEmail(user.email) && (
                  <div className="pt-1 text-center">
                    <button
                      type="button"
                      disabled={signingIn}
                      onClick={() => {
                        void sendPasswordReset(user.email || '').then((res) => {
                          if (res.ok) {
                            setResetMessage(res.message);
                            onToast('আপনার Gmail-এ পাসওয়ার্ড রিসেট লিংক পাঠানো হয়েছে!', 'success');
                          }
                        });
                      }}
                      className="inline-flex items-center gap-1.5 text-xs text-sky-300 hover:text-sky-200 underline underline-offset-4 cursor-pointer disabled:opacity-60"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>পাসওয়ার্ড পরিবর্তন / রিসেট লিংক Gmail-এ পাঠান</span>
                    </button>
                  </div>
                )}
              </form>
            ) : (
              /* LOGGED-OUT: REGISTER OR LOGIN */
              <div className="space-y-4">
                {/* Tab Switcher */}
                <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0B1020] border border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('register');
                      setResetMessage('');
                      clearAuthError();
                    }}
                    className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                      authTab === 'register'
                        ? 'bg-[#6D28D9] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>নতুন ভর্তি</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login');
                      setResetMessage('');
                      clearAuthError();
                    }}
                    className={`py-2 px-3 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer inline-flex items-center justify-center gap-1.5 ${
                      authTab === 'login' || authTab === 'reset'
                        ? 'bg-[#6D28D9] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>লগইন করুন</span>
                  </button>
                </div>

                {authTab === 'register' ? (
                  <form onSubmit={(e) => void handleRegisterSubmit(e)} className="space-y-3.5">
                    <ul className="rounded-xl bg-[#0B1020] border border-white/10 p-3 space-y-1 text-xs text-slate-300">
                      {ADMISSION_PERKS.map((perk) => (
                        <li key={perk} className="flex items-start gap-2">
                          <span className="text-[#FACC15] font-bold">•</span>
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          আসল নাম (Real Name) *
                        </label>
                        <input
                          type="text"
                          maxLength={80}
                          value={realName}
                          onChange={(e) => setRealName(e.target.value)}
                          placeholder="যেমন: রাকিব হাসান"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          ফানি নাম / নিকনেম (ঐচ্ছিক)
                        </label>
                        <input
                          type="text"
                          maxLength={50}
                          value={nickname}
                          onChange={(e) => setNickname(e.target.value)}
                          placeholder="যেমন: লাস্ট বেঞ্চ বস"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        Gmail / ইমেইল (পাসওয়ার্ড রিসেটের জন্য) *
                      </label>
                      <input
                        type="email"
                        autoComplete="email"
                        maxLength={200}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="যেমন: yourname@gmail.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                        required
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          ইউজারনেম (ইংরেজিতে) *
                        </label>
                        <input
                          type="text"
                          autoComplete="username"
                          maxLength={40}
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder="যেমন: rakib07"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) *
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            autoComplete="new-password"
                            minLength={6}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••"
                            className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                            aria-label="Toggle password visibility"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          পছন্দের ডিপার্টমেন্ট
                        </label>
                        <select
                          value={selectedDept}
                          onChange={(e) => setSelectedDept(e.target.value as Department)}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white focus:outline-none focus:border-[#FACC15]"
                        >
                          {DEPARTMENTS.map((dept) => (
                            <option key={dept} value={dept}>
                              {dept}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-200 mb-1">
                          ফোন নাম্বার (ঐচ্ছিক — না দিলেও হবে)
                        </label>
                        <input
                          type="tel"
                          maxLength={24}
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="01XXXXXXXXX (না দিলেও চলবে)"
                          className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1.5">
                        ক্যাম্পাসে আপনার আসল পরিচয়
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        {FUNNY_TITLES.map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={() => setSelectedTitle(t)}
                            className={`px-3 py-2 rounded-lg border text-xs font-semibold text-left transition-colors cursor-pointer truncate ${
                              selectedTitle === t
                                ? 'bg-[#6D28D9] border-[#FACC15] text-white'
                                : 'bg-[#0B1020] border-white/15 text-slate-300 hover:bg-white/5'
                            }`}
                          >
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    {authError && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 flex items-start gap-2.5 leading-relaxed"
                      >
                        <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                        <span className="flex-1">{authError}</span>
                        <button
                          type="button"
                          onClick={clearAuthError}
                          className="text-rose-300 hover:text-white cursor-pointer shrink-0"
                          aria-label="Dismiss error"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={signingIn}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#FACC15] text-[#111827] font-bold text-sm hover:bg-yellow-300 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>{signingIn ? 'ভর্তি চলছে...' : 'রেজিস্ট্রেশন ও ভর্তি সম্পন্ন করুন (FREE)'}</span>
                    </button>
                  </form>
                ) : authTab === 'login' ? (
                  <form onSubmit={(e) => void handleLoginSubmit(e)} className="space-y-4">
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      আগে ভর্তি হয়ে থাকলে নিচে আপনার Gmail (অথবা পুরনো ইউজারনেম) ও পাসওয়ার্ড দিয়ে লগইন করুন। একবার লগইন হলে পরবর্তীতে আর লগইন করতে হবে না!
                    </p>

                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        Gmail / ইমেইল অথবা ইউজারনেম
                      </label>
                      <input
                        type="text"
                        autoComplete="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="যেমন: yourname@gmail.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                        required
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label className="block text-xs font-semibold text-slate-200">
                          পাসওয়ার্ড
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            if (username.includes('@')) {
                              setEmail(username.trim());
                            }
                            setResetMessage('');
                            clearAuthError();
                            setAuthTab('reset');
                          }}
                          className="text-[11px] font-semibold text-sky-300 hover:text-sky-200 underline underline-offset-2 cursor-pointer"
                        >
                          পাসওয়ার্ড ভুলে গেছেন?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••"
                          className="w-full pl-3.5 pr-9 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                          aria-label="Toggle password visibility"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    {authError && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 flex items-start gap-2.5 leading-relaxed"
                      >
                        <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                        <span className="flex-1">{authError}</span>
                        <button
                          type="button"
                          onClick={clearAuthError}
                          className="text-rose-300 hover:text-white cursor-pointer shrink-0"
                          aria-label="Dismiss error"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={signingIn}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#FACC15] text-[#111827] font-bold text-sm hover:bg-yellow-300 transition-colors cursor-pointer disabled:opacity-60"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>{signingIn ? 'লগইন হচ্ছে...' : 'লগইন করুন'}</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={(e) => void handleResetSubmit(e)} className="space-y-4">
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      যে Gmail / ইমেইল দিয়ে ভর্তি হয়েছিলেন সেটি লিখুন। আমরা আপনার Gmail ইনবক্সে পাসওয়ার্ড রিসেট করার লিংক পাঠিয়ে দেব!
                    </p>

                    <div>
                      <label className="block text-xs font-semibold text-slate-200 mb-1">
                        নিবন্ধিত Gmail / ইমেইল *
                      </label>
                      <input
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="যেমন: yourname@gmail.com"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B1020] border border-white/15 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-[#FACC15]"
                        required
                      />
                    </div>

                    {resetMessage && (
                      <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-400/40 text-xs text-emerald-200 flex items-start gap-2.5 leading-relaxed">
                        <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
                        <span className="flex-1">{resetMessage}</span>
                      </div>
                    )}

                    {authError && (
                      <div
                        role="alert"
                        className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 flex items-start gap-2.5 leading-relaxed"
                      >
                        <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                        <span className="flex-1">{authError}</span>
                        <button
                          type="button"
                          onClick={clearAuthError}
                          className="text-rose-300 hover:text-white cursor-pointer shrink-0"
                          aria-label="Dismiss error"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-2.5">
                      <button
                        type="submit"
                        disabled={signingIn}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-5 rounded-xl bg-[#FACC15] text-[#111827] font-bold text-sm hover:bg-yellow-300 transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <Mail className="w-4 h-4" />
                        <span>{signingIn ? 'পাঠানো হচ্ছে...' : 'রিসেট লিংক পাঠান'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setResetMessage('');
                          clearAuthError();
                          setAuthTab('login');
                        }}
                        className="px-4 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 cursor-pointer whitespace-nowrap"
                      >
                        লগইনে ফিরুন
                      </button>
                    </div>
                  </form>
                )}

                {/* Google Option Divider */}
                <div className="flex items-center gap-3 pt-1">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-[11px] text-slate-400">অথবা</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <div className="flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => void handleGoogleAdmission()}
                    className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-60"
                  >
                    <LogIn className="w-4 h-4 text-[#FACC15]" />
                    <span>Google দিয়ে সরাসরি ভর্তি / লগইন</span>
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 cursor-pointer whitespace-nowrap"
                  >
                    পরে করবো
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
