import { useEffect, useRef, useState } from 'react';
import {
  Apple,
  BookOpen,
  Cat,
  CheckCircle2,
  Cloud,
  Delete,
  Fish,
  Lightbulb,
  Rocket,
  RotateCcw,
  Sun,
  TreePine,
  Trophy,
  XCircle,
} from 'lucide-react';
import { GameState } from '../types/app';
import { soundEngine } from '../utils/sound';
import { GameHudBar } from './GameHudBar';
import { ResilientImage } from './ResilientImage';

interface WordGameProps {
  stars: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onCompleteRound: (solvedCount: number, earnedStars: number) => void;
}

interface WordPuzzle {
  word: string;
  clue: string;
  colorClass: string;
  bgClass: string;
  Icon: typeof Apple;
}

const WORD_BANK: WordPuzzle[] = [
  {
    word: 'OLMA',
    clue: 'Bog‘da o‘sadigan shirin va qizil meva',
    colorClass: 'text-rose-600',
    bgClass: 'bg-rose-50',
    Icon: Apple,
  },
  {
    word: 'QUYOSH',
    clue: 'Osmonda porlab, bizga issiqlik va nur beradi',
    colorClass: 'text-amber-600',
    bgClass: 'bg-amber-50',
    Icon: Sun,
  },
  {
    word: 'KITOB',
    clue: 'Ichida qiziqarli ertak va rasmlar bo‘ladi',
    colorClass: 'text-emerald-600',
    bgClass: 'bg-emerald-50',
    Icon: BookOpen,
  },
  {
    word: 'MUSHUK',
    clue: 'Sut ichishni yaxshi ko‘radigan mayin uy hayvoni',
    colorClass: 'text-orange-600',
    bgClass: 'bg-orange-50',
    Icon: Cat,
  },
  {
    word: 'BALIQ',
    clue: 'Daryo va dengizda suzadigan jonivor',
    colorClass: 'text-cyan-600',
    bgClass: 'bg-cyan-50',
    Icon: Fish,
  },
  {
    word: 'DARAXT',
    clue: 'Yozda salqin soya beradigan baland o‘simlik',
    colorClass: 'text-green-700',
    bgClass: 'bg-green-50',
    Icon: TreePine,
  },
  {
    word: 'RAKETA',
    clue: 'Kosmosga va yulduzlarga uchadigan tezkor apparat',
    colorClass: 'text-sky-600',
    bgClass: 'bg-sky-50',
    Icon: Rocket,
  },
  {
    word: 'BULUT',
    clue: 'Osmonda suzib yuradigan oq momiq ko‘rinish',
    colorClass: 'text-slate-600',
    bgClass: 'bg-slate-100',
    Icon: Cloud,
  },
];

interface TileItem {
  id: number;
  letter: string;
  used: boolean;
}

function scrambleWord(word: string): TileItem[] {
  const letters = word.split('');
  const extraPool = ['A', 'O', 'L', 'M', 'R', 'S', 'T', 'K'];
  // Add 2 extra distractor letters for fun challenge
  for (let i = 0; i < 2; i++) {
    letters.push(extraPool[Math.floor(Math.random() * extraPool.length)]);
  }
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  return letters.map((letter, id) => ({ id, letter, used: false }));
}

const ROUND_WORDS_COUNT = 5;

export function WordGame({
  stars,
  isMuted,
  onToggleMute,
  onBackHome,
  onCompleteRound,
}: WordGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [puzzles, setPuzzles] = useState<WordPuzzle[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [tiles, setTiles] = useState<TileItem[]>([]);
  const [placedTileIds, setPlacedTileIds] = useState<(number | null)[]>([]);
  const [solvedCount, setSolvedCount] = useState(0);
  const [hintUsed, setHintUsed] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'correct' | 'wrong';
    text: string;
  } | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const setupWord = (puzzle: WordPuzzle) => {
    setTiles(scrambleWord(puzzle.word));
    setPlacedTileIds(Array(puzzle.word.length).fill(null));
    setHintUsed(false);
    setStatusMessage(null);
  };

  const startRound = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    soundEngine.playPop();
    const shuffled = [...WORD_BANK].sort(() => Math.random() - 0.5).slice(0, ROUND_WORDS_COUNT);
    setPuzzles(shuffled);
    setCurrentIdx(0);
    setSolvedCount(0);
    setupWord(shuffled[0]);
    setGameState('PLAYING');
  };

  const currentPuzzle = puzzles[currentIdx];

  const handleTileTap = (tileId: number) => {
    if (gameState !== 'PLAYING' || statusMessage?.type === 'correct' || !currentPuzzle) return;
    const emptySlotIdx = placedTileIds.findIndex((id) => id === null);
    if (emptySlotIdx === -1) return;

    soundEngine.playPop();
    const nextTiles = tiles.map((t) => (t.id === tileId ? { ...t, used: true } : t));
    const nextPlaced = [...placedTileIds];
    nextPlaced[emptySlotIdx] = tileId;

    setTiles(nextTiles);
    setPlacedTileIds(nextPlaced);

    // Check if all slots filled
    if (nextPlaced.every((id) => id !== null)) {
      const formed = nextPlaced
        .map((id) => nextTiles.find((t) => t.id === id)?.letter || '')
        .join('');

      if (formed === currentPuzzle.word) {
        soundEngine.playSuccess();
        const nextSolved = solvedCount + 1;
        setSolvedCount(nextSolved);
        setStatusMessage({
          type: 'correct',
          text: `Barakalla! "${currentPuzzle.word}" so‘zini to‘g‘ri tuzdingiz!`,
        });

        timerRef.current = window.setTimeout(() => {
          if (currentIdx + 1 >= puzzles.length) {
            soundEngine.playFanfare();
            onCompleteRound(nextSolved, 4);
            setGameState('ROUND_SUMMARY');
          } else {
            const nextIndex = currentIdx + 1;
            setCurrentIdx(nextIndex);
            setupWord(puzzles[nextIndex]);
          }
        }, 1000);
      } else {
        soundEngine.playError();
        setStatusMessage({
          type: 'wrong',
          text: 'Harflar tartibini tekshirib, qayta urinib ko‘ring.',
        });
      }
    } else {
      setStatusMessage(null);
    }
  };

  const handleRemoveSlot = (slotIdx: number) => {
    if (statusMessage?.type === 'correct') return;
    const tileId = placedTileIds[slotIdx];
    if (tileId === null) return;

    soundEngine.playFlip();
    const nextPlaced = [...placedTileIds];
    nextPlaced[slotIdx] = null;
    setPlacedTileIds(nextPlaced);
    setTiles((prev) => prev.map((t) => (t.id === tileId ? { ...t, used: false } : t)));
    setStatusMessage(null);
  };

  const handleClearSlots = () => {
    if (statusMessage?.type === 'correct' || !currentPuzzle) return;
    soundEngine.playPop();
    setPlacedTileIds(Array(currentPuzzle.word.length).fill(null));
    setTiles((prev) => prev.map((t) => ({ ...t, used: false })));
    setStatusMessage(null);
  };

  const handleUseHint = () => {
    if (!currentPuzzle || hintUsed || statusMessage?.type === 'correct') return;
    const firstEmptyIdx = placedTileIds.findIndex((id) => id === null);
    if (firstEmptyIdx === -1) return;

    const neededLetter = currentPuzzle.word[firstEmptyIdx];
    const matchingTile = tiles.find((t) => !t.used && t.letter === neededLetter);
    if (matchingTile) {
      setHintUsed(true);
      handleTileTap(matchingTile.id);
    }
  };

  const IconComponent = currentPuzzle?.Icon || Sun;

  return (
    <section className="max-w-[980px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <GameHudBar
        title="So‘z Topish"
        subtitle="Rasm va topishmoqqa qarab harflardan so‘z tuzing"
        stars={stars}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onBackHome={onBackHome}
        rightMetric={
          gameState === 'PLAYING'
            ? `So‘z: ${currentIdx + 1}/${ROUND_WORDS_COUNT}`
            : undefined
        }
      />

      {gameState === 'TITLE_MENU' && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm grid md:grid-cols-2 items-stretch">
          <div className="min-h-[240px] md:min-h-[380px] bg-slate-100">
            <ResilientImage
              src="/src/assets/images/card_word_letters_1796554306196.jpg"
              alt="Harf kubiklari va ertak kitobi tasvirlangan rasm"
              className="w-full h-full object-cover"
              fallbackTitle="So‘z Topish"
            />
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-sky-700">
                Savod va lug‘at · 5–11 yosh
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 headline-balance">
                Harflarni terib, yashiringan so‘zni toping
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Har bir bosqichda sizga rasm va qisqa topishmoq beriladi. Pastdagi rangli harflarni bosib, to‘g‘ri o‘zbekcha so‘zni yasang.
              </p>
              <p className="text-xs text-slate-500">
                5 ta so‘z · Yordam tugmasi mavjud · Mukofot: +4 yulduz
              </p>
            </div>

            <button
              type="button"
              onClick={startRound}
              className="w-full py-3.5 px-6 min-h-[52px] rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-[0.99] text-white font-display text-lg font-bold transition-all cursor-pointer shadow-sm"
            >
              So‘z tuzishni boshlash
            </button>
          </div>
        </div>
      )}

      {gameState === 'PLAYING' && currentPuzzle && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-8">
          {/* Visual Clue & Riddle */}
          <div className="flex flex-col items-center text-center space-y-4">
            <div
              className={`w-20 h-20 rounded-3xl ${currentPuzzle.bgClass} flex items-center justify-center border border-slate-200/70`}
            >
              <IconComponent className={`w-10 h-10 ${currentPuzzle.colorClass}`} aria-hidden="true" />
            </div>
            <div className="space-y-1 max-w-md">
              <p className="text-xs font-semibold text-slate-500">
                Topishmoq ({currentIdx + 1} / {ROUND_WORDS_COUNT})
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 headline-balance">
                {currentPuzzle.clue}
              </h2>
            </div>
          </div>

          {/* Answer Slots */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3">
            {placedTileIds.map((tileId, idx) => {
              const letter = tileId !== null ? tiles.find((t) => t.id === tileId)?.letter : '';
              return (
                <button
                  key={`slot-${idx}`}
                  type="button"
                  onClick={() => handleRemoveSlot(idx)}
                  disabled={tileId === null || statusMessage?.type === 'correct'}
                  aria-label={letter ? `${letter} harfini olib tashlash` : `Bo‘sh katak ${idx + 1}`}
                  className={`w-12 h-14 sm:w-14 sm:h-16 rounded-2xl border-2 font-display text-2xl sm:text-3xl font-bold flex items-center justify-center transition-all cursor-pointer disabled:cursor-default ${
                    statusMessage?.type === 'correct'
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : letter
                        ? 'border-sky-500 bg-sky-50 text-sky-900 hover:bg-sky-100'
                        : 'border-dashed border-slate-300 bg-slate-50 text-slate-400'
                  }`}
                >
                  {letter}
                </button>
              );
            })}
          </div>

          {/* Feedback line */}
          <div className="min-h-[40px] flex items-center justify-center">
            {statusMessage ? (
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
                  statusMessage.type === 'correct'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {statusMessage.type === 'correct' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                )}
                <span>{statusMessage.text}</span>
              </div>
            ) : (
              <p className="text-sm text-slate-500">Kerakli harflarni ketma-ket bosing</p>
            )}
          </div>

          {/* Letter Keyboard Tiles */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-2">
            {tiles.map((tile) => (
              <button
                key={tile.id}
                type="button"
                disabled={tile.used || statusMessage?.type === 'correct'}
                onClick={() => handleTileTap(tile.id)}
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 font-display text-xl sm:text-2xl font-bold transition-all cursor-pointer ${
                  tile.used
                    ? 'border-slate-100 bg-slate-100 text-slate-300 cursor-default'
                    : 'border-slate-300 bg-white hover:border-sky-500 hover:bg-sky-50 text-slate-900 shadow-xs active:scale-95'
                }`}
              >
                {tile.letter}
              </button>
            ))}
          </div>

          {/* Utility Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleUseHint}
              disabled={hintUsed || statusMessage?.type === 'correct'}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 text-amber-900 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default"
            >
              <Lightbulb className="w-4 h-4 text-amber-600" aria-hidden="true" />
              <span>{hintUsed ? 'Yordam ishlatildi' : 'Bitta harf ochish'}</span>
            </button>
            <button
              type="button"
              onClick={handleClearSlots}
              disabled={statusMessage?.type === 'correct'}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Delete className="w-4 h-4" aria-hidden="true" />
              <span>Kataklarni tozalash</span>
            </button>
            <button
              type="button"
              onClick={startRound}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Yangi so‘zlar</span>
            </button>
          </div>
        </div>
      )}

      {gameState === 'ROUND_SUMMARY' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-10 text-center space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
            <Trophy className="w-9 h-9" aria-hidden="true" />
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-3xl font-bold text-slate-900">
              Ajoyib! So‘zlar ustasi!
            </h2>
            <p className="text-slate-600 text-base">
              Siz barcha {ROUND_WORDS_COUNT} ta so‘zni to‘g‘ri topdingiz va{' '}
              <strong className="text-amber-600">+4 yulduzcha</strong> qo‘lga kiritdingiz.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={startRound}
              className="px-6 py-3 min-h-[48px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Yana o‘ynash
            </button>
            <button
              type="button"
              onClick={onBackHome}
              className="px-6 py-3 min-h-[48px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Bosh sahifaga qaytish
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
