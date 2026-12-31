import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Compass, ChevronLeft, ChevronRight } from 'lucide-react';
import { LOOKBOOK_PLATES } from '../data/lookbook';
import { SOL_PRODUCTS, SolProduct } from '../data/products';
import { LookbookMonograph } from './LookbookMonograph';

interface LookbookStageProps {
  onSelectProduct: (product: SolProduct) => void;
  onEnterGallery: () => void;
}

export const LookbookStage: React.FC<LookbookStageProps> = ({
  onSelectProduct,
  onEnterGallery,
}) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [hoveredProductId, setHoveredProductId] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  const wheelLock = useRef(0);

  const activePlate = LOOKBOOK_PLATES[activeIndex];

  const switchLook = (nextIdx: number) => {
    const wrapped = (nextIdx + LOOKBOOK_PLATES.length) % LOOKBOOK_PLATES.length;
    setDirection(nextIdx >= activeIndex ? 1 : -1);
    setActiveIndex(wrapped);
  };

  const handleStageWheel = (e: React.WheelEvent) => {
    // Allow horizontal trackpad swipe or shift+wheel to cycle looks smoothly
    const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
    if (Math.abs(delta) < 28) return;
    const now = Date.now();
    if (now - wheelLock.current < 550) return;
    wheelLock.current = now;
    switchLook(activeIndex + (delta > 0 ? 1 : -1));
  };

  // Deduplicated products tagged in the active lookbook plate
  const taggedProducts = Array.from(
    new Map(
      activePlate.hotspots
        .map((h) => SOL_PRODUCTS.find((p) => p.id === h.productId))
        .filter((p): p is SolProduct => Boolean(p))
        .map((p) => [p.id, p])
    ).values()
  );

  const categories = ['ALL', 'TOPS', 'KNITWEAR', 'OUTERWEAR', 'BOTTOMS', 'SWIM', 'HEADWEAR', 'OBJECTS'];
  const filteredCatalog =
    activeCategory === 'ALL'
      ? SOL_PRODUCTS
      : SOL_PRODUCTS.filter((p) => p.category === activeCategory);

  return (
    <main className="sol-lookbook-shell">
      {/* Kinetic Motion Ticker */}
      <div className="sol-marquee-strip" aria-hidden="true">
        <div className="sol-marquee-track">
          <span>SŌL — COLLECTION 04: THE ABSENCE</span>
          <span>•</span>
          <span>CLICK ANY GARMENT ON THE MODEL TO INSPECT &amp; CHECK OUT</span>
          <span>•</span>
          <span>DIRECT SHOPIFY CHECKOUT BRIDGE — COLLECTSOL.COM</span>
          <span>•</span>
          <span>WALK THROUGH THE 3D OCULUS ART GALLERY</span>
          <span>•</span>
          <span>SŌL — COLLECTION 04: THE ABSENCE</span>
          <span>•</span>
          <span>CLICK ANY GARMENT ON THE MODEL TO INSPECT &amp; CHECK OUT</span>
          <span>•</span>
          <span>DIRECT SHOPIFY CHECKOUT BRIDGE — COLLECTSOL.COM</span>
          <span>•</span>
          <span>WALK THROUGH THE 3D OCULUS ART GALLERY</span>
        </div>
      </div>

      {/* Interactive Split Editorial Lookbook Stage */}
      <section className="sol-stage" onWheel={handleStageWheel} aria-label="Interactive Lookbook">
        {/* Left Column: Kinetic Editorial Copy & Plate Index */}
        <div className="sol-stage-left">
          <div>
            <span className="sol-eyebrow">{activePlate.season}</span>
            <AnimatePresence mode="wait">
              <motion.div
                key={activePlate.id}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.48, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1 className="sol-display-title">{activePlate.title}</h1>
                <p
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10px',
                    letterSpacing: '0.16em',
                    color: 'var(--ink-muted)',
                    marginTop: '12px',
                  }}
                >
                  {activePlate.location}
                </p>
                <p className="sol-editorial-copy">{activePlate.statement}</p>
              </motion.div>
            </AnimatePresence>

            <div className="sol-look-switcher" role="tablist" aria-label="Lookbook plates">
              {LOOKBOOK_PLATES.map((plate, idx) => (
                <button
                  key={plate.id}
                  id={`look-tab-${plate.id}`}
                  role="tab"
                  aria-selected={idx === activeIndex}
                  className={`sol-look-pill ${idx === activeIndex ? 'active' : ''}`}
                  onClick={() => switchLook(idx)}
                >
                  <span className="sol-look-pill-num">{plate.index}</span>
                  <span className="sol-look-pill-name">{plate.title}</span>
                  <span className="sol-look-pill-count">{plate.hotspots.length} TAGS</span>
                </button>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: '28px',
              paddingTop: '18px',
              borderTop: '1px solid var(--hairline)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <span className="sol-eyebrow">
              PLATE {activePlate.index} / 0{LOOKBOOK_PLATES.length}
            </span>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                id="look-prev-btn"
                aria-label="Previous look"
                onClick={() => switchLook(activeIndex - 1)}
                style={{
                  width: 34,
                  height: 34,
                  border: '1px solid var(--hairline-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronLeft size={15} />
              </button>
              <button
                id="look-next-btn"
                aria-label="Next look"
                onClick={() => switchLook(activeIndex + 1)}
                style={{
                  width: 34,
                  height: 34,
                  border: '1px solid var(--hairline-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* Center Column: Full-Bleed Animated Lookbook Plate with Interactive Model Hotspots */}
        <div className="sol-stage-center">
          <div
            className="sol-look-frame"
            style={
              activePlate.landscape
                ? { aspectRatio: '16 / 9', maxWidth: '780px' }
                : undefined
            }
          >
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={activePlate.id}
                custom={direction}
                initial={{ opacity: 0, scale: 1.04, x: direction * 24 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.98, x: direction * -24 }}
                transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
                style={{ position: 'relative', width: '100%', height: '100%' }}
              >
                <img
                  src={activePlate.image}
                  alt={`SŌL ${activePlate.title} Lookbook`}
                  className="sol-look-img"
                />

                {/* Clickable Garment Hotspots on Models */}
                {activePlate.hotspots.map((spot, idx) => {
                  const product = SOL_PRODUCTS.find((p) => p.id === spot.productId);
                  if (!product) return null;
                  const isHovered = hoveredProductId === product.id;

                  return (
                    <motion.button
                      key={`${activePlate.id}-${spot.productId}-${idx}`}
                      id={`hotspot-${activePlate.id}-${idx}`}
                      className={`sol-hotspot ${spot.align === 'left' ? 'align-left' : ''} ${
                        isHovered ? 'active' : ''
                      }`}
                      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                      initial={{ scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        delay: 0.25 + idx * 0.08,
                        duration: 0.4,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      onMouseEnter={() => setHoveredProductId(product.id)}
                      onMouseLeave={() => setHoveredProductId(null)}
                      onClick={() => onSelectProduct(product)}
                      aria-label={`Inspect ${product.name} — $${product.price}`}
                    >
                      <span className="sol-hotspot-dot">
                        <span className="sol-hotspot-core" />
                      </span>
                      <span className="sol-hotspot-tag">
                        <span className="sol-hotspot-tag-name">{product.name}</span>
                        <span className="sol-hotspot-tag-price">
                          ${product.price} USD — CLICK TO SHOP
                        </span>
                      </span>
                    </motion.button>
                  );
                })}
              </motion.div>
            </AnimatePresence>

            <div className="sol-stage-hint">SELECT ANY MARKER ON MODEL TO INSPECT &amp; BUY</div>
          </div>
        </div>

        {/* Right Column: Pieces In This Look + 3D Oculus Gallery Entry */}
        <div className="sol-stage-right">
          <div>
            <span className="sol-eyebrow">TAGGED IN THIS LOOK ({taggedProducts.length})</span>
            <div className="sol-tagged-list">
              {taggedProducts.map((product) => (
                <button
                  key={product.id}
                  className="sol-tagged-card"
                  onMouseEnter={() => setHoveredProductId(product.id)}
                  onMouseLeave={() => setHoveredProductId(null)}
                  onClick={() => onSelectProduct(product)}
                  style={{
                    borderColor:
                      hoveredProductId === product.id ? 'var(--ink-primary)' : undefined,
                  }}
                >
                  <div className="sol-tagged-thumb">
                    <img
                      src={product.gallery[0].src}
                      alt={product.name}
                      style={{
                        objectPosition: product.gallery[0].objectPosition,
                        transform: `scale(${product.gallery[0].scale ?? 1.4})`,
                      }}
                    />
                  </div>
                  <div className="sol-tagged-info">
                    <div className="sol-tagged-name">{product.name}</div>
                    <div className="sol-tagged-meta">
                      ${product.price} USD · {product.code}
                    </div>
                  </div>
                  <ArrowUpRight size={15} style={{ flexShrink: 0, opacity: 0.65 }} />
                </button>
              ))}
            </div>
          </div>

          <div className="sol-gallery-cta-box">
            <span className="sol-eyebrow">INTERACTIVE 3D EXHIBITION</span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: '26px',
                fontWeight: 400,
                marginTop: '8px',
                lineHeight: 1.15,
              }}
            >
              Walk the SŌL Oculus Art Gallery
            </h2>
            <p
              style={{
                fontSize: '12px',
                color: 'var(--ink-secondary)',
                marginTop: '8px',
                lineHeight: 1.6,
              }}
            >
              Explore monumental 3D sculptures and wall-mounted SŌL prints inside a sunlit white
              ribbed cathedral hall.
            </p>
            <button
              id="enter-oculus-cta"
              className="sol-btn-primary"
              style={{ marginTop: '16px' }}
              onClick={onEnterGallery}
            >
              <Compass size={14} />
              ENTER 3D GALLERY
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </section>

      {/* Complete Collection Index Below Fold */}
      <section className="sol-archive-section" id="collection-index">
        <div className="sol-section-header">
          <div>
            <span className="sol-eyebrow">DIRECT HEADLESS ARCHIVE</span>
            <h2
              style={{
                fontFamily: 'var(--font-serif)',
                fontSize: 'clamp(32px, 4vw, 48px)',
                fontWeight: 300,
                marginTop: '8px',
              }}
            >
              Collection 04 — Ready to Wear &amp; Objects
            </h2>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                style={{
                  padding: '8px 14px',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '10px',
                  letterSpacing: '0.16em',
                  border: '1px solid',
                  borderColor:
                    activeCategory === cat ? 'var(--ink-primary)' : 'var(--hairline-strong)',
                  background: activeCategory === cat ? 'var(--ink-primary)' : 'var(--bg-pure)',
                  color: activeCategory === cat ? 'var(--bg-pure)' : 'var(--ink-secondary)',
                  transition: 'all 0.2s',
                }}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="sol-catalog-grid">
          {filteredCatalog.map((product) => (
            <motion.article
              key={product.id}
              className="sol-product-card"
              onClick={() => onSelectProduct(product)}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="sol-product-card-img-wrap">
                <img
                  src={product.gallery[0].src}
                  alt={product.name}
                  style={{
                    objectPosition: product.gallery[0].objectPosition,
                    transform: `scale(${Math.min(product.gallery[0].scale ?? 1.25, 1.55)})`,
                  }}
                />
                <div className="sol-product-card-quick">INSPECT &amp; SELECT SIZE</div>
              </div>
              <div className="sol-product-card-meta">
                <div>
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      color: 'var(--ink-muted)',
                      letterSpacing: '0.14em',
                    }}
                  >
                    {product.code} · {product.category}
                  </div>
                  <h3
                    style={{
                      fontSize: '13px',
                      fontWeight: 500,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      marginTop: '4px',
                    }}
                  >
                    {product.name}
                  </h3>
                </div>
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '12px',
                    fontWeight: 400,
                    whiteSpace: 'nowrap',
                  }}
                >
                  ${product.price}
                </span>
              </div>
            </motion.article>
          ))}
        </div>
      </section>

      {/* Preliminary Hardcover Lookbook Monograph (Amazon Coming Soon) */}
      <LookbookMonograph />

      <footer className="sol-footer">
        <span>© 2026 SŌL HOUSE — COLLECTSOL.COM</span>
        <span>HEADLESS SHOPIFY CHECKOUT · SHOP.COLLECTSOL.COM</span>
        <button
          onClick={onEnterGallery}
          style={{ textDecoration: 'underline', textUnderlineOffset: '4px' }}
        >
          OPEN 3D OCULUS EXHIBITION →
        </button>
      </footer>
    </main>
  );
};
