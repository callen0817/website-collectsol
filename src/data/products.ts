export interface ProductVariant {
  size: 'XS' | 'S' | 'M' | 'L' | 'XL' | 'OS';
  /** Replace with real Shopify ProductVariant GID or numeric ID from shop.collectsol.com */
  shopifyVariantId: string;
  available: boolean;
}

export interface ProductGalleryView {
  src: string;
  label: string;
  objectPosition: string;
  scale?: number;
}

export interface SolProduct {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  price: number;
  currency: string;
  category: 'TOPS' | 'KNITWEAR' | 'OUTERWEAR' | 'BOTTOMS' | 'SWIM' | 'HEADWEAR' | 'OBJECTS';
  lookId: string;
  description: string;
  details: string[];
  fabric: string;
  fit: string;
  shopifyHandle: string;
  gallery: ProductGalleryView[];
  variants: ProductVariant[];
}

export const SOL_PRODUCTS: SolProduct[] = [
  {
    id: 'portrait-boxy-tee-obsidian',
    code: 'SL-01-TEE',
    name: 'Portrait Boxy Tee — Obsidian',
    subtitle: 'Heavyweight 310gsm Jersey / Archival Photographic Print',
    price: 85,
    currency: 'USD',
    category: 'TOPS',
    lookId: 'look-01',
    description:
      'Cut in a structured dropped-shoulder silhouette from combed Japanese cotton jersey. Features SŌL archival dual-portrait screenprint at chest with matte ink finish.',
    details: [
      '310 GSM heavyweight combed cotton',
      'Dropped shoulder boxy architectural block',
      'High-definition matte pigment chest graphic',
      'Pre-shrunk garment-washed obsidian finish',
    ],
    fabric: '100% Organic Cotton — 310 GSM',
    fit: 'Boxy, relaxed through chest. Take your true size.',
    shopifyHandle: 'portrait-boxy-tee-obsidian',
    gallery: [
      { src: './lookbook/look-01.jpg', label: 'DETAIL CROP', objectPosition: '48% 45%', scale: 1.85 },
      { src: './lookbook/look-01.jpg', label: 'EDITORIAL FULL', objectPosition: '50% 35%', scale: 1 },
      { src: './lookbook/look-01.jpg', label: 'ALT STYLING', objectPosition: '84% 48%', scale: 2.2 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_TEE_OB_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_TEE_OB_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_TEE_OB_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_TEE_OB_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_TEE_OB_XL', available: true },
    ],
  },
  {
    id: 'monochrome-cowhide-pant',
    code: 'SL-01-PNT',
    name: 'Monochrome Cowhide Work Pant',
    subtitle: 'Custom Jacquard Canvas / Woven Ribbon Belt Loop',
    price: 240,
    currency: 'USD',
    category: 'BOTTOMS',
    lookId: 'look-01',
    description:
      'Wide-leg utility trouser milled in high-contrast monochrome organic hide jacquard. Finished with detachable SŌL woven geometric ribbon tabs at front waist.',
    details: [
      '14oz custom woven cotton jacquard canvas',
      'Straight-to-wide tailored puddle leg',
      'Detachable SŌL jacquard ribbon waist tabs',
      'Deep architectural welt & slant pockets',
    ],
    fabric: '100% Heavy Cotton Jacquard Canvas',
    fit: 'Relaxed wide leg. Mid-rise waist.',
    shopifyHandle: 'monochrome-cowhide-work-pant',
    gallery: [
      { src: './lookbook/look-01.jpg', label: 'GARMENT FOCUS', objectPosition: '48% 78%', scale: 1.9 },
      { src: './lookbook/look-01.jpg', label: 'EDITORIAL FULL', objectPosition: '50% 50%', scale: 1 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_COW_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_COW_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_COW_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_COW_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_COW_XL', available: false },
    ],
  },
  {
    id: 'topographic-jacquard-hoodie',
    code: 'SL-01-KNT',
    name: 'Topographic Jacquard Knit Hoodie',
    subtitle: 'Multi-Gauge Contour Knit / Moss & Obsidian',
    price: 265,
    currency: 'USD',
    category: 'KNITWEAR',
    lookId: 'look-01',
    description:
      'Sculptural heavyweight knit hoodie patterned after volcanic topographic elevation lines. Engineered with contrast geometric rib cuffs and hem.',
    details: [
      '5-gauge engineered jacquard wool-cotton blend',
      'Double-layered structured hood',
      'Custom geometric rib trim at cuffs and hem',
      'Numbered interior SŌL woven label',
    ],
    fabric: '65% Combed Cotton, 35% Merino Wool',
    fit: 'Structured slightly cropped boxy fit.',
    shopifyHandle: 'topographic-jacquard-knit-hoodie',
    gallery: [
      { src: './lookbook/look-01.jpg', label: 'KNIT DETAIL', objectPosition: '21% 45%', scale: 2.3 },
      { src: './lookbook/look-01.jpg', label: 'EDITORIAL FULL', objectPosition: '30% 45%', scale: 1 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_TOPO_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_TOPO_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_TOPO_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_TOPO_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_TOPO_XL', available: true },
    ],
  },
  {
    id: 'dalmatian-overcoat',
    code: 'SL-01-OUT',
    name: 'Spotted Shearling Overcoat',
    subtitle: 'Monochrome Brushed Pile / Satin Lining',
    price: 420,
    currency: 'USD',
    category: 'OUTERWEAR',
    lookId: 'look-01',
    description:
      'Statement architectural overcoat crafted in custom high-pile monochrome spotted faux shearling with concealed magnetic placket and draped lapel.',
    details: [
      'Custom high-density brushed faux shearling',
      'Full matte cupro interior lining',
      'Oversized sculptural lapel collar',
      'Concealed matte-black snap closures',
    ],
    fabric: 'Plush Acrylic-Modacrylic Pile / 100% Cupro Lining',
    fit: 'Oversized drape.',
    shopifyHandle: 'spotted-shearling-overcoat',
    gallery: [
      { src: './lookbook/look-01.jpg', label: 'COAT STUDY', objectPosition: '70% 64%', scale: 2.1 },
      { src: './lookbook/look-01.jpg', label: 'EDITORIAL FULL', objectPosition: '60% 55%', scale: 1 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_COAT_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_COAT_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_COAT_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_COAT_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_COAT_XL', available: true },
    ],
  },
  {
    id: 'absence-ombre-knit',
    code: 'SL-02-KNT',
    name: '“THE ABSENCE” Ombré Mohair Knit',
    subtitle: 'Brushed Gradient Mohair / Corona Crest Front & Back',
    price: 290,
    currency: 'USD',
    category: 'KNITWEAR',
    lookId: 'look-02',
    description:
      'Signature SŌL brushed mohair-blend crewneck fading from chalk ash to volcanic black. Features the serrated solar corona crest at chest and “THE ABSENCE” jacquard arc across the back.',
    details: [
      'Brushed long-hair mohair & merino wool blend',
      'Hand-finished chalk-to-obsidian dip gradient',
      'Intarsia solar corona emblem front & back',
      'Ribbed collar, cuffs, and waist',
    ],
    fabric: '42% Kid Mohair, 33% Merino Wool, 25% Nylon',
    fit: 'Relaxed editorial drape.',
    shopifyHandle: 'the-absence-ombre-mohair-knit',
    gallery: [
      { src: './lookbook/look-02.jpg', label: 'FRONT CORONA', objectPosition: '36% 42%', scale: 2.0 },
      { src: './lookbook/look-02.jpg', label: 'BACK TYPOGRAPHY', objectPosition: '84% 62%', scale: 2.2 },
      { src: './lookbook/look-02.jpg', label: 'EDITORIAL FULL', objectPosition: '50% 50%', scale: 1 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_ABS_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_ABS_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_ABS_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_ABS_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_ABS_XL', available: true },
    ],
  },
  {
    id: 'sol-embroidered-sweatpant',
    code: 'SL-02-SWP',
    name: 'Heavyweight SŌL Lounge Pant — Obsidian',
    subtitle: '520 GSM French Terry / Micro SŌL Embroidery',
    price: 175,
    currency: 'USD',
    category: 'BOTTOMS',
    lookId: 'look-02',
    description:
      'Constructed from dense 520 GSM loopback French terry with architectural seam paneling and crisp white SŌL wordmark embroidery at the thigh.',
    details: [
      '520 GSM heavy cotton French terry',
      'High-density white SŌL embroidery',
      'Internal cotton drawcord & elasticated cuff',
      'Deep zip-concealed side seam pockets',
    ],
    fabric: '100% Heavyweight Cotton French Terry',
    fit: 'Relaxed straight taper.',
    shopifyHandle: 'heavyweight-sol-lounge-pant-obsidian',
    gallery: [
      { src: './lookbook/look-02.jpg', label: 'DETAIL VIEW', objectPosition: '38% 66%', scale: 1.85 },
      { src: './lookbook/look-04.jpg', label: 'STANDING VIEW', objectPosition: '15% 74%', scale: 1.85 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_SWP_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_SWP_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_SWP_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_SWP_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_SWP_XL', available: true },
    ],
  },
  {
    id: 'relief-logo-hoodie-chalk',
    code: 'SL-03-HDY',
    name: 'Relief Embossed Hoodie — Chalk',
    subtitle: '540 GSM Brushed Fleece / 3D Sculpted Back Wordmark',
    price: 235,
    currency: 'USD',
    category: 'TOPS',
    lookId: 'look-03',
    description:
      'Pure chalk-white architectural hoodie featuring deep heat-pressed 3D relief SŌL typography across the back shoulder blades. Engineered with double-lined hood and zero exterior drawcords.',
    details: [
      '540 GSM custom heavyweight fleece',
      '3D dimensional blind-embossed back SŌL mark',
      'Clean architectural neckline with double-layer hood',
      'Drop shoulder with sculpted rib waistband',
    ],
    fabric: '100% Heavyweight Cotton Fleece — 540 GSM',
    fit: 'Oversized sculptural silhouette.',
    shopifyHandle: 'relief-embossed-hoodie-chalk',
    gallery: [
      { src: './lookbook/look-04.jpg', label: '3D RELIEF BACK', objectPosition: '47% 68%', scale: 2.1 },
      { src: './lookbook/look-03.jpg', label: 'FIELD EDITORIAL', objectPosition: '33% 76%', scale: 2.0 },
      { src: './lookbook/look-03.jpg', label: 'FULL COLLECTIVE', objectPosition: '50% 60%', scale: 1 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_HDY_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_HDY_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_HDY_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_HDY_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_HDY_XL', available: true },
    ],
  },
  {
    id: 'ribbon-short-chalk',
    code: 'SL-03-SHT',
    name: 'Ribbon-Tie Architectural Short — Chalk',
    subtitle: '480 GSM Fleece / Woven Patterned Drawcord',
    price: 145,
    currency: 'USD',
    category: 'BOTTOMS',
    lookId: 'look-03',
    description:
      'Knee-skimming structured fleece short in stark gallery white, accented with elongated geometric woven waist ribbons and bold lower-hem SŌL emblem.',
    details: [
      '480 GSM structured loopback cotton',
      'Elongated woven jacquard waist tie ribbons',
      'Matte black SŌL lower-hem print',
      'Side seam & rear architectural patch pockets',
    ],
    fabric: '100% Heavyweight Cotton',
    fit: 'Relaxed knee-length cut.',
    shopifyHandle: 'ribbon-tie-architectural-short-chalk',
    gallery: [
      { src: './lookbook/look-03.jpg', label: 'CHALK EDITION', objectPosition: '82% 71%', scale: 2.3 },
      { src: './lookbook/look-03.jpg', label: 'OBSIDIAN CONTRAST', objectPosition: '19% 68%', scale: 2.3 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_SHT_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_SHT_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_SHT_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_SHT_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_SHT_XL', available: true },
    ],
  },
  {
    id: 'balaclava-bucket-set',
    code: 'SL-03-HDW',
    name: 'Ribbed Balaclava + Utility Bucket',
    subtitle: 'Merino Rib Knit / Structured Cotton Twill',
    price: 110,
    currency: 'USD',
    category: 'HEADWEAR',
    lookId: 'look-04',
    description:
      'Two-piece monochrome headwear pairing: heavyweight 2x2 ribbed knit balaclava layered with SŌL structured cotton twill bucket hat featuring tonal metal emblem.',
    details: [
      'Fine-gauge merino-cotton ribbed balaclava',
      'Structured twill bucket hat with stitched brim',
      'Woven SŌL front crest badge',
      'Available in Chalk/Obsidian contrast pairing',
    ],
    fabric: '50% Merino Wool, 50% Cotton / 100% Cotton Twill',
    fit: 'One Size — Adaptive rib construction.',
    shopifyHandle: 'ribbed-balaclava-utility-bucket',
    gallery: [
      { src: './lookbook/look-04.jpg', label: 'CHALK / OBSIDIAN', objectPosition: '80% 44%', scale: 2.3 },
      { src: './lookbook/look-04.jpg', label: 'OBSIDIAN / CHALK', objectPosition: '16% 45%', scale: 2.3 },
    ],
    variants: [{ size: 'OS', shopifyVariantId: 'DEMO_VAR_HDW_OS', available: true }],
  },
  {
    id: 'striped-archive-bear',
    code: 'SL-04-OBJ',
    name: 'SŌL Archive Plush Sculpture — Edition of 100',
    subtitle: 'Hand-Stitched Monochrome Ribbed & Striped Object',
    price: 160,
    currency: 'USD',
    category: 'OBJECTS',
    lookId: 'look-04',
    description:
      'Collectible sculptural plush object from the SŌL Archive series. Individually numbered out of 100 pieces, crafted in high-contrast monochrome banded fleece.',
    details: [
      'Limited edition of 100 numbered pieces',
      'Heavyweight structured cotton-velour shell',
      'Weighted sculptural base for shelf display',
      'Includes archival SŌL dust bag & certificate',
    ],
    fabric: 'Cotton-Velour Shell / Weighted Architectural Fill',
    fit: 'Height: 38 cm / Width: 24 cm',
    shopifyHandle: 'sol-archive-plush-sculpture',
    gallery: [
      { src: './lookbook/look-04.jpg', label: 'OBJECT STUDY', objectPosition: '62% 88%', scale: 2.4 },
      { src: './lookbook/look-04.jpg', label: 'CHALK EDITION', objectPosition: '28% 88%', scale: 2.4 },
    ],
    variants: [{ size: 'OS', shopifyVariantId: 'DEMO_VAR_OBJ_OS', available: true }],
  },
  {
    id: 'stacked-logo-tank-chalk',
    code: 'SL-05-TNK-W',
    name: 'Stacked SŌL Tank — Chalk',
    subtitle: '240 GSM Ribbed Cotton / Vertical Spine Wordmark',
    price: 75,
    currency: 'USD',
    category: 'TOPS',
    lookId: 'look-05',
    description:
      'Architectural sleeveless tank in crisp gallery white featuring a repeating vertical SŌL wordmark stack down the spine. Built for resort layering and warm-weather movement.',
    details: [
      '240 GSM fine-rib combed cotton',
      'Vertical 6× SŌL spine screenprint',
      'Clean bound neckline and armholes',
      'Shopify product image link ready for update',
    ],
    fabric: '100% Organic Ribbed Cotton',
    fit: 'Tailored athletic drape.',
    shopifyHandle: 'stacked-sol-tank-chalk',
    gallery: [
      { src: './lookbook/look-05.jpg', label: 'BACK DETAIL', objectPosition: '23% 38%', scale: 2.6 },
      { src: './lookbook/look-05.jpg', label: 'EDITORIAL FULL', objectPosition: '30% 45%', scale: 1 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_TNKW_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_TNKW_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_TNKW_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_TNKW_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_TNKW_XL', available: true },
    ],
  },
  {
    id: 'stacked-logo-tank-obsidian',
    code: 'SL-05-TNK-B',
    name: 'Stacked SŌL Tank — Obsidian',
    subtitle: '240 GSM Ribbed Cotton / Contrast Spine Print',
    price: 75,
    currency: 'USD',
    category: 'TOPS',
    lookId: 'look-05',
    description:
      'Deep obsidian sleeveless tank featuring crisp chalk-white repeating SŌL spine typography and subtle chest crest.',
    details: [
      '240 GSM fine-rib combed cotton',
      'Vertical 6× SŌL spine graphic in chalk white',
      'Breathable resort-weight construction',
      'Shopify product image link ready for update',
    ],
    fabric: '100% Organic Ribbed Cotton',
    fit: 'Tailored athletic drape.',
    shopifyHandle: 'stacked-sol-tank-obsidian',
    gallery: [
      { src: './lookbook/look-05.jpg', label: 'BACK DETAIL', objectPosition: '84% 70%', scale: 2.5 },
      { src: './lookbook/look-05.jpg', label: 'FRONT VIEW', objectPosition: '89% 41%', scale: 2.8 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_TNKB_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_TNKB_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_TNKB_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_TNKB_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_TNKB_XL', available: true },
    ],
  },
  {
    id: 'wide-brim-sun-hat',
    code: 'SL-05-HAT',
    name: 'SŌL Wide-Brim Resort Sun Hat',
    subtitle: 'Woven Natural Raffia / Embroidered SŌL Crown',
    price: 95,
    currency: 'USD',
    category: 'HEADWEAR',
    lookId: 'look-05',
    description:
      'Sculptural oversized resort sun hat woven in natural straw raffia with matte-black SŌL crown embroidery.',
    details: [
      'Hand-woven structured natural raffia',
      'Wide architectural sun-shielding brim',
      'High-density black SŌL embroidery',
      'Internal adjustable cotton grosgrain sweatband',
    ],
    fabric: '100% Natural Raffia Straw',
    fit: 'One Size — Adjustable interior band.',
    shopifyHandle: 'sol-wide-brim-resort-sun-hat',
    gallery: [
      { src: './lookbook/look-05.jpg', label: 'CROWN DETAIL', objectPosition: '15% 53%', scale: 2.9 },
      { src: './lookbook/look-05.jpg', label: 'EDITORIAL FULL', objectPosition: '25% 58%', scale: 1 },
    ],
    variants: [{ size: 'OS', shopifyVariantId: 'DEMO_VAR_SUNHAT_OS', available: true }],
  },
  {
    id: 'minimalist-one-piece-obsidian',
    code: 'SL-05-SWM',
    name: 'Minimalist One-Piece Swimsuit — Obsidian',
    subtitle: 'Italian Matte Tech Jersey / Sculpted Scoop Back',
    price: 135,
    currency: 'USD',
    category: 'SWIM',
    lookId: 'look-05',
    description:
      'Clean architectural one-piece swimsuit crafted in double-lined Italian matte swim jersey with a minimalist square-scoop neckline and high-cut leg.',
    details: [
      'UPF 50+ chlorine-resistant Italian swim jersey',
      'Double-lined matte obsidian finish',
      'Minimalist seamless edge construction',
      'Available in Obsidian & Chalk',
    ],
    fabric: '78% Recycled Polyamide, 22% Elastane',
    fit: 'True to size, sculpted compression.',
    shopifyHandle: 'minimalist-one-piece-swimsuit-obsidian',
    gallery: [
      { src: './lookbook/look-05.jpg', label: 'OBSIDIAN FIT', objectPosition: '20% 62%', scale: 2.4 },
      { src: './lookbook/look-05.jpg', label: 'CHALK EDITION', objectPosition: '16% 38%', scale: 2.8 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_SWM_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_SWM_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_SWM_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_SWM_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_SWM_XL', available: true },
    ],
  },
  {
    id: 'thermal-pom-beanie-obsidian',
    code: 'SL-05-BNE',
    name: 'SŌL Thermal Rib Beanie — Obsidian',
    subtitle: 'Heavyweight Merino-Blend Rib / Woven Crest',
    price: 65,
    currency: 'USD',
    category: 'HEADWEAR',
    lookId: 'look-05',
    description:
      'Cold-weather rib-knit beanie designed for alpine thermal contrast, finished with tonal pom crown and crisp white SŌL cuff emblem.',
    details: [
      'Heavyweight thermal merino-cotton rib',
      'Embroidered SŌL cuff badge',
      'Soft structured fold-over cuff',
    ],
    fabric: '50% Merino Wool, 50% Cotton',
    fit: 'One Size.',
    shopifyHandle: 'sol-thermal-rib-beanie-obsidian',
    gallery: [
      { src: './lookbook/look-05.jpg', label: 'BEANIE FOCUS', objectPosition: '38% 33%', scale: 3.1 },
      { src: './lookbook/look-05.jpg', label: 'EDITORIAL FULL', objectPosition: '42% 40%', scale: 1 },
    ],
    variants: [{ size: 'OS', shopifyVariantId: 'DEMO_VAR_BNE_OS', available: true }],
  },
  {
    id: 'architectural-swim-short-obsidian',
    code: 'SL-05-TRK',
    name: 'Architectural Swim Short — Obsidian',
    subtitle: 'Quick-Dry Matte Nylon / Embroidered Hem Mark',
    price: 115,
    currency: 'USD',
    category: 'SWIM',
    lookId: 'look-05',
    description:
      'Tailored mid-thigh swim short cut from Japanese quick-dry matte nylon with fine mesh lining and subtle white SŌL hem embroidery.',
    details: [
      'Japanese quick-dry matte technical nylon',
      'Fine breathable mesh interior brief',
      'Concealed zip rear drainage pocket',
      'Available in Obsidian, Chalk & Polka-Dot Archive',
    ],
    fabric: '100% Matte Technical Nylon',
    fit: 'Tailored above-knee length.',
    shopifyHandle: 'architectural-swim-short-obsidian',
    gallery: [
      { src: './lookbook/look-05.jpg', label: 'OBSIDIAN SHORT', objectPosition: '38% 45%', scale: 2.6 },
      { src: './lookbook/look-05.jpg', label: 'POLKA-DOT EDITION', objectPosition: '76% 71%', scale: 2.6 },
      { src: './lookbook/look-05.jpg', label: 'CHALK STRIPE', objectPosition: '25% 46%', scale: 2.8 },
    ],
    variants: [
      { size: 'XS', shopifyVariantId: 'DEMO_VAR_TRK_XS', available: true },
      { size: 'S', shopifyVariantId: 'DEMO_VAR_TRK_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_TRK_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_TRK_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_TRK_XL', available: true },
    ],
  },
  {
    id: 'wave-sandal-chalk',
    code: 'SL-06-SND-W',
    name: 'SŌL Wave Resort Sandal — Chalk',
    subtitle: 'Molded Natural Rubber / One-Line Wave Footbed Print',
    price: 68,
    currency: 'USD',
    category: 'SWIM',
    lookId: 'look-06',
    description:
      'Minimalist resort sandal in stark gallery white featuring SŌL continuous one-line squiggle wave graphics in obsidian ink across the textured footbed.',
    details: [
      'High-density molded natural rubber sole',
      'Continuous SŌL wave footbed print',
      'Matte chalk ergonomic strap',
    ],
    fabric: '100% Molded Natural Rubber',
    fit: 'True to size.',
    shopifyHandle: 'sol-wave-resort-sandal-chalk',
    gallery: [
      { src: './lookbook/look-06.jpg', label: 'CHALK PAIR', objectPosition: '18% 52%', scale: 1.9 },
      { src: './lookbook/look-06.jpg', label: 'BLACK SAND STUDY', objectPosition: '50% 50%', scale: 1 },
    ],
    variants: [
      { size: 'S', shopifyVariantId: 'DEMO_VAR_SNDW_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_SNDW_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_SNDW_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_SNDW_XL', available: true },
    ],
  },
  {
    id: 'wave-sandal-obsidian',
    code: 'SL-06-SND-B',
    name: 'SŌL Wave Resort Sandal — Obsidian',
    subtitle: 'Molded Natural Rubber / Chalk One-Line Wave Print',
    price: 68,
    currency: 'USD',
    category: 'SWIM',
    lookId: 'look-06',
    description:
      'Obsidian-black resort sandal contrasted with stark chalk-white SŌL continuous one-line wave graphics.',
    details: [
      'High-density molded natural rubber sole',
      'Contrast chalk SŌL wave footbed print',
      'Matte obsidian ergonomic strap',
    ],
    fabric: '100% Molded Natural Rubber',
    fit: 'True to size.',
    shopifyHandle: 'sol-wave-resort-sandal-obsidian',
    gallery: [
      { src: './lookbook/look-06.jpg', label: 'OBSIDIAN PAIR', objectPosition: '82% 52%', scale: 1.9 },
      { src: './lookbook/look-06.jpg', label: 'BLACK SAND STUDY', objectPosition: '50% 50%', scale: 1 },
    ],
    variants: [
      { size: 'S', shopifyVariantId: 'DEMO_VAR_SNDB_S', available: true },
      { size: 'M', shopifyVariantId: 'DEMO_VAR_SNDB_M', available: true },
      { size: 'L', shopifyVariantId: 'DEMO_VAR_SNDB_L', available: true },
      { size: 'XL', shopifyVariantId: 'DEMO_VAR_SNDB_XL', available: true },
    ],
  },
];
