export interface BachJoke {
  id: string
  category: 'Puns & One-Liners' | 'Musician Humor' | 'Historical Wit'
  setup: string
  punchline: string
}

export interface TriviaQuestion {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface PersonalityOption {
  label: string
  devotionPoints: number
  archetype: 'contrapuntist' | 'virtuoso' | 'devotional' | 'coffeehouse'
}

export interface PersonalityQuestion {
  id: string
  prompt: string
  options: PersonalityOption[]
}

export interface BachArchetype {
  id: 'contrapuntist' | 'virtuoso' | 'devotional' | 'coffeehouse'
  title: string
  subtitle: string
  description: string
  matchedBwv: string
  matchedTitle: string
}

export const BACH_JOKES: BachJoke[] = [
  {
    id: 'j1',
    category: 'Puns & One-Liners',
    setup: 'Why was Johann Sebastian Bach always broke?',
    punchline: 'Because he was strictly Baroque.',
  },
  {
    id: 'j2',
    category: 'Puns & One-Liners',
    setup: 'What did Arnold Schwarzenegger say when asked which classical composer he wanted to play?',
    punchline: '“I’ll be Bach.”',
  },
  {
    id: 'j3',
    category: 'Puns & One-Liners',
    setup: 'Why did Bach have so many children (twenty in total)?',
    punchline: 'Because his harpsichord didn’t have any stops!',
  },
  {
    id: 'j4',
    category: 'Puns & One-Liners',
    setup: 'Where does Bach keep his spare sheet music?',
    punchline: 'In the Bach-yard—and if it rains, he puts it in the Bach-seat.',
  },
  {
    id: 'j5',
    category: 'Puns & One-Liners',
    setup: 'What do you call a classical musician who keeps procrastinating on his fugue homework?',
    punchline: 'Always putting things on the Bach-burner.',
  },
  {
    id: 'j6',
    category: 'Puns & One-Liners',
    setup: 'What was Bach’s favorite brand of clothing?',
    punchline: 'Anything with a sharp tailor—just don’t ask him to Handel the tailoring.',
  },
  {
    id: 'j7',
    category: 'Puns & One-Liners',
    setup: 'Why did the musicologist cross the road in Leipzig?',
    punchline: 'To get to the Bach-side of the street.',
  },
  {
    id: 'j8',
    category: 'Musician Humor',
    setup: 'How many organists does it take to play a Bach Prelude and Fugue?',
    punchline: 'One to play it, and three Baroque scholars to argue about which ornamentation table he used.',
  },
  {
    id: 'j9',
    category: 'Musician Humor',
    setup: 'What’s the difference between a piano and a harpsichord?',
    punchline: 'A harpsichord sounds like two skeletons wrestling on a tin roof—until Bach writes for it, and then you need a third skeleton for the middle voice.',
  },
  {
    id: 'j10',
    category: 'Musician Humor',
    setup: 'How do you know a pianist is practicing a Bach three-part Sinfonia?',
    punchline: 'Every hand looks fine individually, both hands together sound suspicious, and by bar 12 their eyebrows are conducting the alto voice.',
  },
  {
    id: 'j11',
    category: 'Musician Humor',
    setup: 'What did the cellist say before playing the Prelude to Cello Suite No. 1?',
    punchline: '“Don’t worry, it’s just open strings and nostalgia—until Suite No. 6 shows up in five-string piccolo tuning.”',
  },
  {
    id: 'j12',
    category: 'Musician Humor',
    setup: 'What is a Baroque violinist’s definition of a minor second?',
    punchline: 'Two oboists tuning in the Thomaskirche loft on a damp Leipzig morning.',
  },
  {
    id: 'j13',
    category: 'Musician Humor',
    setup: 'Why do music theory students fear BWV 1080 (The Art of Fugue)?',
    punchline: 'Because even Bach decided life was too short to finish Contrapunctus XIV.',
  },
  {
    id: 'j14',
    category: 'Musician Humor',
    setup: 'How do you get a harpsichordist to play louder?',
    punchline: 'Buy them a second harpsichord—or a Silbermann fortepiano and wait for 1747.',
  },
  {
    id: 'j15',
    category: 'Historical Wit',
    setup: 'When a student marveled at Bach’s effortless organ playing, how did Bach reportedly reply?',
    punchline: '“There is nothing remarkable about it. All one has to do is hit the right notes at the right time and the instrument plays itself.”',
  },
  {
    id: 'j16',
    category: 'Historical Wit',
    setup: 'Why did Bach once pull a dagger in Arnstadt against bassoonist Geyersbach?',
    punchline: 'Because calling someone a “Zippelfagottist” (nanny-goat bassoonist) in 1705 was apparently fighting words!',
  },
  {
    id: 'j17',
    category: 'Historical Wit',
    setup: 'What happened when French keyboard star Louis Marchand heard Bach improvise in Dresden (1717)?',
    punchline: 'Marchand quietly booked an express coach out of town before dawn rather than show up to the duel.',
  },
  {
    id: 'j18',
    category: 'Historical Wit',
    setup: 'How did Bach judge his own income in his 1730 letter to Georg Erdmann?',
    punchline: '“When there are rather more funerals than usual, my fees rise; when a healthy wind blows, however, they fall!”',
  },
]

export const BACH_TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 't1',
    question: 'Approximately how far did the 20-year-old Bach walk on foot from Arnstadt to Lübeck in 1705 to hear Dietrich Buxtehude?',
    options: ['65 km (40 miles)', '400 km (250 miles)', '950 km (590 miles)', '120 km (75 miles)'],
    correctIndex: 1,
    explanation: 'Bach walked roughly 400 km (about 250 miles) each way in late 1705—and overstayed his 4-week leave by three months.',
  },
  {
    id: 't2',
    question: 'In German musical notation, what pitches spell Bach’s famous B-A-C-H signature motif?',
    options: ['B♮ – A – C – B♭', 'B♭ – A – C – B♮', 'B♭ – A♭ – C – B♮', 'B♮ – A♭ – C♯ – B♭'],
    correctIndex: 1,
    explanation: 'In German notation, B = B♭, A = A♮, C = C♮, and H = B♮.',
  },
  {
    id: 't3',
    question: 'Who was Leipzig’s FIRST choice for Thomaskantor in 1722 before Bach got the job?',
    options: ['George Frideric Handel', 'Georg Philipp Telemann', 'Antonio Vivaldi', 'Dietrich Buxtehude'],
    correctIndex: 1,
    explanation: 'Both Telemann and Christoph Graupner turned down Leipzig first—prompting a councillor to sigh that "since the best could not be had, mediocre ones must be accepted."',
  },
  {
    id: 't4',
    question: 'Which monarch gave Bach the chromatic "Royal Theme" in Potsdam in May 1747, inspiring The Musical Offering (BWV 1079)?',
    options: ['Emperor Charles VI', 'King Frederick II (Frederick the Great)', 'King George II', 'Prince Leopold of Köthen'],
    correctIndex: 1,
    explanation: 'King Frederick II of Prussia (where C.P.E. Bach worked as court harpsichordist) exclaimed "Old Bach is here!" and challenged him to improvise on the Royal Theme.',
  },
  {
    id: 't5',
    question: 'Why did Duke Wilhelm Ernst of Weimar imprison Bach for 26 days in November 1717?',
    options: [
      'For overstaying a trip to Hamburg',
      'For playing secular dances in church',
      'For stubbornly insisting on being released to take the Köthen job',
      'For losing a court harpsichord',
    ],
    correctIndex: 2,
    explanation: 'Official court records note Bach was detained "for too stubbornly forcing the issue of his dismissal."',
  },
  {
    id: 't6',
    question: 'What did the Bach-Werke-Verzeichnis (BWV) originally order Bach’s works by?',
    options: ['Exact chronological year of composition', 'Genre / instrumentation group', 'Key signature (C major to B minor)', 'Publication date'],
    correctIndex: 1,
    explanation: 'Wolfgang Schmieder’s 1950 BWV catalog is grouped thematically by genre (cantatas 1–224, motets 225–231, organ 525–771, keyboard 772–994, etc.), not chronologically.',
  },
  {
    id: 't7',
    question: 'Which BWV 211 secular cantata celebrates a daughter’s comical obsession with a newly trendy Leipzig beverage?',
    options: ['The Hunt Cantata', 'The Coffee Cantata', 'The Peasant Cantata', 'The Phoebus & Pan Cantata'],
    correctIndex: 1,
    explanation: 'Schweigt stille, plaudert nicht (BWV 211), the "Coffee Cantata," was likely premiered at Zimmermann’s Coffeehouse in Leipzig.',
  },
  {
    id: 't8',
    question: 'During which years did Bach compose most of his Brandenburg Concertos, Cello Suites, and Solo Violin Sonatas & Partitas?',
    options: ['Arnstadt (1703–1707)', 'Weimar (1708–1717)', 'Köthen (1717–1723)', 'Late Leipzig (1740–1750)'],
    correctIndex: 2,
    explanation: 'Prince Leopold’s Calvinist court at Köthen required no elaborate liturgical music, freeing Bach to compose his supreme instrumental cycles.',
  },
  {
    id: 't9',
    question: 'How many children did Bach father across his two marriages (to Maria Barbara and Anna Magdalena)?',
    options: ['7', '12', '20', '24'],
    correctIndex: 2,
    explanation: 'Bach had 7 children with Maria Barbara and 13 with Anna Magdalena—20 in total, 10 of whom survived to adulthood.',
  },
  {
    id: 't10',
    question: 'What is the Latin motto Bach frequently inscribed at the end of his manuscripts?',
    options: ['Ad Maiorem Dei Gloriam', 'Soli Deo Gloria', 'Veni Creator Spiritus', 'Aere Perennius'],
    correctIndex: 1,
    explanation: 'Bach wrote "S.D.G." (Soli Deo Gloria — "To God alone be the glory") at the end of both sacred and secular scores.',
  },
  {
    id: 't11',
    question: 'In Elias Gottlob Haussmann’s famous 1746 portrait, what sheet of music is Bach holding?',
    options: ['The Goldberg Variations Aria', 'The Well-Tempered Clavier Book I', 'The 6-part Canon triplex, BWV 1076', 'The Mass in B minor Kyrie'],
    correctIndex: 2,
    explanation: 'Bach holds the enigmatic 6-part triple canon BWV 1076, submitted as his membership piece for Lorenz Mizler’s Society of Musical Sciences.',
  },
  {
    id: 't12',
    question: 'Which famous 1741 work consists of an Aria and 30 variations framing every third variation as a canon at a progressively wider interval?',
    options: ['Clavier-Übung III', 'The Goldberg Variations, BWV 988', 'Italian Concerto, BWV 971', 'Chromatic Fantasia & Fugue, BWV 903'],
    correctIndex: 1,
    explanation: 'Variations 3, 6, 9, 12, 15, 18, 21, 24, and 27 in BWV 988 are strict canons from the unison up to the ninth.',
  },
]

export const BACH_PERSONALITY_QUESTIONS: PersonalityQuestion[] = [
  {
    id: 'p1',
    prompt: 'What is your honest reaction to a dense 4-voice fugue?',
    options: [
      { label: 'I track every subject entry like a detective.', devotionPoints: 15, archetype: 'contrapuntist' },
      { label: 'I love the energy and wish my fingers moved that fast!', devotionPoints: 13, archetype: 'virtuoso' },
      { label: 'It feels serene, architectural, and almost spiritual.', devotionPoints: 14, archetype: 'devotional' },
      { label: 'Great background music with a hot cup of coffee.', devotionPoints: 10, archetype: 'coffeehouse' },
    ],
  },
  {
    id: 'p2',
    prompt: 'How far would you travel just to hear your favorite musician live?',
    options: [
      { label: 'I’d walk 400 km in winter if I had to.', devotionPoints: 15, archetype: 'virtuoso' },
      { label: 'A cross-country flight or long road trip, easily.', devotionPoints: 12, archetype: 'devotional' },
      { label: 'Across town to a cozy café or small hall.', devotionPoints: 9, archetype: 'coffeehouse' },
      { label: 'I prefer analyzing the score at my desk with headphones.', devotionPoints: 13, archetype: 'contrapuntist' },
    ],
  },
  {
    id: 'p3',
    prompt: 'Pick your ideal instrument for a Sunday afternoon:',
    options: [
      { label: 'A thunderous Baroque pipe organ with 32-foot pedal stops', devotionPoints: 14, archetype: 'virtuoso' },
      { label: 'A resonant harpsichord or intimate clavichord', devotionPoints: 15, archetype: 'contrapuntist' },
      { label: 'Solo cello or unaccompanied violin in a quiet room', devotionPoints: 13, archetype: 'devotional' },
      { label: 'Full chamber orchestra + coffeehouse chatter', devotionPoints: 11, archetype: 'coffeehouse' },
    ],
  },
  {
    id: 'p4',
    prompt: 'Which performer philosophy matches your taste?',
    options: [
      { label: 'Pure Baroque clarity, crisp articulation, and period poise (Leonhardt / Rousset / Pinnock)', devotionPoints: 15, archetype: 'contrapuntist' },
      { label: 'Refined, singing piano polyphony true to the score (Schiff / Hewitt / Perahia)', devotionPoints: 14, archetype: 'devotional' },
      { label: 'Blazing virtuosity and dramatic rhetorical contrast (Hahn / Richter / Walcha)', devotionPoints: 13, archetype: 'virtuoso' },
      { label: 'Eclectic curiosity—anything from suites to coffee cantatas!', devotionPoints: 11, archetype: 'coffeehouse' },
    ],
  },
  {
    id: 'p5',
    prompt: 'What would you order at Zimmermann’s Coffeehouse in 1730s Leipzig?',
    options: [
      { label: 'Three double espressos while waiting for the Brandenburg Concerto.', devotionPoints: 12, archetype: 'coffeehouse' },
      { label: 'Black coffee and a notebook to sketch a canon.', devotionPoints: 15, archetype: 'contrapuntist' },
      { label: 'Tea by the window listening to a quiet Sarabande.', devotionPoints: 13, archetype: 'devotional' },
      { label: 'Something bold before jumping on stage as soloist.', devotionPoints: 13, archetype: 'virtuoso' },
    ],
  },
  {
    id: 'p6',
    prompt: 'How do you feel about music that lasts over two hours (like the St. Matthew Passion)?',
    options: [
      { label: 'Time evaporates—the architecture holds me from first bar to last.', devotionPoints: 15, archetype: 'devotional' },
      { label: 'I love studying how every chorale and fugue fits together.', devotionPoints: 14, archetype: 'contrapuntist' },
      { label: 'Give me the dramatic choruses and fiery arias!', devotionPoints: 12, archetype: 'virtuoso' },
      { label: 'I enjoy it most in 20-minute chapters over a few days.', devotionPoints: 10, archetype: 'coffeehouse' },
    ],
  },
]

export const BACH_ARCHETYPES: Record<BachArchetype['id'], BachArchetype> = {
  contrapuntist: {
    id: 'contrapuntist',
    title: 'The Grand Contrapuntist',
    subtitle: 'Architectural • Analytical • Polyphonic Purist',
    description:
      'You hear the world in interwoven voices. Like Bach in his late Leipzig study, you delight in canons, inversions, and the effortless beauty of strict structure.',
    matchedBwv: 'BWV 1080',
    matchedTitle: 'The Art of Fugue (Contrapunctus I)',
  },
  virtuoso: {
    id: 'virtuoso',
    title: 'The Weimar Organ Virtuoso',
    subtitle: 'Bold • Dramatic • Unstoppable Energy',
    description:
      'You gravitate toward pedal thunder, dazzling concerto energy, and fearless improvisation—the young Bach who walked 400 km to Lübeck and left Dresden rivals speechless.',
    matchedBwv: 'BWV 565',
    matchedTitle: 'Toccata & Fugue in D minor',
  },
  devotional: {
    id: 'devotional',
    title: 'The Quiet Lyricist of Köthen',
    subtitle: 'Inward • Expressive • Timeless Poise',
    description:
      'You are drawn to Bach’s deepest emotional poise—the solo cello suites, singing sarabandes, and serene contemplative chorales where every single note carries weight.',
    matchedBwv: 'BWV 1007',
    matchedTitle: 'Cello Suite No. 1 in G major',
  },
  coffeehouse: {
    id: 'coffeehouse',
    title: 'The Collegium Musicum Host',
    subtitle: 'Warm • Social • Joyfully Baroque',
    description:
      'For you, Bach isn’t dusty museum music—it’s alive, witty, caffeinated, and meant to be shared on Friday evenings with good company and bright concertos.',
    matchedBwv: 'BWV 1048',
    matchedTitle: 'Brandenburg Concerto No. 3 in G major',
  },
}
