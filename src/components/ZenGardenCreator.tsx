import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Download, RotateCcw, Sparkles, Circle, Minus, Waves, Mountain } from 'lucide-react';

type RakeTool = 'stylus' | 'rake3' | 'rake5' | 'corona' | 'stone' | 'smooth';

interface ZenStone {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  variant: 'marble' | 'basalt';
}

const GRID_W = 480;
const GRID_H = 300;

export const ZenGardenCreator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const heightRef = useRef<Float32Array>(new Float32Array(GRID_W * GRID_H));
  const grainRef = useRef<Float32Array>(new Float32Array(GRID_W * GRID_H));
  const stonesRef = useRef<ZenStone[]>([]);
  const drawingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const [tool, setTool] = useState<RakeTool>('rake3');
  const [stoneVariant, setStoneVariant] = useState<'marble' | 'basalt'>('marble');
  const [stoneCount, setStoneCount] = useState(2);

  // Initialize fine volcanic basalt grain once
  useEffect(() => {
    const g = grainRef.current;
    for (let i = 0; i < g.length; i++) {
      g[i] = (Math.random() - 0.5) * 14;
    }
  }, []);

  // Render heightfield + stones with crisp midday directional sunlight relief shading
  const renderSand = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(GRID_W, GRID_H);
    const data = img.data;
    const h = heightRef.current;
    const grain = grainRef.current;

    // Bright midday directional sunlight vector
    const lx = -0.58;
    const ly = -0.64;
    const lz = 0.5;

    for (let y = 0; y < GRID_H; y++) {
      const yUp = Math.max(0, y - 1);
      const yDn = Math.min(GRID_H - 1, y + 1);
      for (let x = 0; x < GRID_W; x++) {
        const xLt = Math.max(0, x - 1);
        const xRt = Math.min(GRID_W - 1, x + 1);
        const idx = y * GRID_W + x;

        const dzdx = (h[y * GRID_W + xRt] - h[y * GRID_W + xLt]) * 2.2;
        const dzdy = (h[yDn * GRID_W + x] - h[yUp * GRID_W + x]) * 2.2;

        // Surface normal
        const nx = -dzdx;
        const ny = -dzdy;
        const nz = 1.0;
        const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        const dot = Math.max(0, (nx * lx + ny * ly + nz * lz) * invLen);

        // Volcanic black sand base luminance (deep obsidian charcoal with crisp midday highlights)
        const base = 24 + dot * 56 + h[idx] * 6 + grain[idx];
        const r = Math.max(8, Math.min(135, base));
        const gVal = Math.max(8, Math.min(135, base * 0.99));
        const b = Math.max(9, Math.min(138, base * 1.01));

        const p = idx * 4;
        data[p] = r;
        data[p + 1] = gVal;
        data[p + 2] = b;
        data[p + 3] = 255;
      }
    }

    ctx.putImageData(img, 0, 0);

    // Draw sculptural zen stones with soft midday cast shadows
    for (const s of stonesRef.current) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);

      // Cast shadow on black sand
      ctx.beginPath();
      ctx.ellipse(4, 5, s.rx * 1.08, s.ry * 1.08, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
      ctx.fill();

      // Stone body
      ctx.beginPath();
      ctx.ellipse(0, 0, s.rx, s.ry, 0, 0, Math.PI * 2);
      const grad = ctx.createRadialGradient(-s.rx * 0.3, -s.ry * 0.3, 1, 0, 0, s.rx * 1.2);
      if (s.variant === 'marble') {
        grad.addColorStop(0, '#ffffff');
        grad.addColorStop(0.65, '#dcdcd6');
        grad.addColorStop(1, '#9a9a94');
      } else {
        grad.addColorStop(0, '#464644');
        grad.addColorStop(0.65, '#20201f');
        grad.addColorStop(1, '#0b0b0b');
      }
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.restore();
    }
  }, []);

  // Carve a groove with raised side ridges at grid coords (gx, gy)
  const carvePoint = useCallback((gx: number, gy: number, radius: number, depth: number, smoothOnly = false) => {
    const h = heightRef.current;
    const outerR = Math.ceil(radius * 2.1);
    const minX = Math.max(0, Math.floor(gx - outerR));
    const maxX = Math.min(GRID_W - 1, Math.ceil(gx + outerR));
    const minY = Math.max(0, Math.floor(gy - outerR));
    const maxY = Math.min(GRID_H - 1, Math.ceil(gy + outerR));

    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const dist = Math.hypot(x - gx, y - gy);
        const idx = y * GRID_W + x;
        if (smoothOnly) {
          if (dist < outerR) {
            const blend = 1 - dist / outerR;
            h[idx] *= 1 - blend * 0.38;
          }
          continue;
        }
        if (dist < radius) {
          // Carved central furrow
          const t = Math.cos((dist / radius) * (Math.PI / 2));
          h[idx] = Math.max(-2.6, h[idx] - t * depth);
        } else if (dist < radius * 2.0) {
          // Displaced sand ridge on both edges
          const ridgeT = Math.sin(((dist - radius) / radius) * Math.PI);
          h[idx] = Math.min(2.4, h[idx] + ridgeT * depth * 0.42);
        }
      }
    }
  }, []);

  // Seed an architectural SŌL Zen Garden composition on initial load
  const seedSolComposition = useCallback(() => {
    const h = heightRef.current;
    // Gentle horizontal volcanic wind ripples
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        h[y * GRID_W + x] = Math.sin(y * 0.48) * 0.55;
      }
    }

    // Concentric SŌL solar corona rings around center-left
    const cx = GRID_W * 0.5;
    const cy = GRID_H * 0.5;
    for (const r of [34, 48, 62, 76, 90]) {
      const steps = Math.floor(r * 2.4);
      for (let i = 0; i < steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        carvePoint(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 3.2, 0.48);
      }
    }

    stonesRef.current = [
      { x: cx - 5, y: cy + 2, rx: 16, ry: 12, rot: -0.22, variant: 'marble' },
      { x: cx + 115, y: cy - 38, rx: 11, ry: 9, rot: 0.4, variant: 'basalt' },
    ];
    setStoneCount(2);
    renderSand();
  }, [carvePoint, renderSand]);

  useEffect(() => {
    seedSolComposition();
  }, [seedSolComposition]);

  const toGridCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * GRID_W,
      y: ((e.clientY - rect.top) / rect.height) * GRID_H,
    };
  };

  const applyStroke = (x0: number, y0: number, x1: number, y1: number) => {
    const dx = x1 - x0;
    const dy = y1 - y0;
    const dist = Math.hypot(dx, dy);
    const steps = Math.max(1, Math.ceil(dist / 2.2));
    const perpX = dist > 0.001 ? -dy / dist : 0;
    const perpY = dist > 0.001 ? dx / dist : 1;

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const x = x0 + dx * t;
      const y = y0 + dy * t;

      if (tool === 'stylus') {
        carvePoint(x, y, 4.2, 0.52);
      } else if (tool === 'rake3') {
        for (const offset of [-11, 0, 11]) {
          carvePoint(x + perpX * offset, y + perpY * offset, 3.2, 0.44);
        }
      } else if (tool === 'rake5') {
        for (const offset of [-20, -10, 0, 10, 20]) {
          carvePoint(x + perpX * offset, y + perpY * offset, 2.8, 0.4);
        }
      } else if (tool === 'smooth') {
        carvePoint(x, y, 12, 0, true);
      }
    }
    renderSand();
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const pt = toGridCoords(e);

    if (tool === 'stone') {
      stonesRef.current.push({
        x: pt.x,
        y: pt.y,
        rx: 10 + Math.random() * 10,
        ry: 8 + Math.random() * 7,
        rot: (Math.random() - 0.5) * Math.PI,
        variant: stoneVariant,
      });
      setStoneCount(stonesRef.current.length);
      renderSand();
      return;
    }

    if (tool === 'corona') {
      for (const r of [18, 30, 42]) {
        const steps = Math.floor(r * 2.5);
        for (let i = 0; i < steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          carvePoint(pt.x + Math.cos(a) * r, pt.y + Math.sin(a) * r, 2.9, 0.46);
        }
      }
      renderSand();
      return;
    }

    drawingRef.current = { active: true, lastX: pt.x, lastY: pt.y };
    applyStroke(pt.x, pt.y, pt.x + 0.1, pt.y + 0.1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current.active) return;
    const pt = toGridCoords(e);
    applyStroke(drawingRef.current.lastX, drawingRef.current.lastY, pt.x, pt.y);
    drawingRef.current.lastX = pt.x;
    drawingRef.current.lastY = pt.y;
  };

  const handlePointerUp = () => {
    drawingRef.current.active = false;
  };

  const clearGarden = () => {
    heightRef.current.fill(0);
    stonesRef.current = [];
    setStoneCount(0);
    renderSand();
  };

  const exportArtwork = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = 'sol-black-sand-zen-study.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  const tools: { id: RakeTool; label: string; icon: React.ReactNode }[] = [
    { id: 'stylus', label: 'STYLUS', icon: <Minus size={13} /> },
    { id: 'rake3', label: '3-TINE RAKE', icon: <Waves size={13} /> },
    { id: 'rake5', label: '5-TINE RAKE', icon: <Waves size={13} /> },
    { id: 'corona', label: 'CORONA RING', icon: <Circle size={13} /> },
    { id: 'stone', label: 'PLACE STONE', icon: <Mountain size={13} /> },
    { id: 'smooth', label: 'SMOOTH', icon: <Sparkles size={13} /> },
  ];

  return (
    <main className="sol-lookbook-shell" aria-label="SŌL Black Sand Zen Garden Art Creator">
      <div className="sol-zen-container">
        <div className="sol-zen-header">
          <div>
            <span className="sol-eyebrow">SŌL CREATE · INTERACTIVE MEDIUM</span>
            <h1
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(34px, 4vw, 50px)',
                fontWeight: 300,
                marginTop: '8px',
                lineHeight: 1.05,
              }}
            >
              Black Sand Zen Garden
            </h1>
            <p
              style={{
                fontSize: '13px',
                color: 'var(--ink-secondary)',
                marginTop: '10px',
                maxWidth: '560px',
                lineHeight: 1.65,
              }}
            >
              Rake directly into volcanic black sand under midday directional desert light. Compose
              minimalist reliefs, stamp SŌL corona rings, place marble or basalt stones, and export
              your study.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <button
              id="zen-preset-btn"
              className="sol-btn-outline"
              style={{ width: 'auto', padding: '10px 14px', fontSize: '10px' }}
              onClick={seedSolComposition}
            >
              <Sparkles size={12} />
              SŌL STUDY
            </button>
            <button
              id="zen-clear-btn"
              className="sol-btn-outline"
              style={{ width: 'auto', padding: '10px 14px', fontSize: '10px' }}
              onClick={clearGarden}
            >
              <RotateCcw size={12} />
              CLEAR SAND
            </button>
            <button
              id="zen-export-btn"
              className="sol-btn-primary"
              style={{ width: 'auto', padding: '11px 16px', fontSize: '10px' }}
              onClick={exportArtwork}
            >
              <Download size={12} />
              EXPORT PNG
            </button>
          </div>
        </div>

        {/* Minimalist Tool Rail */}
        <div className="sol-zen-toolbar">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {tools.map((t) => (
              <button
                key={t.id}
                id={`zen-tool-${t.id}`}
                onClick={() => setTool(t.id)}
                style={{
                  padding: '9px 14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '7px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.14em',
                  border: '1px solid',
                  borderColor: tool === t.id ? 'var(--ink-primary)' : 'var(--hairline-strong)',
                  background: tool === t.id ? 'var(--ink-primary)' : 'var(--bg-pure)',
                  color: tool === t.id ? 'var(--bg-pure)' : 'var(--ink-secondary)',
                  transition: 'all 0.2s',
                }}
              >
                {t.icon}
                {t.label}
              </button>
            ))}
          </div>

          {tool === 'stone' && (
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <span className="sol-eyebrow" style={{ marginRight: '4px' }}>
                STONE MATERIAL:
              </span>
              {(['marble', 'basalt'] as const).map((mat) => (
                <button
                  key={mat}
                  onClick={() => setStoneVariant(mat)}
                  style={{
                    padding: '7px 12px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.14em',
                    textTransform: 'uppercase',
                    border: '1px solid',
                    borderColor:
                      stoneVariant === mat ? 'var(--ink-primary)' : 'var(--hairline-strong)',
                    background: stoneVariant === mat ? 'var(--ink-primary)' : 'var(--bg-pure)',
                    color: stoneVariant === mat ? 'var(--bg-pure)' : 'var(--ink-secondary)',
                  }}
                >
                  {mat}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Interactive Black Sand Tray */}
        <div className="sol-zen-frame">
          <canvas
            ref={canvasRef}
            id="zen-sand-canvas"
            width={GRID_W}
            height={GRID_H}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            style={{
              width: '100%',
              height: 'auto',
              aspectRatio: '16 / 10',
              display: 'block',
              cursor: tool === 'stone' || tool === 'corona' ? 'crosshair' : 'cell',
              touchAction: 'none',
            }}
          />
          <div className="sol-zen-caption">
            <span>MEDIUM: VOLCANIC BLACK SAND · MIDDAY RELIEF SHADING</span>
            <span>STONES PLACED: {stoneCount} · CLICK &amp; DRAG TO RAKE</span>
          </div>
        </div>
      </div>
    </main>
  );
};
