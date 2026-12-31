export interface GalleryArtwork {
  id: string;
  code: string;
  title: string;
  type: 'MONUMENTAL STATUE' | 'WALL INSTALLATION' | 'PLINTH SCULPTURE' | 'ARCHITECTURAL SPACE';
  medium: string;
  dimensions: string;
  year: string;
  edition: string;
  price?: number;
  image?: string;
  description: string;
  /** Normalized timestamp (0..1) in the rendered PixRenderer walkthrough */
  walkthroughTime: number;
}

export const GALLERY_ARTWORKS: GalleryArtwork[] = [
  {
    id: 'atrium-overview',
    code: 'OCULUS — 00',
    title: 'Golden Hour Black Sand Oculus',
    type: 'ARCHITECTURAL SPACE',
    medium: 'White Ribbed Steel Pavilion · Golden Hour Black Sand Desert',
    dimensions: '110 m × 36 m × 26 m',
    year: '2026',
    edition: 'PERMANENT EXHIBITION',
    description:
      'A sunlit white ribbed cathedral inspired by the Westfield World Trade Center Oculus, rising out of a black sand desert bathed in warm golden-hour light. Scroll or drag freely to walk through the rendered pavilion.',
    walkthroughTime: 0.04,
  },
  {
    id: 'statue-bearbrick',
    code: 'STATUE — 01',
    title: 'Etched 3D Minimal Bearbrick (Carrara Marble)',
    type: 'MONUMENTAL STATUE',
    medium: 'Carved Helical White Carrara Marble Stone · Etched SŌL Relief',
    dimensions: '7.8 m × 3.8 m × 2.8 m',
    year: '2026',
    edition: 'CENTERPIECE / 1 OF 1',
    price: 42000,
    image: './art/bearbrick_etched_front.png',
    description:
      'Anchored in the back center of the Oculus hall on a monolithic white plinth—generated directly from the SŌL 01_Etched_3D_Minimal_Bearbrick helical sculpture and rendered in veined white Carrara marble stone.',
    walkthroughTime: 0.5,
  },
  {
    id: 'wall-eclipse',
    code: 'WALL — 01',
    title: 'SŌL Archive Study — BR01',
    type: 'WALL INSTALLATION',
    medium: 'Archival Pigment Ink on 420gsm Museum Cotton Rag',
    dimensions: '240 cm × 320 cm',
    year: '2026',
    edition: 'EDITION OF 15',
    price: 1200,
    image: './art/bkaf_br01.png',
    description:
      'Original SŌL graphic archive work (bkaf_br01) from the SŌL studio collection, mounted at museum scale on the western Oculus wall.',
    walkthroughTime: 0.82,
  },
  {
    id: 'wall-monolith',
    code: 'WALL — 02',
    title: 'SŌL Archive Study — CA01',
    type: 'WALL INSTALLATION',
    medium: 'Archival Fine Art Print Mounted on Dibond',
    dimensions: '240 cm × 320 cm',
    year: '2026',
    edition: 'EDITION OF 10',
    price: 1450,
    image: './art/bkaf_ca01.png',
    description:
      'Original SŌL studio graphic (bkaf_ca01) presented along the eastern sunlit gallery wall.',
    walkthroughTime: 0.16,
  },
  {
    id: 'sculpture-corona',
    code: 'SCULPT — 01',
    title: 'Obsidian Corona Ring',
    type: 'PLINTH SCULPTURE',
    medium: 'Anodized Obsidian Steel on White Plinth',
    dimensions: '2.1 m × 2.1 m × 0.4 m',
    year: '2026',
    edition: 'EDITION OF 3',
    price: 9400,
    image: './art/bkaf_cn01.png',
    description:
      'Precision-milled obsidian torus sculpture flanking the western concourse of the Oculus pavilion.',
    walkthroughTime: 0.68,
  },
  {
    id: 'sculpture-absence',
    code: 'SCULPT — 02',
    title: 'Absence Ribbon Torus',
    type: 'PLINTH SCULPTURE',
    medium: 'CNC-Milled Matte Carbon Composite',
    dimensions: '2.3 m × 2.3 m × 2.1 m',
    year: '2026',
    edition: 'EDITION OF 5',
    price: 6800,
    image: './art/bkaf_n01.png',
    description:
      'Continuous black sculptural ribbons looping in zero-gravity tension—a 3D spatial translation of the SŌL graphic archive.',
    walkthroughTime: 0.32,
  },
  {
    id: 'wall-absence',
    code: 'WALL — 03',
    title: 'SŌL Archive Study — CN01',
    type: 'WALL INSTALLATION',
    medium: 'Silkscreen Print on Archival Paper',
    dimensions: '240 cm × 320 cm',
    year: '2026',
    edition: 'EDITION OF 25',
    price: 950,
    image: './art/bkaf_cn01.png',
    description:
      'Original SŌL graphic archive work (bkaf_cn01) mounted along the deep apse gallery wall.',
    walkthroughTime: 0.58,
  },
];
