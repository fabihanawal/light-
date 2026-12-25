import { useState, useEffect, FormEvent } from 'react';
import {
  LayoutDashboard,
  HelpCircle,
  Images,
  Megaphone,
  Wallet,
  Users,
  Settings,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Download,
  RotateCcw,
  ShieldBan,
  ShieldCheck,
  ArrowLeft,
  Database,
} from 'lucide-react';
import {
  AppSettings,
  GameSession,
  LeaderboardEntry,
  Notice,
  PaymentRequest,
  Question,
  QuestionDifficulty,
  QuestionFormat,
  Slide,
  UserProfile,
} from '../types';
import {
  approvePaymentAdmin,
  createNotice,
  exportTop10CSV,
  fetchAllPaymentsAdmin,
  fetchAllSessionsAdmin,
  fetchAllUsersAdmin,
  fetchQuestions,
  rejectPaymentAdmin,
  removeNotice,
  removeQuestion,
  removeSlide,
  resetLeaderboardSeasonAdmin,
  saveQuestion,
  saveSettings,
  saveSlide,
  toggleUserDisqualifyAdmin,
  updateNotice,
} from '../services/firestoreService';
import {
  CATEGORIES,
  SAMPLE_QUESTIONS,
  TOTAL_PRIZE_POOL_BN,
  toBnDigits,
  formatTimePreciseBn,
} from '../data/defaults';
import { useToast } from '../context/ToastContext';

type AdminTab =
  | 'overview'
  | 'questions'
  | 'slides'
  | 'notices'
  | 'payments'
  | 'users'
  | 'settings';

interface AdminPanelProps {
  settings: AppSettings;
  notices: Notice[];
  slides: Slide[];
  leaderboard: LeaderboardEntry[];
  onSettingsUpdated: (next: AppSettings) => void;
  onQuestionsUpdated: () => Promise<void>;
  onBackHome: () => void;
}

const TABS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'ওভারভিউ', icon: LayoutDashboard },
  { id: 'questions', label: 'প্রশ্ন ব্যাংক', icon: HelpCircle },
  { id: 'slides', label: 'স্লাইডশো', icon: Images },
  { id: 'notices', label: 'মুভিং নোটিশ', icon: Megaphone },
  { id: 'payments', label: 'পেমেন্ট', icon: Wallet },
  { id: 'users', label: 'ইউজার ও লিডারবোর্ড', icon: Users },
  { id: 'settings', label: 'সেটিংস', icon: Settings },
];

export function AdminPanel({
  settings,
  notices,
  slides,
  leaderboard,
  onSettingsUpdated,
  onQuestionsUpdated,
  onBackHome,
}: AdminPanelProps) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [payments, setPayments] = useState<PaymentRequest[]>([]);
  const [sessions, setSessions] = useState<GameSession[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const { showToast } = useToast();

  // Notice Form
  const [noticeText, setNoticeText] = useState('');
  const [editingNoticeId, setEditingNoticeId] = useState<string | null>(null);

  // Slide Form
  const [editingSlideId, setEditingSlideId] = useState<string | null>(null);
  const [slideForm, setSlideForm] = useState({
    imageUrl: '',
    title: '',
    subtitle: '',
    ctaLabel: 'খেলা শুরু করুন',
    ctaLink: '#play',
    order: 1,
    active: true,
  });

  // Question Form
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);
  const [qForm, setQForm] = useState<{
    category: string;
    difficulty: QuestionDifficulty;
    format: QuestionFormat;
    text: string;
    options: [string, string, string, string];
    correctIndex: number;
    explanation: string;
    mediaUrl: string;
    active: boolean;
  }>({
    category: CATEGORIES[0].id,
    difficulty: 'easy',
    format: 'text',
    text: '',
    options: ['', '', '', ''],
    correctIndex: 0,
    explanation: '',
    mediaUrl: '',
    active: true,
  });

  // Settings Form
  const [settingsForm, setSettingsForm] = useState<AppSettings>(settings);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [uList, pList, sList, qList] = await Promise.all([
        fetchAllUsersAdmin(),
        fetchAllPaymentsAdmin(),
        fetchAllSessionsAdmin(),
        fetchQuestions(),
      ]);
      setUsers(uList);
      setPayments(pList);
      setSessions(sList);
      setQuestions(qList);
    } catch {
      showToast('অ্যাডমিন ডেটা লোড করতে সমস্যা হয়েছে।', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  useEffect(() => {
    setSettingsForm(settings);
  }, [settings]);

  const pendingPaymentsCount = payments.filter((p) => p.status === 'pending').length;

  // --- Handlers ---
  const handleSaveNotice = async (e: FormEvent) => {
    e.preventDefault();
    if (!noticeText.trim()) return;
    try {
      if (editingNoticeId) {
        const existing = notices.find((n) => n.id === editingNoticeId);
        await updateNotice(editingNoticeId, noticeText, existing?.active ?? true);
        showToast('নোটিশ হালনাগাদ হয়েছে।', 'success');
      } else {
        await createNotice(noticeText, true);
        showToast('নতুন নোটিশ যুক্ত হয়েছে।', 'success');
      }
      setNoticeText('');
      setEditingNoticeId(null);
    } catch {
      showToast('নোটিশ সংরক্ষণ করা যায়নি।', 'error');
    }
  };

  const handleSaveSlide = async (e: FormEvent) => {
    e.preventDefault();
    if (!slideForm.imageUrl.trim() || !slideForm.title.trim()) {
      showToast('ইমেজ URL এবং শিরোনাম আবশ্যক।', 'error');
      return;
    }
    try {
      await saveSlide(slideForm, editingSlideId || undefined);
      showToast(editingSlideId ? 'স্লাইড আপডেট হয়েছে।' : 'নতুন স্লাইড যুক্ত হয়েছে।', 'success');
      setEditingSlideId(null);
      setSlideForm({
        imageUrl: '',
        title: '',
        subtitle: '',
        ctaLabel: 'খেলা শুরু করুন',
        ctaLink: '#play',
        order: slides.length + 1,
        active: true,
      });
    } catch {
      showToast('স্লাইড সংরক্ষণ করা যায়নি।', 'error');
    }
  };

  const handleSaveQuestion = async (e: FormEvent) => {
    e.preventDefault();
    if (!qForm.text.trim() || qForm.options.some((o) => !o.trim())) {
      showToast('প্রশ্ন ও চারটি অপশনই পূরণ করুন।', 'error');
      return;
    }
    try {
      await saveQuestion(qForm, editingQuestionId || undefined);
      showToast(editingQuestionId ? 'প্রশ্ন হালনাগাদ হয়েছে।' : 'নতুন প্রশ্ন যুক্ত হয়েছে।', 'success');
      setEditingQuestionId(null);
      setQForm({
        category: CATEGORIES[0].id,
        difficulty: 'easy',
        format: 'text',
        text: '',
        options: ['', '', '', ''],
        correctIndex: 0,
        explanation: '',
        mediaUrl: '',
        active: true,
      });
      await loadAdminData();
      await onQuestionsUpdated();
    } catch {
      showToast('প্রশ্ন সংরক্ষণে সমস্যা হয়েছে।', 'error');
    }
  };

  const handleSeedSampleQuestions = async () => {
    setSeeding(true);
    try {
      for (const q of SAMPLE_QUESTIONS.slice(0, 10)) {
        await saveQuestion({
          category: q.category,
          difficulty: q.difficulty,
          format: q.format,
          text: q.text,
          options: q.options,
          correctIndex: q.correctIndex,
          explanation: q.explanation,
          mediaUrl: q.mediaUrl,
          active: true,
        });
      }
      showToast('১০টি নমুনা প্রশ্ন Firestore-এ যুক্ত হয়েছে!', 'success');
      await loadAdminData();
      await onQuestionsUpdated();
    } catch {
      showToast('প্রশ্ন সিড করতে সমস্যা হয়েছে।', 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleApprovePayment = async (payment: PaymentRequest) => {
    try {
      await approvePaymentAdmin(payment);
      showToast(`${payment.userName}-এর পেমেন্ট অনুমোদিত এবং +১ ক্রেডিট যুক্ত হয়েছে!`, 'success');
      await loadAdminData();
    } catch {
      showToast('পেমেন্ট অনুমোদন করা যায়নি।', 'error');
    }
  };

  const handleRejectPayment = async (id: string) => {
    try {
      await rejectPaymentAdmin(id);
      showToast('পেমেন্ট অনুরোধ বাতিল করা হয়েছে।', 'info');
      await loadAdminData();
    } catch {
      showToast('বাতিল করতে সমস্যা হয়েছে।', 'error');
    }
  };

  const handleToggleDisqualify = async (u: UserProfile) => {
    try {
      await toggleUserDisqualifyAdmin(u.uid, !u.disqualified);
      showToast(
        !u.disqualified
          ? `${u.fullName || u.email}-কে স্থগিত করা হয়েছে।`
          : `${u.fullName || u.email}-কে পুনরায় সক্রিয় করা হয়েছে।`,
        'info'
      );
      await loadAdminData();
    } catch {
      showToast('অবস্থা পরিবর্তন করা যায়নি।', 'error');
    }
  };

  const handleResetSeason = async () => {
    try {
      await resetLeaderboardSeasonAdmin();
      setConfirmResetOpen(false);
      showToast('লিডারবোর্ড সিজন সফলভাবে রিসেট হয়েছে।', 'success');
      await loadAdminData();
    } catch {
      showToast('সিজন রিসেট করতে সমস্যা হয়েছে।', 'error');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await saveSettings({
        paymentNumber: settingsForm.paymentNumber,
        paymentInstructions: settingsForm.paymentInstructions,
        entryFee: settingsForm.entryFee,
        freeEntryLimit: settingsForm.freeEntryLimit,
        seasonName: settingsForm.seasonName,
      });
      onSettingsUpdated(settingsForm);
      showToast('অ্যাপ সেটিংস সফলভাবে সংরক্ষিত হয়েছে!', 'success');
    } catch {
      showToast('সেটিংস সংরক্ষণ করা যায়নি।', 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#060913] text-slate-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-5 border-b border-slate-800">
          <div>
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex items-center gap-1.5 text-sm text-amber-300 hover:text-amber-200 mb-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              হোমপেজে ফিরুন
            </button>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">অ্যাডমিন কন্ট্রোল প্যানেল</h1>
          </div>
          <button
            type="button"
            onClick={loadAdminData}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-sm text-slate-200 cursor-pointer self-start"
          >
            <RotateCcw className="w-4 h-4" />
            রিফ্রেশ করুন
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 mb-6">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-[#0B1120] border border-slate-800 text-slate-300 hover:text-white hover:border-slate-600'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
                {t.id === 'payments' && pendingPaymentsCount > 0 && (
                  <span
                    className={`ml-1 font-mono tabular-nums text-xs font-bold ${
                      active ? 'text-slate-950' : 'text-amber-300'
                    }`}
                  >
                    ({toBnDigits(pendingPaymentsCount)})
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {loading && tab === 'overview' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 rounded-2xl bg-slate-900/60 animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            {/* TAB 1: Overview */}
            {tab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="glass-panel rounded-2xl p-5">
                    <div className="text-sm text-slate-400 mb-2">মোট নিবন্ধিত ইউজার</div>
                    <div className="text-3xl font-mono tabular-nums font-bold text-white">
                      {toBnDigits(users.length)}
                    </div>
                  </div>
                  <div className="glass-panel rounded-2xl p-5">
                    <div className="text-sm text-slate-400 mb-2">মোট খেলা রাউন্ড</div>
                    <div className="text-3xl font-mono tabular-nums font-bold text-cyan-300">
                      {toBnDigits(sessions.length)}
                    </div>
                  </div>
                  <div className="glass-panel rounded-2xl p-5">
                    <div className="text-sm text-slate-400 mb-2">অপেক্ষমাণ পেমেন্ট</div>
                    <div className="text-3xl font-mono tabular-nums font-bold text-amber-300">
                      {toBnDigits(pendingPaymentsCount)}
                    </div>
                  </div>
                  <div className="glass-panel rounded-2xl p-5">
                    <div className="text-sm text-slate-400 mb-2">মোট পুরস্কার পুল</div>
                    <div className="text-3xl font-mono tabular-nums font-bold text-emerald-300">
                      {TOTAL_PRIZE_POOL_BN}
                    </div>
                  </div>
                </div>

                <div className="glass-panel rounded-2xl p-6">
                  <h2 className="text-lg font-bold text-white mb-2">দ্রুত স্ট্যাটাস</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Firestore প্রশ্ন ব্যাংকে বর্তমানে <strong className="text-white">{toBnDigits(questions.length)}</strong> টি প্রশ্ন,{' '}
                    <strong className="text-white">{toBnDigits(slides.length)}</strong> টি স্লাইড এবং{' '}
                    <strong className="text-white">{toBnDigits(notices.length)}</strong> টি নোটিশ সংরক্ষিত আছে।
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: Questions Manager */}
            {tab === 'questions' && (
              <div className="space-y-6">
                <form onSubmit={handleSaveQuestion} className="glass-panel rounded-2xl p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-white">
                      {editingQuestionId ? 'প্রশ্ন সম্পাদনা করুন' : 'নতুন প্রশ্ন যুক্ত করুন'}
                    </h2>
                    {questions.length === 0 && (
                      <button
                        type="button"
                        disabled={seeding}
                        onClick={handleSeedSampleQuestions}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-200 text-xs font-semibold cursor-pointer"
                      >
                        <Database className="w-4 h-4" />
                        {seeding ? 'সিড হচ্ছে...' : '১০টি নমুনা প্রশ্ন সিড করুন'}
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">বিভাগ</label>
                      <select
                        value={qForm.category}
                        onChange={(e) => setQForm((prev) => ({ ...prev, category: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">কঠিনতা</label>
                      <select
                        value={qForm.difficulty}
                        onChange={(e) => setQForm((prev) => ({ ...prev, difficulty: e.target.value as QuestionDifficulty }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                      >
                        <option value="easy">সহজ</option>
                        <option value="medium">মধ্যম</option>
                        <option value="hard">কঠিন</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">ফরম্যাট</label>
                      <select
                        value={qForm.format}
                        onChange={(e) => setQForm((prev) => ({ ...prev, format: e.target.value as QuestionFormat }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                      >
                        <option value="text">টেক্সট</option>
                        <option value="image">ছবি + টেক্সট</option>
                        <option value="video">মোশন ক্লিপ (MP4/GIF)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">প্রশ্নের লেখা</label>
                    <input
                      type="text"
                      value={qForm.text}
                      onChange={(e) => setQForm((prev) => ({ ...prev, text: e.target.value }))}
                      placeholder="এখানে বাংলায় প্রশ্ন লিখুন..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {qForm.options.map((opt, idx) => (
                      <div key={idx}>
                        <label className="block text-xs text-slate-400 mb-1">
                          অপশন {['ক', 'খ', 'গ', 'ঘ'][idx]}
                        </label>
                        <input
                          type="text"
                          value={opt}
                          onChange={(e) => {
                            const copy = [...qForm.options] as [string, string, string, string];
                            copy[idx] = e.target.value;
                            setQForm((prev) => ({ ...prev, options: copy }));
                          }}
                          className="w-full px-3 py-2 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">সঠিক উত্তর</label>
                      <select
                        value={qForm.correctIndex}
                        onChange={(e) => setQForm((prev) => ({ ...prev, correctIndex: Number(e.target.value) }))}
                        className="w-full px-3 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                      >
                        <option value={0}>ক (অপশন ১)</option>
                        <option value={1}>খ (অপশন ২)</option>
                        <option value={2}>গ (অপশন ৩)</option>
                        <option value={3}>ঘ (অপশন ৪)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs text-slate-400 mb-1">ছবি বা ভিডিও URL (ঐচ্ছিক)</label>
                      <input
                        type="url"
                        value={qForm.mediaUrl}
                        onChange={(e) => setQForm((prev) => ({ ...prev, mediaUrl: e.target.value }))}
                        placeholder="https://..."
                        className="w-full px-3 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-slate-400 mb-1">ব্যাখ্যা (ঐচ্ছিক)</label>
                    <input
                      type="text"
                      value={qForm.explanation}
                      onChange={(e) => setQForm((prev) => ({ ...prev, explanation: e.target.value }))}
                      placeholder="সঠিক উত্তরের সংক্ষিপ্ত ব্যাখ্যা..."
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      {editingQuestionId ? 'আপডেট করুন' : 'প্রশ্ন সংরক্ষণ করুন'}
                    </button>
                    {editingQuestionId && (
                      <button
                        type="button"
                        onClick={() => setEditingQuestionId(null)}
                        className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm cursor-pointer"
                      >
                        বাতিল
                      </button>
                    )}
                  </div>
                </form>

                <div className="glass-panel rounded-2xl divide-y divide-slate-800/70 overflow-hidden">
                  {questions.map((q) => (
                    <div key={q.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-xs text-cyan-300 mb-1">
                          {q.category} · {q.difficulty} · {q.format}
                        </div>
                        <p className="text-sm font-semibold text-white truncate max-w-2xl">{q.text}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingQuestionId(q.id);
                            setQForm({
                              category: q.category,
                              difficulty: q.difficulty,
                              format: q.format,
                              text: q.text,
                              options: q.options,
                              correctIndex: q.correctIndex,
                              explanation: q.explanation,
                              mediaUrl: q.mediaUrl,
                              active: q.active,
                            });
                          }}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 cursor-pointer"
                          aria-label="সম্পাদনা"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await removeQuestion(q.id);
                            showToast('প্রশ্ন মুছে ফেলা হয়েছে।', 'info');
                            await loadAdminData();
                            await onQuestionsUpdated();
                          }}
                          className="p-2 rounded-lg bg-slate-800 hover:bg-rose-900/50 text-rose-400 cursor-pointer"
                          aria-label="মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {questions.length === 0 && (
                    <div className="p-8 text-center text-sm text-slate-400">
                      Firestore-এ এখনো কোনো প্রশ্ন যুক্ত করা হয়নি।
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: Slideshow Manager */}
            {tab === 'slides' && (
              <div className="space-y-6">
                <form onSubmit={handleSaveSlide} className="glass-panel rounded-2xl p-6 space-y-4">
                  <h2 className="text-lg font-bold text-white">
                    {editingSlideId ? 'স্লাইড সম্পাদনা' : 'নতুন হিরো স্লাইড যুক্ত করুন'}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="শিরোনাম"
                      value={slideForm.title}
                      onChange={(e) => setSlideForm((p) => ({ ...p, title: e.target.value }))}
                      className="px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                    />
                    <input
                      type="text"
                      placeholder="ইমেজ URL (https://...)"
                      value={slideForm.imageUrl}
                      onChange={(e) => setSlideForm((p) => ({ ...p, imageUrl: e.target.value }))}
                      className="px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                    />
                    <input
                      type="text"
                      placeholder="সাবটাইটেল"
                      value={slideForm.subtitle}
                      onChange={(e) => setSlideForm((p) => ({ ...p, subtitle: e.target.value }))}
                      className="px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="CTA বাটন লেখা"
                        value={slideForm.ctaLabel}
                        onChange={(e) => setSlideForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                        className="px-3 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                      />
                      <input
                        type="number"
                        placeholder="ক্রম"
                        value={slideForm.order}
                        onChange={(e) => setSlideForm((p) => ({ ...p, order: Number(e.target.value) }))}
                        className="px-3 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white font-mono"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    স্লাইড সংরক্ষণ করুন
                  </button>
                </form>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {slides.map((s) => (
                    <div key={s.id} className="glass-panel rounded-2xl overflow-hidden">
                      <img src={s.imageUrl} alt={s.title} referrerPolicy="no-referrer" className="w-full h-36 object-cover" />
                      <div className="p-4 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate">{s.title}</div>
                          <div className="text-xs text-slate-400">ক্রম: {toBnDigits(s.order)}</div>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlideId(s.id);
                              setSlideForm({
                                imageUrl: s.imageUrl,
                                title: s.title,
                                subtitle: s.subtitle,
                                ctaLabel: s.ctaLabel,
                                ctaLink: s.ctaLink,
                                order: s.order,
                                active: s.active,
                              });
                            }}
                            className="p-2 rounded-lg bg-slate-800 text-amber-300 cursor-pointer"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await removeSlide(s.id);
                              showToast('স্লাইড মুছে ফেলা হয়েছে।', 'info');
                            }}
                            className="p-2 rounded-lg bg-slate-800 text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: Notice Manager */}
            {tab === 'notices' && (
              <div className="space-y-6">
                <form onSubmit={handleSaveNotice} className="glass-panel rounded-2xl p-6 flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    value={noticeText}
                    onChange={(e) => setNoticeText(e.target.value)}
                    placeholder="নতুন মুভিং নোটিশ লিখুন..."
                    maxLength={300}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-sm text-white"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    {editingNoticeId ? 'আপডেট' : 'নোটিশ যোগ করুন'}
                  </button>
                </form>

                <div className="glass-panel rounded-2xl divide-y divide-slate-800/70">
                  {notices.map((n) => (
                    <div key={n.id} className="p-4 flex items-center justify-between gap-4">
                      <div className="min-w-0">
                        <p className={`text-sm ${n.active ? 'text-white' : 'text-slate-500 line-through'}`}>{n.text}</p>
                        <span className={`text-xs ${n.active ? 'text-emerald-400' : 'text-slate-500'}`}>
                          {n.active ? 'সক্রিয়' : 'নিষ্ক্রিয়'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => updateNotice(n.id, n.text, !n.active)}
                          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 cursor-pointer"
                        >
                          {n.active ? 'বন্ধ করুন' : 'চালু করুন'}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNoticeId(n.id);
                            setNoticeText(n.text);
                          }}
                          className="p-2 rounded-lg bg-slate-800 text-amber-300 cursor-pointer"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeNotice(n.id)}
                          className="p-2 rounded-lg bg-slate-800 text-rose-400 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 5: Payment Requests */}
            {tab === 'payments' && (
              <div className="glass-panel rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 text-xs text-slate-400">
                        <th className="py-3 px-4">ইউজার</th>
                        <th className="py-3 px-4">মাধ্যম ও নম্বর</th>
                        <th className="py-3 px-4">TrxID</th>
                        <th className="py-3 px-4">পরিমাণ</th>
                        <th className="py-3 px-4">অবস্থা</th>
                        <th className="py-3 px-4 text-right">পদক্ষেপ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {payments.map((p) => (
                        <tr key={p.id}>
                          <td className="py-3 px-4">
                            <div className="font-semibold text-white">{p.userName}</div>
                            <div className="text-xs text-slate-400 font-mono">{p.userEmail}</div>
                          </td>
                          <td className="py-3 px-4">
                            <div className="text-slate-200">{p.method}</div>
                            <div className="text-xs text-slate-400 font-mono">{p.senderNumber}</div>
                          </td>
                          <td className="py-3 px-4 font-mono font-bold text-amber-300">{p.trxId}</td>
                          <td className="py-3 px-4 font-mono tabular-nums text-white">৳{toBnDigits(p.amount)}</td>
                          <td className="py-3 px-4 text-xs font-semibold">
                            <span
                              className={
                                p.status === 'approved'
                                  ? 'text-emerald-400'
                                  : p.status === 'rejected'
                                  ? 'text-rose-400'
                                  : 'text-amber-300'
                              }
                            >
                              {p.status === 'approved' ? 'অনুমোদিত' : p.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমাণ'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right">
                            {p.status === 'pending' && (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleApprovePayment(p)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Approve
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleRejectPayment(p.id)}
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 font-semibold text-xs cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                  Reject
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                      {payments.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-10 text-center text-slate-400">
                            কোনো পেমেন্ট অনুরোধ পাওয়া যায়নি।
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB 6: Users & Leaderboard Verification */}
            {tab === 'users' && (
              <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-bold text-white">নিবন্ধিত প্রতিযোগী ও ভেরিফিকেশন</h2>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        exportTop10CSV(leaderboard, users);
                        showToast('টপ ১০ বিজয়ীর CSV ডাউনলোড হয়েছে!', 'success');
                      }}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-200 text-sm font-semibold cursor-pointer"
                    >
                      <Download className="w-4 h-4" />
                      টপ ১০ CSV এক্সপোর্ট
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmResetOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-200 text-sm font-semibold cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      সিজন রিসেট
                    </button>
                  </div>
                </div>

                <div className="glass-panel rounded-2xl overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-800 text-xs text-slate-400">
                          <th className="py-3 px-4">নাম ও ইমেইল</th>
                          <th className="py-3 px-4">ফোন ও বয়স</th>
                          <th className="py-3 px-4">প্রতিষ্ঠান</th>
                          <th className="py-3 px-4">স্কোর ও সময়</th>
                          <th className="py-3 px-4">এন্ট্রি/ক্রেডিট</th>
                          <th className="py-3 px-4 text-right">পদক্ষেপ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/70">
                        {users.map((u) => (
                          <tr key={u.uid} className={u.disqualified ? 'opacity-60 bg-rose-950/15' : ''}>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-white">
                                {u.fullName || 'অসম্পূর্ণ প্রোফাইল'}
                                {u.disqualified && <span className="ml-2 text-xs text-rose-400">(স্থগিত)</span>}
                              </div>
                              <div className="text-xs text-slate-400 font-mono">{u.email}</div>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-300 font-mono tabular-nums">
                              <div>{u.phone || '—'}</div>
                              <div className="text-slate-400">বয়স: {u.age ? toBnDigits(u.age) : '—'}</div>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-300 max-w-[180px] truncate">
                              {u.institution || '—'}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-xs">
                              <div className="text-amber-300 font-bold">{toBnDigits(u.bestScore || 0)}</div>
                              <div className="text-slate-400">{u.bestTimeMs ? formatTimePreciseBn(u.bestTimeMs) : '—'}</div>
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-300 tabular-nums">
                              ফ্রি: {toBnDigits(u.freeEntriesUsed || 0)} · পেইড: {toBnDigits(u.paidCredits || 0)}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => handleToggleDisqualify(u)}
                                className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                                  u.disqualified
                                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                    : 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                                }`}
                              >
                                {u.disqualified ? <ShieldCheck className="w-3.5 h-3.5" /> : <ShieldBan className="w-3.5 h-3.5" />}
                                {u.disqualified ? 'সক্রিয় করুন' : 'বাতিল করুন'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {confirmResetOpen && (
                  <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                    <div className="max-w-md w-full glass-panel rounded-2xl p-6 text-center">
                      <h3 className="text-xl font-bold text-white mb-2">লিডারবোর্ড সিজন রিসেট করবেন?</h3>
                      <p className="text-sm text-slate-400 mb-6">
                        এটি সকল বর্তমান লিডারবোর্ড স্কোর শূন্য করে নতুন সিজন শুরু করবে। পূর্ববর্তী ডেটা মুছে যাবে।
                      </p>
                      <div className="flex gap-3 justify-center">
                        <button
                          type="button"
                          onClick={handleResetSeason}
                          className="px-5 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-sm cursor-pointer"
                        >
                          হ্যাঁ, রিসেট করুন
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmResetOpen(false)}
                          className="px-5 py-2.5 rounded-xl bg-slate-800 text-slate-200 text-sm cursor-pointer"
                        >
                          বাতিল
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB 7: App Settings */}
            {tab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="glass-panel rounded-2xl p-6 max-w-2xl space-y-4">
                <h2 className="text-lg font-bold text-white mb-2">অ্যাপ ও পেমেন্ট সেটিংস</h2>
                <div>
                  <label className="block text-sm text-slate-300 mb-1.5">সিজনের নাম</label>
                  <input
                    type="text"
                    value={settingsForm.seasonName}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, seasonName: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-white text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm text-slate-300 mb-1.5">পেমেন্ট নম্বর</label>
                    <input
                      type="text"
                      value={settingsForm.paymentNumber}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, paymentNumber: e.target.value }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-white text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-300 mb-1.5">এন্ট্রি ফি (৳)</label>
                    <input
                      type="number"
                      min={0}
                      value={settingsForm.entryFee}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, entryFee: Number(e.target.value) }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-white text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-slate-300 mb-1.5">ফ্রি এন্ট্রি সীমা</label>
                    <input
                      type="number"
                      min={0}
                      value={settingsForm.freeEntryLimit}
                      onChange={(e) => setSettingsForm((p) => ({ ...p, freeEntryLimit: Number(e.target.value) }))}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-white text-sm font-mono"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-slate-300 mb-1.5">পেমেন্ট নির্দেশনা</label>
                  <textarea
                    rows={3}
                    value={settingsForm.paymentInstructions}
                    onChange={(e) => setSettingsForm((p) => ({ ...p, paymentInstructions: e.target.value }))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700 text-white text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm cursor-pointer"
                >
                  সেটিংস সংরক্ষণ করুন
                </button>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}
