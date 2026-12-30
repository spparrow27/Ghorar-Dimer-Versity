import { motion } from 'framer-motion';
import {
  Code2,
  ExternalLink,
  Hash,
  Layers,
  Lightbulb,
  Mail,
  PhoneOff,
  Scissors,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { IDEA_CONTRIBUTOR } from '../lib/constants';
import type { DeveloperConfig, IdeaContributorConfig } from '../lib/types';

interface DeveloperSectionProps {
  developer: DeveloperConfig;
  ideaContributor?: IdeaContributorConfig;
}

export function DeveloperSection({ developer, ideaContributor }: DeveloperSectionProps) {
  const idea = ideaContributor ?? IDEA_CONTRIBUTOR;
  const safeSocialUrl =
    developer.socialUrl && developer.socialUrl.startsWith('https://')
      ? developer.socialUrl
      : '';

  return (
    <section
      id="developer"
      className="relative bg-[#0B1020] py-20 sm:py-24 border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45 }}
          className="text-center mb-12"
        >
          <p className="inline-flex items-center gap-2 text-xs font-display font-bold tracking-widest uppercase text-[#FACC15]">
            <Scissors className="w-3.5 h-3.5" />
            <span>Behind The Chaos · AMT Made</span>
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl font-bold text-white leading-tight">
            {developer.sectionTitle || 'ভুলবশত ডেভেলপার (আসলে এ এম টি-র স্টুডেন্ট!)'}
          </h2>
        </motion.div>

        {/* Main Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="rounded-3xl bg-[#111827] border border-[#6D28D9]/40 p-6 sm:p-10 shadow-2xl grid grid-cols-1 md:grid-cols-[240px_1fr] gap-8 items-start"
        >
          {/* Left: Normal Photo + Name Stamp */}
          <div className="flex flex-col items-center">
            <div className="w-52 h-52 sm:w-56 sm:h-56 rounded-2xl overflow-hidden bg-[#0B1020] border-2 border-[#FACC15]/50 shadow-lg flex items-center justify-center">
              {developer.photoUrl ? (
                <img
                  src={developer.photoUrl}
                  alt={developer.name || 'Developer'}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-slate-500 p-4 text-center">
                  <UserRound className="w-16 h-16 mb-2 text-slate-600" />
                  <span className="text-xs leading-relaxed">
                    নরমাল ছবি এখানে যুক্ত হবে
                  </span>
                </div>
              )}
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#FACC15]/10 border border-[#FACC15]/30 text-[#FACC15] text-xs font-semibold">
              <Code2 className="w-3.5 h-3.5" />
              <span>১০০% এ এম টি মেড</span>
            </div>
          </div>

          {/* Right: Info, Funny Bio & Contacts */}
          <div className="space-y-5 text-left">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">
                {developer.name}
              </h3>
              <p className="text-sm sm:text-base font-medium text-[#FACC15] mt-1">
                {developer.department}
              </p>
            </div>

            {/* Section & ID Strip */}
            <div className="flex flex-wrap gap-3">
              {developer.section && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200">
                  <Layers className="w-4 h-4 text-[#FACC15]" />
                  <span>
                    সেশন: <strong className="text-white">{developer.section}</strong>
                  </span>
                </div>
              )}
              {developer.studentId && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200">
                  <Hash className="w-4 h-4 text-[#FACC15]" />
                  <span className="font-mono-nums">
                    আইডি: <strong className="text-white">{developer.studentId}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Short Funny Description */}
            <div className="rounded-2xl bg-[#0B1020] border border-white/10 p-4 sm:p-5">
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
                {developer.description}
              </p>
            </div>

            {/* Contact Rows */}
            <div className="space-y-3 pt-1">
              {/* Phone Funny Note (No Real Number) */}
              <div className="flex items-start gap-3 text-sm text-slate-300">
                <span className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center shrink-0 mt-0.5">
                  <PhoneOff className="w-4 h-4 text-rose-300" />
                </span>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                    ফোন নাম্বার
                  </p>
                  <p className="text-slate-100 leading-snug mt-0.5">
                    {developer.phoneNote}
                  </p>
                </div>
              </div>

              {/* Gmail */}
              {developer.email && (
                <div className="flex items-start gap-3 text-sm text-slate-300">
                  <span className="w-9 h-9 rounded-xl bg-[#6D28D9]/25 border border-[#6D28D9]/40 flex items-center justify-center shrink-0 mt-0.5">
                    <Mail className="w-4 h-4 text-[#FACC15]" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      জিমেইল
                    </p>
                    <a
                      href={`mailto:${developer.email}`}
                      className="text-white hover:text-[#FACC15] transition-colors font-mono-nums break-all"
                    >
                      {developer.email}
                    </a>
                  </div>
                </div>
              )}

              {/* Social / Extra Link */}
              {safeSocialUrl && (
                <div className="pt-2">
                  <a
                    href={safeSocialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FACC15] text-[#111827] text-sm font-bold hover:bg-yellow-300 transition-colors"
                  >
                    <span>{developer.socialLabel || 'যোগাযোগ লিংক'}</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Idea Contributor Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5, delay: 0.08 }}
          className="mt-8 rounded-3xl bg-[#111827] border border-[#FACC15]/35 p-6 sm:p-8 shadow-2xl grid grid-cols-1 md:grid-cols-[200px_1fr] gap-7 items-center"
        >
          {/* Left: Portrait */}
          <div className="flex flex-col items-center">
            <div className="w-44 h-44 sm:w-48 sm:h-48 rounded-2xl overflow-hidden bg-white border-2 border-[#FACC15]/60 shadow-lg flex items-center justify-center">
              {idea.photoUrl ? (
                <img
                  src={idea.photoUrl}
                  alt={idea.name}
                  className="w-full h-full object-cover object-top"
                />
              ) : (
                <UserRound className="w-16 h-16 text-slate-400" />
              )}
            </div>

            <div className="mt-3.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#6D28D9]/25 border border-[#FACC15]/35 text-[#FACC15] text-xs font-semibold text-center">
              <Lightbulb className="w-3.5 h-3.5 shrink-0" />
              <span>আইডিয়া দাতা</span>
            </div>
          </div>

          {/* Right: Info & Funny Note */}
          <div className="space-y-4 text-left">
            <div>
              <p className="inline-flex items-center gap-1.5 text-xs font-display font-bold tracking-wider uppercase text-[#F472B6] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{idea.badge}</span>
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">
                {idea.name}
              </h3>
              <p className="text-sm sm:text-base font-medium text-[#FACC15] mt-1">
                Dept: {idea.department}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              {idea.studentId && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-sm text-slate-200">
                  <Hash className="w-4 h-4 text-[#FACC15]" />
                  <span className="font-mono-nums">
                    ID: <strong className="text-white">{idea.studentId}</strong>
                  </span>
                </div>
              )}
              {idea.roleTag && (
                <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#6D28D9]/20 border border-[#6D28D9]/40 text-sm text-purple-100">
                  <Lightbulb className="w-4 h-4 text-[#FACC15]" />
                  <span>{idea.roleTag}</span>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-[#0B1020] border border-white/10 p-4 sm:p-5">
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed whitespace-pre-line">
                {idea.description}
              </p>
            </div>

            {idea.funnyNote && (
              <p className="text-xs sm:text-sm font-medium text-[#FACC15]/95">
                {idea.funnyNote}
              </p>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
