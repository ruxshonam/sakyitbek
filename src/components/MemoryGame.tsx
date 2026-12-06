import { useEffect, useRef, useState } from 'react';
import {
  Sun,
  Apple,
  Cat,
  Rocket,
  Star,
  Flower2,
  Fish,
  Moon,
  BookOpen,
  TreePine,
  Heart,
  Cloud,
  RotateCcw,
  Pause,
  Play,
  Trophy,
} from 'lucide-react';
import { GameState } from '../types/app';
import { soundEngine } from '../utils/sound';
import { GameHudBar } from './GameHudBar';
import { ResilientImage } from './ResilientImage';

interface MemoryGameProps {
  stars: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onCompleteRound: (earnedStars: number) => void;
}

type Difficulty = 'easy' | 'medium' | 'hard';

interface CardSymbol {
  key: string;
  label: string;
  colorClass: string;
  bgClass: string;
  Icon: typeof Sun;
}

interface DeckCard extends CardSymbol {
  uid: number;
  flipped: boolean;
  matched: boolean;
}

const SYMBOLS: CardSymbol[] = [
  { key: 'sun', label: 'Quyosh', colorClass: 'text-amber-600', bgClass: 'bg-amber-50', Icon: Sun },
  { key: 'apple', label: 'Olma', colorClass: 'text-rose-600', bgClass: 'bg-rose-50', Icon: Apple },
  { key: 'cat', label: 'Mushuk', colorClass: 'text-orange-600', bgClass: 'bg-orange-50', Icon: Cat },
  { key: 'rocket', label: 'Raketa', colorClass: 'text-sky-600', bgClass: 'bg-sky-50', Icon: Rocket },
  { key: 'star', label: 'Yulduz', colorClass: 'text-yellow-600', bgClass: 'bg-yellow-50', Icon: Star },
  { key: 'flower', label: 'Gul', colorClass: 'text-pink-600', bgClass: 'bg-pink-50', Icon: Flower2 },
  { key: 'fish', label: 'Baliq', colorClass: 'text-cyan-600', bgClass: 'bg-cyan-50', Icon: Fish },
  { key: 'moon', label: 'Oy', colorClass: 'text-indigo-600', bgClass: 'bg-indigo-50', Icon: Moon },
  { key: 'book', label: 'Kitob', colorClass: 'text-emerald-600', bgClass: 'bg-emerald-50', Icon: BookOpen },
  { key: 'tree', label: 'Daraxt', colorClass: 'text-green-700', bgClass: 'bg-green-50', Icon: TreePine },
  { key: 'heart', label: 'Yurak', colorClass: 'text-red-600', bgClass: 'bg-red-50', Icon: Heart },
  { key: 'cloud', label: 'Bulut', colorClass: 'text-slate-600', bgClass: 'bg-slate-100', Icon: Cloud },
];

const DIFFICULTY_CONFIG: Record<
  Difficulty,
  { label: string; pairCount: number; gridClass: string; rewardStars: number; desc: string }
> = {
  easy: {
    label: 'Oson',
    pairCount: 6,
    gridClass: 'grid-cols-3 sm:grid-cols-4',
    rewardStars: 3,
    desc: '12 ta karta · 6 juftlik',
  },
  medium: {
    label: 'O‘rta',
    pairCount: 8,
    gridClass: 'grid-cols-4',
    rewardStars: 5,
    desc: '16 ta karta · 8 juftlik',
  },
  hard: {
    label: 'Qiyin',
    pairCount: 12,
    gridClass: 'grid-cols-4 sm:grid-cols-6',
    rewardStars: 8,
    desc: '24 ta karta · 12 juftlik',
  },
};

function buildDeck(pairCount: number): DeckCard[] {
  const chosen = SYMBOLS.slice(0, pairCount);
  const doubled = [...chosen, ...chosen];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((sym, idx) => ({
    ...sym,
    uid: idx,
    flipped: false,
    matched: false,
  }));
}

export function MemoryGame({
  stars,
  isMuted,
  onToggleMute,
  onBackHome,
  onCompleteRound,
}: MemoryGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [deck, setDeck] = useState<DeckCard[]>(() => buildDeck(6));
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const startGame = (selectedDifficulty: Difficulty = difficulty) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    soundEngine.playPop();
    const cfg = DIFFICULTY_CONFIG[selectedDifficulty];
    setDifficulty(selectedDifficulty);
    setDeck(buildDeck(cfg.pairCount));
    setSelectedIds([]);
    setMoves(0);
    setMatchedPairs(0);
    setIsChecking(false);
    setGameState('PLAYING');
  };

  const handleCardClick = (uid: number) => {
    if (gameState !== 'PLAYING' || isChecking) return;
    const target = deck.find((c) => c.uid === uid);
    if (!target || target.flipped || target.matched) return;

    soundEngine.playFlip();
    const nextDeck = deck.map((c) => (c.uid === uid ? { ...c, flipped: true } : c));
    const nextSelected = [...selectedIds, uid];
    setDeck(nextDeck);
    setSelectedIds(nextSelected);

    if (nextSelected.length === 2) {
      setMoves((m) => m + 1);
      setIsChecking(true);
      const [firstId, secondId] = nextSelected;
      const firstCard = nextDeck.find((c) => c.uid === firstId);
      const secondCard = nextDeck.find((c) => c.uid === secondId);

      if (firstCard && secondCard && firstCard.key === secondCard.key) {
        timerRef.current = window.setTimeout(() => {
          soundEngine.playSuccess();
          const updated = nextDeck.map((c) =>
            c.uid === firstId || c.uid === secondId ? { ...c, matched: true } : c
          );
          const nextMatchedCount = matchedPairs + 1;
          setDeck(updated);
          setSelectedIds([]);
          setMatchedPairs(nextMatchedCount);
          setIsChecking(false);

          if (nextMatchedCount === DIFFICULTY_CONFIG[difficulty].pairCount) {
            soundEngine.playFanfare();
            onCompleteRound(DIFFICULTY_CONFIG[difficulty].rewardStars);
            setGameState('GAME_OVER');
          }
        }, 280);
      } else {
        timerRef.current = window.setTimeout(() => {
          soundEngine.playError();
          setDeck((prev) =>
            prev.map((c) =>
              c.uid === firstId || c.uid === secondId ? { ...c, flipped: false } : c
            )
          );
          setSelectedIds([]);
          setIsChecking(false);
        }, 720);
      }
    }
  };

  const totalPairs = DIFFICULTY_CONFIG[difficulty].pairCount;

  return (
    <section className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <GameHudBar
        title="Xotira Kartalari"
        subtitle="Bir xil rasmlarni juftlab toping · Diqqat va xotira o‘yini"
        stars={stars}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onBackHome={onBackHome}
        rightMetric={
          gameState === 'PLAYING'
            ? `Juftlik: ${matchedPairs}/${totalPairs} · Yurish: ${moves}`
            : undefined
        }
      />

      {gameState === 'TITLE_MENU' && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm grid md:grid-cols-2 items-stretch">
          <div className="min-h-[240px] md:min-h-[380px] bg-slate-100">
            <ResilientImage
              src="/src/assets/images/card_memory_forest_1796554305830.jpg"
              alt="Xotira kartalari o‘yinining ertakona rasmi"
              className="w-full h-full object-cover"
              fallbackTitle="Xotira Kartalari"
            />
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-sky-700">
                Xotira va diqqat · 4–12 yosh
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 headline-balance">
                Bir xil rasmlarni eslab qoling va juftlang
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Kartalarni ochib, ularning o‘rnini eslab qoling. Barcha juftliklarni topib, yulduzchalar yig‘ing.
              </p>

              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-semibold text-slate-700">Qiyinlik darajasini tanlang:</p>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(DIFFICULTY_CONFIG) as Difficulty[]).map((key) => {
                    const item = DIFFICULTY_CONFIG[key];
                    const active = difficulty === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          setDifficulty(key);
                        }}
                        className={`p-3 min-h-[56px] rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="text-sm font-bold">{item.label}</div>
                        <div className="text-xs text-slate-500 mt-0.5">{item.pairCount} juft</div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500">
                  {DIFFICULTY_CONFIG[difficulty].desc} · Mukofot: +{DIFFICULTY_CONFIG[difficulty].rewardStars} yulduz
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => startGame(difficulty)}
              className="w-full py-3.5 px-6 min-h-[52px] rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-[0.99] text-white font-display text-lg font-bold transition-all cursor-pointer shadow-sm"
            >
              O‘yinni boshlash
            </button>
          </div>
        </div>
      )}

      {(gameState === 'PLAYING' || gameState === 'PAUSED') && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl px-4 py-3">
            <div className="flex items-center gap-4 text-sm font-semibold text-slate-700 tabular-nums">
              <span>Topilgan juftliklar: {matchedPairs} / {totalPairs}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span>Yurishlar: {moves}</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setGameState(gameState === 'PAUSED' ? 'PLAYING' : 'PAUSED');
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {gameState === 'PAUSED' ? (
                  <>
                    <Play className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                    <span>Davom etish</span>
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4 text-slate-600" aria-hidden="true" />
                    <span>Tanaffus</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => startGame(difficulty)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Qayta boshlash</span>
              </button>
            </div>
          </div>

          {gameState === 'PAUSED' ? (
            <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-4">
              <h2 className="font-display text-2xl font-bold text-slate-900">O‘yin to‘xtatildi</h2>
              <p className="text-slate-600 text-sm">Dam oling va tayyor bo‘lganingizda davom eting.</p>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setGameState('PLAYING');
                }}
                className="px-6 py-3 min-h-[48px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold transition-colors cursor-pointer"
              >
                Davom etish
              </button>
            </div>
          ) : (
            <div className={`grid ${DIFFICULTY_CONFIG[difficulty].gridClass} gap-3 sm:gap-4`}>
              {deck.map((card) => {
                const isOpen = card.flipped || card.matched;
                const IconComponent = card.Icon;
                return (
                  <button
                    key={card.uid}
                    type="button"
                    onClick={() => handleCardClick(card.uid)}
                    disabled={isOpen || isChecking}
                    aria-label={isOpen ? `${card.label} kartasi` : 'Yopiq karta'}
                    className="perspective-1000 h-28 sm:h-36 w-full cursor-pointer disabled:cursor-default focus-visible:rounded-2xl"
                  >
                    <div
                      className={`relative w-full h-full transition-transform duration-200 preserve-3d ${
                        isOpen ? 'rotate-y-180' : 'hover:-translate-y-0.5'
                      }`}
                    >
                      {/* Back of card */}
                      <div className="absolute inset-0 backface-hidden rounded-2xl bg-sky-600 border-2 border-sky-700 shadow-sm flex flex-col items-center justify-center p-2">
                        <div className="w-10 h-10 rounded-xl bg-sky-500/60 border border-sky-400/50 flex items-center justify-center text-white font-display text-xl font-bold">
                          ?
                        </div>
                      </div>

                      {/* Front of card */}
                      <div
                        className={`absolute inset-0 backface-hidden rotate-y-180 rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-2 shadow-sm ${
                          card.matched
                            ? 'border-emerald-500 bg-emerald-50/70'
                            : 'border-slate-200 bg-white'
                        }`}
                      >
                        <div
                          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${card.bgClass} flex items-center justify-center`}
                        >
                          <IconComponent className={`w-7 h-7 sm:w-8 sm:h-8 ${card.colorClass}`} aria-hidden="true" />
                        </div>
                        <span className="text-xs sm:text-sm font-bold text-slate-800 whitespace-nowrap">
                          {card.label}
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {gameState === 'GAME_OVER' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-9 h-9" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-3xl font-bold text-slate-900">
              Barakalla! Barcha juftliklar topildi!
            </h2>
            <p className="text-slate-600 text-base">
              Siz {totalPairs} ta juftlikni {moves} ta yurishda muvaffaqiyatli topdingiz va{' '}
              <strong className="text-amber-600">+{DIFFICULTY_CONFIG[difficulty].rewardStars} yulduzcha</strong> qo‘lga kiritdingiz.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startGame(difficulty)}
              className="px-6 py-3 min-h-[48px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Yana o‘ynash
            </button>
            <button
              type="button"
              onClick={() => setGameState('TITLE_MENU')}
              className="px-6 py-3 min-h-[48px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Darajani o‘zgartirish
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
