import { Phone, Mail, MessageCircle } from 'lucide-react';
import { BRAND } from '../data/defaults';

interface FooterProps {
  onOpenLegal: (mode: 'rules' | 'privacy') => void;
}

export function Footer({ onOpenLegal }: FooterProps) {
  return (
    <footer className="border-t border-slate-800/80 bg-[#050811]">
      <div className="max-w-6xl mx-auto px-5 md:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800/70">
          <div className="md:col-span-5">
            <h3 className="text-xl font-bold text-white mb-2">{BRAND.name}</h3>
            <p className="text-sm text-amber-300/90 mb-3">{BRAND.slogan}</p>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              বাংলা ভাষাভাষীদের জন্য আধুনিক এডুটেইনমেন্ট কুইজ প্ল্যাটফর্ম। খেলুন, শিখুন এবং শীর্ষ ১০ বিজয়ীর তালিকায় জায়গা করে নিন।
            </p>
          </div>

          <div className="md:col-span-4">
            <h4 className="text-sm font-semibold text-white mb-3">যোগাযোগ ও সহায়তা</h4>
            <div className="space-y-2.5 text-sm text-slate-300">
              <a
                href={BRAND.telUrl}
                className="flex items-center gap-2.5 hover:text-amber-300 transition-colors font-mono tabular-nums"
              >
                <Phone className="w-4 h-4 text-amber-400 shrink-0" />
                {BRAND.phone}
              </a>
              <a
                href={BRAND.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2.5 hover:text-emerald-300 transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                WhatsApp: <span className="font-mono tabular-nums">{BRAND.phone}</span>
              </a>
              <a
                href={`mailto:${BRAND.email}`}
                className="flex items-center gap-2.5 hover:text-cyan-300 transition-colors font-mono"
              >
                <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                {BRAND.email}
              </a>
            </div>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-sm font-semibold text-white mb-3">গুরুত্বপূর্ণ লিংক</h4>
            <div className="flex flex-col items-start gap-2.5 text-sm text-slate-300">
              <button
                type="button"
                onClick={() => onOpenLegal('rules')}
                className="hover:text-amber-300 transition-colors cursor-pointer text-left"
              >
                নিয়মাবলি ও শর্তাবলি
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal('privacy')}
                className="hover:text-cyan-300 transition-colors cursor-pointer text-left"
              >
                প্রাইভেসি পলিসি
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm text-slate-400">
          <p>© {new Date().getFullYear()} {BRAND.name}। সর্বস্বত্ব সংরক্ষিত।</p>
          <p>
            Developed by <span className="text-amber-300 font-semibold">{BRAND.developer}</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
