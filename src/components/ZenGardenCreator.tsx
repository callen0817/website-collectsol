import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Download, RotateCcw, Sparkles, Circle, Minus, Waves, Mountain, Upload } from 'lucide-react';

type RakeTool = 'stylus' | 'rake3' | 'rake5' | 'corona' | 'stone' | 'smooth';

interface ZenStone {
  x: number;
  y: number;
  rx: number;
  ry: number;
  rot: number;
  variant: 'marble' | 'basalt';
}

interface SquiggleSegment {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const GRID_W = 480;
const GRID_H = 300;

/**
 * SŌL Image-to-Squiggle Scanline Engine (inspired by sol_squiggle.py)
 * Detects foreground silhouette (supports transparent PNGs and solid backgrounds)
 * and generates continuous steady-hand horizontal zig-zag strokes to carve into black sand.
 */
function extractSolSquiggleSegments(
  imgEl: HTMLImageElement,
  rowSpacing: number,
  invertMask: boolean
): SquiggleSegment[] {
  const off = document.createElement('canvas');
  off.width = GRID_W;
  off.height = GRID_H;
  const ctx = off.getContext('2d')!;
  ctx.clearRect(0, 0, GRID_W, GRID_H);

  // Fit uploaded image cleanly inside 76% of the black sand tray
  const pad = 0.78;
  const scale = Math.min((GRID_W * pad) / imgEl.naturalWidth, (GRID_H * pad) / imgEl.naturalHeight);
  const drawW = imgEl.naturalWidth * scale;
  const drawH = imgEl.naturalHeight * scale;
  const offsetX = (GRID_W - drawW) / 2;
  const offsetY = (GRID_H - drawH) / 2;
  ctx.drawImage(imgEl, offsetX, offsetY, drawW, drawH);

  const imgData = ctx.getImageData(0, 0, GRID_W, GRID_H).data;

  // Detect whether image uses transparency or a solid background color
  let transparentPixels = 0;
  for (let i = 3; i < imgData.length; i += 4) {
    if (imgData[i] < 128) transparentPixels++;
  }
  const hasAlphaMask = transparentPixels > GRID_W * GRID_H * 0.15;

  // Sample background color from corners of the drawn image area
  const samplePx = (x: number, y: number) => {
    const cx = Math.max(0, Math.min(GRID_W - 1, Math.round(x)));
    const cy = Math.max(0, Math.min(GRID_H - 1, Math.round(y)));
    const idx = (cy * GRID_W + cx) * 4;
    return [imgData[idx], imgData[idx + 1], imgData[idx + 2]];
  };
  const corners = [
    samplePx(offsetX + 2, offsetY + 2),
    samplePx(offsetX + drawW - 3, offsetY + 2),
    samplePx(offsetX + 2, offsetY + drawH - 3),
    samplePx(offsetX + drawW - 3, offsetY + drawH - 3),
  ];
  const bgR = corners.reduce((s, c) => s + c[0], 0) / 4;
  const bgG = corners.reduce((s, c) => s + c[1], 0) / 4;
  const bgB = corners.reduce((s, c) => s + c[2], 0) / 4;

  const isForeground = (x: number, y: number): boolean => {
    const idx = (y * GRID_W + x) * 4;
    const a = imgData[idx + 3];
    if (a < 80) return false;

    let fg = false;
    if (hasAlphaMask) {
      fg = a >= 128;
    } else {
      const dr = imgData[idx] - bgR;
      const dg = imgData[idx + 1] - bgG;
      const db = imgData[idx + 2] - bgB;
      const dist = Math.sqrt(dr * dr + dg * dg + db * db);
      fg = dist > 36;
    }
    return invertMask ? !fg && x >= offsetX && x <= offsetX + drawW && y >= offsetY && y <= offsetY + drawH : fg;
  };

  // Extract horizontal spans per scanline row
  interface Span {
    y: number;
    x0: number;
    x1: number;
  }
  const rows: Span[][] = [];
  for (let y = Math.floor(offsetY); y <= Math.ceil(offsetY + drawH); y += rowSpacing) {
    if (y < 6 || y >= GRID_H - 6) continue;
    const spans: Span[] = [];
    let inSpan = false;
    let startX = 0;
    for (let x = Math.floor(offsetX); x <= Math.ceil(offsetX + drawW); x++) {
      const fg = x >= 6 && x < GRID_W - 6 && isForeground(x, y);
      if (fg && !inSpan) {
        inSpan = true;
        startX = x;
      } else if (!fg && inSpan) {
        inSpan = false;
        if (x - startX >= 4) spans.push({ y, x0: startX, x1: x - 1 });
      }
    }
    if (inSpan && Math.ceil(offsetX + drawW) - startX >= 4) {
      spans.push({ y, x0: startX, x1: Math.min(GRID_W - 7, Math.ceil(offsetX + drawW)) });
    }
    if (spans.length > 0) rows.push(spans);
  }

  // Connect overlapping scanline spans into continuous SŌL zig-zag squiggle strokes
  const segments: SquiggleSegment[] = [];
  let prevEnd: { x: number; y: number } | null = null;
  let dir = 1; // alternates left-to-right and right-to-left for continuous zig-zag

  for (const spans of rows) {
    const ordered = dir === 1 ? spans : [...spans].reverse();
    for (const sp of ordered) {
      const sx = dir === 1 ? sp.x0 : sp.x1;
      const ex = dir === 1 ? sp.x1 : sp.x0;

      // Connect smoothly with a diagonal link if close to the previous span end
      if (prevEnd && Math.hypot(sx - prevEnd.x, sp.y - prevEnd.y) < rowSpacing * 4.5) {
        segments.push({ x0: prevEnd.x, y0: prevEnd.y, x1: sx, y1: sp.y });
      }
      segments.push({ x0: sx, y0: sp.y, x1: ex, y1: sp.y });
      prevEnd = { x: ex, y: sp.y };
    }
    dir *= -1;
  }

  return segments;
}

export const ZenGardenCreator: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const heightRef = useRef<Float32Array>(new Float32Array(GRID_W * GRID_H));
  const grainRef = useRef<Float32Array>(new Float32Array(GRID_W * GRID_H));
  const stonesRef = useRef<ZenStone[]>([]);
  const animTimerRef = useRef<number | null>(null);
  const uploadedImgRef = useRef<HTMLImageElement | null>(null);
  const drawingRef = useRef<{ active: boolean; lastX: number; lastY: number }>({
    active: false,
    lastX: 0,
    lastY: 0,
  });

  const [tool, setTool] = useState<RakeTool>('rake3');
  const [stoneVariant, setStoneVariant] = useState<'marble' | 'basalt'>('marble');
  const [stoneCount, setStoneCount] = useState(2);
  const [squiggleSpacing, setSquiggleSpacing] = useState(9);
  const [invertUpload, setInvertUpload] = useState(false);
  const [carvingStatus, setCarvingStatus] = useState<string | null>(null);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  useEffect(() => {
    const g = grainRef.current;
    for (let i = 0; i < g.length; i++) {
      g[i] = (Math.random() - 0.5) * 14;
    }
    return () => {
      if (animTimerRef.current) cancelAnimationFrame(animTimerRef.current);
    };
  }, []);

  const renderSand = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = ctx.createImageData(GRID_W, GRID_H);
    const data = img.data;
    const h = heightRef.current;
    const grain = grainRef.current;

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

        const nx = -dzdx;
        const ny = -dzdy;
        const nz = 1.0;
        const invLen = 1 / Math.sqrt(nx * nx + ny * ny + nz * nz);
        const dot = Math.max(0, (nx * lx + ny * ly + nz * lz) * invLen);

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

    for (const s of stonesRef.current) {
      ctx.save();
      ctx.translate(s.x, s.y);
      ctx.rotate(s.rot);

      ctx.beginPath();
      ctx.ellipse(4, 5, s.rx * 1.08, s.ry * 1.08, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.58)';
      ctx.fill();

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
          const t = Math.cos((dist / radius) * (Math.PI / 2));
          h[idx] = Math.max(-2.6, h[idx] - t * depth);
        } else if (dist < radius * 2.0) {
          const ridgeT = Math.sin(((dist - radius) / radius) * Math.PI);
          h[idx] = Math.min(2.4, h[idx] + ridgeT * depth * 0.42);
        }
      }
    }
  }, []);

  const carveLine = useCallback(
    (x0: number, y0: number, x1: number, y1: number, radius: number, depth: number) => {
      const dist = Math.hypot(x1 - x0, y1 - y0);
      const steps = Math.max(1, Math.ceil(dist / 2.2));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        carvePoint(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t, radius, depth);
      }
    },
    [carvePoint]
  );

  const carveUploadedImageAsSquiggle = useCallback(
    (imgEl: HTMLImageElement, spacing: number, invert: boolean) => {
      if (animTimerRef.current) cancelAnimationFrame(animTimerRef.current);

      // Reset sand to serene fine volcanic ripples before carving the uploaded squiggle
      const h = heightRef.current;
      for (let y = 0; y < GRID_H; y++) {
        for (let x = 0; x < GRID_W; x++) {
          h[y * GRID_W + x] = Math.sin(y * 0.32) * 0.2;
        }
      }
      stonesRef.current = [];
      setStoneCount(0);
      renderSand();

      const segments = extractSolSquiggleSegments(imgEl, spacing, invert);
      if (segments.length === 0) {
        setCarvingStatus('NO SILHOUETTE DETECTED — TRY TOGGLING INVERT');
        return;
      }

      setCarvingStatus(`CARVING SŌL SQUIGGLE (${segments.length} STROKES)…`);
      let segIdx = 0;
      const segsPerFrame = Math.max(2, Math.ceil(segments.length / 42));
      const strokeRadius = Math.max(2.4, Math.min(3.8, spacing * 0.34));

      const stepAnim = () => {
        const end = Math.min(segments.length, segIdx + segsPerFrame);
        for (; segIdx < end; segIdx++) {
          const s = segments[segIdx];
          carveLine(s.x0, s.y0, s.x1, s.y1, strokeRadius, 0.58);
        }
        renderSand();

        if (segIdx < segments.length) {
          animTimerRef.current = requestAnimationFrame(stepAnim);
        } else {
          animTimerRef.current = null;
          setCarvingStatus(`SQUIGGLE CARVED — FREE DRAW OR PLACE STONES ON TOP`);
        }
      };

      animTimerRef.current = requestAnimationFrame(stepAnim);
    },
    [carveLine, renderSand]
  );

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        uploadedImgRef.current = img;
        carveUploadedImageAsSquiggle(img, squiggleSpacing, invertUpload);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const seedSolComposition = useCallback(() => {
    if (animTimerRef.current) cancelAnimationFrame(animTimerRef.current);
    setCarvingStatus(null);
    setUploadedName(null);
    uploadedImgRef.current = null;
    const h = heightRef.current;
    for (let y = 0; y < GRID_H; y++) {
      for (let x = 0; x < GRID_W; x++) {
        h[y * GRID_W + x] = Math.sin(y * 0.48) * 0.55;
      }
    }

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
    if (animTimerRef.current) cancelAnimationFrame(animTimerRef.current);
    heightRef.current.fill(0);
    stonesRef.current = [];
    setStoneCount(0);
    setCarvingStatus(null);
    setUploadedName(null);
    uploadedImgRef.current = null;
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
                maxWidth: '580px',
                lineHeight: 1.65,
              }}
            >
              Upload any image or logo to automatically carve a continuous SŌL squiggle into
              volcanic black sand, or free-draw directly with architectural rakes and zen stones.
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
            <input
              ref={fileInputRef}
              id="zen-upload-input"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
            <button
              id="zen-upload-btn"
              className="sol-btn-primary"
              style={{ width: 'auto', padding: '11px 16px', fontSize: '10px' }}
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={12} />
              UPLOAD IMAGE → SQUIGGLE
            </button>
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
              className="sol-btn-outline"
              style={{ width: 'auto', padding: '10px 14px', fontSize: '10px' }}
              onClick={exportArtwork}
            >
              <Download size={12} />
              EXPORT PNG
            </button>
          </div>
        </div>

        {/* Squiggle Upload Controls (shown once an image is uploaded) */}
        {uploadedName && (
          <div
            style={{
              marginTop: '14px',
              padding: '10px 16px',
              border: '1px solid var(--hairline-strong)',
              background: 'var(--bg-gallery)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
            }}
          >
            <span className="sol-eyebrow" style={{ color: 'var(--ink-primary)' }}>
              SOURCE: {uploadedName} {carvingStatus ? `· ${carvingStatus}` : ''}
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <label style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-mono)', fontSize: '10px' }}>
                SPACING
                <input
                  type="range"
                  min={6}
                  max={16}
                  value={squiggleSpacing}
                  onChange={(e) => {
                    const next = Number(e.target.value);
                    setSquiggleSpacing(next);
                    if (uploadedImgRef.current) {
                      carveUploadedImageAsSquiggle(uploadedImgRef.current, next, invertUpload);
                    }
                  }}
                  style={{ width: 90, accentColor: '#0a0a0a' }}
                />
              </label>
              <button
                onClick={() => {
                  const next = !invertUpload;
                  setInvertUpload(next);
                  if (uploadedImgRef.current) {
                    carveUploadedImageAsSquiggle(uploadedImgRef.current, squiggleSpacing, next);
                  }
                }}
                style={{
                  padding: '6px 12px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.14em',
                  border: '1px solid var(--ink-primary)',
                  background: invertUpload ? 'var(--ink-primary)' : 'var(--bg-pure)',
                  color: invertUpload ? 'var(--bg-pure)' : 'var(--ink-primary)',
                }}
              >
                {invertUpload ? 'INVERTED' : 'INVERT MASK'}
              </button>
            </div>
          </div>
        )}

        {/* Minimalist Free-Draw Tool Rail */}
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
            <span>MEDIUM: VOLCANIC BLACK SAND · UPLOAD IMAGE FOR SŌL SQUIGGLE OR FREE DRAW</span>
            <span>STONES PLACED: {stoneCount} · CLICK &amp; DRAG TO RAKE</span>
          </div>
        </div>
      </div>
    </main>
  );
};
