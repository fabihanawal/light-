import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, X } from 'lucide-react';
import { UserProfile } from '../types';
import { completeUserProfile } from '../services/firestoreService';
import { useToast } from '../context/ToastContext';

interface ProfileModalProps {
  profile: UserProfile;
  isMandatory: boolean;
  onClose?: () => void;
  onSaved: () => Promise<void>;
}

export function ProfileModal({ profile, isMandatory, onClose, onSaved }: ProfileModalProps) {
  const [fullName, setFullName] = useState(profile.fullName || '');
  const [phone, setPhone] = useState(profile.phone || '');
  const [age, setAge] = useState(profile.age ? String(profile.age) : '');
  const [institution, setInstitution] = useState(profile.institution || '');
  const [accepted, setAccepted] = useState(Boolean(profile.declarationAccepted));
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const numericAge = Number(age);
    if (fullName.trim().length < 2) {
      showToast('অনুগ্রহ করে আপনার পূর্ণ নাম লিখুন।', 'error');
      return;
    }
    if (!/^[0-9+\-\s]{8,18}$/.test(phone.trim())) {
      showToast('অনুগ্রহ করে একটি সঠিক মোবাইল নাম্বার লিখুন।', 'error');
      return;
    }
    if (!Number.isFinite(numericAge) || numericAge < 5 || numericAge > 100) {
      showToast('সঠিক বয়স লিখুন (৫–১০০ বছর)।', 'error');
      return;
    }
    if (institution.trim().length < 2) {
      showToast('শিক্ষা প্রতিষ্ঠান ও ক্লাস অথবা কর্মরত প্রতিষ্ঠানের নাম লিখুন।', 'error');
      return;
    }
    if (!accepted) {
      showToast('তথ্য সঠিক হওয়ার ঘোষণা বক্সে টিক দিন।', 'error');
      return;
    }

    setSaving(true);
    try {
      await completeUserProfile(profile.uid, {
        fullName: fullName.trim(),
        phone: phone.trim(),
        age: numericAge,
        institution: institution.trim(),
        photoURL: profile.photoURL || '',
      });
      await onSaved();
      showToast('প্রোফাইল সফলভাবে সংরক্ষিত হয়েছে!', 'success');
      if (onClose) onClose();
    } catch {
      showToast('প্রোফাইল সংরক্ষণে সমস্যা হয়েছে। আবার চেষ্টা করুন।', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="w-full max-w-lg glass-panel rounded-2xl p-6 sm:p-7 max-h-[92vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">প্রোফাইল তথ্য যাচাইকরণ</h2>
              <p className="text-xs text-slate-400">খেলায় অংশগ্রহণের আগে সঠিক তথ্য দিয়ে নিবন্ধন সম্পন্ন করুন</p>
            </div>
          </div>
          {!isMandatory && onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 cursor-pointer"
              aria-label="বন্ধ করুন"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1.5">পূর্ণ নাম</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="যেমন: মো. তানভীর আহমেদ"
              maxLength={120}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700/80 focus:border-amber-400 focus:outline-none text-white text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">মোবাইল নাম্বার</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="017XXXXXXXX"
                maxLength={24}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700/80 focus:border-amber-400 focus:outline-none text-white text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">বয়স</label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                placeholder="যেমন: ২০"
                min={5}
                max={100}
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700/80 focus:border-amber-400 focus:outline-none text-white text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-200 mb-1.5">
              শিক্ষা প্রতিষ্ঠান ও ক্লাস অথবা কর্মরত প্রতিষ্ঠানের নাম
            </label>
            <input
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              placeholder="যেমন: ঢাকা কলেজ, এইচএসসি ২য় বর্ষ / সফটওয়্যার ইঞ্জিনিয়ার"
              maxLength={180}
              required
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700/80 focus:border-amber-400 focus:outline-none text-white text-sm"
            />
          </div>

          <label className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-500/8 border border-amber-500/25 cursor-pointer">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-1 w-4 h-4 accent-amber-500 shrink-0"
            />
            <span className="text-xs sm:text-sm text-amber-100/95 leading-relaxed">
              আমি নিশ্চিত করছি যে উপরের সকল তথ্য সঠিক। ভুল তথ্য প্রমাণিত হলে বিজয়ী হলেও আমার প্রার্থিতা বাতিল গণ্য হবে।
            </span>
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-sm sm:text-base transition-colors cursor-pointer"
          >
            {saving ? 'সংরক্ষণ হচ্ছে...' : 'তথ্য সংরক্ষণ করে এগিয়ে যান'}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
