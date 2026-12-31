import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, ArrowUpRight, Check } from 'lucide-react';
import { SolProduct, ProductVariant } from '../data/products';

interface ProductDrawerProps {
  product: SolProduct | null;
  onClose: () => void;
  onAddToBag: (product: SolProduct, variant: ProductVariant) => void;
  onBuyNow: (product: SolProduct, variant: ProductVariant) => void;
}

export const ProductDrawer: React.FC<ProductDrawerProps> = ({
  product,
  onClose,
  onAddToBag,
  onBuyNow,
}) => {
  const [selectedViewIdx, setSelectedViewIdx] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (product) {
      setSelectedViewIdx(0);
      const firstAvailable =
        product.variants.find((v) => v.available) ?? product.variants[0] ?? null;
      setSelectedVariant(firstAvailable);
      setJustAdded(false);
    }
  }, [product]);

  const handleAdd = () => {
    if (!product || !selectedVariant) return;
    onAddToBag(product, selectedVariant);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1400);
  };

  const handleDirectBuy = () => {
    if (!product || !selectedVariant) return;
    onBuyNow(product, selectedVariant);
  };

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            className="sol-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />

          <motion.aside
            className="sol-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="sol-drawer-header">
              <div>
                <span className="sol-eyebrow">{product.code} · {product.category}</span>
              </div>
              <button
                id="close-product-drawer"
                onClick={onClose}
                aria-label="Close garment details"
                style={{
                  width: 34,
                  height: 34,
                  border: '1px solid var(--hairline-strong)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="sol-drawer-body">
              {/* Multi-View Garment Gallery */}
              <div
                style={{
                  position: 'relative',
                  aspectRatio: '4 / 5',
                  overflow: 'hidden',
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--hairline)',
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={`${product.id}-${selectedViewIdx}`}
                    src={product.gallery[selectedViewIdx]?.src}
                    alt={`${product.name} — ${product.gallery[selectedViewIdx]?.label}`}
                    initial={{ opacity: 0, scale: 1.04 }}
                    animate={{
                      opacity: 1,
                      scale: product.gallery[selectedViewIdx]?.scale ?? 1,
                    }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: product.gallery[selectedViewIdx]?.objectPosition,
                    }}
                  />
                </AnimatePresence>

                <span
                  style={{
                    position: 'absolute',
                    bottom: 12,
                    left: 12,
                    background: 'rgba(255,255,255,0.92)',
                    border: '1px solid var(--hairline-strong)',
                    padding: '5px 10px',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '9px',
                    letterSpacing: '0.18em',
                  }}
                >
                  {product.gallery[selectedViewIdx]?.label}
                </span>
              </div>

              {/* View Selector Thumbnails */}
              {product.gallery.length > 1 && (
                <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                  {product.gallery.map((view, idx) => (
                    <button
                      key={view.label}
                      onClick={() => setSelectedViewIdx(idx)}
                      style={{
                        flex: 1,
                        padding: '8px 6px',
                        border: '1px solid',
                        borderColor:
                          idx === selectedViewIdx
                            ? 'var(--ink-primary)'
                            : 'var(--hairline-strong)',
                        background:
                          idx === selectedViewIdx ? 'var(--ink-primary)' : 'var(--bg-pure)',
                        color:
                          idx === selectedViewIdx ? 'var(--bg-pure)' : 'var(--ink-secondary)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: '9px',
                        letterSpacing: '0.14em',
                      }}
                    >
                      0{idx + 1} · {view.label}
                    </button>
                  ))}
                </div>
              )}

              {/* Title & Price */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: '16px',
                  marginTop: '24px',
                }}
              >
                <div>
                  <h2
                    style={{
                      fontFamily: 'var(--font-serif)',
                      fontSize: '30px',
                      fontWeight: 400,
                      lineHeight: 1.1,
                    }}
                  >
                    {product.name}
                  </h2>
                  <p
                    style={{
                      fontSize: '12px',
                      color: 'var(--ink-muted)',
                      marginTop: '6px',
                    }}
                  >
                    {product.subtitle}
                  </p>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '16px',
                    whiteSpace: 'nowrap',
                  }}
                >
                  ${product.price} USD
                </div>
              </div>

              {/* Size Selector */}
              <div style={{ marginTop: '24px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <span className="sol-eyebrow">SELECT SIZE</span>
                  <span
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      color: 'var(--ink-muted)',
                    }}
                  >
                    {product.fit}
                  </span>
                </div>
                <div
                  className="sol-size-grid"
                  style={{
                    gridTemplateColumns: `repeat(${Math.min(product.variants.length, 5)}, 1fr)`,
                  }}
                >
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant?.size === variant.size;
                    return (
                      <button
                        key={variant.size}
                        disabled={!variant.available}
                        onClick={() => setSelectedVariant(variant)}
                        className={`sol-size-btn ${isSelected ? 'selected' : ''}`}
                        style={{
                          opacity: variant.available ? 1 : 0.35,
                          textDecoration: variant.available ? 'none' : 'line-through',
                          cursor: variant.available ? 'pointer' : 'not-allowed',
                        }}
                      >
                        {variant.size}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Description & Construction Specs */}
              <p
                style={{
                  marginTop: '24px',
                  fontSize: '13px',
                  lineHeight: 1.7,
                  color: 'var(--ink-secondary)',
                }}
              >
                {product.description}
              </p>

              <div
                style={{
                  marginTop: '20px',
                  paddingTop: '18px',
                  borderTop: '1px solid var(--hairline)',
                }}
              >
                <span className="sol-eyebrow">SPECIFICATIONS</span>
                <ul
                  style={{
                    marginTop: '10px',
                    listStyle: 'none',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px',
                    fontSize: '12px',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  <li>• {product.fabric}</li>
                  {product.details.map((detail) => (
                    <li key={detail}>• {detail}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="sol-drawer-footer">
              <button
                id="buy-now-direct-btn"
                className="sol-btn-primary"
                onClick={handleDirectBuy}
              >
                BUY NOW — DIRECT SHOPIFY CHECKOUT
                <ArrowUpRight size={15} />
              </button>
              <button id="add-to-bag-btn" className="sol-btn-outline" onClick={handleAdd}>
                {justAdded ? (
                  <>
                    <Check size={15} />
                    ADDED TO BAG
                  </>
                ) : (
                  <>
                    <ShoppingBag size={14} />
                    ADD TO BAG — ${product.price} USD
                  </>
                )}
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
