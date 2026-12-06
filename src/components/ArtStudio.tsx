import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eraser,
  Paintbrush,
  RotateCcw,
  Save,
  Sparkles,
  Stamp,
  Undo2,
} from 'lucide-react';
import { SavedDrawing } from '../types/app';
import { soundEngine } from '../utils/sound';
import { GameHudBar } from './GameHudBar';

interface ArtStudioProps {
  stars: number;
  isMuted: boolean;
  onToggleMute: () => void;
  onBackHome: () => void;
  onSaveDrawing: (drawing: SavedDrawing) => void;
}

type ToolMode = 'brush' | 'eraser' | 'sticker';
type TemplateKey = 'blank' | 'house' | 'rocket' | 'butterfly';
type StickerKey = 'sun' | 'star' | 'heart' | 'flower' | 'tree' | 'rainbow';

const COLORS = [
  { name: 'Qora', hex: '#0F172A' },
  { name: 'Qizil', hex: '#E11D48' },
  { name: 'To‘q sariq', hex: '#F97316' },
  { name: 'Sariq', hex: '#EAB308' },
  { name: 'Yashil', hex: '#16A34A' },
  { name: 'Moviy', hex: '#0284C7' },
  { name: 'Ko‘k', hex: '#2563EB' },
  { name: 'Binafsha', hex: '#7C3AED' },
  { name: 'Pushti', hex: '#EC4899' },
  { name: 'Jigarrang', hex: '#92400E' },
];

const BRUSH_SIZES = [
  { label: 'Ingichka', size: 5 },
  { label: 'O‘rta', size: 12 },
  { label: 'Qalin', size: 24 },
];

const TEMPLATES: { key: TemplateKey; label: string }[] = [
  { key: 'blank', label: 'Bo‘sh qog‘oz' },
  { key: 'house', label: 'Quyoshli uy' },
  { key: 'rocket', label: 'Kosmik raketa' },
  { key: 'butterfly', label: 'Kapalak' },
];

const STICKERS: { key: StickerKey; label: string }[] = [
  { key: 'sun', label: 'Quyosh' },
  { key: 'star', label: 'Yulduz' },
  { key: 'heart', label: 'Yurak' },
  { key: 'flower', label: 'Gul' },
  { key: 'tree', label: 'Daraxt' },
  { key: 'rainbow', label: 'Kamalak' },
];

const CANVAS_W = 900;
const CANVAS_H = 540;

function drawTemplateOnCanvas(ctx: CanvasRenderingContext2D, template: TemplateKey) {
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  if (template === 'blank') return;

  ctx.save();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (template === 'house') {
    // Ground hill
    ctx.beginPath();
    ctx.moveTo(40, 440);
    ctx.quadraticCurveTo(450, 405, 860, 440);
    ctx.stroke();

    // House body
    ctx.strokeRect(270, 240, 260, 190);
    // Roof
    ctx.beginPath();
    ctx.moveTo(240, 240);
    ctx.lineTo(400, 115);
    ctx.lineTo(560, 240);
    ctx.closePath();
    ctx.stroke();
    // Door
    ctx.strokeRect(365, 325, 70, 105);
    // Window
    ctx.strokeRect(300, 280, 45, 45);
    ctx.strokeRect(455, 280, 45, 45);

    // Sun
    ctx.beginPath();
    ctx.arc(730, 115, 42, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const ang = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(730 + Math.cos(ang) * 54, 115 + Math.sin(ang) * 54);
      ctx.lineTo(730 + Math.cos(ang) * 72, 115 + Math.sin(ang) * 72);
      ctx.stroke();
    }

    // Tree
    ctx.strokeRect(125, 315, 30, 115);
    ctx.beginPath();
    ctx.arc(140, 265, 58, 0, Math.PI * 2);
    ctx.stroke();
  } else if (template === 'rocket') {
    // Rocket body
    ctx.beginPath();
    ctx.moveTo(450, 75);
    ctx.quadraticCurveTo(535, 175, 520, 360);
    ctx.lineTo(380, 360);
    ctx.quadraticCurveTo(365, 175, 450, 75);
    ctx.stroke();

    // Fins
    ctx.beginPath();
    ctx.moveTo(380, 290);
    ctx.lineTo(320, 385);
    ctx.lineTo(385, 360);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(520, 290);
    ctx.lineTo(580, 385);
    ctx.lineTo(515, 360);
    ctx.stroke();

    // Porthole window
    ctx.beginPath();
    ctx.arc(450, 215, 40, 0, Math.PI * 2);
    ctx.stroke();

    // Flame
    ctx.beginPath();
    ctx.moveTo(410, 360);
    ctx.lineTo(450, 460);
    ctx.lineTo(490, 360);
    ctx.stroke();

    // Planet with ring
    ctx.beginPath();
    ctx.arc(170, 150, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(170, 150, 82, 20, -0.25, 0, Math.PI * 2);
    ctx.stroke();

    // Moon
    ctx.beginPath();
    ctx.arc(730, 145, 40, 0, Math.PI * 2);
    ctx.stroke();
  } else if (template === 'butterfly') {
    // Body
    ctx.beginPath();
    ctx.ellipse(450, 285, 22, 115, 0, 0, Math.PI * 2);
    ctx.stroke();
    // Head
    ctx.beginPath();
    ctx.arc(450, 145, 28, 0, Math.PI * 2);
    ctx.stroke();
    // Antennae
    ctx.beginPath();
    ctx.moveTo(440, 120);
    ctx.quadraticCurveTo(410, 70, 385, 85);
    ctx.moveTo(460, 120);
    ctx.quadraticCurveTo(490, 70, 515, 85);
    ctx.stroke();

    // Top wings
    ctx.beginPath();
    ctx.moveTo(430, 210);
    ctx.bezierCurveTo(230, 80, 150, 260, 428, 290);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(470, 210);
    ctx.bezierCurveTo(670, 80, 750, 260, 472, 290);
    ctx.stroke();

    // Bottom wings
    ctx.beginPath();
    ctx.moveTo(428, 295);
    ctx.bezierCurveTo(210, 310, 250, 470, 432, 370);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(472, 295);
    ctx.bezierCurveTo(690, 310, 650, 470, 468, 370);
    ctx.stroke();

    // Wing circles
    ctx.beginPath();
    ctx.arc(310, 215, 32, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(590, 215, 32, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.restore();
}

function drawStickerAt(ctx: CanvasRenderingContext2D, sticker: StickerKey, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);

  if (sticker === 'sun') {
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = '#CA8A04';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 30, Math.sin(a) * 30);
      ctx.lineTo(Math.cos(a) * 40, Math.sin(a) * 40);
      ctx.stroke();
    }
  } else if (sticker === 'star') {
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 34 : 15;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (sticker === 'heart') {
    ctx.fillStyle = '#F43F5E';
    ctx.strokeStyle = '#BE123C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 24);
    ctx.bezierCurveTo(-38, -2, -26, -32, 0, -12);
    ctx.bezierCurveTo(26, -32, 38, -2, 0, 24);
    ctx.fill();
    ctx.stroke();
  } else if (sticker === 'flower') {
    const petalColors = ['#EC4899', '#F472B6', '#FB7185', '#F472B6', '#EC4899', '#FB7185'];
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ctx.fillStyle = petalColors[i];
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 20, Math.sin(a) * 20, 14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(0, 0, 13, 0, Math.PI * 2);
    ctx.fill();
  } else if (sticker === 'tree') {
    ctx.fillStyle = '#92400E';
    ctx.fillRect(-8, 8, 16, 28);
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.arc(0, -10, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(-10, -16, 12, 0, Math.PI * 2);
    ctx.fill();
  } else if (sticker === 'rainbow') {
    const bands = ['#EF4444', '#F97316', '#EAB308', '#22C55E', '#0284C7'];
    ctx.lineWidth = 6;
    bands.forEach((col, idx) => {
      ctx.strokeStyle = col;
      ctx.beginPath();
      ctx.arc(0, 16, 40 - idx * 6, Math.PI, 0);
      ctx.stroke();
    });
  }

  ctx.restore();
}

export function ArtStudio({
  stars,
  isMuted,
  onToggleMute,
  onBackHome,
  onSaveDrawing,
}: ArtStudioProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const historyRef = useRef<ImageData[]>([]);

  const [tool, setTool] = useState<ToolMode>('brush');
  const [color, setColor] = useState<string>(COLORS[5].hex);
  const [brushSize, setBrushSize] = useState<number>(BRUSH_SIZES[1].size);
  const [activeSticker, setActiveSticker] = useState<StickerKey>('star');
  const [template, setTemplate] = useState<TemplateKey>('blank');
  const [drawingTitle, setDrawingTitle] = useState('Mening rasmim');
  const [saveNotice, setSaveNotice] = useState<string | null>(null);
  const [canUndo, setCanUndo] = useState(false);

  const pushSnapshot = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const snap = ctx.getImageData(0, 0, CANVAS_W, CANVAS_H);
    historyRef.current = [...historyRef.current.slice(-14), snap];
    setCanUndo(historyRef.current.length > 0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    drawTemplateOnCanvas(ctx, 'blank');
  }, []);

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    canvas.setPointerCapture(e.pointerId);
    const point = getCanvasPoint(e);
    pushSnapshot();

    if (tool === 'sticker') {
      soundEngine.playStamp();
      drawStickerAt(ctx, activeSticker, point.x, point.y);
      setSaveNotice(null);
      return;
    }

    isDrawingRef.current = true;
    lastPointRef.current = point;

    ctx.beginPath();
    ctx.arc(point.x, point.y, (tool === 'eraser' ? brushSize * 1.6 : brushSize) / 2, 0, Math.PI * 2);
    ctx.fillStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.fill();
    setSaveNotice(null);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool === 'sticker') return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || !lastPointRef.current) return;

    const point = getCanvasPoint(e);
    ctx.save();
    ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.lineWidth = tool === 'eraser' ? brushSize * 1.6 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    ctx.restore();

    lastPointRef.current = point;
  };

  const handlePointerUp = () => {
    isDrawingRef.current = false;
    lastPointRef.current = null;
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx || historyRef.current.length === 0) return;
    soundEngine.playFlip();
    const prev = historyRef.current[historyRef.current.length - 1];
    historyRef.current = historyRef.current.slice(0, -1);
    ctx.putImageData(prev, 0, 0);
    setCanUndo(historyRef.current.length > 0);
  };

  const handleSelectTemplate = (nextTemplate: TemplateKey) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushSnapshot();
    soundEngine.playPop();
    setTemplate(nextTemplate);
    drawTemplateOnCanvas(ctx, nextTemplate);
    setSaveNotice(null);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    pushSnapshot();
    soundEngine.playPop();
    drawTemplateOnCanvas(ctx, template);
    setSaveNotice(null);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    soundEngine.playFanfare();
    const dataUrl = canvas.toDataURL('image/png');
    const cleanTitle = drawingTitle.trim() || 'Mening rasmim';
    onSaveDrawing({
      id: `${Date.now()}`,
      title: cleanTitle,
      dataUrl,
      createdAt: new Date().toLocaleDateString('uz-UZ'),
    });
    setSaveNotice('Rasm galereyaga saqlandi va +3 yulduzcha qo‘shildi!');
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    soundEngine.playSuccess();
    const link = document.createElement('a');
    link.download = `${(drawingTitle.trim() || 'zukko-rasm').toLowerCase().replace(/\s+/g, '-')}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 space-y-5">
      <GameHudBar
        title="Ijod va Rasm Studiyasi"
        subtitle="Bo‘yang, stikerlar yopishtiring va o‘z rasmingizni yarating"
        stars={stars}
        isMuted={isMuted}
        onToggleMute={onToggleMute}
        onBackHome={onBackHome}
      />

      <div className="grid lg:grid-cols-[290px_1fr] gap-5 items-start">
        {/* Left Control Deck */}
        <aside className="bg-white border border-slate-200 rounded-3xl p-5 space-y-5 shadow-xs">
          {/* Templates */}
          <div className="space-y-2.5">
            <h2 className="text-sm font-bold text-slate-900">Andoza tanlash</h2>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => handleSelectTemplate(t.key)}
                  className={`px-3 py-2 min-h-[42px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap truncate cursor-pointer ${
                    template === t.key
                      ? 'border-sky-600 bg-sky-50 text-sky-900'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Tools */}
          <div className="space-y-2.5 pt-2 border-t border-slate-100">
            <h2 className="text-sm font-bold text-slate-900">Asboblar</h2>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setTool('brush');
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 min-h-[56px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  tool === 'brush'
                    ? 'border-sky-600 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Paintbrush className="w-4 h-4" aria-hidden="true" />
                <span>Mo‘yqalam</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setTool('sticker');
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 min-h-[56px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  tool === 'sticker'
                    ? 'border-sky-600 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Stamp className="w-4 h-4" aria-hidden="true" />
                <span>Stiker</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playPop();
                  setTool('eraser');
                }}
                className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 min-h-[56px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                  tool === 'eraser'
                    ? 'border-sky-600 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <Eraser className="w-4 h-4" aria-hidden="true" />
                <span>O‘chirg‘ich</span>
              </button>
            </div>
          </div>

          {/* Sticker picker when Sticker tool is active */}
          {tool === 'sticker' ? (
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Stiker tanlang va qog‘ozga bosing</h2>
              <div className="grid grid-cols-2 gap-2">
                {STICKERS.map((st) => (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => {
                      soundEngine.playPop();
                      setActiveSticker(st.key);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3 py-2 min-h-[42px] rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                      activeSticker === st.key
                        ? 'border-amber-500 bg-amber-50 text-amber-900'
                        : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" aria-hidden="true" />
                    <span>{st.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Color palette */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">Ranglar</h2>
                <div className="grid grid-cols-5 gap-2">
                  {COLORS.map((c) => {
                    const selected = color === c.hex && tool === 'brush';
                    return (
                      <button
                        key={c.hex}
                        type="button"
                        aria-label={`${c.name} rang`}
                        title={c.name}
                        onClick={() => {
                          soundEngine.playPop();
                          setColor(c.hex);
                          setTool('brush');
                        }}
                        className={`w-10 h-10 rounded-full transition-transform cursor-pointer ${
                          selected
                            ? 'ring-3 ring-sky-600 ring-offset-2 scale-105'
                            : 'hover:scale-105 border border-slate-200'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Brush size */}
              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <h2 className="text-sm font-bold text-slate-900">Qalinlik</h2>
                <div className="grid grid-cols-3 gap-2">
                  {BRUSH_SIZES.map((b) => (
                    <button
                      key={b.size}
                      type="button"
                      onClick={() => {
                        soundEngine.playPop();
                        setBrushSize(b.size);
                      }}
                      className={`py-2 px-2 min-h-[42px] rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        brushSize === b.size
                          ? 'border-sky-600 bg-sky-50 text-sky-900'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {b.label}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* Undo & Clear */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={handleUndo}
              disabled={!canUndo}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-45 text-slate-700 text-xs font-semibold transition-colors cursor-pointer disabled:cursor-default"
            >
              <Undo2 className="w-4 h-4" aria-hidden="true" />
              <span>Orqaga</span>
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" aria-hidden="true" />
              <span>Tozalash</span>
            </button>
          </div>
        </aside>

        {/* Right Interactive Canvas Stage */}
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-3xl p-3 sm:p-4 shadow-sm">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full aspect-[5/3] bg-white rounded-2xl border border-slate-200 touch-none cursor-crosshair block"
            />
          </div>

          {/* Save & Export Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-2.5 flex-1 min-w-[200px]">
              <label htmlFor="drawing-title" className="text-xs font-semibold text-slate-600 whitespace-nowrap">
                Rasm nomi:
              </label>
              <input
                id="drawing-title"
                type="text"
                maxLength={32}
                value={drawingTitle}
                onChange={(e) => setDrawingTitle(e.target.value)}
                placeholder="Masalan: Mening uyim"
                className="w-full max-w-[240px] px-3 py-2 min-h-[42px] rounded-xl border border-slate-200 text-sm text-slate-900 bg-slate-50 focus:bg-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>Yuklab olish</span>
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-2 px-5 py-2.5 min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                <Save className="w-4 h-4" aria-hidden="true" />
                <span>Galereyaga saqlash</span>
              </button>
            </div>
          </div>

          {saveNotice && (
            <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
              <span>{saveNotice}</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
