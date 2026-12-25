import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Play, Wallet, Sparkles, ShieldAlert } from 'lucide-react';
import { Slide, UserProfile, AppSettings } from '../types';
import { BRAND, toBnDigits } from '../data/defaults';

interface HeroSlideshowProps {
  slides: Slide[];
  profile: UserProfile | null;
  isAuthenticated: boolean;
  settings: AppSettings;
  onStartGame: () => void;
  onOpenPayment: () => void;
  onNavigateHash: (hash: string) => void;
}

export function HeroSlideshow({
  slides,
  profile,
  isAuthenticated,
  settings,
  onStartGame,
  onOpenPayment,
  onNavigateHash,
}: HeroSlideshowProps) {
  const activeSlides = slides.filter((s) => s.active);
  const [index, setIndex] = useState(0);
  const [imgFailed, setImgFailed] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (activeSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % activeSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [activeSlides.length]);

  const currentSlide = activeSlides[index % Math.max(1, activeSlides.length)];

  const freeLimit = settings.freeEntryLimit ?? 2;
  const freeUsed = profile?.freeEntriesUsed ?? 0;
  const freeRemaining = Math.max(0, freeLimit - freeUsed);
  const paidCredits = profile?.paidCredits ?? 0;

  let entryStatusText = `নতুন খেলোয়াড়দের জন্য প্রথম ${toBnDigits(freeLimit)}টি এন্ট্রি সম্পূর্ণ ফ্রি`;
  let entrySubHint = `এরপর প্রতিটি রাউন্ড মাত্র ৳${toBnDigits(settings.entryFee)}`;
  let needsPayment = false;

  if (isAuthenticated && profile) {
    if (profile.disqualified) {
      entryStatusText = 'আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে';
      entrySubHint = 'বিস্তারিত জানতে সাপোর্টে যোগাযোগ করুন';
    } else if (freeRemaining > 0) {
      entryStatusText = `আপনার ${toBnDigits(freeRemaining)}টি ফ্রি এন্ট্রি বাকি আছে`;
      entrySubHint = paidCredits > 0 ? `অতিরিক্ত ${toBnDigits(paidCredits)}টি পেইড ক্রেডিট রয়েছে` : 'এখনই বিনামূল্যে খেলা শুরু করুন';
    } else if (paidCredits > 0) {
      entryStatusText = `আপনার ${toBnDigits(paidCredits)}টি পেইড এন্ট্রি ক্রেডিট আছে`;
      entrySubHint = 'প্রতিটি গেম শুরুতে ১টি ক্রেডিট ব্যবহৃত হবে';
    } else {
      entryStatusText = `পরবর্তী এন্ট্রি: ৳${toBnDigits(settings.entryFee)}`;
      entrySubHint = 'ফ্রি এন্ট্রি শেষ হয়েছে — bKash/Nagad/Rocket-এ পেমেন্ট করুন';
      needsPayment = true;
    }
  }

  const handleSlideCta = (link: string) => {
    if (!link || link === '#play') {
      onStartGame();
      return;
    }
    if (link.startsWith('#')) {
      onNavigateHash(link);
    } else if (link === '/admin') {
      onNavigateHash('/admin');
    } else {
      onStartGame();
    }
  };

  const goPrev = () => setIndex((prev) => (prev - 1 + activeSlides.length) % activeSlides.length);
  const goNext = () => setIndex((prev) => (prev + 1) % activeSlides.length);

  if (!currentSlide) return null;

  return (
    <section id="play" className="relative w-full overflow-hidden border-b border-slate-800/80">
      <div className="relative h-[520px] sm:h-[560px] lg:h-[600px] w-full bg-[#060913]">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, scale: 1.03 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            {!imgFailed[currentSlide.id] ? (
              <img
                src={currentSlide.imageUrl}
                alt={currentSlide.title}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed((prev) => ({ ...prev, [currentSlide.id]: true }))}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#0A1328] via-[#0E1B36] to-[#1D1508] flex items-center justify-center">
                <Sparkles className="w-20 h-20 text-amber-500/20" />
              </div>
            )}
            {/* Measured Contrast Scrim */}
            <div className="absolute inset-0 bg-gradient-to-r from-[#060913]/95 via-[#060913]/72 to-[#060913]/35" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060913] via-transparent to-[#060913]/40" />
          </motion.div>
        </AnimatePresence>

        {/* Hero Foreground Content */}
        <div className="relative z-10 h-full max-w-6xl mx-auto px-5 md:px-8 flex flex-col justify-center">
          <div className="max-w-2xl">
            <p className="text-sm md:text-base font-medium text-amber-300/95 tracking-wide mb-3">
              {settings.seasonName} · {BRAND.slogan}
            </p>

            <AnimatePresence mode="wait">
              <motion.div
                key={`copy-${currentSlide.id}`}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1
                  className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.18] tracking-tight mb-4"
                  style={{ textWrap: 'balance' }}
                >
                  {currentSlide.title}
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed mb-8 max-w-xl">
                  {currentSlide.subtitle}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Primary Call-To-Action Zone */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <button
                type="button"
                onClick={needsPayment ? onOpenPayment : onStartGame}
                disabled={Boolean(profile?.disqualified)}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-slate-950 font-bold text-base sm:text-lg shadow-[0_10px_35px_rgba(245,158,11,0.35)] transition-all cursor-pointer whitespace-nowrap shrink-0"
              >
                {needsPayment ? <Wallet className="w-5 h-5" /> : <Play className="w-5 h-5 fill-current" />}
                {needsPayment ? `এন্ট্রি ফি ৳${toBnDigits(settings.entryFee)} জমা দিন` : 'খেলা শুরু করুন'}
              </button>

              {currentSlide.ctaLink && currentSlide.ctaLink !== '#play' && (
                <button
                  type="button"
                  onClick={() => handleSlideCta(currentSlide.ctaLink)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900/75 hover:bg-slate-800/90 border border-slate-600/50 text-slate-100 font-semibold text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {currentSlide.ctaLabel || 'বিস্তারিত দেখুন'}
                </button>
              )}
            </div>

            {/* Entry Status Readout */}
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              {profile?.disqualified ? (
                <span className="inline-flex items-center gap-1.5 text-rose-300 font-medium">
                  <ShieldAlert className="w-4 h-4" />
                  {entryStatusText}
                </span>
              ) : (
                <span className="font-semibold text-cyan-300">{entryStatusText}</span>
              )}
              <span className="text-slate-500" aria-hidden="true">·</span>
              <span className="text-slate-400">{entrySubHint}</span>
            </div>
          </div>
        </div>

        {/* Carousel Manual Controls */}
        {activeSlides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="পূর্ববর্তী স্লাইড"
              className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/60 hover:bg-slate-900/90 border border-slate-700/70 text-slate-200 items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="পরবর্তী স্লাইড"
              className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-slate-950/60 hover:bg-slate-900/90 border border-slate-700/70 text-slate-200 items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>

            <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5">
              {activeSlides.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`স্লাইড ${toBnDigits(i + 1)}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    i === index % activeSlides.length
                      ? 'w-8 bg-amber-400'
                      : 'w-2 bg-slate-500/70 hover:bg-slate-300'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
