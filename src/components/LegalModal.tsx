import { motion } from 'framer-motion';
import { X, ShieldAlert, Lock } from 'lucide-react';
import { BRAND, PRIZE_STRUCTURE, toBnDigits } from '../data/defaults';

interface LegalModalProps {
  mode: 'rules' | 'privacy';
  entryFee: number;
  freeEntryLimit: number;
  onClose: () => void;
}

export function LegalModal({ mode, entryFee, freeEntryLimit, onClose }: LegalModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-2xl glass-panel rounded-2xl p-6 sm:p-7 max-h-[88vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-5 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            {mode === 'rules' ? (
              <ShieldAlert className="w-6 h-6 text-amber-400 shrink-0" />
            ) : (
              <Lock className="w-6 h-6 text-cyan-400 shrink-0" />
            )}
            <h2 className="text-xl font-bold text-white">
              {mode === 'rules' ? 'নিয়মাবলি ও শর্তাবলি' : 'প্রাইভেসি পলিসি'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {mode === 'rules' ? (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <p className="text-amber-200 font-semibold">
              গুরুত্বপূর্ণ সতর্কবার্তা: ভুল, অসম্পূর্ণ বা ভুয়া তথ্য (নাম, মোবাইল নম্বর, বয়স বা শিক্ষা/কর্মস্থল) প্রদান করলে বিজয়ী হলেও সংশ্লিষ্ট প্রতিযোগীর প্রার্থিতা ও পুরস্কার বাতিল বলে গণ্য হবে।
            </p>
            <div>
              <h3 className="text-white font-semibold mb-1.5">১. অংশগ্রহণ ও এন্ট্রি নিয়ম</h3>
              <p>
                প্রতিটি যাচাইকৃত Google অ্যাকাউন্ট থেকে প্রথম {toBnDigits(freeEntryLimit)}টি রাউন্ড সম্পূর্ণ ফ্রি খেলা যাবে। {toBnDigits(freeEntryLimit + 1)}তম রাউন্ড থেকে প্রতিটি এন্ট্রির জন্য ন্যূনতম ৳{toBnDigits(entryFee)} ফি প্রযোজ্য (bKash/Nagad/Rocket-এর মাধ্যমে TrxID যাচাই সাপেক্ষে ক্রেডিট যুক্ত হবে)।
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1.5">২. স্কোরিং ও Sudden Death</h3>
              <p>
                টানা সঠিক উত্তরের মাধ্যমে স্ট্রিক মাল্টিপ্লায়ার 1x, 2x ও 3x পর্যন্ত বৃদ্ধি পাবে। প্রতিটি রাউন্ডে একবার করে ৫০/৫০ এবং টাইম ফ্রিজ (৫ সেকেন্ড) লাইফলাইন ব্যবহার করা যাবে। শেষ ৩০ সেকেন্ড Sudden Death চলাকালে সঠিক উত্তরে ডাবল পয়েন্ট এবং ভুল উত্তরে পেনাল্টি কাটা হবে।
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1.5">৩. টাই-ব্রেকার ও পুরস্কার বিতরণ</h3>
              <p>
                একাধিক প্রতিযোগীর স্কোর সমান হলে কম সময়ে রাউন্ড সম্পন্নকারী (timeTakenMs) এগিয়ে থাকবেন। শীর্ষ ১০ জনের পুরস্কার কাঠামো:{' '}
                {PRIZE_STRUCTURE.map((p) => `${p.label}: ${p.amountBn}`).join(' | ')}।
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1.5">৪. নৈতিকতা ও কর্তৃপক্ষের সিদ্ধান্ত</h3>
              <p>
                যেকোনো ধরনের বট, অটো-ক্লিকার, একাধিক ভুয়া অ্যাকাউন্ট বা অসদুপায় অবলম্বন প্রমাণিত হলে অ্যাকাউন্ট স্থায়ীভাবে নিষিদ্ধ করা হবে। পুরস্কার সংক্রান্ত চূড়ান্ত সিদ্ধান্ত {BRAND.developer} কর্তৃপক্ষ সংরক্ষণ করে।
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
            <div>
              <h3 className="text-white font-semibold mb-1.5">১. সংগৃহীত তথ্য</h3>
              <p>
                Google সাইন-ইন ও প্রোফাইল যাচাইয়ের সময় আমরা আপনার পূর্ণ নাম, ইমেইল ঠিকানা, মোবাইল নম্বর, বয়স এবং শিক্ষা/কর্মস্থলের নাম সংগ্রহ করি।
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1.5">২. তথ্যের নিরাপত্তা ও গোপনীয়তা</h3>
              <p>
                আপনার মোবাইল নম্বর, ইমেইল ও বয়স সর্বজনীন লিডারবোর্ডে কখনোই প্রদর্শিত হয় না। পাবলিক লিডারবোর্ডে শুধুমাত্র নাম, প্রতিষ্ঠানের নাম, স্কোর ও সময় প্রদর্শিত হয়।
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1.5">৩. তথ্যের ব্যবহার</h3>
              <p>
                সংগৃহীত তথ্য শুধুমাত্র প্রতিযোগিতা পরিচালনা, পেমেন্ট TrxID যাচাই এবং বিজয়ীদের পুরস্কার প্রদানের জন্য ব্যবহৃত হয়। কোনো তৃতীয় পক্ষের নিকট আপনার ব্যক্তিগত তথ্য বিক্রি বা হস্তান্তর করা হয় না।
              </p>
            </div>
            <div>
              <h3 className="text-white font-semibold mb-1.5">৪. যোগাযোগ</h3>
              <p>
                গোপনীয়তা সংক্রান্ত যেকোনো প্রশ্নে যোগাযোগ করুন: {BRAND.email} অথবা ফোন/হোয়াটসঅ্যাপ: {BRAND.phone}।
              </p>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
