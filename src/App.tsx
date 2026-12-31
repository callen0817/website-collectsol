import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingBag } from 'lucide-react';
import { LookbookStage } from './components/LookbookStage';
import { ProductDrawer } from './components/ProductDrawer';
import { BagDrawer, BagItem } from './components/BagDrawer';
import { OculusGallery } from './components/OculusGallery';
import { ZenGardenCreator } from './components/ZenGardenCreator';
import { LookbookMonograph } from './components/LookbookMonograph';
import { SolProduct, ProductVariant } from './data/products';
import { createDirectShopifyCheckout, CheckoutResult } from './lib/shopify';

type ActiveView = 'lookbook' | 'book' | 'gallery' | 'create';

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [activeView, setActiveView] = useState<ActiveView>('lookbook');
  const [selectedProduct, setSelectedProduct] = useState<SolProduct | null>(null);
  const [bagOpen, setBagOpen] = useState(false);
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutStatus, setCheckoutStatus] = useState<CheckoutResult | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setShowIntro(false), 1450);
    return () => clearTimeout(timer);
  }, []);

  const totalBagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToBag = (product: SolProduct, variant: ProductVariant) => {
    setBagItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.product.id === product.id && i.variant.size === variant.size
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { product, variant, quantity: 1 }];
    });
  };

  const handleUpdateQty = (productId: string, size: string, delta: number) => {
    setBagItems((prev) =>
      prev
        .map((item) =>
          item.product.id === productId && item.variant.size === size
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const triggerShopifyCheckout = async (itemsToBuy: BagItem[]) => {
    setCheckingOut(true);
    try {
      const result = await createDirectShopifyCheckout(
        itemsToBuy.map((item) => ({
          variantId: item.variant.shopifyVariantId,
          quantity: item.quantity,
          productName: item.product.name,
          size: item.variant.size,
          price: item.product.price,
        }))
      );
      setCheckoutStatus(result);
      if (result.mode !== 'demo_bridge') {
        window.open(result.checkoutUrl, '_blank', 'noopener,noreferrer');
      }
    } finally {
      setCheckingOut(false);
    }
  };

  const handleBuyNow = async (product: SolProduct, variant: ProductVariant) => {
    handleAddToBag(product, variant);
    setSelectedProduct(null);
    setBagOpen(true);
    await triggerShopifyCheckout([{ product, variant, quantity: 1 }]);
  };

  const navTabs: { id: ActiveView; label: string }[] = [
    { id: 'lookbook', label: 'SHOP LOOKS' },
    { id: 'book', label: 'LOOKBOOK 01' },
    { id: 'gallery', label: 'ART GALLERY' },
    { id: 'create', label: 'ZEN GARDEN' },
  ];

  return (
    <>
      {/* Kinetic Minimalist Intro Curtain */}
      <AnimatePresence>
        {showIntro && (
          <motion.div
            className="sol-intro-curtain"
            initial={{ opacity: 1 }}
            exit={{ y: '-100%', opacity: 0.96 }}
            transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
          >
            <motion.div
              className="sol-intro-mark"
              initial={{ opacity: 0, letterSpacing: '0.52em', y: 12 }}
              animate={{ opacity: 1, letterSpacing: '0.34em', y: 0 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            >
              SŌL
            </motion.div>
            <div className="sol-intro-line">
              <motion.div
                className="sol-intro-line-fill"
                initial={{ width: '0%' }}
                animate={{ width: '100%' }}
                transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
            <motion.div
              className="sol-intro-meta"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.5 }}
            >
              APPAREL ARCHIVE · OCULUS GALLERY · ZEN GARDEN
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Fixed Minimalist Navigation Bar */}
      <header className="sol-nav">
        <button
          id="nav-brand-home"
          className="sol-wordmark"
          onClick={() => setActiveView('lookbook')}
        >
          SŌL
          <span className="sol-wordmark-sub">COLLECTSOL.COM</span>
        </button>

        <nav className="sol-nav-center" aria-label="Primary view mode">
          {navTabs.map((tab) => (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              className={`sol-nav-tab ${activeView === tab.id ? 'active' : ''}`}
              onClick={() => setActiveView(tab.id)}
            >
              {activeView === tab.id && (
                <motion.span
                  layoutId="sol-nav-pill"
                  className="sol-nav-tab-bg"
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
              {tab.label}
            </button>
          ))}
        </nav>

        <div className="sol-nav-actions">
          <button
            id="open-bag-btn"
            className="sol-bag-btn"
            onClick={() => setBagOpen(true)}
            aria-label="Open shopping bag"
          >
            <ShoppingBag size={13} />
            BAG
            <span className="sol-bag-count">{totalBagCount}</span>
          </button>
        </div>
      </header>

      {/* Main Content View */}
      {activeView === 'lookbook' && (
        <LookbookStage
          onSelectProduct={(product) => setSelectedProduct(product)}
          onEnterGallery={() => setActiveView('gallery')}
        />
      )}
      {activeView === 'book' && <LookbookMonograph fullViewport />}
      {activeView === 'gallery' && (
        <OculusGallery onBackToLookbook={() => setActiveView('lookbook')} />
      )}
      {activeView === 'create' && <ZenGardenCreator />}

      {/* Slide-Over Garment Inspector Drawer */}
      <ProductDrawer
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToBag={handleAddToBag}
        onBuyNow={handleBuyNow}
      />

      {/* Slide-Over Headless Shopify Bag Drawer */}
      <BagDrawer
        open={bagOpen}
        items={bagItems}
        checkingOut={checkingOut}
        checkoutStatus={checkoutStatus}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateQty}
        onCheckout={() => triggerShopifyCheckout(bagItems)}
        onDismissStatus={() => setCheckoutStatus(null)}
      />
    </>
  );
}

export default App;
