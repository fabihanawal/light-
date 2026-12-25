import { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Flame,
  Snowflake,
  Split,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Trophy,
  RotateCcw,
  Home,
  Clock,
  Zap,
  AlertCircle,
  Volume2,
  VolumeX,
  ImageOff,
} from 'lucide-react';
import { GameSummary, Question } from '../types';
import { formatTimeBn, formatTimePreciseBn, toBnDigits } from '../data/defaults';
import { soundFX } from '../services/sound';

interface QuizEngineProps {
  questions: Question[];
  categoryLabel: string;
  entryType: 'free' | 'paid';
  onFinish: (summary: GameSummary) => Promise<boolean>;
  onExit: () => void;
  onPlayAgain: () => void;
}

const TOTAL_SECONDS = 120;
const SUDDEN_DEATH_THRESHOLD = 30;
const FREEZE_DURATION_SEC = 5;

export function QuizEngine({
  questions,
  categoryLabel,
  entryType,
  onFinish,
  onExit,
  onPlayAgain,
}: QuizEngineProps) {
  const [phase, setPhase] = useState<'playing' | 'summary'>('playing');
  const [qIndex, setQIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hiddenOptions, setHiddenOptions] = useState<number[]>([]);
  const [fiftyUsed, setFiftyUsed] = useState(false);
  const [fiftyUsedOnCurrent, setFiftyUsedOnCurrent] = useState(false);
  const [freezeUsed, setFreezeUsed] = useState(false);
  const [freezeRemaining, setFreezeRemaining] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [mediaError, setMediaError] = useState<Record<string, boolean>>({});
  const [lastDelta, setLastDelta] = useState<number | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [savingResult, setSavingResult] = useState(false);
  const [finalSummary, setFinalSummary] = useState<GameSummary | null>(null);

  const startedAtRef = useRef<number>(Date.now());
  const finishedRef = useRef<boolean>(false);

  const currentQuestion = questions[qIndex];
  const isSuddenDeath = timeLeft <= SUDDEN_DEATH_THRESHOLD && timeLeft > 0;
  const multiplier = streak >= 4 ? 3 : streak >= 2 ? 2 : 1;

  const finishGame = async (
    override?: Partial<{
      score: number;
      correctCount: number;
      wrongCount: number;
      maxStreak: number;
    }>
  ) => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const elapsedMs = Math.max(500, Date.now() - startedAtRef.current);
    const summary: GameSummary = {
      score: Math.max(0, override?.score ?? score),
      correctCount: override?.correctCount ?? correctCount,
      wrongCount: override?.wrongCount ?? wrongCount,
      totalQuestions: questions.length,
      maxStreak: override?.maxStreak ?? maxStreak,
      timeTakenMs: Math.min(elapsedMs, TOTAL_SECONDS * 1000 + 30000),
      entryType,
      category: categoryLabel,
    };
    setFinalSummary(summary);
    setPhase('summary');
    if (soundEnabled) soundFX.victory();
    setSavingResult(true);
    try {
      const improved = await onFinish(summary);
      setIsNewBest(improved);
    } finally {
      setSavingResult(false);
    }
  };

  // Main countdown loop
  useEffect(() => {
    if (phase !== 'playing') return;
    const interval = window.setInterval(() => {
      if (freezeRemaining > 0) {
        setFreezeRemaining((prev) => Math.max(0, prev - 1));
        return;
      }
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        if (soundEnabled && prev <= 11) {
          soundFX.tick();
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [phase, freezeRemaining, soundEnabled]);

  useEffect(() => {
    if (phase === 'playing' && timeLeft === 0 && !finishedRef.current) {
      finishGame();
    }
  }, [timeLeft, phase]);

  const handleSelectOption = (optionIdx: number) => {
    if (selectedOption !== null || !currentQuestion || phase !== 'playing') return;
    if (hiddenOptions.includes(optionIdx)) return;

    setSelectedOption(optionIdx);
    const isCorrect = optionIdx === currentQuestion.correctIndex;

    if (isCorrect) {
      const nextStreak = streak + 1;
      const nextMaxStreak = Math.max(maxStreak, nextStreak);
      const nextMult = nextStreak >= 4 ? 3 : nextStreak >= 2 ? 2 : 1;
      const basePts = fiftyUsedOnCurrent ? 80 : 100;
      const suddenMult = isSuddenDeath ? 2 : 1;
      const gained = basePts * nextMult * suddenMult;

      setScore((prev) => prev + gained);
      setStreak(nextStreak);
      setMaxStreak(nextMaxStreak);
      setCorrectCount((prev) => prev + 1);
      setLastDelta(gained);
      if (soundEnabled) soundFX.correct(nextStreak);
    } else {
      const penalty = isSuddenDeath ? -40 : 0;
      setScore((prev) => Math.max(0, prev + penalty));
      setStreak(0);
      setWrongCount((prev) => prev + 1);
      setLastDelta(penalty);
      if (soundEnabled) soundFX.wrong();
    }
  };

  const handleNextQuestion = () => {
    if (qIndex + 1 >= questions.length) {
      finishGame();
      return;
    }
    setQIndex((prev) => prev + 1);
    setSelectedOption(null);
    setHiddenOptions([]);
    setFiftyUsedOnCurrent(false);
    setLastDelta(null);
  };

  const handleUseFiftyFifty = () => {
    if (fiftyUsed || selectedOption !== null || !currentQuestion) return;
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== currentQuestion.correctIndex);
    const shuffled = [...wrongIndices].sort(() => Math.random() - 0.5);
    setHiddenOptions(shuffled.slice(0, 2));
    setFiftyUsed(true);
    setFiftyUsedOnCurrent(true);
    if (soundEnabled) soundFX.lifeline();
  };

  const handleUseFreeze = () => {
    if (freezeUsed || selectedOption !== null) return;
    setFreezeUsed(true);
    setFreezeRemaining(FREEZE_DURATION_SEC);
    if (soundEnabled) soundFX.lifeline();
  };

  const ringProgress = useMemo(() => timeLeft / TOTAL_SECONDS, [timeLeft]);
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ringProgress);

  const ringColor =
    freezeRemaining > 0
      ? '#22D3EE'
      : isSuddenDeath
      ? '#F43F5E'
      : '#F59E0B';

  if (phase === 'summary' && finalSummary) {
    const accuracy =
      finalSummary.correctCount + finalSummary.wrongCount > 0
        ? Math.round(
            (finalSummary.correctCount / (finalSummary.correctCount + finalSummary.wrongCount)) * 100
          )
        : 0;

    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-xl glass-panel-amber rounded-3xl p-7 sm:p-9 text-center shadow-2xl"
        >
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center">
            <Trophy className="w-8 h-8 text-amber-300" />
          </div>
          <p className="text-sm text-cyan-300 font-medium mb-1">
            {isNewBest ? 'নতুন ব্যক্তিগত রেকর্ড!' : 'রাউন্ড সম্পন্ন হয়েছে'}
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-2">
            মোট স্কোর: <span className="font-mono tabular-nums text-amber-300">{toBnDigits(finalSummary.score)}</span>
          </h2>
          <p className="text-sm text-slate-400 mb-7">
            বিভাগ: {finalSummary.category} · {savingResult ? 'লিডারবোর্ডে সংরক্ষণ হচ্ছে...' : 'লিডারবোর্ড হালনাগাদ হয়েছে'}
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            <div className="rounded-xl bg-[#070D1A] border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400 mb-1">সঠিক উত্তর</div>
              <div className="text-lg font-mono tabular-nums font-bold text-emerald-300">
                {toBnDigits(finalSummary.correctCount)}/{toBnDigits(finalSummary.totalQuestions)}
              </div>
            </div>
            <div className="rounded-xl bg-[#070D1A] border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400 mb-1">সঠিকতা</div>
              <div className="text-lg font-mono tabular-nums font-bold text-cyan-300">
                {toBnDigits(accuracy)}%
              </div>
            </div>
            <div className="rounded-xl bg-[#070D1A] border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400 mb-1">সর্বোচ্চ স্ট্রিক</div>
              <div className="text-lg font-mono tabular-nums font-bold text-amber-300">
                {toBnDigits(finalSummary.maxStreak)}
              </div>
            </div>
            <div className="rounded-xl bg-[#070D1A] border border-slate-800 p-3.5">
              <div className="text-xs text-slate-400 mb-1">মোট সময়</div>
              <div className="text-lg font-mono tabular-nums font-bold text-white">
                {formatTimePreciseBn(finalSummary.timeTakenMs)}
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={onPlayAgain}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm sm:text-base transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              আবার খেলুন
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer"
            >
              <Home className="w-4 h-4" />
              হোমপেজ ও লিডারবোর্ড
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!currentQuestion) return null;

  const isVideoGif = currentQuestion.format === 'video' && /\.gif(\?|$)/i.test(currentQuestion.mediaUrl || '');

  return (
    <div className="min-h-screen flex flex-col px-4 sm:px-6 py-6 max-w-4xl mx-auto">
      {/* Top Game HUD */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <button
          type="button"
          onClick={onExit}
          className="text-sm text-slate-400 hover:text-white transition-colors cursor-pointer whitespace-nowrap"
        >
          ← বের হয়ে যান
        </button>

        <div className="flex items-center gap-3 text-sm">
          <span className="text-slate-400 hidden sm:inline">
            প্রশ্ন <span className="text-white font-mono tabular-nums font-bold">{toBnDigits(qIndex + 1)}/{toBnDigits(questions.length)}</span>
          </span>
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            className="p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white cursor-pointer"
            aria-label={soundEnabled ? 'শব্দ বন্ধ করুন' : 'শব্দ চালু করুন'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Score, Multiplier & Countdown Ring Bar */}
      <div
        className={`glass-panel rounded-2xl p-4 sm:px-6 mb-5 flex items-center justify-between gap-4 transition-shadow ${
          multiplier >= 3 ? 'streak-glow-3' : multiplier >= 2 ? 'streak-glow-2' : ''
        }`}
      >
        {/* Countdown Ring Timer */}
        <div className="flex items-center gap-3">
          <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
            <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r={radius} fill="none" stroke="rgba(148,163,184,0.16)" strokeWidth="5" />
              <circle
                cx="32"
                cy="32"
                r={radius}
                fill="none"
                stroke={ringColor}
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700 ease-linear"
              />
            </svg>
            <span
              className={`absolute font-mono tabular-nums text-xs font-bold ${
                freezeRemaining > 0
                  ? 'text-cyan-300'
                  : isSuddenDeath
                  ? 'text-rose-300'
                  : 'text-white'
              }`}
            >
              {formatTimeBn(timeLeft * 1000)}
            </span>
          </div>
          <div className="hidden sm:block">
            <div className="text-xs text-slate-400">বাকি সময়</div>
            <div className="text-sm font-semibold text-white">
              {freezeRemaining > 0
                ? `ফ্রিজ (${toBnDigits(freezeRemaining)} সে.)`
                : isSuddenDeath
                ? 'Sudden Death'
                : categoryLabel}
            </div>
          </div>
        </div>

        {/* Live Score & Streak */}
        <div className="flex items-center gap-5 sm:gap-8">
          <div className="text-center">
            <div className="text-xs text-slate-400">স্ট্রিক</div>
            <div
              className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold text-base sm:text-lg ${
                multiplier >= 3 ? 'text-amber-300' : multiplier >= 2 ? 'text-cyan-300' : 'text-slate-200'
              }`}
            >
              <Flame className="w-4 h-4" />
              {toBnDigits(multiplier)}x
            </div>
          </div>
          <div className="text-right">
            <div className="text-xs text-slate-400">স্কোর</div>
            <div className="font-mono tabular-nums font-bold text-xl sm:text-2xl text-amber-300">
              {toBnDigits(score)}
            </div>
          </div>
        </div>
      </div>

      {/* Sudden Death Warning Banner */}
      <AnimatePresence>
        {isSuddenDeath && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 px-4 py-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 text-rose-400 shrink-0" />
            Sudden Death সক্রিয় (শেষ ৩০ সেকেন্ড): সঠিক উত্তরে ডাবল পয়েন্ট, ভুলে -৪০ পেনাল্টি!
          </motion.div>
        )}
      </AnimatePresence>

      {/* Active Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.25 }}
          className="glass-panel rounded-3xl p-5 sm:p-8 flex-1 flex flex-col justify-between"
        >
          <div>
            {/* Unboxed Question Metadata */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-cyan-300 font-medium">{currentQuestion.category}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {currentQuestion.difficulty === 'easy'
                    ? 'সহজ'
                    : currentQuestion.difficulty === 'hard'
                    ? 'কঠিন'
                    : 'মধ্যম'}
                </span>
                {currentQuestion.format !== 'text' && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="text-amber-300">
                      {currentQuestion.format === 'video' ? 'মোশন ক্লিপ প্রশ্ন' : 'চিত্রভিত্তিক প্রশ্ন'}
                    </span>
                  </>
                )}
              </div>
              <span className="sm:hidden font-mono tabular-nums text-white font-semibold">
                {toBnDigits(qIndex + 1)}/{toBnDigits(questions.length)}
              </span>
            </div>

            {/* Optional Image or Looping Motion Clip */}
            {currentQuestion.format !== 'text' && currentQuestion.mediaUrl && (
              <div className="mb-5 rounded-2xl overflow-hidden bg-[#070D1A] border border-slate-800 max-h-[260px] flex items-center justify-center">
                {mediaError[currentQuestion.id] ? (
                  <div className="py-12 px-6 text-slate-500 flex flex-col items-center gap-2 text-sm">
                    <ImageOff className="w-8 h-8" />
                    <span>মিডিয়া লোড করা যায়নি</span>
                  </div>
                ) : currentQuestion.format === 'video' && !isVideoGif ? (
                  <video
                    src={currentQuestion.mediaUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    onError={() => setMediaError((prev) => ({ ...prev, [currentQuestion.id]: true }))}
                    className="w-full max-h-[260px] object-cover"
                  />
                ) : (
                  <img
                    src={currentQuestion.mediaUrl}
                    alt={currentQuestion.text}
                    referrerPolicy="no-referrer"
                    onError={() => setMediaError((prev) => ({ ...prev, [currentQuestion.id]: true }))}
                    className="w-full max-h-[260px] object-cover"
                  />
                )}
              </div>
            )}

            {/* Question Text */}
            <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug mb-6">
              {currentQuestion.text}
            </h2>

            {/* Options Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {currentQuestion.options.map((opt, idx) => {
                const isHidden = hiddenOptions.includes(idx);
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQuestion.correctIndex;
                const revealed = selectedOption !== null;

                let optionClass =
                  'bg-[#081020] hover:bg-[#0F1B33] border-slate-700/80 hover:border-amber-400/60 text-slate-100';

                if (revealed) {
                  if (isCorrect) {
                    optionClass = 'bg-emerald-500/18 border-emerald-400 text-emerald-100';
                  } else if (isSelected && !isCorrect) {
                    optionClass = 'bg-rose-500/18 border-rose-400 text-rose-100';
                  } else {
                    optionClass = 'bg-[#081020]/50 border-slate-800 text-slate-500';
                  }
                }

                return (
                  <button
                    key={`${currentQuestion.id}-opt-${idx}`}
                    type="button"
                    disabled={revealed || isHidden}
                    onClick={() => handleSelectOption(idx)}
                    className={`min-h-[58px] px-4 py-3.5 rounded-2xl border text-left transition-all duration-150 flex items-center justify-between gap-3 ${
                      isHidden ? 'opacity-20 pointer-events-none' : 'cursor-pointer'
                    } ${optionClass}`}
                  >
                    <span className="flex items-center gap-3 text-sm sm:text-base font-medium leading-snug">
                      <span className="w-7 h-7 rounded-lg bg-slate-800/80 flex items-center justify-center text-xs font-bold text-amber-300 shrink-0">
                        {['ক', 'খ', 'গ', 'ঘ'][idx]}
                      </span>
                      <span>{opt}</span>
                    </span>
                    {revealed && isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />}
                    {revealed && isSelected && !isCorrect && <XCircle className="w-5 h-5 text-rose-400 shrink-0" />}
                  </button>
                );
              })}
            </div>

            {/* Answer Feedback & Explanation */}
            {selectedOption !== null && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-5 p-4 rounded-2xl bg-[#070D1A] border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    {selectedOption === currentQuestion.correctIndex ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">
                          সঠিক উত্তর! (+{toBnDigits(lastDelta ?? 0)} পয়েন্ট)
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-300">
                          ভুল উত্তর{' '}
                          {lastDelta && lastDelta < 0 ? `(${toBnDigits(lastDelta)} পয়েন্ট)` : ''}
                        </span>
                      </>
                    )}
                  </div>
                  {currentQuestion.explanation && (
                    <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                      {currentQuestion.explanation}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {qIndex + 1 >= questions.length ? 'ফলাফল দেখুন' : 'পরবর্তী প্রশ্ন'}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </div>

          {/* Lifelines Bar */}
          <div className="mt-6 pt-5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={fiftyUsed || selectedOption !== null}
                onClick={handleUseFiftyFifty}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-amber-500/30 text-amber-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <Split className="w-4 h-4 text-amber-400" />
                ৫০/৫০
              </button>
              <button
                type="button"
                disabled={freezeUsed || selectedOption !== null}
                onClick={handleUseFreeze}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed border border-cyan-500/30 text-cyan-200 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                <Snowflake className="w-4 h-4 text-cyan-400" />
                টাইম ফ্রিজ (৫ সে.)
              </button>
            </div>
            <div className="text-xs text-slate-400 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>টাই-ব্রেকার: দ্রুততম সময়</span>
            </div>
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
