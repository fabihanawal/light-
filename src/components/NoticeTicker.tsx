import { useMemo } from 'react';
import { Megaphone } from 'lucide-react';
import { Notice } from '../types';
import { shuffleArray } from '../data/defaults';

interface NoticeTickerProps {
  notices: Notice[];
}

export function NoticeTicker({ notices }: NoticeTickerProps) {
  const activeNotices = useMemo(() => {
    const filtered = notices.filter((n) => n.active && n.text.trim().length > 0);
    return shuffleArray(filtered);
  }, [notices]);

  if (activeNotices.length === 0) return null;

  const looped = [...activeNotices, ...activeNotices];

  return (
    <div className="w-full bg-[#090F1E] border-b border-amber-500/15 overflow-hidden h-10 flex items-center">
      <div className="shrink-0 h-full px-3.5 md:px-5 bg-amber-500/15 border-r border-amber-500/20 flex items-center gap-2 text-amber-300 text-xs md:text-sm font-semibold z-10">
        <Megaphone className="w-4 h-4 shrink-0" />
        <span className="whitespace-nowrap">নোটিশ</span>
      </div>
      <div className="flex-1 overflow-hidden relative">
        <div className="animate-notice-marquee flex items-center gap-12 px-6 text-xs md:text-sm text-slate-200">
          {looped.map((item, idx) => (
            <span key={`${item.id}-${idx}`} className="inline-flex items-center gap-12 whitespace-nowrap">
              <span>{item.text}</span>
              <span className="text-amber-500/60" aria-hidden="true">•</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
