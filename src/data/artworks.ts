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
  /** Normalized timestamp (0..1) in the rendered Auto Tour */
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
      'A sunlit white ribbed cathedral inspired by the Westfield World Trade Center Oculus, rising out of a volcanic black sand desert during golden hour. Walk freely in 360° Free Roam or watch the PixRenderer cinematic Auto Tour.',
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
      'Anchored in the back center of the Oculus hall on a Carrara marble plinth—generated directly from the SŌL 01_Etched_3D_Minimal_Bearbrick helical sculpture in solid veined white marble.',
    walkthroughTime: 0.5,
  },
  {
    id: 'wall-eclipse',
    code: 'WALL — 01',
    title: 'SŌL One-Line Study — BR01',
    type: 'WALL INSTALLATION',
    medium: 'Continuous One-Line Archival Pigment Print (sol_squiggle)',
    dimensions: '240 cm × 320 cm',
    year: '2026',
    edition: 'EDITION OF 15',
    price: 1200,
    image: './monograph/assets/art_squiggle/bkaf_br01_sol.png',
    description:
      'Crisp rebuilt continuous one-line SŌL squiggle edition (bkaf_br01_sol) from the 50-page IN THE ABSENCE OF monograph, mounted on the western Oculus gallery wall.',
    walkthroughTime: 0.82,
  },
  {
    id: 'wall-monolith',
    code: 'WALL — 02',
    title: 'SŌL One-Line Study — CA01',
    type: 'WALL INSTALLATION',
    medium: 'Continuous One-Line Archival Print on Dibond',
    dimensions: '240 cm × 320 cm',
    year: '2026',
    edition: 'EDITION OF 10',
    price: 1450,
    image: './monograph/assets/art_squiggle/bkaf_ca01_sol.png',
    description:
      'Crisp rebuilt SŌL one-line squiggle study (bkaf_ca01_sol) presented along the eastern sunlit marble concourse.',
    walkthroughTime: 0.16,
  },
  {
    id: 'sculpture-corona',
    code: 'SCULPT — 01',
    title: 'Obsidian Corona Ring',
    type: 'PLINTH SCULPTURE',
    medium: 'Anodized Obsidian Steel on Carrara Marble Plinth',
    dimensions: '2.1 m × 2.1 m × 0.4 m',
    year: '2026',
    edition: 'EDITION OF 3',
    price: 9400,
    image: './monograph/assets/art_squiggle/bkaf_cn01_sol.png',
    description:
      'Precision-milled obsidian torus sculpture flanking the western concourse of the Oculus pavilion.',
    walkthroughTime: 0.68,
  },
  {
    id: 'sculpture-absence',
    code: 'SCULPT — 02',
    title: 'Absence Ribbon Torus',
    type: 'PLINTH SCULPTURE',
    medium: 'CNC-Milled Matte Carbon Composite on Marble Plinth',
    dimensions: '2.3 m × 2.3 m × 2.1 m',
    year: '2026',
    edition: 'EDITION OF 5',
    price: 6800,
    image: './monograph/assets/art_squiggle/bkaf_n01_sol.png',
    description:
      'Continuous black sculptural ribbons looping in zero-gravity tension—a 3D spatial translation of the SŌL one-line archive.',
    walkthroughTime: 0.32,
  },
  {
    id: 'wall-absence',
    code: 'WALL — 03',
    title: 'SŌL One-Line Study — CN01',
    type: 'WALL INSTALLATION',
    medium: 'Continuous One-Line Silkscreen on Cotton Rag',
    dimensions: '240 cm × 320 cm',
    year: '2026',
    edition: 'EDITION OF 25',
    price: 950,
    image: './monograph/assets/art_squiggle/bkaf_cn01_sol.png',
    description:
      'Crisp rebuilt SŌL one-line archive work (bkaf_cn01_sol) mounted along the deep apse gallery wall.',
    walkthroughTime: 0.58,
  },
];
