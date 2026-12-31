import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, ArrowUpRight, Lock, CheckCircle2 } from 'lucide-react';
import { SolProduct, ProductVariant } from '../data/products';
import { CheckoutResult } from '../lib/shopify';

export interface BagItem {
  product: SolProduct;
  variant: ProductVariant;
  quantity: number;
}

interface BagDrawerProps {
  open: boolean;
  items: BagItem[];
  checkingOut: boolean;
  checkoutStatus: CheckoutResult | null;
  onClose: () => void;
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onCheckout: () => void;
  onDismissStatus: () => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  open,
  items,
  checkingOut,
  checkoutStatus,
  onClose,
  onUpdateQty,
  onCheckout,
  onDismissStatus,
}) => {
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);

  return (
    <AnimatePresence>
      {open && (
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
            aria-label="Shopping Bag"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="sol-drawer-header">
              <span className="sol-eyebrow">
                SŌL BAG ({items.reduce((acc, i) => acc + i.quantity, 0)})
              </span>
              <button
                id="close-bag-drawer"
                onClick={onClose}
                aria-label="Close bag"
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
              {checkoutStatus && (
                <div
                  style={{
                    border: '1px solid var(--ink-primary)',
                    background: 'var(--bg-gallery)',
                    padding: '18px',
                    marginBottom: '20px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <CheckCircle2 size={16} />
                    <span className="sol-eyebrow" style={{ color: 'var(--ink-primary)' }}>
                      DIRECT SHOPIFY CHECKOUT BRIDGE
                    </span>
                  </div>
                  <p
                    style={{
                      fontSize: '12px',
                      lineHeight: 1.6,
                      color: 'var(--ink-secondary)',
                      marginTop: '10px',
                    }}
                  >
                    {checkoutStatus.message}
                  </p>
                  <div
                    style={{
                      marginTop: '12px',
                      padding: '10px',
                      background: 'var(--bg-pure)',
                      border: '1px solid var(--hairline)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '10px',
                      wordBreak: 'break-all',
                      color: 'var(--ink-secondary)',
                    }}
                  >
                    {checkoutStatus.checkoutUrl}
                  </div>
                  <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                    <a
                      href={checkoutStatus.checkoutUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="sol-btn-primary"
                      style={{ padding: '10px 14px', fontSize: '10px' }}
                    >
                      OPEN SHOPIFY CHECKOUT
                      <ArrowUpRight size={13} />
                    </a>
                    <button
                      onClick={onDismissStatus}
                      className="sol-btn-outline"
                      style={{ width: 'auto', padding: '10px 14px', fontSize: '10px' }}
                    >
                      DISMISS
                    </button>
                  </div>
                </div>
              )}

              {items.length === 0 ? (
                <div
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                    color: 'var(--ink-muted)',
                    padding: '48px 16px',
                  }}
                >
                  <span className="sol-eyebrow">YOUR BAG IS EMPTY</span>
                  <p style={{ fontSize: '13px', marginTop: '12px', maxWidth: '280px' }}>
                    Click any garment hotspot on the lookbook models to inspect pieces and add
                    them here.
                  </p>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.variant.size}`}
                      style={{
                        display: 'flex',
                        gap: '14px',
                        paddingBottom: '16px',
                        borderBottom: '1px solid var(--hairline)',
                      }}
                    >
                      <div
                        style={{
                          width: 72,
                          height: 92,
                          overflow: 'hidden',
                          background: 'var(--bg-surface)',
                          flexShrink: 0,
                        }}
                      >
                        <img
                          src={item.product.gallery[0].src}
                          alt={item.product.name}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            objectPosition: item.product.gallery[0].objectPosition,
                            transform: `scale(${item.product.gallery[0].scale ?? 1.4})`,
                          }}
                        />
                      </div>
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            fontSize: '12px',
                            fontWeight: 500,
                            letterSpacing: '0.06em',
                            textTransform: 'uppercase',
                          }}
                        >
                          {item.product.name}
                        </div>
                        <div
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '10px',
                            color: 'var(--ink-muted)',
                            marginTop: '4px',
                          }}
                        >
                          SIZE {item.variant.size} · ${item.product.price} USD
                        </div>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            marginTop: '12px',
                          }}
                        >
                          <button
                            onClick={() =>
                              onUpdateQty(item.product.id, item.variant.size, -1)
                            }
                            aria-label="Decrease quantity"
                            style={{
                              width: 26,
                              height: 26,
                              border: '1px solid var(--hairline-strong)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Minus size={12} />
                          </button>
                          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px' }}>
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              onUpdateQty(item.product.id, item.variant.size, 1)
                            }
                            aria-label="Increase quantity"
                            style={{
                              width: 26,
                              height: 26,
                              border: '1px solid var(--hairline-strong)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <Plus size={12} />
                          </button>
                        </div>
                      </div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '12px' }}>
                        ${item.product.price * item.quantity}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="sol-drawer-footer">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    marginBottom: '6px',
                  }}
                >
                  <span className="sol-eyebrow">SUBTOTAL</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontSize: '15px' }}>
                    ${subtotal} USD
                  </span>
                </div>
                <p
                  style={{
                    fontSize: '11px',
                    color: 'var(--ink-muted)',
                    marginBottom: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <Lock size={11} />
                  Direct encrypted Shopify Checkout (no storefront redirect)
                </p>
                <button
                  id="proceed-shopify-checkout-btn"
                  className="sol-btn-primary"
                  disabled={checkingOut}
                  onClick={onCheckout}
                >
                  {checkingOut ? 'PREPARING CHECKOUT…' : 'PROCEED TO SHOPIFY CHECKOUT'}
                  <ArrowUpRight size={15} />
                </button>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
