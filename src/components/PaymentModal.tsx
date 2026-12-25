import { useState, useEffect, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Wallet, Copy, Check, X, Clock, CheckCircle2, XCircle } from 'lucide-react';
import { AppSettings, PaymentMethod, PaymentRequest, UserProfile } from '../types';
import { submitPaymentRequest, fetchMyPayments } from '../services/firestoreService';
import { useToast } from '../context/ToastContext';
import { toBnDigits } from '../data/defaults';

interface PaymentModalProps {
  profile: UserProfile;
  settings: AppSettings;
  onClose: () => void;
}

const METHODS: PaymentMethod[] = ['bKash', 'Nagad', 'Rocket'];

export function PaymentModal({ profile, settings, onClose }: PaymentModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('bKash');
  const [senderNumber, setSenderNumber] = useState(profile.phone || '');
  const [trxId, setTrxId] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [myPayments, setMyPayments] = useState<PaymentRequest[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    fetchMyPayments(profile.uid)
      .then((list) => setMyPayments(list.slice(0, 5)))
      .catch(() => {});
  }, [profile.uid]);

  const handleCopy = () => {
    navigator.clipboard?.writeText(settings.paymentNumber).catch(() => {});
    setCopied(true);
    showToast('পেমেন্ট নম্বর কপি হয়েছে!', 'success');
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!/^[0-9+\-\s]{8,18}$/.test(senderNumber.trim())) {
      showToast('সঠিক প্রেরক মোবাইল নম্বর লিখুন।', 'error');
      return;
    }
    if (trxId.trim().length < 4) {
      showToast('সঠিক Transaction ID (TrxID) লিখুন।', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await submitPaymentRequest({
        userId: profile.uid,
        userName: profile.fullName || profile.email,
        userEmail: profile.email,
        method,
        senderNumber: senderNumber.trim(),
        trxId: trxId.trim().toUpperCase(),
        amount: settings.entryFee,
      });
      showToast('পেমেন্ট অনুরোধ জমা হয়েছে! অ্যাডমিন যাচাই করে ক্রেডিট যুক্ত করবেন।', 'success');
      setTrxId('');
      const updated = await fetchMyPayments(profile.uid);
      setMyPayments(updated.slice(0, 5));
    } catch {
      showToast('পেমেন্ট অনুরোধ জমা দিতে সমস্যা হয়েছে।', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="w-full max-w-lg glass-panel rounded-2xl p-6 max-h-[92vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex items-start justify-between gap-4 mb-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-white">এন্ট্রি ফি পেমেন্ট (৳{toBnDigits(settings.entryFee)})</h2>
              <p className="text-xs text-slate-400">bKash / Nagad / Rocket-এর মাধ্যমে ক্রেডিট যুক্ত করুন</p>
            </div>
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

        {/* Payment Number Box */}
        <div className="rounded-xl bg-[#070D1A] border border-amber-500/30 p-4 mb-5">
          <p className="text-xs text-slate-400 mb-1.5">{settings.paymentInstructions}</p>
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-xs text-amber-300 block">Send Money নম্বর</span>
              <span className="text-xl font-mono tabular-nums font-bold text-white tracking-wider">
                {settings.paymentNumber}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-xs font-semibold cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'কপি হয়েছে' : 'কপি করুন'}
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-200 mb-2">পেমেন্ট মাধ্যম নির্বাচন করুন</label>
            <div className="grid grid-cols-3 gap-2.5">
              {METHODS.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMethod(m)}
                  className={`py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                    method === m
                      ? 'bg-cyan-500/20 border-cyan-400 text-cyan-200'
                      : 'bg-[#070D1A] border-slate-700/80 text-slate-300 hover:border-slate-500'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">প্রেরক নম্বর</label>
              <input
                type="tel"
                value={senderNumber}
                onChange={(e) => setSenderNumber(e.target.value)}
                placeholder="01XXXXXXXXX"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700/80 focus:border-cyan-400 focus:outline-none text-white text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1.5">Transaction ID (TrxID)</label>
              <input
                type="text"
                value={trxId}
                onChange={(e) => setTrxId(e.target.value.toUpperCase())}
                placeholder="যেমন: 9X7A2B1C"
                required
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#070D1A] border border-slate-700/80 focus:border-cyan-400 focus:outline-none text-white text-sm font-mono uppercase"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 font-bold text-sm sm:text-base transition-colors cursor-pointer"
          >
            {submitting ? 'জমা হচ্ছে...' : 'পেমেন্ট অনুরোধ জমা দিন'}
          </button>
        </form>

        {myPayments.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-800">
            <h3 className="text-sm font-semibold text-slate-200 mb-3">আপনার সাম্প্রতিক পেমেন্ট অনুরোধ</h3>
            <div className="space-y-2">
              {myPayments.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between text-xs px-3 py-2.5 rounded-xl bg-[#070D1A] border border-slate-800"
                >
                  <div>
                    <span className="font-mono text-white font-semibold">{p.trxId}</span>
                    <span className="text-slate-500 mx-2">·</span>
                    <span className="text-slate-400">{p.method} · ৳{toBnDigits(p.amount)}</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 font-medium ${
                      p.status === 'approved'
                        ? 'text-emerald-400'
                        : p.status === 'rejected'
                        ? 'text-rose-400'
                        : 'text-amber-300'
                    }`}
                  >
                    {p.status === 'approved' && <CheckCircle2 className="w-3.5 h-3.5" />}
                    {p.status === 'rejected' && <XCircle className="w-3.5 h-3.5" />}
                    {p.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                    {p.status === 'approved' ? 'অনুমোদিত' : p.status === 'rejected' ? 'বাতিল' : 'যাচাই চলছে'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
