import { Trophy, Target, Clock, Award } from 'lucide-react';
import { LeaderboardEntry, UserProfile } from '../types';
import { PRIZE_STRUCTURE, TOTAL_PRIZE_POOL_BN, formatTimePreciseBn, toBnDigits } from '../data/defaults';

interface LeaderboardSectionProps {
  entries: LeaderboardEntry[];
  loading: boolean;
  profile: UserProfile | null;
  onStartGame: () => void;
}

export function LeaderboardSection({ entries, loading, profile, onStartGame }: LeaderboardSectionProps) {
  const top10 = entries.slice(0, 10);
  const tenthEntry = top10.length >= 10 ? top10[9] : null;
  const userBest = profile?.bestScore ?? 0;

  let ghostTargetMessage: string | null = null;
  if (profile) {
    const userRankIdx = entries.findIndex((e) => e.userId === profile.uid);
    if (userRankIdx >= 0 && userRankIdx < 10) {
      ghostTargetMessage = `অভিনন্দন! আপনি বর্তমানে শীর্ষ ১০-এ (${toBnDigits(userRankIdx + 1)}ম স্থানে) আছেন — স্কোর ${toBnDigits(entries[userRankIdx].bestScore)}।`;
    } else if (tenthEntry) {
      const gap = Math.max(1, tenthEntry.bestScore - userBest + 10);
      ghostTargetMessage = `টপ ১০-এ ঢুকতে আর ${toBnDigits(gap)} পয়েন্ট প্রয়োজন!`;
    } else {
      ghostTargetMessage = 'এখনই খেলে টপ ১০ লিডারবোর্ডে আপনার নাম শীর্ষে তুলুন!';
    }
  }

  return (
    <section id="leaderboard" className="max-w-6xl mx-auto px-5 md:px-8 py-16 md:py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <p className="text-sm text-amber-400 font-medium mb-1">লাইভ প্রতিযোগিতা ও পুরস্কার কাঠামো</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            শীর্ষ ১০ লিডারবোর্ড
          </h2>
        </div>
        <div className="text-sm text-slate-300 tabular-nums">
          মোট পুরস্কার পুল:{' '}
          <span className="text-amber-400 font-bold font-mono text-base">{TOTAL_PRIZE_POOL_BN}</span>
          <span className="text-slate-500 mx-2" aria-hidden="true">·</span>
          <span>টাই-ব্রেকার: দ্রুততম সময়</span>
        </div>
      </div>

      {/* Ghost Target Banner for logged-in users */}
      {ghostTargetMessage && (
        <div className="mb-8 glass-panel-amber rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5 text-amber-300" />
            </div>
            <p className="text-sm sm:text-base font-medium text-amber-100">{ghostTargetMessage}</p>
          </div>
          <button
            type="button"
            onClick={onStartGame}
            className="text-sm font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
          >
            এখনই স্কোর বাড়ান
          </button>
        </div>
      )}

      {/* Two-column balanced layout: Live Rankings + Prize Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Live Rankings Table */}
        <div className="lg:col-span-8 glass-panel rounded-2xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center justify-between">
            <div className="flex items-center gap-2.5 text-white font-semibold">
              <Trophy className="w-5 h-5 text-amber-400" />
              <span>বর্তমান র‍্যাংকিং</span>
            </div>
            <span className="text-xs text-slate-400 tabular-nums">
              {toBnDigits(top10.length)} / ১০ স্থান
            </span>
          </div>

          {loading ? (
            <div className="p-8 space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 rounded-xl bg-slate-800/40 animate-pulse" />
              ))}
            </div>
          ) : top10.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10 min-h-[280px]">
              <Trophy className="w-12 h-12 text-slate-700 mb-3" />
              <p className="text-base font-semibold text-slate-200 mb-1">এখনো কোনো স্কোর জমা হয়নি</p>
              <p className="text-sm text-slate-400 mb-5 max-w-sm">
                প্রথম খেলোয়াড় হিসেবে অংশগ্রহণ করে শীর্ষস্থান দখল করুন এবং জিতে নিন ৳১,০০০ পর্যন্ত পুরস্কার!
              </p>
              <button
                type="button"
                onClick={onStartGame}
                className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                প্রথম ম্যাচ খেলুন
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-800/80 text-xs text-slate-400">
                    <th className="py-3 px-4 font-medium w-16">ক্রম</th>
                    <th className="py-3 px-4 font-medium">প্রতিযোগী</th>
                    <th className="py-3 px-4 font-medium text-right">স্কোর</th>
                    <th className="py-3 px-4 font-medium text-right hidden sm:table-cell">সময়</th>
                    <th className="py-3 px-4 font-medium text-right">পুরস্কার</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 text-sm">
                  {top10.map((entry, idx) => {
                    const prize = PRIZE_STRUCTURE[idx];
                    const isMe = profile?.uid === entry.userId;
                    return (
                      <tr
                        key={entry.userId}
                        className={`transition-colors ${
                          isMe ? 'bg-cyan-500/10' : 'hover:bg-slate-800/35'
                        }`}
                      >
                        <td className="py-3.5 px-4 font-mono tabular-nums font-bold">
                          <span
                            className={
                              idx === 0
                                ? 'text-amber-300'
                                : idx === 1
                                ? 'text-slate-200'
                                : idx === 2
                                ? 'text-amber-500/90'
                                : 'text-slate-400'
                            }
                          >
                            {toBnDigits(idx + 1)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-white">
                            {entry.displayName}
                            {isMe && <span className="ml-2 text-xs text-cyan-300 font-normal">(আপনি)</span>}
                          </div>
                          {entry.institution && (
                            <div className="text-xs text-slate-400 truncate max-w-[220px]">
                              {entry.institution}
                            </div>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-amber-300">
                          {toBnDigits(entry.bestScore)}
                        </td>
                        <td className="py-3.5 px-4 text-right hidden sm:table-cell text-slate-300 font-mono tabular-nums text-xs">
                          <span className="inline-flex items-center gap-1 justify-end">
                            <Clock className="w-3.5 h-3.5 text-slate-500" />
                            {formatTimePreciseBn(entry.bestTimeMs)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-emerald-300">
                          {prize?.amountBn}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Exact Prize Structure Card */}
        <div className="lg:col-span-4 glass-panel rounded-2xl overflow-hidden flex flex-col">
          <div className="px-5 py-4 border-b border-slate-800/80 flex items-center gap-2.5 text-white font-semibold">
            <Award className="w-5 h-5 text-cyan-400" />
            <span>পুরস্কার কাঠামো (১ম – ১০ম)</span>
          </div>
          <div className="divide-y divide-slate-800/60 flex-1">
            {PRIZE_STRUCTURE.map((tier) => (
              <div
                key={tier.rank}
                className="flex items-center justify-between px-5 py-2.5 text-sm"
              >
                <span className={tier.rank <= 3 ? 'text-white font-semibold' : 'text-slate-300'}>
                  {tier.label}
                </span>
                <span
                  className={`font-mono tabular-nums font-bold ${
                    tier.rank === 1
                      ? 'text-amber-300 text-base'
                      : tier.rank <= 3
                      ? 'text-cyan-300'
                      : 'text-slate-200'
                  }`}
                >
                  {tier.amountBn}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
