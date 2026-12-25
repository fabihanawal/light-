import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase/config';
import {
  AppSettings,
  GameSession,
  LeaderboardEntry,
  Notice,
  PaymentMethod,
  PaymentRequest,
  PaymentStatus,
  Question,
  Slide,
  UserProfile,
} from '../types';
import { DEFAULT_SETTINGS } from '../data/defaults';

function clampString(val: string, max: number): string {
  return String(val ?? '').trim().slice(0, max);
}

// --- Settings ---
export async function fetchSettings(): Promise<AppSettings> {
  const path = 'settings/global';
  try {
    const snap = await getDoc(doc(db, 'settings', 'global'));
    if (!snap.exists()) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...(snap.data() as Partial<AppSettings>) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings: Omit<AppSettings, 'updatedAt'>): Promise<void> {
  const path = 'settings/global';
  try {
    await setDoc(doc(db, 'settings', 'global'), {
      paymentNumber: clampString(settings.paymentNumber, 24),
      paymentInstructions: clampString(settings.paymentInstructions, 320),
      entryFee: Math.max(0, Math.min(10000, Number(settings.entryFee) || 20)),
      freeEntryLimit: Math.max(0, Math.min(50, Math.floor(Number(settings.freeEntryLimit) || 2))),
      seasonName: clampString(settings.seasonName || DEFAULT_SETTINGS.seasonName, 80),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

// --- Notices ---
export function subscribeNotices(
  onData: (items: Notice[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'notices'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<Notice, 'id'>),
      }));
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, 'notices');
    }
  );
}

export async function createNotice(text: string, active = true): Promise<void> {
  try {
    await addDoc(collection(db, 'notices'), {
      text: clampString(text, 300),
      active: Boolean(active),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'notices');
  }
}

export async function updateNotice(id: string, text: string, active: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'notices', id), {
      text: clampString(text, 300),
      active: Boolean(active),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `notices/${id}`);
  }
}

export async function removeNotice(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'notices', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `notices/${id}`);
  }
}

// --- Slideshow ---
export function subscribeSlides(
  onData: (items: Slide[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'slides'), limit(30));
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...(d.data() as Omit<Slide, 'id'>) }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
      onData(list);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, 'slides');
    }
  );
}

export async function saveSlide(data: Omit<Slide, 'id' | 'updatedAt'>, id?: string): Promise<void> {
  const payload = {
    imageUrl: clampString(data.imageUrl, 1000),
    title: clampString(data.title, 150),
    subtitle: clampString(data.subtitle, 300),
    ctaLabel: clampString(data.ctaLabel, 60),
    ctaLink: clampString(data.ctaLink, 200),
    order: Math.max(0, Math.min(1000, Number(data.order) || 0)),
    active: Boolean(data.active),
    updatedAt: serverTimestamp(),
  };
  try {
    if (id) {
      await updateDoc(doc(db, 'slides', id), payload);
    } else {
      await addDoc(collection(db, 'slides'), payload);
    }
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, id ? `slides/${id}` : 'slides');
  }
}

export async function removeSlide(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'slides', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `slides/${id}`);
  }
}

// --- Questions ---
export async function fetchQuestions(): Promise<Question[]> {
  try {
    const q = query(collection(db, 'questions'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Question, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'questions');
    throw err;
  }
}

export async function saveQuestion(data: Omit<Question, 'id' | 'updatedAt'>, id?: string): Promise<void> {
  const cleanOptions = data.options.map((opt) => clampString(opt, 200)) as [string, string, string, string];
  const payload = {
    category: clampString(data.category, 80),
    difficulty: data.difficulty,
    format: data.format,
    text: clampString(data.text, 600),
    options: cleanOptions,
    correctIndex: Math.max(0, Math.min(3, Math.floor(Number(data.correctIndex) || 0))),
    explanation: clampString(data.explanation, 600),
    mediaUrl: clampString(data.mediaUrl, 1000),
    active: Boolean(data.active),
    updatedAt: serverTimestamp(),
  };
  try {
    if (id) {
      await updateDoc(doc(db, 'questions', id), payload);
    } else {
      await addDoc(collection(db, 'questions'), payload);
    }
  } catch (err) {
    handleFirestoreError(err, id ? OperationType.UPDATE : OperationType.CREATE, id ? `questions/${id}` : 'questions');
  }
}

export async function removeQuestion(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'questions', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `questions/${id}`);
  }
}

// --- Leaderboard (Public Split Collection, No PII) ---
export function subscribeLeaderboard(
  onData: (entries: LeaderboardEntry[]) => void,
  onError?: (err: unknown) => void
) {
  const q = query(collection(db, 'leaderboard'), orderBy('bestScore', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const entries = snap.docs
        .map((d) => d.data() as LeaderboardEntry)
        .filter((e) => !e.disqualified && e.bestScore > 0)
        .sort((a, b) => {
          if (b.bestScore !== a.bestScore) return b.bestScore - a.bestScore;
          return (a.bestTimeMs || 9999999) - (b.bestTimeMs || 9999999);
        });
      onData(entries);
    },
    (err) => {
      if (onError) onError(err);
      else handleFirestoreError(err, OperationType.LIST, 'leaderboard');
    }
  );
}

// --- User Profile ---
export async function completeUserProfile(
  uid: string,
  input: {
    fullName: string;
    phone: string;
    age: number;
    institution: string;
    photoURL: string;
  }
): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', uid), {
      fullName: clampString(input.fullName, 120),
      phone: clampString(input.phone, 24),
      age: Math.max(5, Math.min(100, Math.floor(Number(input.age) || 18))),
      institution: clampString(input.institution, 180),
      photoURL: clampString(input.photoURL, 1000),
      profileComplete: true,
      declarationAccepted: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function consumeEntryCredit(
  uid: string,
  entryType: 'free' | 'paid',
  profile: UserProfile
): Promise<void> {
  try {
    if (entryType === 'free') {
      await updateDoc(doc(db, 'users', uid), {
        freeEntriesUsed: (profile.freeEntriesUsed || 0) + 1,
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'users', uid), {
        paidCredits: Math.max(0, (profile.paidCredits || 0) - 1),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function recordGameResult(
  profile: UserProfile,
  result: {
    score: number;
    correctCount: number;
    totalQuestions: number;
    maxStreak: number;
    timeTakenMs: number;
    entryType: 'free' | 'paid';
  }
): Promise<boolean> {
  const uid = profile.uid;
  const currentBest = profile.bestScore || 0;
  const currentBestTime = profile.bestTimeMs || 0;
  const isNewBest =
    result.score > currentBest ||
    (result.score === currentBest &&
      result.score > 0 &&
      (currentBestTime === 0 || result.timeTakenMs < currentBestTime));

  const nextBestScore = Math.max(currentBest, Math.max(0, Math.round(result.score)));
  const nextBestTimeMs = isNewBest ? Math.max(100, Math.round(result.timeTakenMs)) : currentBestTime;
  const nextGamesPlayed = (profile.gamesPlayed || 0) + 1;

  try {
    await updateDoc(doc(db, 'users', uid), {
      gamesPlayed: nextGamesPlayed,
      bestScore: nextBestScore,
      bestTimeMs: nextBestTimeMs,
      updatedAt: serverTimestamp(),
    });

    await setDoc(doc(db, 'leaderboard', uid), {
      userId: uid,
      displayName: clampString(profile.fullName || profile.email.split('@')[0], 120),
      institution: clampString(profile.institution || '', 180),
      bestScore: nextBestScore,
      bestTimeMs: nextBestTimeMs,
      gamesPlayed: nextGamesPlayed,
      disqualified: Boolean(profile.disqualified),
      updatedAt: serverTimestamp(),
    });

    const sessionPayload: Omit<GameSession, 'id'> = {
      userId: uid,
      score: Math.max(0, Math.round(result.score)),
      correctCount: Math.max(0, Math.round(result.correctCount)),
      totalQuestions: Math.max(1, Math.round(result.totalQuestions)),
      maxStreak: Math.max(0, Math.round(result.maxStreak)),
      timeTakenMs: Math.max(0, Math.round(result.timeTakenMs)),
      entryType: result.entryType,
      createdAt: serverTimestamp(),
    };
    await addDoc(collection(db, 'sessions'), sessionPayload);
    return isNewBest;
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
    throw err;
  }
}

// --- Payments ---
export async function submitPaymentRequest(input: {
  userId: string;
  userName: string;
  userEmail: string;
  method: PaymentMethod;
  senderNumber: string;
  trxId: string;
  amount: number;
}): Promise<void> {
  try {
    await addDoc(collection(db, 'payments'), {
      userId: input.userId,
      userName: clampString(input.userName, 120),
      userEmail: clampString(input.userEmail, 160),
      method: input.method,
      senderNumber: clampString(input.senderNumber, 20),
      trxId: clampString(input.trxId.toUpperCase(), 48),
      amount: Math.max(1, Math.min(10000, Number(input.amount) || 20)),
      status: 'pending' as PaymentStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'payments');
  }
}

export async function fetchMyPayments(uid: string): Promise<PaymentRequest[]> {
  try {
    const q = query(collection(db, 'payments'), where('userId', '==', uid), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({
      id: d.id,
      ...(d.data() as Omit<PaymentRequest, 'id'>),
    }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'payments');
    throw err;
  }
}

// --- Admin Operations ---
export async function fetchAllUsersAdmin(): Promise<UserProfile[]> {
  try {
    const q = query(collection(db, 'users'), limit(200));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as UserProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'users');
    throw err;
  }
}

export async function fetchAllPaymentsAdmin(): Promise<PaymentRequest[]> {
  try {
    const q = query(collection(db, 'payments'), limit(200));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRequest, 'id'>) }))
      .sort((a, b) => {
        if (a.status === 'pending' && b.status !== 'pending') return -1;
        if (a.status !== 'pending' && b.status === 'pending') return 1;
        return 0;
      });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'payments');
    throw err;
  }
}

export async function fetchAllSessionsAdmin(): Promise<GameSession[]> {
  try {
    const q = query(collection(db, 'sessions'), limit(300));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GameSession, 'id'>) }));
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'sessions');
    throw err;
  }
}

export async function approvePaymentAdmin(payment: PaymentRequest): Promise<void> {
  try {
    const userRef = doc(db, 'users', payment.userId);
    const userSnap = await getDoc(userRef);
    const currentCredits = userSnap.exists() ? Number(userSnap.data().paidCredits || 0) : 0;

    const batch = writeBatch(db);
    batch.update(doc(db, 'payments', payment.id), {
      status: 'approved',
      updatedAt: serverTimestamp(),
    });
    if (userSnap.exists()) {
      batch.update(userRef, {
        paidCredits: currentCredits + 1,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `payments/${payment.id}`);
  }
}

export async function rejectPaymentAdmin(paymentId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'payments', paymentId), {
      status: 'rejected',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `payments/${paymentId}`);
  }
}

export async function toggleUserDisqualifyAdmin(uid: string, disqualified: boolean): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      disqualified,
      updatedAt: serverTimestamp(),
    });
    const lbRef = doc(db, 'leaderboard', uid);
    const lbSnap = await getDoc(lbRef);
    if (lbSnap.exists()) {
      batch.update(lbRef, {
        disqualified,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
  }
}

export async function resetLeaderboardSeasonAdmin(): Promise<void> {
  try {
    const lbSnap = await getDocs(query(collection(db, 'leaderboard'), limit(200)));
    const batch = writeBatch(db);
    lbSnap.docs.forEach((d) => batch.delete(d.ref));

    const userSnap = await getDocs(query(collection(db, 'users'), limit(200)));
    userSnap.docs.forEach((d) => {
      batch.update(d.ref, {
        bestScore: 0,
        bestTimeMs: 0,
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'leaderboard');
  }
}

export function exportTop10CSV(entries: LeaderboardEntry[], users: UserProfile[]): void {
  const userMap = new Map(users.map((u) => [u.uid, u]));
  const headers = ['Rank', 'Name', 'Institution', 'Email', 'Phone', 'Age', 'Best Score', 'Time (ms)', 'Games Played'];
  const rows = entries.slice(0, 10).map((entry, idx) => {
    const u = userMap.get(entry.userId);
    return [
      idx + 1,
      entry.displayName,
      entry.institution,
      u?.email ?? '',
      u?.phone ?? '',
      u?.age ?? '',
      entry.bestScore,
      entry.bestTimeMs,
      entry.gamesPlayed,
    ].map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',');
  });
  const csv = '\uFEFF' + [headers.join(','), ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'alo-andhakar-top10-winners.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
