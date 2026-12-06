import { useState } from 'react';
import { ArrowRight, Award, Music, Palette, Star, Volume2, VolumeX } from 'lucide-react';
import { ArtStudio } from './components/ArtStudio';
import { MathGame } from './components/MathGame';
import { MemoryGame } from './components/MemoryGame';
import { MusicStudio } from './components/MusicStudio';
import { ProgressView } from './components/ProgressView';
import { ResilientImage } from './components/ResilientImage';
import { TopBar } from './components/TopBar';
import { WordGame } from './components/WordGame';
import { AppSection, PlayerProgress, SavedDrawing } from './types/app';
import { soundEngine } from './utils/sound';
import {
  addSavedDrawing,
  BADGE_DEFINITIONS,
  deleteSavedDrawing,
  loadProgress,
  saveProgress,
} from './utils/storage';

interface ActivityCardItem {
  id: AppSection;
  kicker: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  ctaLabel: string;
}

const ACTIVITIES: ActivityCardItem[] = [
  {
    id: 'memory',
    kicker: 'O‘yin · 4–12 yosh · Xotira',
    title: 'Xotira Kartalari',
    description:
      'Bir xil hayvonlar, mevalar va kosmik rasmlarni topib juftlang. Uchta qiyinlik darajasi bilan diqqatni charxlang.',
    image: '/src/assets/images/card_memory_forest_1796554305830.jpg',
    imageAlt: 'Xotira kartalari o‘yini uchun boyqush va quyoncha rasmi',
    ctaLabel: 'O‘ynash',
  },
  {
    id: 'math',
    kicker: 'O‘yin · 5–12 yosh · Matematika',
    title: 'Quvnoq Matematika',
    description:
      'Rangli sanash sharlari yordamida qo‘shish, ayirish va ko‘paytirishni o‘rganing hamda yuqori ball to‘plang.',
    image: '/src/assets/images/card_math_blocks_1796554305736.jpg',
    imageAlt: 'Rangli kubiklar va olmalar bilan matematika mashg‘uloti',
    ctaLabel: 'Hisoblash',
  },
  {
    id: 'words',
    kicker: 'O‘yin · 5–11 yosh · Savodxonlik',
    title: 'So‘z Topish',
    description:
      'Rasm va qisqa topishmoqqa qarab harflardan o‘zbekcha so‘zlar yasang. Yangi so‘zlarni o‘yin orqali eslab qoling.',
    image: '/src/assets/images/card_word_letters_1796554306196.jpg',
    imageAlt: 'Harf kubiklari va ochiq ertak kitobi',
    ctaLabel: 'So‘z tuzish',
  },
  {
    id: 'studio',
    kicker: 'Ijod qilish · Barcha yoshdagilar',
    title: 'Rasm va Stiker Studiyasi',
    description:
      'Tayyor andozalarni bo‘yang, yorqin ranglar bilan rasm chizing, stikerlar yopishtiring va rasmingizni yuklab oling.',
    image: '/src/assets/images/card_art_studio_1796554306441.jpg',
    imageAlt: 'Bo‘yoqlar, mo‘yqalamlar va qog‘oz raketa bilan bolalar ijod stoli',
    ctaLabel: 'Chizishni boshlash',
  },
];

export default function App() {
  const [activeSection, setActiveSection] = useState<AppSection>('home');
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [isMuted, setIsMuted] = useState<boolean>(() => soundEngine.isMuted());

  const handleNavigate = (section: AppSection) => {
    soundEngine.playPop();
    setActiveSection(section);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleMute = () => {
    const nextMuted = soundEngine.toggleMute();
    setIsMuted(nextMuted);
  };

  const handleMemoryComplete = (earnedStars: number) => {
    setProgress((prev) =>
      saveProgress({
        ...prev,
        stars: prev.stars + earnedStars,
        gamesPlayed: prev.gamesPlayed + 1,
        memoryWins: prev.memoryWins + 1,
      })
    );
  };

  const handleMathComplete = (score: number, earnedStars: number) => {
    setProgress((prev) =>
      saveProgress({
        ...prev,
        stars: prev.stars + earnedStars,
        gamesPlayed: prev.gamesPlayed + 1,
        mathBestScore: Math.max(prev.mathBestScore, score),
      })
    );
  };

  const handleWordsComplete = (solvedCount: number, earnedStars: number) => {
    setProgress((prev) =>
      saveProgress({
        ...prev,
        stars: prev.stars + earnedStars,
        gamesPlayed: prev.gamesPlayed + 1,
        wordsSolved: prev.wordsSolved + solvedCount,
      })
    );
  };

  const handleSongComplete = (earnedStars: number) => {
    setProgress((prev) =>
      saveProgress({
        ...prev,
        stars: prev.stars + earnedStars,
        songsPlayed: prev.songsPlayed + 1,
      })
    );
  };

  const handleSaveDrawing = (drawing: SavedDrawing) => {
    setProgress((prev) => addSavedDrawing(prev, drawing));
  };

  const handleDeleteDrawing = (id: string) => {
    soundEngine.playPop();
    setProgress((prev) => deleteSavedDrawing(prev, id));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      <TopBar activeSection={activeSection} onNavigate={handleNavigate} />

      <main className="flex-1">
        {activeSection === 'home' && (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-12">
            {/* Hero 2-Column Split */}
            <section className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm grid lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
                <div className="space-y-4">
                  <p className="text-xs sm:text-sm font-semibold text-sky-700">
                    Bolalar uchun o‘yin va ijod maydoni · 4–12 yosh
                  </p>
                  <h1 className="font-display text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-[1.12] headline-balance">
                    O‘ynang, o‘ylang va o‘z qo‘lingiz bilan yarating
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                    Zukko maydonida bolalar xotira kartalarini juftlaydi, rasmli misollarni yechadi, o‘zbekcha so‘zlar tuzadi, ksilofonda kuy chaladi va rasm chizadi.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleNavigate('memory')}
                    className="inline-flex items-center gap-2 px-6 py-3.5 min-h-[48px] rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white font-semibold text-base transition-all whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
                  >
                    <span>O‘yinlarni boshlash</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleNavigate('studio')}
                    className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[48px] rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-base transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Palette className="w-4 h-4 text-sky-600" aria-hidden="true" />
                    <span>Ijod studiyasi</span>
                  </button>
                </div>
              </div>

              <div className="lg:col-span-6 min-h-[260px] lg:min-h-[420px] bg-slate-100">
                <ResilientImage
                  src="/src/assets/images/hero_kids_playground_1796554305849.jpg"
                  alt="Bolalar uchun rangli kubiklar, qalamlar va ertak kitobi bilan bezatilgan stol"
                  className="w-full h-full object-cover"
                  fallbackTitle="Zukko Bolalar Maydoni"
                />
              </div>
            </section>

            {/* Full-width 4-Column Quick Progress & Audio Strip below Hero */}
            <section
              aria-label="Shaxsiy natijalar"
              className="grid grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Yulduzlarim</p>
                  <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {progress.stars}
                  </p>
                </div>
                <Star className="w-6 h-6 text-amber-500 fill-amber-400 shrink-0" aria-hidden="true" />
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Yutuq nishonlari</p>
                  <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {progress.unlockedBadges.length} / {BADGE_DEFINITIONS.length}
                  </p>
                </div>
                <Award className="w-6 h-6 text-emerald-600 shrink-0" aria-hidden="true" />
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl px-5 py-4 flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-slate-500">Chizilgan rasmlar</p>
                  <p className="font-display text-2xl font-bold text-slate-900 tabular-nums mt-0.5">
                    {progress.drawings.length}
                  </p>
                </div>
                <Palette className="w-6 h-6 text-sky-600 shrink-0" aria-hidden="true" />
              </div>

              <button
                type="button"
                onClick={handleToggleMute}
                className="bg-white border border-slate-200 hover:bg-slate-50 rounded-2xl px-5 py-4 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
              >
                <div>
                  <p className="text-xs font-semibold text-slate-500">Ovoz effektlari</p>
                  <p className="font-display text-lg font-bold text-slate-900 mt-0.5">
                    {isMuted ? 'O‘chirilgan' : 'Yoqilgan'}
                  </p>
                </div>
                {isMuted ? (
                  <VolumeX className="w-6 h-6 text-slate-400 shrink-0" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-6 h-6 text-sky-600 shrink-0" aria-hidden="true" />
                )}
              </button>
            </section>

            {/* 4 Primary Interactive Modules Grid */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    O‘yinlar va ijod mashg‘ulotlari
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600">
                    O‘zingizga yoqqan mashg‘ulotni tanlang va yulduzchalar to‘plang.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavigate('progress')}
                  className="text-sm font-semibold text-sky-700 hover:text-sky-800 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Barcha yutuqlarni ko‘rish
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {ACTIVITIES.map((item) => (
                  <article
                    key={item.id}
                    className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-slate-100 overflow-hidden">
                      <ResilientImage
                        src={item.image}
                        alt={item.imageAlt}
                        className="w-full h-full object-cover"
                        fallbackTitle={item.title}
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-2">
                        <p className="text-xs font-semibold text-slate-500">{item.kicker}</p>
                        <h3 className="font-display text-2xl font-bold text-slate-900">
                          {item.title}
                        </h3>
                        <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div>
                        <button
                          type="button"
                          onClick={() => handleNavigate(item.id)}
                          className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <span>{item.ctaLabel}</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* Full-Width Creative Music Studio Feature Banner (Custom Vector Visual) */}
            <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs grid md:grid-cols-12 items-center gap-6">
              <div className="md:col-span-7 space-y-3">
                <p className="text-xs font-semibold text-sky-700">
                  Musiqa yaratish · 4–12 yosh · Ksilofon
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 headline-balance">
                  Ksilofon va Musiqa Studiyasi
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                  Rangli tayoqchalarni bosib mashhur bolalar kuylarini o‘rganing yoki o‘z musiqangizni yozib olib qayta tinglang.
                </p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleNavigate('music')}
                    className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Music className="w-4 h-4" aria-hidden="true" />
                    <span>Musiqa chalish</span>
                  </button>
                </div>
              </div>

              {/* Clean Custom Inline Visual of Colorful Xylophone Bars */}
              <div
                aria-hidden="true"
                className="md:col-span-5 bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex items-end justify-center gap-2 h-44"
              >
                {[
                  { h: 'h-28', bg: 'bg-rose-500' },
                  { h: 'h-26', bg: 'bg-orange-500' },
                  { h: 'h-24', bg: 'bg-amber-400' },
                  { h: 'h-22', bg: 'bg-emerald-500' },
                  { h: 'h-20', bg: 'bg-cyan-500' },
                  { h: 'h-18', bg: 'bg-sky-600' },
                  { h: 'h-16', bg: 'bg-indigo-500' },
                  { h: 'h-14', bg: 'bg-pink-500' },
                ].map((bar, idx) => (
                  <div
                    key={idx}
                    className={`${bar.h} w-6 sm:w-7 rounded-xl ${bar.bg} flex flex-col items-center justify-between py-2`}
                  >
                    <span className="w-2 h-2 rounded-full bg-white/60" />
                    <span className="w-2 h-2 rounded-full bg-white/60" />
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {activeSection === 'memory' && (
          <MemoryGame
            stars={progress.stars}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onBackHome={() => handleNavigate('home')}
            onCompleteRound={handleMemoryComplete}
          />
        )}

        {activeSection === 'math' && (
          <MathGame
            stars={progress.stars}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onBackHome={() => handleNavigate('home')}
            onCompleteRound={handleMathComplete}
          />
        )}

        {activeSection === 'words' && (
          <WordGame
            stars={progress.stars}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onBackHome={() => handleNavigate('home')}
            onCompleteRound={handleWordsComplete}
          />
        )}

        {activeSection === 'music' && (
          <MusicStudio
            stars={progress.stars}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onBackHome={() => handleNavigate('home')}
            onCompleteSong={handleSongComplete}
          />
        )}

        {activeSection === 'studio' && (
          <ArtStudio
            stars={progress.stars}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onBackHome={() => handleNavigate('home')}
            onSaveDrawing={handleSaveDrawing}
          />
        )}

        {activeSection === 'progress' && (
          <ProgressView
            progress={progress}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            onBackHome={() => handleNavigate('home')}
            onNavigate={handleNavigate}
            onDeleteDrawing={handleDeleteDrawing}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-700">
            Zukko · Bolalar uchun xavfsiz o‘yin va ijod maydoni
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => handleNavigate('memory')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Xotira
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('math')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Matematika
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('words')}
              className="hover:text-slate-900 cursor-pointer"
            >
              So‘zlar
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('music')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Musiqa
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('studio')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Rasm chizish
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
