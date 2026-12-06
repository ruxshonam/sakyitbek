import { Award, CheckCircle2, Download, Lock, Palette, Star, Trash2, Trophy } from 'lucide-react';
import { AppSection, PlayerProgress } from '../types/app';
import { BADGE_DEFINITIONS } from '../utils/storage';
import { GameHudBar } from './GameHudBar';
import { ResilientImage } from './ResilientImage';

interface ProgressViewProps {
  progress: PlayerProgress;
  isMuted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onNavigate: (section: AppSection) => void;
  onDeleteDrawing: (id: string) => void;
}

export function ProgressView({
  progress,
  isMuted,
  onToggleMute,
  onBackHome,
  onNavigate,
  onDeleteDrawing,
}: ProgressViewProps) {
  const handleDownloadDrawing = (title: string, dataUrl: string) => {
    const link = document.createElement('a');
    link.download = `${title.toLowerCase().replace(/\s+/g, '-') || 'rasm'}.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-8">
      <GameHudBar
        title="Mening Yutuqlarim va Galereya"
        subtitle="To‘plangan yulduzchalar, nishonlar va chizgan rasmlaringiz"
        stars={progress.stars}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onBackHome={onBackHome}
      />

      {/* Summary metrics strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" aria-hidden="true" />
            <span>Jami yulduzlar</span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 mt-2 tabular-nums">
            {progress.stars}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Trophy className="w-4 h-4 text-sky-600" aria-hidden="true" />
            <span>Yakunlangan o‘yinlar</span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 mt-2 tabular-nums">
            {progress.gamesPlayed}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Award className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <span>Ochilgan nishonlar</span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 mt-2 tabular-nums">
            {progress.unlockedBadges.length} / {BADGE_DEFINITIONS.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
            <Palette className="w-4 h-4 text-rose-600" aria-hidden="true" />
            <span>Saqlangan rasmlar</span>
          </div>
          <p className="font-display text-3xl font-bold text-slate-900 mt-2 tabular-nums">
            {progress.drawings.length}
          </p>
        </div>
      </div>

      {/* Achievement Badges */}
      <div className="space-y-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Yutuq nishonlari</h2>
          <p className="text-sm text-slate-600 mt-1">
            O‘yinlar o‘ynab va rasm chizib barcha 6 ta nishonni oching.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = progress.unlockedBadges.includes(badge.id);
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-5 flex flex-col justify-between gap-4 ${
                  unlocked
                    ? 'bg-white border-emerald-300 shadow-xs'
                    : 'bg-slate-50/80 border-slate-200'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                      unlocked
                        ? 'bg-emerald-50 text-emerald-600'
                        : 'bg-slate-200/70 text-slate-400'
                    }`}
                  >
                    {unlocked ? (
                      <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                    ) : (
                      <Lock className="w-5 h-5" aria-hidden="true" />
                    )}
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      unlocked ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    {unlocked ? 'Ochilgan' : badge.requiredText}
                  </span>
                </div>

                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">{badge.title}</h3>
                  <p className="text-sm text-slate-600 mt-1 leading-relaxed">{badge.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Saved Drawings Gallery */}
      <div className="space-y-4 pt-2 border-t border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">Mening rasmlar galereyam</h2>
            <p className="text-sm text-slate-600 mt-1">
              Ijod studiyasida yaratgan ishlaringiz shu yerda saqlanadi.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('studio')}
            className="px-4 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Yangi rasm chizish
          </button>
        </div>

        {progress.drawings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center mx-auto">
              <Palette className="w-7 h-7" aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h3 className="font-display text-xl font-bold text-slate-900">
                Hali saqlangan rasmlar yo‘q
              </h3>
              <p className="text-sm text-slate-600 max-w-md mx-auto">
                Ijod studiyasiga o‘tib chiroyli rasm chizing va «Galereyaga saqlash» tugmasini bosing.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('studio')}
              className="px-5 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              Studiyani ochish
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {progress.drawings.map((drawing) => (
              <article
                key={drawing.id}
                className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs flex flex-col"
              >
                <div className="aspect-[5/3] bg-slate-50 border-b border-slate-100">
                  <ResilientImage
                    src={drawing.dataUrl}
                    alt={`${drawing.title} chizilgan rasm`}
                    className="w-full h-full object-contain bg-white"
                    fallbackTitle={drawing.title}
                  />
                </div>
                <div className="p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-slate-900 truncate">
                      {drawing.title}
                    </h3>
                    <p className="text-xs text-slate-500">{drawing.createdAt}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label={`${drawing.title} rasmini yuklab olish`}
                      onClick={() => handleDownloadDrawing(drawing.title, drawing.dataUrl)}
                      className="p-2.5 min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
                    >
                      <Download className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      aria-label={`${drawing.title} rasmini o‘chirish`}
                      onClick={() => onDeleteDrawing(drawing.id)}
                      className="p-2.5 min-h-[40px] min-w-[40px] rounded-xl border border-slate-200 hover:bg-rose-50 hover:border-rose-200 text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
