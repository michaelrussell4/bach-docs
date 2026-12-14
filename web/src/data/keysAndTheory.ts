export interface CircleKeyInfo {
  key: string
  short: string
  relativeMinor: string
  sharpsFlats: string
  affect: string
  landmarkWorks: string[]
}

// Ordered clockwise around the Circle of Fifths starting at 12 o'clock (C major)
export const CIRCLE_OF_FIFTHS: CircleKeyInfo[] = [
  {
    key: 'C major',
    short: 'C',
    relativeMinor: 'A minor',
    sharpsFlats: '0',
    affect: 'Pure, innocent, luminous, foundational simplicity (Mattheson: "rude and bold, yet tender").',
    landmarkWorks: ['BWV 846 (WTC I)', 'BWV 772 (Invention 1)', 'BWV 1005 (Violin Sonata 3)', 'BWV 1066 (Suite 1)'],
  },
  {
    key: 'G major',
    short: 'G',
    relativeMinor: 'E minor',
    sharpsFlats: '1♯',
    affect: 'Pastoral, radiant, serene, rustic joy (Goldberg Variations & Cello Suite No. 1).',
    landmarkWorks: ['BWV 988 (Goldberg Variations)', 'BWV 1007 (Cello Suite 1)', 'BWV 1048 (Brandenburg 3)'],
  },
  {
    key: 'D major',
    short: 'D',
    relativeMinor: 'B minor',
    sharpsFlats: '2♯',
    affect: 'Triumphant, festive, trumpet-and-timpani brilliance (Gloria, Magnificat, Suite No. 3).',
    landmarkWorks: ['BWV 232 (Gloria / Sanctus)', 'BWV 243 (Magnificat)', 'BWV 1068 (Air on the G String)'],
  },
  {
    key: 'A major',
    short: 'A',
    relativeMinor: 'F-sharp minor',
    sharpsFlats: '3♯',
    affect: 'Lyrical, warm, optimistic, shimmering string resonance.',
    landmarkWorks: ['BWV 817 (French Suite 6)', 'BWV 1055 (Harpsichord Concerto)', 'BWV 536'],
  },
  {
    key: 'E major',
    short: 'E',
    relativeMinor: 'C-sharp minor',
    sharpsFlats: '4♯',
    affect: 'Transcendent, sparkling, joyful clarity (Violin Concerto & Partita No. 3).',
    landmarkWorks: ['BWV 1006 (Violin Partita 3)', 'BWV 1042 (Violin Concerto)', 'BWV 817'],
  },
  {
    key: 'B major',
    short: 'B',
    relativeMinor: 'G-sharp minor',
    sharpsFlats: '5♯',
    affect: 'Rare, luminous, piercing Baroque nobility (relative to B minor’s pathos).',
    landmarkWorks: ['BWV 868 (WTC I)', 'BWV 892 (WTC II)'],
  },
  {
    key: 'F-sharp major',
    short: 'F♯ / G♭',
    relativeMinor: 'D-sharp minor',
    sharpsFlats: '6♯ / 6♭',
    affect: 'Intense, crystalline remoteness; only explored fully thanks to Bach’s Well-Tempered tuning.',
    landmarkWorks: ['BWV 858 (WTC I)', 'BWV 882 (WTC II)'],
  },
  {
    key: 'D-flat major',
    short: 'D♭ / C♯',
    relativeMinor: 'B-flat minor',
    sharpsFlats: '5♭ / 7♯',
    affect: 'Deeply shadowed, inward, velvet warmth (C-sharp major in WTC I & II).',
    landmarkWorks: ['BWV 848 (WTC I C♯ major)', 'BWV 872 (WTC II)'],
  },
  {
    key: 'A-flat major',
    short: 'A♭',
    relativeMinor: 'F minor',
    sharpsFlats: '4♭',
    affect: 'Grave yet tender, veiled spirituality (Cello Suite No. 5 / F minor Passion arias).',
    landmarkWorks: ['BWV 862 (WTC I)', 'BWV 886 (WTC II)'],
  },
  {
    key: 'E-flat major',
    short: 'E♭',
    relativeMinor: 'C minor',
    sharpsFlats: '3♭',
    affect: 'Trinitarian majesty (3 flats: St. Anne BWV 552, French Overture, Cello Suite No. 4).',
    landmarkWorks: ['BWV 552 (St. Anne Prelude & Fugue)', 'BWV 1010 (Cello Suite 4)', 'BWV 815'],
  },
  {
    key: 'B-flat major',
    short: 'B♭',
    relativeMinor: 'G minor',
    sharpsFlats: '2♭',
    affect: 'Gracious, buoyant, noble confidence (Partita No. 1, Brandenburg 6, Capriccio).',
    landmarkWorks: ['BWV 825 (Partita 1)', 'BWV 1051 (Brandenburg 6)', 'BWV 992'],
  },
  {
    key: 'F major',
    short: 'F',
    relativeMinor: 'D minor',
    sharpsFlats: '1♭',
    affect: 'Warm, spirited, hunting-horn vitality (Italian Concerto, Brandenburg 1 & 2).',
    landmarkWorks: ['BWV 971 (Italian Concerto)', 'BWV 1046 (Brandenburg 1)', 'BWV 1047 (Brandenburg 2)'],
  },
]

// B-A-C-H motif in German notation: Bb4 - A4 - C5 - B4
export const BACH_MOTIF_NOTES = [
  { label: 'B', german: 'B (B♭4)', freq: 466.16, midi: 70 },
  { label: 'A', german: 'A (A4)', freq: 440.0, midi: 69 },
  { label: 'C', german: 'C (C5)', freq: 523.25, midi: 72 },
  { label: 'H', german: 'H (B♮4)', freq: 493.88, midi: 71 },
]
