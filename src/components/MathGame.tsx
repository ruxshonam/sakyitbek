import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Heart, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { GameState } from '../types/app';
import { soundEngine } from '../utils/sound';
import { GameHudBar } from './GameHudBar';
import { ResilientImage } from './ResilientImage';

interface MathGameProps {
  stars: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onCompleteRound: (score: number, earnedStars: number) => void;
}

type MathLevel = 'add' | 'mixed' | 'multiply';

interface MathQuestion {
  a: number;
  b: number;
  op: '+' | '-' | '×';
  answer: number;
  choices: number[];
}

const TOTAL_QUESTIONS = 8;

const LEVEL_INFO: Record<
  MathLevel,
  { label: string; desc: string; rangeText: string }
> = {
  add: {
    label: 'Oson',
    desc: '1 dan 10 gacha qo‘shish',
    rangeText: '5–7 yosh uchun · Rasmli sanash yordami bor',
  },
  mixed: {
    label: 'O‘rta',
    desc: 'Qo‘shish va ayirish',
    rangeText: '7–9 yosh uchun · 1 dan 20 gacha sonlar',
  },
  multiply: {
    label: 'Qiyin',
    desc: 'Ko‘paytirish va aralash',
    rangeText: '8–12 yosh uchun · Tezkor hisob-kitob',
  },
};

function generateQuestion(level: MathLevel): MathQuestion {
  let a = 2;
  let b = 3;
  let op: '+' | '-' | '×' = '+';
  let answer = 5;

  if (level === 'add') {
    a = Math.floor(Math.random() * 9) + 1;
    b = Math.floor(Math.random() * 9) + 1;
    op = '+';
    answer = a + b;
  } else if (level === 'mixed') {
    if (Math.random() > 0.45) {
      a = Math.floor(Math.random() * 14) + 2;
      b = Math.floor(Math.random() * 12) + 1;
      op = '+';
      answer = a + b;
    } else {
      a = Math.floor(Math.random() * 15) + 5;
      b = Math.floor(Math.random() * a) + 1;
      op = '-';
      answer = a - b;
    }
  } else {
    const mode = Math.random();
    if (mode < 0.65) {
      a = Math.floor(Math.random() * 8) + 2;
      b = Math.floor(Math.random() * 8) + 2;
      op = '×';
      answer = a * b;
    } else {
      a = Math.floor(Math.random() * 25) + 10;
      b = Math.floor(Math.random() * 15) + 5;
      op = Math.random() > 0.5 ? '+' : '-';
      answer = op === '+' ? a + b : a - b;
    }
  }

  const choiceSet = new Set<number>([answer]);
  while (choiceSet.size < 4) {
    const offset = Math.floor(Math.random() * 7) - 3;
    const candidate = Math.max(0, answer + (offset === 0 ? 4 : offset));
    choiceSet.add(candidate);
  }
  const choices = Array.from(choiceSet).sort(() => Math.random() - 0.5);
  return { a, b, op, answer, choices };
}

export function MathGame({
  stars,
  isMuted,
  onToggleMute,
  onBackHome,
  onCompleteRound,
}: MathGameProps) {
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [level, setLevel] = useState<MathLevel>('add');
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<MathQuestion>(() => generateQuestion('add'));
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [streak, setStreak] = useState(0);
  const [feedback, setFeedback] = useState<{
    type: 'correct' | 'wrong';
    text: string;
    chosen: number;
  } | null>(null);
  const nextTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (nextTimerRef.current !== null) {
        window.clearTimeout(nextTimerRef.current);
      }
    };
  }, []);

  const startRound = (selectedLevel: MathLevel = level) => {
    if (nextTimerRef.current !== null) {
      window.clearTimeout(nextTimerRef.current);
      nextTimerRef.current = null;
    }
    soundEngine.playPop();
    setLevel(selectedLevel);
    setQuestionIndex(0);
    setQuestion(generateQuestion(selectedLevel));
    setScore(0);
    setLives(3);
    setStreak(0);
    setFeedback(null);
    setGameState('PLAYING');
  };

  const handleAnswer = (chosen: number) => {
    if (gameState !== 'PLAYING' || feedback !== null) return;

    const isCorrect = chosen === question.answer;
    let nextScore = score;
    let nextLives = lives;

    if (isCorrect) {
      soundEngine.playSuccess();
      const bonus = streak >= 2 ? 15 : 10;
      nextScore = score + bonus;
      setScore(nextScore);
      setStreak((s) => s + 1);
      setFeedback({
        type: 'correct',
        text: streak >= 2 ? `Barakalla! Ketma-ket bonus +${bonus} ball` : `To‘g‘ri javob! +${bonus} ball`,
        chosen,
      });
    } else {
      soundEngine.playError();
      nextLives = lives - 1;
      setLives(nextLives);
      setStreak(0);
      setFeedback({
        type: 'wrong',
        text: `To‘g‘ri javob ${question.answer} edi. Keyingisida albatta topasiz!`,
        chosen,
      });
    }

    nextTimerRef.current = window.setTimeout(() => {
      if (nextLives <= 0 || questionIndex + 1 >= TOTAL_QUESTIONS) {
        const earnedStars = Math.max(1, Math.round(nextScore / 20));
        soundEngine.playFanfare();
        onCompleteRound(nextScore, earnedStars);
        setGameState('ROUND_SUMMARY');
      } else {
        setQuestionIndex((idx) => idx + 1);
        setQuestion(generateQuestion(level));
        setFeedback(null);
      }
    }, 1000);
  };

  const showVisualTokens = question.op !== '×' && question.a <= 10 && question.b <= 10;
  const earnedStars = Math.max(1, Math.round(score / 20));

  return (
    <section className="max-w-[980px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      <GameHudBar
        title="Quvnoq Matematika"
        subtitle="Hisoblang, kubiklar yordamida sanang va ball to‘plang"
        stars={stars}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onBackHome={onBackHome}
        rightMetric={
          gameState === 'PLAYING'
            ? `Savol: ${questionIndex + 1}/${TOTAL_QUESTIONS} · Ball: ${score}`
            : undefined
        }
      />

      {gameState === 'TITLE_MENU' && (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm grid md:grid-cols-2 items-stretch">
          <div className="min-h-[240px] md:min-h-[380px] bg-slate-100">
            <ResilientImage
              src="/src/assets/images/card_math_blocks_1796554305736.jpg"
              alt="Rangli yog‘och kubiklar va olmalar bilan matematika o‘yini"
              className="w-full h-full object-cover"
              fallbackTitle="Quvnoq Matematika"
            />
          </div>
          <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <p className="text-xs font-semibold text-sky-700">
                Mantiq va hisob · 5–12 yosh
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 headline-balance">
                Rangli kubiklar bilan tez va oson hisoblang
              </h2>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Har bir bosqichda {TOTAL_QUESTIONS} ta qiziqarli misol beriladi. Kichik sonlarda ekrandagi rangli sharlar sanashga yordam beradi.
              </p>

              <div className="space-y-2.5 pt-2">
                <p className="text-xs font-semibold text-slate-700">Bo‘limni tanlang:</p>
                <div className="grid grid-cols-3 gap-2">
                  {(Object.keys(LEVEL_INFO) as MathLevel[]).map((key) => {
                    const active = level === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => {
                          soundEngine.playPop();
                          setLevel(key);
                        }}
                        className={`p-3 min-h-[56px] rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-sky-600 bg-sky-50 text-sky-900'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <div className="text-sm font-bold">{LEVEL_INFO[key].label}</div>
                        <div className="text-xs text-slate-500 mt-0.5 truncate">
                          {LEVEL_INFO[key].desc}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-xs text-slate-500">{LEVEL_INFO[level].rangeText}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => startRound(level)}
              className="w-full py-3.5 px-6 min-h-[52px] rounded-2xl bg-sky-600 hover:bg-sky-700 active:scale-[0.99] text-white font-display text-lg font-bold transition-all cursor-pointer shadow-sm"
            >
              Hisoblashni boshlash
            </button>
          </div>
        </div>
      )}

      {gameState === 'PLAYING' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          {/* Top meter row */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2" aria-label={`Qolgan jon: ${lives} ta`}>
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((idx) => (
                  <Heart
                    key={idx}
                    className={`w-5 h-5 ${
                      idx <= lives ? 'text-rose-500 fill-rose-500' : 'text-slate-200 fill-slate-200'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="text-sm font-semibold text-slate-700 tabular-nums">
                {lives}/3 Jon
              </span>
            </div>

            <div className="flex items-center gap-4 text-sm font-semibold text-slate-700 tabular-nums">
              <span>Savol: {questionIndex + 1} / {TOTAL_QUESTIONS}</span>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <span className="text-sky-700">Ball: {score}</span>
            </div>

            <button
              type="button"
              onClick={() => startRound(level)}
              className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[40px] rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Qayta</span>
            </button>
          </div>

          {/* Visual counting aid for young learners */}
          {showVisualTokens && (
            <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-center gap-4 sm:gap-6">
              <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-[200px]">
                {Array.from({ length: question.a }).map((_, i) => (
                  <span
                    key={`a-${i}`}
                    className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-sky-500 border-2 border-sky-600 inline-block"
                    aria-hidden="true"
                  />
                ))}
              </div>
              <span className="font-display text-2xl font-bold text-slate-700">{question.op}</span>
              <div className="flex flex-wrap items-center justify-center gap-1.5 max-w-[200px]">
                {Array.from({ length: question.b }).map((_, i) => (
                  <span
                    key={`b-${i}`}
                    className={`w-6 h-6 sm:w-7 sm:h-7 rounded-full border-2 inline-block ${
                      question.op === '-'
                        ? 'bg-rose-100 border-rose-400 border-dashed'
                        : 'bg-amber-400 border-amber-500'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </div>
            </div>
          )}

          {/* Main equation */}
          <div className="text-center py-4">
            <div className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-slate-900 tabular-nums">
              {question.a} {question.op} {question.b} = ?
            </div>
          </div>

          {/* 4 Big Tactile Answer Buttons */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {question.choices.map((choice) => {
              let btnStyle =
                'border-slate-200 bg-white hover:bg-sky-50 hover:border-sky-400 text-slate-900';
              if (feedback) {
                if (choice === question.answer) {
                  btnStyle = 'border-emerald-600 bg-emerald-50 text-emerald-900';
                } else if (choice === feedback.chosen && feedback.type === 'wrong') {
                  btnStyle = 'border-rose-500 bg-rose-50 text-rose-900';
                } else {
                  btnStyle = 'border-slate-200 bg-slate-50 text-slate-400';
                }
              }

              return (
                <button
                  key={choice}
                  type="button"
                  disabled={feedback !== null}
                  onClick={() => handleAnswer(choice)}
                  className={`min-h-[72px] rounded-2xl border-2 font-display text-3xl font-bold tabular-nums transition-all active:scale-[0.97] cursor-pointer disabled:cursor-default ${btnStyle}`}
                >
                  {choice}
                </button>
              );
            })}
          </div>

          {/* Explicit text + icon feedback (never hue-only) */}
          <div className="min-h-[44px] flex items-center justify-center">
            {feedback ? (
              <div
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
                  feedback.type === 'correct'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-rose-800 border border-rose-200'
                }`}
              >
                {feedback.type === 'correct' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0" aria-hidden="true" />
                )}
                <span>{feedback.text}</span>
              </div>
            ) : (
              <p className="text-sm text-slate-500">To‘g‘ri javob tugmasini bosing</p>
            )}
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
              {lives > 0 ? 'Ajoyib natija!' : 'Yaxshi harakat!'}
            </h2>
            <p className="text-slate-600 text-base">
              Siz jami <strong className="text-slate-900 tabular-nums">{score} ball</strong> to‘pladingiz va{' '}
              <strong className="text-amber-600 tabular-nums">+{earnedStars} yulduzcha</strong> oldingiz.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => startRound(level)}
              className="px-6 py-3 min-h-[48px] rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Yana o‘ynash
            </button>
            <button
              type="button"
              onClick={() => setGameState('TITLE_MENU')}
              className="px-6 py-3 min-h-[48px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Bo‘limni tanlash
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
