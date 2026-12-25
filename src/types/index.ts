export type QuestionDifficulty = 'easy' | 'medium' | 'hard';
export type QuestionFormat = 'text' | 'image' | 'video';
export type PaymentMethod = 'bKash' | 'Nagad' | 'Rocket';
export type PaymentStatus = 'pending' | 'approved' | 'rejected';

export interface AppSettings {
  paymentNumber: string;
  paymentInstructions: string;
  entryFee: number;
  freeEntryLimit: number;
  seasonName: string;
  updatedAt?: unknown;
}

export interface Notice {
  id: string;
  text: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface Slide {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  order: number;
  active: boolean;
  updatedAt?: unknown;
}

export interface Question {
  id: string;
  category: string;
  difficulty: QuestionDifficulty;
  format: QuestionFormat;
  text: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
  mediaUrl: string;
  active: boolean;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  email: string;
  photoURL: string;
  fullName: string;
  phone: string;
  age: number;
  institution: string;
  profileComplete: boolean;
  declarationAccepted: boolean;
  freeEntriesUsed: number;
  paidCredits: number;
  gamesPlayed: number;
  bestScore: number;
  bestTimeMs: number;
  disqualified: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface LeaderboardEntry {
  userId: string;
  displayName: string;
  institution: string;
  bestScore: number;
  bestTimeMs: number;
  gamesPlayed: number;
  disqualified: boolean;
  updatedAt?: unknown;
}

export interface PaymentRequest {
  id: string;
  userId: string;
  userName: string;
  userEmail: string;
  method: PaymentMethod;
  senderNumber: string;
  trxId: string;
  amount: number;
  status: PaymentStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GameSession {
  id?: string;
  userId: string;
  score: number;
  correctCount: number;
  totalQuestions: number;
  maxStreak: number;
  timeTakenMs: number;
  entryType: 'free' | 'paid';
  createdAt?: unknown;
}

export interface GameSummary {
  score: number;
  correctCount: number;
  wrongCount: number;
  totalQuestions: number;
  maxStreak: number;
  timeTakenMs: number;
  entryType: 'free' | 'paid';
  category: string;
}
