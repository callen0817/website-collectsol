export interface LookHotspot {
  productId: string;
  /** X coordinate percentage (0-100) relative to look image */
  x: number;
  /** Y coordinate percentage (0-100) relative to look image */
  y: number;
  align?: 'left' | 'right';
}

export interface LookbookPlate {
  id: string;
  index: string;
  title: string;
  season: string;
  location: string;
  statement: string;
  image: string;
  landscape?: boolean;
  hotspots: LookHotspot[];
}

export const LOOKBOOK_PLATES: LookbookPlate[] = [
  {
    id: 'look-01',
    index: '01',
    title: 'Black Sand Collective',
    season: 'COLLECTION 04 / MONOLITH',
    location: '63.4186° N, 19.0060° W — REYNISFJARA',
    statement:
      'High-contrast silhouettes staged against volcanic basalt shoreline. Click any marker directly on the models to inspect construction, choose your size, and check out seamlessly.',
    image: './lookbook/look-01.jpg',
    hotspots: [
      { productId: 'topographic-jacquard-hoodie', x: 21, y: 47, align: 'right' },
      { productId: 'ribbon-tab-denim', x: 21, y: 64, align: 'right' },
      { productId: 'portrait-boxy-tee-obsidian', x: 47, y: 49, align: 'right' },
      { productId: 'monochrome-cowhide-pant', x: 47, y: 74, align: 'right' },
      { productId: 'dalmatian-overcoat', x: 63, y: 66, align: 'left' },
      { productId: 'portrait-boxy-tee-chalk', x: 69, y: 62, align: 'left' },
      { productId: 'ribbon-tab-denim', x: 72, y: 72, align: 'left' },
      { productId: 'archival-group-tee-obsidian', x: 83, y: 47, align: 'left' },
    ],
  },
  {
    id: 'look-02',
    index: '02',
    title: 'The Absence',
    season: 'COLLECTION 04 / KNIT STUDY',
    location: '63.8401° N, 18.0620° W — BLACK SANDS',
    statement:
      'Brushed mohair gradients dissolve from gallery white into obsidian sand. Hand-drawn earth marks meet serrated corona knitwear.',
    image: './lookbook/look-02.jpg',
    hotspots: [
      { productId: 'absence-ombre-knit', x: 37, y: 41, align: 'right' },
      { productId: 'sol-embroidered-sweatpant', x: 38, y: 62, align: 'right' },
      { productId: 'absence-ombre-knit', x: 84, y: 62, align: 'left' },
    ],
  },
  {
    id: 'look-03',
    index: '03',
    title: 'Solstice Field',
    season: 'COLLECTION 04 / UNIFORM',
    location: '64.2546° N, 14.9672° W — STOKKSNES',
    statement:
      'Monochrome uniforms dispersed across black volcanic dunes. Heavyweight embossed fleece, ribbon-tie architectural shorts in chalk and obsidian, and balaclava pairings.',
    image: './lookbook/look-03.jpg',
    hotspots: [
      { productId: 'ribbon-short-obsidian', x: 19, y: 68, align: 'right' },
      { productId: 'relief-logo-hoodie-chalk', x: 27, y: 50, align: 'right' },
      { productId: 'relief-logo-hoodie-chalk', x: 34, y: 76, align: 'right' },
      { productId: 'balaclava-bucket-set', x: 83, y: 57, align: 'left' },
      { productId: 'ribbon-short-chalk', x: 82, y: 71, align: 'left' },
    ],
  },
  {
    id: 'look-04',
    index: '04',
    title: 'Neon Mirror / Archive',
    season: 'COLLECTION 04 / OBJECTS',
    location: '63.4186° N, 19.0060° W — TIDE LINE',
    statement:
      'A freestanding glass monolith reflects the ocean tide beneath the illuminated SŌL wordmark—flanked by monochrome jerseys, bucket hats, ribbed balaclavas, and both numbered archive plush sculptures.',
    image: './lookbook/look-04.jpg',
    hotspots: [
      { productId: 'utility-bucket-hat-chalk', x: 15, y: 42, align: 'right' },
      { productId: 'ribbed-balaclava-obsidian', x: 15, y: 48, align: 'right' },
      { productId: 'heavyweight-longsleeve-obsidian', x: 14, y: 58, align: 'right' },
      { productId: 'sol-embroidered-sweatpant', x: 14, y: 73, align: 'right' },
      { productId: 'ribbed-archive-bear-chalk', x: 28, y: 88, align: 'right' },
      { productId: 'relief-logo-hoodie-chalk', x: 47, y: 67, align: 'right' },
      { productId: 'striped-archive-bear', x: 63, y: 88, align: 'left' },
      { productId: 'utility-bucket-hat-obsidian', x: 80, y: 41, align: 'left' },
      { productId: 'ribbed-balaclava-chalk', x: 80, y: 47, align: 'left' },
      { productId: 'heavyweight-longsleeve-chalk', x: 81, y: 58, align: 'left' },
    ],
  },
  {
    id: 'look-05',
    index: '05',
    title: 'Thermal Solstice',
    season: 'COLLECTION 04 / RESORT & SWIM',
    location: 'WINTER THERMAL POOL — MONOCHROME RESORT',
    statement:
      'Steaming dark mosaic water meets snow-dusted pines. Stacked SŌL tanks, sculpted monochrome swimwear, chalk and polka-dot swim trunks, wide-brim raffia headwear, and thermal alpine accessories.',
    image: './lookbook/look-05.jpg',
    hotspots: [
      { productId: 'stacked-logo-tank-chalk', x: 23, y: 38, align: 'right' },
      { productId: 'wide-brim-sun-hat', x: 15, y: 52, align: 'right' },
      { productId: 'minimalist-one-piece-obsidian', x: 19, y: 61, align: 'right' },
      { productId: 'thermal-pom-beanie-obsidian', x: 38, y: 33, align: 'right' },
      { productId: 'architectural-swim-short-obsidian', x: 38, y: 45, align: 'right' },
      { productId: 'architectural-swim-short-chalk', x: 89, y: 46, align: 'left' },
      { productId: 'polka-dot-swim-short', x: 75, y: 71, align: 'left' },
      { productId: 'stacked-logo-tank-obsidian', x: 84, y: 70, align: 'left' },
    ],
  },
  {
    id: 'look-06',
    index: '06',
    title: 'Black Sand Wave',
    season: 'COLLECTION 04 / FOOTWEAR STUDY',
    location: 'VOLCANIC SHORE — ONE-LINE RELIEF',
    statement:
      'Chalk and obsidian SŌL Wave Resort Sandals flanking a hand-carved continuous one-line relief in volcanic black sand.',
    image: './lookbook/look-06.jpg',
    landscape: true,
    hotspots: [
      { productId: 'wave-sandal-chalk', x: 16, y: 52, align: 'right' },
      { productId: 'wave-sandal-obsidian', x: 84, y: 52, align: 'left' },
    ],
  },
];
