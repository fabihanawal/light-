import { AppSettings, Notice, Question, Slide } from '../types';

export const BRAND = {
  name: 'আলো-অন্ধকার: জ্ঞানকোষ',
  shortName: 'আলো-অন্ধকার',
  slogan: 'খেলতে হলে জানতে হবে, জানতে হলে পড়তে হবে!',
  developer: 'RSTSBD',
  phone: '01755383039',
  phoneIntl: '+8801755383039',
  whatsappUrl: 'https://wa.me/8801755383039',
  telUrl: 'tel:+8801755383039',
  email: 'rstsbd@gmail.com',
} as const;

export const CATEGORIES = [
  {
    id: 'বিশ্বপরিচয়',
    name: 'বিশ্বপরিচয়',
    description: 'দেশ, মহাদেশ, ইতিহাস, রাজধানী ও আন্তর্জাতিক সংস্থা',
    accent: 'amber',
  },
  {
    id: 'প্রকৃতি',
    name: 'প্রকৃতি',
    description: 'উদ্ভিদ, প্রাণীজগৎ, জলবায়ু, নদী ও পরিবেশ',
    accent: 'emerald',
  },
  {
    id: 'প্রযুক্তি',
    name: 'প্রযুক্তি',
    description: 'বিজ্ঞান, মহাকাশ, কম্পিউটার ও আধুনিক উদ্ভাবন',
    accent: 'cyan',
  },
  {
    id: 'জীবনব্যবস্থা',
    name: 'জীবনব্যবস্থা',
    description: 'সমাজ, অর্থনীতি, নাগরিক অধিকার ও মানবিক মূল্যবোধ',
    accent: 'amber',
  },
  {
    id: 'ইসলাম ও অন্যান্য ধর্ম',
    name: 'ইসলাম ও অন্যান্য ধর্ম',
    description: 'ধর্মীয় জ্ঞান, ঐতিহ্য, সংস্কৃতি ও নৈতিক শিক্ষা',
    accent: 'cyan',
  },
  {
    id: 'পড়ালেখা/আউট-নলেজ',
    name: 'পড়ালেখা/আউট-নলেজ',
    description: 'সাহিত্য, খেলাধুলা, সাধারণ জ্ঞান ও সমসাময়িক তথ্য',
    accent: 'emerald',
  },
] as const;

export const PRIZE_STRUCTURE = [
  { rank: 1, label: '১ম স্থান', amount: 1000, amountBn: '৳১,০০০' },
  { rank: 2, label: '২য় স্থান', amount: 750, amountBn: '৳৭৫০' },
  { rank: 3, label: '৩য় স্থান', amount: 550, amountBn: '৳৫৫০' },
  { rank: 4, label: '৪র্থ স্থান', amount: 400, amountBn: '৳৪০০' },
  { rank: 5, label: '৫ম স্থান', amount: 300, amountBn: '৳৩০০' },
  { rank: 6, label: '৬ষ্ঠ স্থান', amount: 250, amountBn: '৳২৫০' },
  { rank: 7, label: '৭ম স্থান', amount: 200, amountBn: '৳২০০' },
  { rank: 8, label: '৮ম স্থান', amount: 150, amountBn: '৳১৫০' },
  { rank: 9, label: '৯ম স্থান', amount: 120, amountBn: '৳১২০' },
  { rank: 10, label: '১০ম স্থান', amount: 100, amountBn: '৳১০০' },
] as const;

export const TOTAL_PRIZE_POOL_BN = '৳৩,৮২০';

export const DEFAULT_SETTINGS: AppSettings = {
  paymentNumber: '01755383039',
  paymentInstructions: 'bKash / Nagad / Rocket (Personal) নম্বরে Send Money করে আপনার Sender Number ও TrxID জমা দিন।',
  entryFee: 20,
  freeEntryLimit: 2,
  seasonName: 'সিজন ১ — জ্ঞানযুদ্ধ',
};

export const DEFAULT_NOTICES: Notice[] = [
  {
    id: 'default-n1',
    text: 'নতুন সিজন শুরু হয়েছে! শীর্ষ ১০ জন বিজয়ীর জন্য মোট ৳৩,৮২০ পুরস্কার।',
    active: true,
  },
  {
    id: 'default-n2',
    text: 'প্রথম ২টি এন্ট্রি সম্পূর্ণ ফ্রি! ৩য় এন্ট্রি থেকে মাত্র ৳২০ দিয়ে অংশগ্রহণ করুন।',
    active: true,
  },
  {
    id: 'default-n3',
    text: 'ভুল বা ভুয়া তথ্য দিয়ে নিবন্ধন করলে বিজয়ী হলেও প্রার্থিতা বাতিল গণ্য হবে।',
    active: true,
  },
  {
    id: 'default-n4',
    text: 'শেষ ৩০ সেকেন্ডে Sudden Death — সঠিক উত্তরে ডাবল পয়েন্ট, ভুলে পেনাল্টি!',
    active: true,
  },
  {
    id: 'default-n5',
    text: 'যেকোনো সহায়তা বা পেমেন্ট যাচাইয়ের জন্য হোয়াটসঅ্যাপ করুন: 01755383039',
    active: true,
  },
];

export const DEFAULT_SLIDES: Slide[] = [
  {
    id: 'default-s1',
    imageUrl: '/src/assets/images/hero_slide_knowledge_1798164727066.jpg',
    title: 'জ্ঞানের আলোয় দূর হোক অন্ধকার',
    subtitle: 'খেলতে হলে জানতে হবে, জানতে হলে পড়তে হবে! ছয়টি ভিন্ন বিভাগে আপনার মেধার পরীক্ষা দিন।',
    ctaLabel: 'খেলা শুরু করুন',
    ctaLink: '#play',
    order: 1,
    active: true,
  },
  {
    id: 'default-s2',
    imageUrl: '/src/assets/images/hero_slide_competition_1798164726471.jpg',
    title: 'টপ ১০ লিডারবোর্ড ও আকর্ষণীয় পুরস্কার',
    subtitle: '১ম স্থান ৳১,০০০ থেকে ১০ম স্থান ৳১০০ — দ্রুততম সময়ে সর্বোচ্চ স্কোর করে জায়গা করে নিন।',
    ctaLabel: 'লিডারবোর্ড দেখুন',
    ctaLink: '#leaderboard',
    order: 2,
    active: true,
  },
  {
    id: 'default-s3',
    imageUrl: '/src/assets/images/hero_slide_cosmos_1798164727494.jpg',
    title: 'স্ট্রিক মাল্টিপ্লায়ার ও Sudden Death',
    subtitle: 'টানা সঠিক উত্তরে 3x পর্যন্ত পয়েন্ট, ৫০/৫০ ও টাইম ফ্রিজ লাইফলাইন নিয়ে খেলুন চূড়ান্ত লড়াই।',
    ctaLabel: 'বিভাগসমূহ দেখুন',
    ctaLink: '#categories',
    order: 3,
    active: true,
  },
];

export const SAMPLE_QUESTIONS: Question[] = [
  {
    id: 'q-1',
    category: 'প্রকৃতি',
    difficulty: 'easy',
    format: 'image',
    text: 'ছবিতে দৃশ্যমান বিশ্বের বৃহত্তম ম্যানগ্রোভ বনভূমিটির নাম কী?',
    options: ['আমাজন বন', 'সুন্দরবন', 'কঙ্গো বনভূমি', 'লাউয়াছড়া বন'],
    correctIndex: 1,
    explanation: 'বাংলাদেশ ও ভারতের উপকূলে বিস্তৃত সুন্দরবন পৃথিবীর বৃহত্তম ম্যানগ্রোভ বনভূমি এবং ইউনেস্কো বিশ্ব ঐতিহ্য।',
    mediaUrl: '/src/assets/images/quiz_sundarbans_1798164727922.jpg',
    active: true,
  },
  {
    id: 'q-2',
    category: 'বিশ্বপরিচয়',
    difficulty: 'medium',
    format: 'image',
    text: 'ছবিতে দেখানো বাংলাদেশের দীর্ঘতম সড়ক ও রেল সেতু "পদ্মা সেতু"-র মূল দৈর্ঘ্য কত কিলোমিটার?',
    options: ['৪.৮ কিমি', '৫.৫ কিমি', '৬.১৫ কিমি', '৭.০২ কিমি'],
    correctIndex: 2,
    explanation: 'পদ্মা বহুমুখী সেতুর মূল দৈর্ঘ্য ৬.১৫ কিলোমিটার এবং এতে ৪১টি স্প্যান রয়েছে।',
    mediaUrl: '/src/assets/images/quiz_padma_bridge_1798164727386.jpg',
    active: true,
  },
  {
    id: 'q-3',
    category: 'প্রযুক্তি',
    difficulty: 'medium',
    format: 'image',
    text: 'দূরবর্তী নক্ষত্র ও মহাজাগতিক বস্তু পর্যবেক্ষণের জন্য আধুনিক টেলিস্কোপের প্রথম ব্যবহারিক উন্নয়ন কে করেছিলেন?',
    options: ['আইজ্যাক নিউটন', 'গ্যালিলিও গ্যালিলি', 'নিকোলাস কোপার্নিকাস', 'জোহানেস কেপলার'],
    correctIndex: 1,
    explanation: '১৬০৯ সালে গ্যালিলিও গ্যালিলি টেলিস্কোপের ব্যাপক উন্নয়ন ঘটিয়ে চাঁদ ও বৃহস্পতির উপগ্রহ পর্যবেক্ষণ করেন।',
    mediaUrl: '/src/assets/images/quiz_telescope_1798164727779.jpg',
    active: true,
  },
  {
    id: 'q-4',
    category: 'বিশ্বপরিচয়',
    difficulty: 'easy',
    format: 'text',
    text: 'জাতিসংঘের বর্তমান সদর দপ্তর কোন শহরে অবস্থিত?',
    options: ['জেনেভা', 'লন্ডন', 'নিউ ইয়র্ক', 'ভিয়েনা'],
    correctIndex: 2,
    explanation: 'জাতিসংঘের সদর দপ্তর যুক্তরাষ্ট্রের নিউ ইয়র্ক শহরে অবস্থিত।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-5',
    category: 'প্রকৃতি',
    difficulty: 'easy',
    format: 'text',
    text: 'উদ্ভিদ সালোকসংশ্লেষণ প্রক্রিয়ায় কোন গ্যাস গ্রহণ করে?',
    options: ['অক্সিজেন', 'নাইট্রোজেন', 'কার্বন ডাই-অক্সাইড', 'হাইড্রোজেন'],
    correctIndex: 2,
    explanation: 'উদ্ভিদ সূর্যের আলোতে কার্বন ডাই-অক্সাইড ও পানি ব্যবহার করে খাদ্য তৈরি করে এবং অক্সিজেন ত্যাগ করে।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-6',
    category: 'প্রযুক্তি',
    difficulty: 'easy',
    format: 'text',
    text: 'কম্পিউটারের মস্তিষ্ক (Brain) বলা হয় কোন অংশটিকে?',
    options: ['RAM', 'CPU', 'Hard Disk', 'Monitor'],
    correctIndex: 1,
    explanation: 'সেন্ট্রাল প্রসেসিং ইউনিট (CPU) কম্পিউটারের সকল গাণিতিক ও যৌক্তিক প্রক্রিয়া নিয়ন্ত্রণ করে।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-7',
    category: 'জীবনব্যবস্থা',
    difficulty: 'medium',
    format: 'text',
    text: 'বাংলাদেশের সংবিধান কবে প্রথম কার্যকর হয়েছিল?',
    options: ['১৬ ডিসেম্বর ১৯৭১', '২৬ মার্চ ১৯৭২', '১৬ ডিসেম্বর ১৯৭২', '২১ ফেব্রুয়ারি ১৯৭৩'],
    correctIndex: 2,
    explanation: '১৯৭২ সালের ৪ নভেম্বর গৃহীত এবং ১৬ ডিসেম্বর ১৯৭২ তারিখ থেকে বাংলাদেশের সংবিধান কার্যকর হয়।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-8',
    category: 'জীবনব্যবস্থা',
    difficulty: 'easy',
    format: 'text',
    text: 'একটি সুস্থ সমাজ গঠনে নাগরিকের সবচেয়ে বড় গুণ কোনটি?',
    options: ['স্বার্থপরতা', 'সততা ও দায়িত্ববোধ', 'উদাসীনতা', 'গুজব ছড়ানো'],
    correctIndex: 1,
    explanation: 'সততা, আইনের প্রতি শ্রদ্ধা এবং পারস্পরিক দায়িত্ববোধ একটি ন্যায়ভিত্তিক ও সুস্থ সমাজ গঠন করে।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-9',
    category: 'ইসলাম ও অন্যান্য ধর্ম',
    difficulty: 'easy',
    format: 'text',
    text: 'পবিত্র কুরআনে মোট কতটি সূরা রয়েছে?',
    options: ['১১২টি', '১১৪টি', '১১৬টি', '১২০টি'],
    correctIndex: 1,
    explanation: 'পবিত্র কুরআনে মোট ১১৪টি সূরা ও ৩০টি পারা রয়েছে।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-10',
    category: 'ইসলাম ও অন্যান্য ধর্ম',
    difficulty: 'medium',
    format: 'text',
    text: 'ইসলামের পঞ্চস্তম্ভের মধ্যে হজ কোন ধরনের ইবাদত?',
    options: ['শুধু শারীরিক', 'শুধু আর্থিক', 'শারীরিক ও আর্থিক উভয়ই', 'ঐচ্ছিক'],
    correctIndex: 2,
    explanation: 'সামর্থ্যবান মুসলিমের জন্য হজ শারীরিক ও আর্থিক উভয় প্রকারের ফরজ ইবাদত।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-11',
    category: 'পড়ালেখা/আউট-নলেজ',
    difficulty: 'easy',
    format: 'text',
    text: 'বিশ্বকবি রবীন্দ্রনাথ ঠাকুর কোন গ্রন্থের জন্য নোবেল পুরস্কার লাভ করেন?',
    options: ['সঞ্চয়িতা', 'গীতাঞ্জলি', 'সোনার তরী', 'বলাকা'],
    correctIndex: 1,
    explanation: '১৯১৩ সালে ইংরেজি "Song Offerings" (গীতাঞ্জলি) কাব্যগ্রন্থের জন্য তিনি সাহিত্যে নোবেল পুরস্কার পান।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-12',
    category: 'পড়ালেখা/আউট-নলেজ',
    difficulty: 'medium',
    format: 'text',
    text: 'আন্তর্জাতিক মাতৃভাষা দিবস প্রতি বছর কত তারিখে পালিত হয়?',
    options: ['১৬ ডিসেম্বর', '২৬ মার্চ', '২১ ফেব্রুয়ারি', '১৪ এপ্রিল'],
    correctIndex: 2,
    explanation: '১৯৯৯ সালে ইউনেস্কো ২১ ফেব্রুয়ারিকে আন্তর্জাতিক মাতৃভাষা দিবস হিসেবে স্বীকৃতি দেয়।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-13',
    category: 'প্রযুক্তি',
    difficulty: 'hard',
    format: 'text',
    text: 'HTTP-এর পূর্ণরূপ কী?',
    options: [
      'HyperText Transfer Protocol',
      'High Transfer Text Process',
      'Hyperlink Transmission Program',
      'Home Text Tracking Protocol',
    ],
    correctIndex: 0,
    explanation: 'HTTP হলো ওয়েব ব্রাউজার ও সার্ভারের মধ্যে তথ্য আদান-প্রদানের মূল প্রোটোকল।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-14',
    category: 'প্রকৃতি',
    difficulty: 'medium',
    format: 'text',
    text: 'পৃথিবীর গভীরতম সমুদ্রখাতের নাম কী?',
    options: ['টঙ্গা ট্রেঞ্চ', 'জাভা ট্রেঞ্চ', 'মারিয়ানা ট্রেঞ্চ', 'পুয়ের্তো রিকো ট্রেঞ্চ'],
    correctIndex: 2,
    explanation: 'প্রশান্ত মহাসাগরে অবস্থিত মারিয়ানা ট্রেঞ্চ পৃথিবীর গভীরতম স্থান (প্রায় ১১ কিমি)।',
    mediaUrl: '',
    active: true,
  },
  {
    id: 'q-15',
    category: 'পড়ালেখা/আউট-নলেজ',
    difficulty: 'hard',
    format: 'text',
    text: 'বাংলাদেশের জাতীয় কবি কাজী নজরুল ইসলামের প্রথম প্রকাশিত কাব্যগ্রন্থ কোনটি?',
    options: ['বিষের বাঁশী', 'অগ্নিবীণা', 'সাম্যবাদী', 'দোলনচাঁপা'],
    correctIndex: 1,
    explanation: '১৯২২ সালে প্রকাশিত "অগ্নিবীণা" কাজী নজরুল ইসলামের প্রথম কাব্যগ্রন্থ।',
    mediaUrl: '',
    active: true,
  },
];

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

export function toBnDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)] ?? d);
}

export function formatTimeBn(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${toBnDigits(min)}:${toBnDigits(String(sec).padStart(2, '0'))}`;
}

export function formatTimePreciseBn(ms: number): string {
  const sec = (Math.max(0, ms) / 1000).toFixed(1);
  return `${toBnDigits(sec)} সে.`;
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
