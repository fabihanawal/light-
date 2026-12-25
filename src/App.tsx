import { useState, useEffect, useCallback } from 'react';
import { LogOut, User as UserIcon, Menu, X } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider, useToast } from './context/ToastContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NoticeTicker } from './components/NoticeTicker';
import { HeroSlideshow } from './components/HeroSlideshow';
import { LeaderboardSection } from './components/LeaderboardSection';
import { CategoriesSection } from './components/CategoriesSection';
import { ProfileModal } from './components/ProfileModal';
import { PaymentModal } from './components/PaymentModal';
import { LegalModal } from './components/LegalModal';
import { Footer } from './components/Footer';
import { QuizEngine } from './components/QuizEngine';
import { AdminPanel } from './components/AdminPanel';
import {
  BRAND,
  DEFAULT_NOTICES,
  DEFAULT_SETTINGS,
  DEFAULT_SLIDES,
  SAMPLE_QUESTIONS,
  shuffleArray,
} from './data/defaults';
import {
  AppSettings,
  GameSummary,
  LeaderboardEntry,
  Notice,
  Question,
  Slide,
} from './types';
import {
  consumeEntryCredit,
  fetchQuestions,
  fetchSettings,
  recordGameResult,
  subscribeLeaderboard,
  subscribeNotices,
  subscribeSlides,
} from './services/firestoreService';

function MainApp() {
  const { user, profile, authReady, isAdmin, signingIn, signInWithGoogle, signOutUser, refreshProfile } = useAuth();
  const { showToast } = useToast();

  const [route, setRoute] = useState<'home' | 'play' | 'admin'>(() =>
    window.location.pathname === '/admin' ? 'admin' : 'home'
  );
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [notices, setNotices] = useState<Notice[]>(DEFAULT_NOTICES);
  const [slides, setSlides] = useState<Slide[]>(DEFAULT_SLIDES);
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [lbLoading, setLbLoading] = useState(true);
  const [questionPool, setQuestionPool] = useState<Question[]>(SAMPLE_QUESTIONS);

  const [activeCategory, setActiveCategory] = useState('সব বিভাগ');
  const [sessionQuestions, setSessionQuestions] = useState<Question[]>([]);
  const [sessionEntryType, setSessionEntryType] = useState<'free' | 'paid'>('free');
  const [gameKey, setGameKey] = useState(0);

  const [showProfileEdit, setShowProfileEdit] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [legalMode, setLegalMode] = useState<'rules' | 'privacy' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [pendingStartCategory, setPendingStartCategory] = useState<string | null>(null);

  // Sync browser back/forward for /admin
  useEffect(() => {
    const onPopState = () => {
      setRoute(window.location.pathname === '/admin' ? 'admin' : 'home');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((next: 'home' | 'play' | 'admin') => {
    setRoute(next);
    setMobileMenuOpen(false);
    const targetPath = next === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const loadQuestionsPool = useCallback(async () => {
    try {
      const fromDb = await fetchQuestions();
      const activeDb = fromDb.filter((q) => q.active && q.options?.length === 4);
      setQuestionPool(activeDb.length > 0 ? activeDb : SAMPLE_QUESTIONS);
    } catch {
      setQuestionPool(SAMPLE_QUESTIONS);
    }
  }, []);

  useEffect(() => {
    fetchSettings().then(setSettings);
    loadQuestionsPool();

    const unsubNotices = subscribeNotices(
      (list) => setNotices(list.length > 0 ? list : DEFAULT_NOTICES),
      () => setNotices(DEFAULT_NOTICES)
    );
    const unsubSlides = subscribeSlides(
      (list) => setSlides(list.length > 0 ? list : DEFAULT_SLIDES),
      () => setSlides(DEFAULT_SLIDES)
    );
    const unsubLb = subscribeLeaderboard(
      (entries) => {
        setLeaderboard(entries);
        setLbLoading(false);
      },
      () => setLbLoading(false)
    );

    return () => {
      unsubNotices();
      unsubSlides();
      unsubLb();
    };
  }, [loadQuestionsPool]);

  const startQuizRound = useCallback(
    async (category: string) => {
      if (!user || !profile) {
        setPendingStartCategory(category);
        await signInWithGoogle();
        return;
      }
      if (!profile.profileComplete) {
        setPendingStartCategory(category);
        showToast('খেলা শুরু করতে আগে আপনার প্রোফাইল তথ্য পূরণ করুন।', 'info');
        return;
      }
      if (profile.disqualified) {
        showToast('আপনার অ্যাকাউন্টটি স্থগিত করা হয়েছে।', 'error');
        return;
      }

      const freeRemaining = Math.max(0, (settings.freeEntryLimit ?? 2) - (profile.freeEntriesUsed ?? 0));
      let entryType: 'free' | 'paid' = 'free';

      if (freeRemaining > 0) {
        entryType = 'free';
      } else if ((profile.paidCredits ?? 0) > 0) {
        entryType = 'paid';
      } else {
        setShowPayment(true);
        showToast(`আপনার ফ্রি এন্ট্রি শেষ। পরবর্তী রাউন্ডের জন্য ৳${settings.entryFee} পেমেন্ট করুন।`, 'info');
        return;
      }

      try {
        await consumeEntryCredit(profile.uid, entryType, profile);
        await refreshProfile();
      } catch {
        showToast('এন্ট্রি শুরু করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'error');
        return;
      }

      // Prioritize chosen category, fill up to 12 questions with shuffled pool
      const pool = questionPool.length > 0 ? questionPool : SAMPLE_QUESTIONS;
      let selected: Question[];
      if (category !== 'সব বিভাগ') {
        const primary = shuffleArray(pool.filter((q) => q.category === category));
        const others = shuffleArray(pool.filter((q) => q.category !== category));
        selected = [...primary, ...others].slice(0, 12);
      } else {
        selected = shuffleArray(pool).slice(0, 12);
      }

      setActiveCategory(category);
      setSessionQuestions(selected);
      setSessionEntryType(entryType);
      setGameKey((k) => k + 1);
      setPendingStartCategory(null);
      navigateTo('play');
    },
    [user, profile, settings, questionPool, signInWithGoogle, refreshProfile, showToast, navigateTo]
  );

  // Resume pending start right after completing profile
  useEffect(() => {
    if (pendingStartCategory && user && profile && profile.profileComplete) {
      const cat = pendingStartCategory;
      setPendingStartCategory(null);
      startQuizRound(cat);
    }
  }, [pendingStartCategory, user, profile, startQuizRound]);

  const handleFinishGame = async (summary: GameSummary): Promise<boolean> => {
    if (!profile) return false;
    try {
      const isNewBest = await recordGameResult(profile, summary);
      await refreshProfile();
      return isNewBest;
    } catch {
      showToast('ফলাফল সংরক্ষণে সমস্যা হয়েছে।', 'error');
      return false;
    }
  };

  const scrollToHash = (hash: string) => {
    if (hash === '/admin') {
      navigateTo('admin');
      return;
    }
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const mustCompleteProfile = Boolean(authReady && user && profile && !profile.profileComplete && route !== 'admin');

  // --- Admin Route ---
  if (route === 'admin') {
    if (!authReady) {
      return (
        <div className="min-h-screen bg-[#060913] flex items-center justify-center text-slate-300">
          লোড হচ্ছে...
        </div>
      );
    }
    if (!user || !isAdmin) {
      return (
        <div className="min-h-screen bg-[#060913] flex items-center justify-center p-6">
          <div className="max-w-md w-full glass-panel rounded-2xl p-8 text-center">
            <h1 className="text-2xl font-bold text-white mb-2">অ্যাডমিন অ্যাক্সেস প্রয়োজন</h1>
            <p className="text-sm text-slate-400 mb-6">
              এই প্যানেলটি শুধুমাত্র অনুমোদিত অ্যাডমিন অ্যাকাউন্টের জন্য সংরক্ষিত।
            </p>
            <div className="flex flex-col gap-3">
              {!user && (
                <button
                  type="button"
                  onClick={signInWithGoogle}
                  className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
                >
                  Google দিয়ে অ্যাডমিন লগইন করুন
                </button>
              )}
              <button
                type="button"
                onClick={() => navigateTo('home')}
                className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold cursor-pointer"
              >
                হোমপেজে ফিরে যান
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <AdminPanel
        settings={settings}
        notices={notices}
        slides={slides}
        leaderboard={leaderboard}
        onSettingsUpdated={setSettings}
        onQuestionsUpdated={loadQuestionsPool}
        onBackHome={() => navigateTo('home')}
      />
    );
  }

  // --- Active Gameplay Route ---
  if (route === 'play' && sessionQuestions.length > 0) {
    return (
      <QuizEngine
        key={gameKey}
        questions={sessionQuestions}
        categoryLabel={activeCategory}
        entryType={sessionEntryType}
        onFinish={handleFinishGame}
        onExit={() => navigateTo('home')}
        onPlayAgain={() => startQuizRound(activeCategory)}
      />
    );
  }

  // --- Homepage ---
  return (
    <div className="min-h-screen flex flex-col">
      {/* Moving Notice Ticker */}
      <NoticeTicker notices={notices} />

      {/* Top Navigation Bar (Strict 3-zone single-line contract) */}
      <header className="sticky top-0 z-30 w-full bg-[#060913]/88 backdrop-blur-md border-b border-slate-800/80">
        <div className="max-w-6xl mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('home');
            }}
            className="text-lg sm:text-xl font-bold tracking-tight text-white whitespace-nowrap shrink-0"
          >
            {BRAND.name}
          </a>

          {/* Zone 2: Clean single-line text nav links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
            <a href="#play" onClick={(e) => { e.preventDefault(); scrollToHash('#play'); }} className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              খেলা
            </a>
            <a href="#leaderboard" onClick={(e) => { e.preventDefault(); scrollToHash('#leaderboard'); }} className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              লিডারবোর্ড
            </a>
            <a href="#categories" onClick={(e) => { e.preventDefault(); scrollToHash('#categories'); }} className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0">
              বিভাগসমূহ
            </a>
            <button type="button" onClick={() => setLegalMode('rules')} className="hover:text-amber-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer">
              নিয়মাবলি
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigateTo('admin')}
                className="text-cyan-300 hover:text-cyan-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                অ্যাডমিন
              </button>
            )}
          </nav>

          {/* Zone 3: Primary action */}
          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowProfileEdit(true)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-slate-200 hover:text-amber-300 transition-colors whitespace-nowrap cursor-pointer"
                >
                  <UserIcon className="w-4 h-4 text-amber-400" />
                  <span className="max-w-[120px] truncate">{profile?.fullName || user.displayName || 'প্রোফাইল'}</span>
                </button>
                <button
                  type="button"
                  onClick={signOutUser}
                  className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                  aria-label="লগআউট"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={signInWithGoogle}
                className="hidden md:inline-flex items-center justify-center px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'লগইন হচ্ছে...' : 'লগইন'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-slate-200 hover:bg-slate-800 cursor-pointer"
              aria-label="মেনু"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden px-5 pb-5 pt-2 border-t border-slate-800 bg-[#070D1A] space-y-3 text-sm">
            <div className="flex flex-col gap-2.5 text-slate-200">
              <a href="#play" onClick={(e) => { e.preventDefault(); setMobileMenuOpen(false); scrollToHash('#play'); }}>খেলা</a>
              <a href="#leaderboard" onClick={(e) => { e.preventDefault(); setMobileMenuOpen(false); scrollToHash('#leaderboard'); }}>লিডারবোর্ড</a>
              <a href="#categories" onClick={(e) => { e.preventDefault(); setMobileMenuOpen(false); scrollToHash('#categories'); }}>বিভাগসমূহ</a>
              <button type="button" className="text-left" onClick={() => { setMobileMenuOpen(false); setLegalMode('rules'); }}>নিয়মাবলি</button>
              {isAdmin && (
                <button type="button" className="text-left text-cyan-300" onClick={() => navigateTo('admin')}>অ্যাডমিন প্যানেল</button>
              )}
            </div>
            <div className="pt-3 border-t border-slate-800">
              {user ? (
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => { setMobileMenuOpen(false); setShowProfileEdit(true); }}
                    className="text-amber-300 font-semibold truncate"
                  >
                    {profile?.fullName || user.displayName || 'প্রোফাইল'}
                  </button>
                  <button
                    type="button"
                    onClick={() => { setMobileMenuOpen(false); signOutUser(); }}
                    className="text-slate-400 hover:text-white text-xs"
                  >
                    লগআউট
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => { setMobileMenuOpen(false); signInWithGoogle(); }}
                  className="w-full py-2.5 rounded-xl bg-amber-500 text-slate-950 font-bold"
                >
                  Google দিয়ে লগইন করুন
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <HeroSlideshow
          slides={slides}
          profile={profile}
          isAuthenticated={Boolean(user)}
          settings={settings}
          onStartGame={() => startQuizRound('সব বিভাগ')}
          onOpenPayment={() => setShowPayment(true)}
          onNavigateHash={scrollToHash}
        />

        <LeaderboardSection
          entries={leaderboard}
          loading={lbLoading}
          profile={profile}
          onStartGame={() => startQuizRound('সব বিভাগ')}
        />

        <CategoriesSection onSelectCategory={(cat) => startQuizRound(cat)} />
      </main>

      <Footer onOpenLegal={setLegalMode} />

      {/* Modals */}
      {mustCompleteProfile && profile && (
        <ProfileModal
          profile={profile}
          isMandatory
          onSaved={refreshProfile}
        />
      )}

      {showProfileEdit && profile && !mustCompleteProfile && (
        <ProfileModal
          profile={profile}
          isMandatory={false}
          onClose={() => setShowProfileEdit(false)}
          onSaved={refreshProfile}
        />
      )}

      {showPayment && profile && (
        <PaymentModal
          profile={profile}
          settings={settings}
          onClose={() => setShowPayment(false)}
        />
      )}

      {legalMode && (
        <LegalModal
          mode={legalMode}
          entryFee={settings.entryFee}
          freeEntryLimit={settings.freeEntryLimit}
          onClose={() => setLegalMode(null)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <MainApp />
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}
