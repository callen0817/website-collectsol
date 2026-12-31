import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Compass, Move, X, ArrowUpRight, Sparkles } from 'lucide-react';
import { GALLERY_ARTWORKS, GalleryArtwork } from '../data/artworks';

interface OculusGalleryProps {
  onBackToLookbook: () => void;
}

interface GalleryHotspot {
  artworkId: string;
  x: number;
  y: number;
}

const RENDERED_HOTSPOTS: GalleryHotspot[] = [
  { artworkId: 'statue-bearbrick', x: 50, y: 47 },
  { artworkId: 'wall-eclipse', x: 14, y: 52 },
  { artworkId: 'wall-monolith', x: 86, y: 52 },
  { artworkId: 'sculpture-corona', x: 30, y: 63 },
  { artworkId: 'sculpture-absence', x: 70, y: 63 },
];

export const OculusGallery: React.FC<OculusGalleryProps> = ({ onBackToLookbook }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const dragScrubRef = useRef({ active: false, startX: 0, startTime: 0 });

  // freeRoam = true lets the visitor scroll/drag/scrub freely; false auto-plays the walkthrough
  const [freeRoam, setFreeRoam] = useState(false);
  const [videoProgress, setVideoProgress] = useState(0);
  const [activeArtwork, setActiveArtwork] = useState<GalleryArtwork | null>(null);
  const [activeWaypointId, setActiveWaypointId] = useState<string>('atrium-overview');

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (freeRoam) {
      vid.pause();
    } else {
      vid.play().catch(() => {});
    }
  }, [freeRoam]);

  const seekTo = (normalized: number) => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    const clamped = Math.max(0, Math.min(0.995, normalized));
    vid.currentTime = clamped * vid.duration;
    setVideoProgress(clamped);
  };

  const focusArtwork = (art: GalleryArtwork, openPlacard = true) => {
    setActiveWaypointId(art.id);
    setFreeRoam(true);
    seekTo(art.walkthroughTime);
    if (openPlacard && art.id !== 'atrium-overview') {
      setActiveArtwork(art);
    } else if (!openPlacard) {
      setActiveArtwork(null);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    setFreeRoam(true);
    const delta = (e.deltaY + e.deltaX) * 0.00045;
    const next = (vid.currentTime / vid.duration + delta + 1) % 1;
    seekTo(next);
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    const vid = videoRef.current;
    if (!vid || !vid.duration) return;
    dragScrubRef.current = {
      active: true,
      startX: e.clientX,
      startTime: vid.currentTime / vid.duration,
    };
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragScrubRef.current.active) return;
    const dx = e.clientX - dragScrubRef.current.startX;
    if (Math.abs(dx) > 4) {
      setFreeRoam(true);
      const next = (dragScrubRef.current.startTime + dx / window.innerWidth + 1) % 1;
      seekTo(next);
    }
  };

  const handlePointerUp = () => {
    dragScrubRef.current.active = false;
  };

  return (
    <section className="sol-oculus-shell" aria-label="SŌL Oculus Interactive Art Gallery">
      {/* Rendered PixRenderer Photorealistic Interactive Walkthrough */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          background: '#f6f6f3',
          cursor: 'ew-resize',
        }}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
      >
        <video
          ref={videoRef}
          src="./gallery/oculus-photoreal.mp4"
          autoPlay
          loop
          muted
          playsInline
          onTimeUpdate={(e) => {
            const v = e.currentTarget;
            if (v.duration) setVideoProgress(v.currentTime / v.duration);
          }}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
            userSelect: 'none',
            pointerEvents: 'none',
          }}
        />

        {/* Interactive Clickable Hotspots on the Bearbrick Statue, Sculptures & Walls */}
        {!activeArtwork &&
          RENDERED_HOTSPOTS.map((spot) => {
          const art = GALLERY_ARTWORKS.find((a) => a.id === spot.artworkId);
          if (!art) return null;

          return (
            <button
              key={spot.artworkId}
              id={`gallery-hotspot-${spot.artworkId}`}
              className={`sol-hotspot ${spot.x > 65 ? 'align-left' : ''}`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                focusArtwork(art, true);
              }}
              aria-label={`Inspect ${art.title}`}
            >
              <span className="sol-hotspot-dot">
                <span className="sol-hotspot-core" />
              </span>
              <span className="sol-hotspot-tag">
                <span className="sol-hotspot-tag-name">{art.title}</span>
                <span className="sol-hotspot-tag-price">{art.code} · CLICK TO INSPECT</span>
              </span>
            </button>
          );
        })}

        {/* Rendered Free-Roam Scrubber Rail */}
        <div
          style={{
            position: 'absolute',
            bottom: 78,
            left: 24,
            right: activeArtwork ? 396 : 24,
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            background: 'rgba(255,255,255,0.9)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--hairline-strong)',
            padding: '8px 14px',
            zIndex: 20,
          }}
          onPointerDown={(e) => e.stopPropagation()}
        >
          <span className="sol-eyebrow" style={{ whiteSpace: 'nowrap', color: 'var(--ink-primary)' }}>
            FREE ROAM RAIL
          </span>
          <input
            id="gallery-scrubber"
            type="range"
            min={0}
            max={1000}
            value={Math.round(videoProgress * 1000)}
            onChange={(e) => {
              setFreeRoam(true);
              seekTo(Number(e.target.value) / 1000);
            }}
            aria-label="Scrub gallery walkthrough"
            style={{ flex: 1, accentColor: '#0a0a0a', cursor: 'pointer' }}
          />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '10px', color: 'var(--ink-secondary)' }}>
            {Math.round(videoProgress * 100)}%
          </span>
        </div>
      </div>

      {/* Top HUD: Rendered Free Roam & Walkthrough Controls */}
      <div className="sol-oculus-hud-top">
        <div className="sol-oculus-hud-panel" style={{ gap: '10px' }}>
          <button
            id="free-roam-btn"
            onClick={() => {
              setFreeRoam(true);
              setActiveArtwork(null);
            }}
            style={{
              padding: '7px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.16em',
              border: '1px solid var(--ink-primary)',
              background: freeRoam ? 'var(--ink-primary)' : 'var(--bg-pure)',
              color: freeRoam ? 'var(--bg-pure)' : 'var(--ink-primary)',
            }}
          >
            <Compass size={12} />
            FREE ROAM
          </button>

          <button
            id="toggle-walkthrough-btn"
            onClick={() => {
              setFreeRoam(false);
              setActiveArtwork(null);
            }}
            style={{
              padding: '7px 14px',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.16em',
              border: '1px solid var(--hairline-strong)',
              background: !freeRoam ? 'var(--ink-primary)' : 'var(--bg-pure)',
              color: !freeRoam ? 'var(--bg-pure)' : 'var(--ink-secondary)',
            }}
          >
            <Play size={11} />
            AUTO TOUR
          </button>
        </div>

        <div className="sol-oculus-hud-panel">
          <Move size={13} />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.14em',
              color: 'var(--ink-secondary)',
            }}
          >
            SCROLL OR DRAG TO ROAM · CLICK HOTSPOTS TO INSPECT
          </span>
        </div>
      </div>

      {/* Museum Artwork Inspection Placard */}
      <AnimatePresence>
        {activeArtwork && (
          <motion.aside
            className="sol-artwork-placard"
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span className="sol-eyebrow">
                {activeArtwork.code} · {activeArtwork.type}
              </span>
              <button
                onClick={() => setActiveArtwork(null)}
                aria-label="Close artwork placard"
                style={{
                  width: 28,
                  height: 28,
                  border: '1px solid var(--hairline-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={14} />
              </button>
            </div>

            {activeArtwork.image && (
              <div
                style={{
                  marginTop: '12px',
                  aspectRatio: '16 / 10',
                  overflow: 'hidden',
                  border: '1px solid var(--hairline)',
                  background: 'var(--bg-surface)',
                }}
              >
                <img
                  src={activeArtwork.image}
                  alt={activeArtwork.title}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
            )}

            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '26px',
                fontWeight: 400,
                marginTop: '14px',
                lineHeight: 1.1,
              }}
            >
              {activeArtwork.title}
            </h2>
            <p
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--ink-muted)',
                marginTop: '6px',
                letterSpacing: '0.12em',
              }}
            >
              {activeArtwork.medium}
            </p>

            <p
              style={{
                fontSize: '12px',
                lineHeight: 1.6,
                color: 'var(--ink-secondary)',
                marginTop: '10px',
              }}
            >
              {activeArtwork.description}
            </p>

            <div
              style={{
                marginTop: '12px',
                paddingTop: '10px',
                borderTop: '1px solid var(--hairline)',
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: 'var(--font-mono)',
                fontSize: '10px',
                color: 'var(--ink-secondary)',
              }}
            >
              <span>{activeArtwork.dimensions}</span>
              <span>{activeArtwork.edition}</span>
            </div>

            {activeArtwork.price && (
              <a
                href="https://shop.collectsol.com"
                target="_blank"
                rel="noreferrer"
                className="sol-btn-primary"
                style={{ marginTop: '14px', padding: '11px 16px' }}
              >
                ACQUIRE WORK — ${activeArtwork.price.toLocaleString()} USD
                <ArrowUpRight size={14} />
              </a>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Bottom Waypoint Bar */}
      <div className="sol-oculus-hud-bottom">
        <div className="sol-waypoint-bar" role="navigation" aria-label="Gallery waypoints">
          {GALLERY_ARTWORKS.map((art) => (
            <button
              key={art.id}
              id={`waypoint-${art.id}`}
              className={`sol-waypoint-chip ${activeWaypointId === art.id ? 'active' : ''}`}
              onClick={() => focusArtwork(art, art.id !== 'atrium-overview')}
            >
              {art.code}
            </button>
          ))}
        </div>

        <div className="sol-oculus-hud-panel">
          <Sparkles size={13} />
          <button
            onClick={onBackToLookbook}
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '10px',
              letterSpacing: '0.16em',
            }}
          >
            RETURN TO APPAREL LOOKBOOK →
          </button>
        </div>
      </div>
    </section>
  );
};
