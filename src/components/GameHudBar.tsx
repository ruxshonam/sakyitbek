import { ArrowLeft, Volume2, VolumeX, Star } from 'lucide-react';

interface GameHudBarProps {
  title: string;
  subtitle?: string;
  stars: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  rightMetric?: string;
}

export function GameHudBar({
  title,
  subtitle,
  stars,
  isMuted,
  onToggleMute,
  onBackHome,
  rightMetric,
}: GameHudBarProps) {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-xs">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Orqaga</span>
        </button>
        <div className="min-w-0">
          <h1 className="font-display text-lg sm:text-xl font-bold text-slate-900 truncate">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xs text-slate-500 truncate">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-4 shrink-0">
        {rightMetric && (
          <span className="text-sm font-mono font-bold tabular-nums text-slate-700">
            {rightMetric}
          </span>
        )}
        <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 tabular-nums">
          <Star className="w-4 h-4 text-amber-500 fill-amber-400" aria-hidden="true" />
          <span>{stars} yulduz</span>
        </div>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? 'Ovozni yoqish' : 'Ovozni o‘chirish'}
          className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span className="hidden sm:inline">Ovoz o‘chiq</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4 text-sky-600" aria-hidden="true" />
              <span className="hidden sm:inline">Ovoz yoniq</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
