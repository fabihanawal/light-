import { Globe2, Leaf, Cpu, Scale, BookOpen, GraduationCap, ArrowRight } from 'lucide-react';
import { CATEGORIES } from '../data/defaults';

const ICON_MAP: Record<string, typeof Globe2> = {
  বিশ্বপরিচয়: Globe2,
  প্রকৃতি: Leaf,
  প্রযুক্তি: Cpu,
  জীবনব্যবস্থা: Scale,
  'ইসলাম ও অন্যান্য ধর্ম': BookOpen,
  'পড়ালেখা/আউট-নলেজ': GraduationCap,
};

interface CategoriesSectionProps {
  onSelectCategory: (category: string) => void;
}

export function CategoriesSection({ onSelectCategory }: CategoriesSectionProps) {
  return (
    <section id="categories" className="max-w-6xl mx-auto px-5 md:px-8 py-16 md:py-20 border-t border-slate-800/70">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
        <div>
          <p className="text-sm text-cyan-400 font-medium mb-1">বিষয়ভিত্তিক চ্যালেঞ্জ</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            জ্ঞানের ৬টি বিভাগ
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onSelectCategory('সব বিভাগ')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber-300 hover:text-amber-200 transition-colors cursor-pointer self-start md:self-auto"
        >
          সব বিভাগ মিশিয়ে খেলুন
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((cat) => {
          const Icon = ICON_MAP[cat.id] ?? BookOpen;
          const iconTone =
            cat.accent === 'amber'
              ? 'text-amber-300 bg-amber-500/12 border-amber-500/25'
              : cat.accent === 'cyan'
              ? 'text-cyan-300 bg-cyan-500/12 border-cyan-500/25'
              : 'text-emerald-300 bg-emerald-500/12 border-emerald-500/25';

          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className="group text-left glass-panel hover:border-amber-500/40 rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer flex flex-col justify-between"
            >
              <div>
                <div className={`w-11 h-11 rounded-xl border flex items-center justify-center mb-4 ${iconTone}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white group-hover:text-amber-300 transition-colors mb-1.5">
                  {cat.name}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{cat.description}</p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 group-hover:text-amber-300 transition-colors">
                এই বিভাগে খেলুন
                <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
