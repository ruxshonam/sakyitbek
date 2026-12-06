import { useCallback, useEffect, useRef, useState } from 'react';
import { CheckCircle2, Circle, Music, Play, RotateCcw, Square, Trophy } from 'lucide-react';
import { soundEngine } from '../utils/sound';
import { GameHudBar } from './GameHudBar';

interface MusicStudioProps {
  stars: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onCompleteSong: (earnedStars: number) => void;
}

interface XylophoneKey {
  id: number;
  label: string;
  freq: number;
  shortcut: string;
  barHeight: string;
  bgClass: string;
  activeClass: string;
  borderClass: string;
}

interface GuidedSong {
  id: string;
  title: string;
  subtitle: string;
  notes: number[]; // key ids 0..7
}

interface RecordedNote {
  keyId: number;
  delayMs: number;
}

const KEYS: XylophoneKey[] = [
  {
    id: 0,
    label: 'DO',
    freq: 261.63,
    shortcut: '1',
    barHeight: 'h-56 sm:h-64',
    bgClass: 'bg-rose-500 hover:bg-rose-600',
    activeClass: 'ring-4 ring-rose-300 scale-[0.97]',
    borderClass: 'border-rose-700',
  },
  {
    id: 1,
    label: 'RE',
    freq: 293.66,
    shortcut: '2',
    barHeight: 'h-52 sm:h-60',
    bgClass: 'bg-orange-500 hover:bg-orange-600',
    activeClass: 'ring-4 ring-orange-300 scale-[0.97]',
    borderClass: 'border-orange-700',
  },
  {
    id: 2,
    label: 'MI',
    freq: 329.63,
    shortcut: '3',
    barHeight: 'h-48 sm:h-56',
    bgClass: 'bg-amber-400 hover:bg-amber-500',
    activeClass: 'ring-4 ring-amber-200 scale-[0.97]',
    borderClass: 'border-amber-600',
  },
  {
    id: 3,
    label: 'FA',
    freq: 349.23,
    shortcut: '4',
    barHeight: 'h-44 sm:h-52',
    bgClass: 'bg-emerald-500 hover:bg-emerald-600',
    activeClass: 'ring-4 ring-emerald-300 scale-[0.97]',
    borderClass: 'border-emerald-700',
  },
  {
    id: 4,
    label: 'SOL',
    freq: 392.0,
    shortcut: '5',
    barHeight: 'h-40 sm:h-48',
    bgClass: 'bg-cyan-500 hover:bg-cyan-600',
    activeClass: 'ring-4 ring-cyan-300 scale-[0.97]',
    borderClass: 'border-cyan-700',
  },
  {
    id: 5,
    label: 'LYA',
    freq: 440.0,
    shortcut: '6',
    barHeight: 'h-36 sm:h-44',
    bgClass: 'bg-sky-600 hover:bg-sky-700',
    activeClass: 'ring-4 ring-sky-300 scale-[0.97]',
    borderClass: 'border-sky-800',
  },
  {
    id: 6,
    label: 'SI',
    freq: 493.88,
    shortcut: '7',
    barHeight: 'h-32 sm:h-40',
    bgClass: 'bg-indigo-500 hover:bg-indigo-600',
    activeClass: 'ring-4 ring-indigo-300 scale-[0.97]',
    borderClass: 'border-indigo-700',
  },
  {
    id: 7,
    label: 'DO²',
    freq: 523.25,
    shortcut: '8',
    barHeight: 'h-28 sm:h-36',
    bgClass: 'bg-pink-500 hover:bg-pink-600',
    activeClass: 'ring-4 ring-pink-300 scale-[0.97]',
    borderClass: 'border-pink-700',
  },
];

const GUIDED_SONGS: GuidedSong[] = [
  {
    id: 'twinkle',
    title: 'Kichkina yulduzcha',
    subtitle: '14 ta nota · Oson boshlang‘ich kuy',
    notes: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
  },
  {
    id: 'bell',
    title: 'Quvnoq qo‘ng‘iroq',
    subtitle: '12 ta nota · Ritmik mashq',
    notes: [2, 2, 2, 2, 2, 2, 2, 4, 0, 1, 2, 0],
  },
  {
    id: 'spring',
    title: 'Bahor shamoli',
    subtitle: '12 ta nota · Yuqori notalar',
    notes: [4, 5, 7, 5, 4, 2, 0, 1, 2, 4, 2, 0],
  },
];

export function MusicStudio({
  stars,
  isMuted,
  onToggleMute,
  onBackHome,
  onCompleteSong,
}: MusicStudioProps) {
  const [mode, setMode] = useState<'free' | 'guided'>('guided');
  const [selectedSongId, setSelectedSongId] = useState<string>(GUIDED_SONGS[0].id);
  const [stepIdx, setStepIdx] = useState(0);
  const [songCompleted, setSongCompleted] = useState(false);
  const [activeKeyId, setActiveKeyId] = useState<number | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isPlayingBack, setIsPlayingBack] = useState(false);
  const [recordedNotes, setRecordedNotes] = useState<RecordedNote[]>([]);

  const recordStartRef = useRef<number>(0);
  const flashTimerRef = useRef<number | null>(null);
  const playbackTimersRef = useRef<number[]>([]);

  const currentSong = GUIDED_SONGS.find((s) => s.id === selectedSongId) || GUIDED_SONGS[0];
  const expectedKeyId =
    mode === 'guided' && !songCompleted ? currentSong.notes[stepIdx] : null;

  const clearPlaybackTimers = useCallback(() => {
    playbackTimersRef.current.forEach((id) => window.clearTimeout(id));
    playbackTimersRef.current = [];
  }, []);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      clearPlaybackTimers();
    };
  }, [clearPlaybackTimers]);

  const triggerKey = useCallback(
    (keyId: number, fromPlayback = false) => {
      const key = KEYS[keyId];
      if (!key) return;

      soundEngine.playNote(key.freq);
      setActiveKeyId(keyId);
      if (flashTimerRef.current !== null) {
        window.clearTimeout(flashTimerRef.current);
      }
      flashTimerRef.current = window.setTimeout(() => {
        setActiveKeyId(null);
      }, 170);

      if (fromPlayback) return;

      if (mode === 'free' && isRecording) {
        const delayMs = Date.now() - recordStartRef.current;
        setRecordedNotes((prev) => [...prev, { keyId, delayMs }]);
      }

      if (mode === 'guided' && !songCompleted) {
        if (keyId === currentSong.notes[stepIdx]) {
          const nextStep = stepIdx + 1;
          if (nextStep >= currentSong.notes.length) {
            setSongCompleted(true);
            soundEngine.playFanfare();
            onCompleteSong(3);
          } else {
            setStepIdx(nextStep);
          }
        }
      }
    },
    [currentSong.notes, isRecording, mode, onCompleteSong, songCompleted, stepIdx]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const idx = KEYS.findIndex((k) => k.shortcut === e.key);
      if (idx !== -1) {
        triggerKey(idx);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerKey]);

  const handleSelectSong = (songId: string) => {
    soundEngine.playPop();
    setSelectedSongId(songId);
    setStepIdx(0);
    setSongCompleted(false);
  };

  const handleStartRecording = () => {
    clearPlaybackTimers();
    setIsPlayingBack(false);
    soundEngine.playPop();
    setRecordedNotes([]);
    recordStartRef.current = Date.now();
    setIsRecording(true);
  };

  const handleStopRecording = () => {
    soundEngine.playPop();
    setIsRecording(false);
  };

  const handlePlayRecording = () => {
    if (recordedNotes.length === 0 || isPlayingBack) return;
    clearPlaybackTimers();
    setIsRecording(false);
    setIsPlayingBack(true);

    recordedNotes.forEach((item, index) => {
      const tid = window.setTimeout(() => {
        triggerKey(item.keyId, true);
        if (index === recordedNotes.length - 1) {
          const endTid = window.setTimeout(() => setIsPlayingBack(false), 350);
          playbackTimersRef.current.push(endTid);
        }
      }, item.delayMs);
      playbackTimersRef.current.push(tid);
    });
  };

  return (
    <section className="max-w-[1040px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <GameHudBar
        title="Ksilofon va Musiqa Studiyasi"
        subtitle="Rangli tugmalarni bosib kuy chaling yoki o‘z musiqangizni yozing"
        stars={stars}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onBackHome={onBackHome}
        rightMetric={
          mode === 'guided'
            ? `Nota: ${Math.min(stepIdx + (songCompleted ? 1 : 0), currentSong.notes.length)}/${currentSong.notes.length}`
            : `Yozilgan notalar: ${recordedNotes.length}`
        }
      />

      {/* Mode Switch & Song Controls */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => {
                clearPlaybackTimers();
                setIsPlayingBack(false);
                setIsRecording(false);
                soundEngine.playPop();
                setMode('guided');
              }}
              className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'guided'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Qo‘shiq o‘rganish
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop();
                setMode('free');
              }}
              className={`px-4 py-2 min-h-[40px] rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                mode === 'free'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Erkin kuy yaratish
            </button>
          </div>

          {mode === 'free' && (
            <div className="flex flex-wrap items-center gap-2.5">
              {!isRecording ? (
                <button
                  type="button"
                  onClick={handleStartRecording}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Circle className="w-3.5 h-3.5 fill-white" aria-hidden="true" />
                  <span>Yozib olish</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleStopRecording}
                  className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Square className="w-3.5 h-3.5 fill-white" aria-hidden="true" />
                  <span>To‘xtatish</span>
                </button>
              )}

              <button
                type="button"
                onClick={handlePlayRecording}
                disabled={recordedNotes.length === 0 || isRecording || isPlayingBack}
                className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-default"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{isPlayingBack ? 'Chalinmoqda...' : 'Tinglash'}</span>
              </button>
            </div>
          )}
        </div>

        {mode === 'guided' && (
          <div className="space-y-4 pt-2 border-t border-slate-100">
            <div className="grid sm:grid-cols-3 gap-3">
              {GUIDED_SONGS.map((song) => {
                const selected = song.id === selectedSongId;
                return (
                  <button
                    key={song.id}
                    type="button"
                    onClick={() => handleSelectSong(song.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-colors cursor-pointer ${
                      selected
                        ? 'border-sky-600 bg-sky-50 text-sky-950'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-display text-base font-bold">
                      <Music className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                      <span>{song.title}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1">{song.subtitle}</p>
                  </button>
                );
              })}
            </div>

            {songCompleted ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <Trophy className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-display text-lg font-bold text-emerald-950">
                      Barakalla! «{currentSong.title}» kuyini chiroyli chaldingiz!
                    </p>
                    <p className="text-xs text-emerald-800">
                      Sizga +3 yulduzcha qo‘shildi. Boshqa qo‘shiqni ham sinab ko‘ring.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleSelectSong(currentSong.id)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[42px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Qayta chalish</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 rounded-2xl px-4 py-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <CheckCircle2 className="w-4 h-4 text-sky-600 shrink-0" aria-hidden="true" />
                  <span>
                    Keyingi bosiladigan nota:{' '}
                    <strong className="text-sky-700 font-display text-base">
                      {expectedKeyId !== null ? KEYS[expectedKeyId].label : ''}
                    </strong>{' '}
                    (klaviaturada {expectedKeyId !== null ? KEYS[expectedKeyId].shortcut : ''})
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {currentSong.notes.map((n, idx) => (
                    <span
                      key={`${n}-${idx}`}
                      className={`px-2 py-0.5 rounded-md text-xs font-mono font-bold ${
                        idx < stepIdx
                          ? 'bg-emerald-100 text-emerald-800'
                          : idx === stepIdx
                            ? 'bg-sky-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-500'
                      }`}
                    >
                      {KEYS[n].label}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Tactile 8-Bar Xylophone Stage */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-8 shadow-sm">
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 sm:gap-3 items-end min-h-[260px]">
          {KEYS.map((key) => {
            const isPressed = activeKeyId === key.id;
            const isNextGuided = expectedKeyId === key.id;

            return (
              <button
                key={key.id}
                type="button"
                onPointerDown={() => triggerKey(key.id)}
                className={`${key.barHeight} w-full rounded-2xl border-b-4 ${key.borderClass} ${key.bgClass} ${
                  isPressed ? key.activeClass : ''
                } ${
                  isNextGuided
                    ? 'ring-4 ring-amber-400 ring-offset-2 -translate-y-1.5'
                    : ''
                } text-white flex flex-col items-center justify-between py-4 px-2 transition-all duration-100 cursor-pointer select-none shadow-sm`}
              >
                <span className="w-4 h-4 rounded-full bg-white/40 border border-white/60" aria-hidden="true" />
                <div className="text-center space-y-1">
                  <div className="font-display text-lg sm:text-xl font-bold">{key.label}</div>
                  <div className="text-[11px] font-mono opacity-85">[{key.shortcut}]</div>
                </div>
                <span className="w-4 h-4 rounded-full bg-white/40 border border-white/60" aria-hidden="true" />
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs text-slate-500 mt-5">
          Tayoqchalarni bosing yoki kompyuter klaviaturasida 1 dan 8 gacha raqamlardan foydalaning.
        </p>
      </div>
    </section>
  );
}
