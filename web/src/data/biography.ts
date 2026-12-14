export interface BioChapter {
  id: string
  period: string
  years: string
  city: string
  role: string
  patron: string
  salary: string
  summary: string
  highlights: string[]
  anecdoteTitle: string
  anecdoteBody: string
  keyWorks: { bwv: string; label: string }[]
}

export interface FamilyMember {
  id: string
  name: string
  dates: string
  generation: number
  relation: string
  city: string
  notes: string
  highlight?: boolean
  childrenSummary?: string
}

export interface BachMarriage {
  id: 'maria-barbara' | 'anna-magdalena'
  spouse: string
  familyId: string
  years: string
  totalChildren: number
  survivedToAdulthood: number
  diedYoung: number
  summary: string
  whyNote: string
}

export interface BachChild {
  order: number
  name: string
  dates: string
  mother: 'maria-barbara' | 'anna-magdalena'
  motherLabel: string
  survived: boolean
  isComposer?: boolean
  familyId?: string
  note: string
}

export const BIO_CHAPTERS: BioChapter[] = [
  {
    id: 'eisenach',
    period: 'Eisenach Childhood',
    years: '1685–1695',
    city: 'Eisenach',
    role: 'St. George’s School Pupil & Chorister',
    patron: 'Johann Ambrosius Bach (Town Musician)',
    salary: 'Household upbringing',
    summary:
      'Born March 21, 1685 (O.S.) into a sprawling Thuringian musical dynasty, Johann Sebastian grew up surrounded by town pipers, court violinists, and church organists. His father taught him violin and harpsichord, while his cousin Johann Christoph Bach was organist at St. George’s Church.',
    highlights: [
      'Baptized March 23, 1685 at Georgenkirche, Eisenach.',
      'Sang in the Eisenach Latin school chorus (Kurrende) alongside Martin Luther’s historic footsteps.',
      'Tragedy struck early: his mother Elisabeth died in May 1694, and his father died nine months later in February 1695.',
    ],
    anecdoteTitle: 'The Wartburg & Eisenach Musical Cradle',
    anecdoteBody:
      'Eisenach was both Martin Luther’s refuge at Wartburg Castle and the birthplace of Georg Philipp Telemann’s later friendship with Bach. Before age ten, Sebastian absorbed Lutheran chorales, town brass consorts, and South/Central German organ traditions.',
    keyWorks: [
      { bwv: 'BWV 1001', label: 'Violin Tradition Roots' },
      { bwv: 'BWV 250', label: 'Lutheran Chorale Heritage' },
    ],
  },
  {
    id: 'ohrdruf',
    period: 'Ohrdruf Apprenticeship',
    years: '1695–1700',
    city: 'Ohrdruf',
    role: 'Lyceum Student & Copyist',
    patron: 'Johann Christoph Bach (Eldest Brother)',
    salary: 'Board & tuition with eldest brother',
    summary:
      'Orphaned at nine, Sebastian moved to Ohrdruf to live with his eldest brother Johann Christoph, a former pupil of Johann Pachelbel. Here Bach excelled academically and systematically mastered keyboard counterpoint and music copying.',
    highlights: [
      'Studied Pachelbel, Froberger, Kerll, and Buxtehude keyboard idioms.',
      'Completed the Ohrdruf Lyceum curriculum ahead of schedule.',
      'Left Ohrdruf in March 1700 at age 15 to relieve his brother’s growing household.',
    ],
    anecdoteTitle: 'Copying by Moonlight',
    anecdoteBody:
      'According to the 1754 Nekrolog, Christoph locked away a prized manuscript anthology of Froberger, Kerll, and Pachelbel in a lattice-door cabinet. Sebastian slipped his small hands through the grillwork and copied the entire volume by moonlight over six months—only for Christoph to confiscate the copy upon discovering it.',
    keyWorks: [
      { bwv: 'BWV 992', label: 'Capriccio on the Departure of a Beloved Brother' },
      { bwv: 'BWV 599', label: 'Early Chorale Partitas' },
    ],
  },
  {
    id: 'lueneburg',
    period: 'Lüneburg & Hamburg',
    years: '1700–1703',
    city: 'Lüneburg',
    role: 'Mettenchor Scholar',
    patron: 'St. Michael’s Convent School',
    salary: 'Free board, tuition + small choral stipend',
    summary:
      'Walking roughly 300 km north with friend Georg Erdmann, Bach entered the elite Matins Choir (Mettenchor) at St. Michael’s in Lüneburg. He gained access to an enormous music library, French court dances at nearby Celle, and North German organ masters.',
    highlights: [
      'Studied informally with Georg Böhm at St. John’s Church, Lüneburg.',
      'Walked ~50 km multiple times to Hamburg to hear Jan Adams Reincken at St. Catherine’s.',
      'Heard French orchestral suites and harpsichord style at the Celle Ducal Court.',
    ],
    anecdoteTitle: 'Two Herring Heads & Gold Ducats',
    anecdoteBody:
      'Returning hungry on foot from Hamburg to Lüneburg, Bach stopped outside an inn where someone tossed two herring heads into the courtyard. Picking them up to eat what scraps remained, he found a Danish gold ducat hidden inside each head—enough to pay for a real meal and return to Hamburg to hear Reincken again.',
    keyWorks: [
      { bwv: 'BWV 766', label: 'Chorale Partita Christ, der du bist der helle Tag' },
      { bwv: 'BWV 767', label: 'Chorale Partita O Gott, du frommer Gott' },
    ],
  },
  {
    id: 'arnstadt',
    period: 'Arnstadt Organist',
    years: '1703–1707',
    city: 'Arnstadt',
    role: 'Organist of the Neue Kirche',
    patron: 'Consistory of Arnstadt',
    salary: '50 florins + 30 thalers lodging & board',
    summary:
      'After a brief stint as court lackey-violinist in Weimar (1703), the 18-year-old Bach inspected and won the post at Arnstadt’s brand-new Wender organ. Here he composed fiery early toccatas, chorale preludes, and his famous Capriccio.',
    highlights: [
      'Autumn 1705: Granted 4 weeks leave to walk ~400 km north to Lübeck to hear Dietrich Buxtehude—and stayed 4 months.',
      'Reprimanded by the Consistory for "many curious variationes" that confused the congregation.',
      'Involved in a street scuffle with bassoonist Geyersbach ("Zippelfagottist" / nanny-goat bassoonist).',
    ],
    anecdoteTitle: 'The 400-Kilometer Winter Pilgrimage to Lübeck',
    anecdoteBody:
      'In October 1705, Bach walked roughly 400 kilometers across northern Germany to hear 68-year-old Dietrich Buxtehude’s famed Abendmusiken in Lübeck. Enraptured by Buxtehude’s stylus phantasticus and pedal virtuosity, he overstayed his four-week leave by three months—returning in February 1706 to face an exasperated church board.',
    keyWorks: [
      { bwv: 'BWV 565', label: 'Toccata and Fugue in D minor' },
      { bwv: 'BWV 578', label: 'Little Fugue in G minor' },
      { bwv: 'BWV 992', label: 'Capriccio in B-flat major' },
    ],
  },
  {
    id: 'muehlhausen',
    period: 'Mühlhausen',
    years: '1707–1708',
    city: 'Mühlhausen',
    role: 'Organist of Divi Blasii',
    patron: 'Imperial Free City of Mühlhausen',
    salary: '85 gulden + grain, wood & fish',
    summary:
      'At 22, Bach moved to the prestigious free imperial city of Mühlhausen, married his second cousin Maria Barbara Bach in Dornheim (Oct 1707), and wrote his earliest surviving church cantatas including the printed council cantata BWV 71.',
    highlights: [
      'Married Maria Barbara Bach on October 17, 1707.',
      'Composed Actus tragicus (BWV 106) and Gott ist mein König (BWV 71)—the only cantata printed during his lifetime.',
      'Caught between Pietist and Orthodox Lutheran factions, prompting his polite 1708 resignation.',
    ],
    anecdoteTitle: 'A Well-Regulated Church Music',
    anecdoteBody:
      'In his diplomatic June 1708 resignation letter, Bach declared his lifelong artistic credo: his goal was always "a well-regulated church music to the glory of God"—yet Pietist opposition in Mühlhausen thwarted his plans, making Weimar’s higher pay and court orchestra irresistible.',
    keyWorks: [
      { bwv: 'BWV 71', label: 'Gott ist mein König' },
      { bwv: 'BWV 106', label: 'Gottes Zeit ist die allerbeste Zeit (Actus tragicus)' },
      { bwv: 'BWV 131', label: 'Aus der Tiefen rufe ich, Herr, zu dir' },
    ],
  },
  {
    id: 'weimar',
    period: 'Weimar Court',
    years: '1708–1717',
    city: 'Weimar',
    role: 'Court Organist & Konzertmeister',
    patron: 'Duke Wilhelm Ernst of Saxe-Weimar',
    salary: '150 → 250 florins + perks',
    summary:
      'During nine brilliant years at the Weimar Ducal Court, Bach became Europe’s foremost organ virtuoso and fused Italian Vivaldi concerto structures with German counterpoint. After promotion to Konzertmeister (1714), he composed a monthly church cantata.',
    highlights: [
      'Transcribed Vivaldi, Marcello, and Prince Johann Ernst concertos for organ & harpsichord.',
      'Composed the Orgelbüchlein (BWV 599–644) and Passacaglia & Fugue in C minor (BWV 582).',
      'Birth of Wilhelm Friedemann (1710) and Carl Philipp Emanuel (1714).',
      'Imprisoned for four weeks (Nov 6 – Dec 2, 1717) for stubbornly insisting on his release to Köthen.',
    ],
    anecdoteTitle: 'The Ghost Duel with Louis Marchand & Four Weeks in Jail',
    anecdoteBody:
      'In Dresden (1717), French star Louis Marchand secretly listened to Bach improvise—and fled town by coach before dawn rather than face Bach in a public keyboard duel. Months later, furious that Bach accepted Prince Leopold’s offer in Köthen, Duke Wilhelm Ernst jailed Bach for 26 days "for obstinately forcing his dismissal"—during which Bach reportedly edited the Orgelbüchlein.',
    keyWorks: [
      { bwv: 'BWV 582', label: 'Passacaglia and Fugue in C minor' },
      { bwv: 'BWV 542', label: 'Fantasia and Fugue in G minor' },
      { bwv: 'BWV 599', label: 'Orgelbüchlein' },
      { bwv: 'BWV 21', label: 'Ich hatte viel Bekümmernis' },
    ],
  },
  {
    id: 'koethen',
    period: 'Köthen Capellmeister',
    years: '1717–1723',
    city: 'Köthen',
    role: 'Hofkapellmeister & Director of Chamber Music',
    patron: 'Prince Leopold of Anhalt-Köthen',
    salary: '400 thalers + travel & lodging',
    summary:
      'Because the Köthen court was Calvinist (Reformed), no elaborate church cantatas were required. Bach enjoyed an elite 17-piece chamber orchestra and an adoring musical prince—yielding the greatest instrumental works of the Baroque era.',
    highlights: [
      'Composed the Brandenburg Concertos, Cello Suites, Violin Sonatas & Partitas, French & English Suites, and WTC Book I.',
      'Sudden tragedy: while Bach was away in Carlsbad with Prince Leopold (July 1720), Maria Barbara died and was buried before he returned.',
      'Married gifted court soprano Anna Magdalena Wilcke on December 3, 1721.',
    ],
    anecdoteTitle: 'Returning to an Empty House (1720) & the Well-Tempered Clavier',
    anecdoteBody:
      'Returning from Carlsbad in July 1720, Bach learned his beloved wife Maria Barbara had died suddenly and was already buried. Out of that grief and subsequent renewal with Anna Magdalena came the monumental solo violin Chaconne (BWV 1004), the six Cello Suites, and Book I of The Well-Tempered Clavier (1722), demonstrating all 24 major and minor keys.',
    keyWorks: [
      { bwv: 'BWV 1046', label: 'Brandenburg Concertos (1046–1051)' },
      { bwv: 'BWV 1007', label: 'Six Cello Suites (1007–1012)' },
      { bwv: 'BWV 1004', label: 'Violin Partita No. 2 (Chaconne)' },
      { bwv: 'BWV 846', label: 'Well-Tempered Clavier Book I (846–869)' },
    ],
  },
  {
    id: 'leipzig',
    period: 'Leipzig Thomaskantor',
    years: '1723–1750',
    city: 'Leipzig',
    role: 'Thomaskantor & Director Musices',
    patron: 'Leipzig Town Council & St. Thomas School',
    salary: '~700 thalers (including fees) + apartment',
    summary:
      'For the final 27 years of his life, Bach directed music for Leipzig’s four main churches, taught Latin & singing at St. Thomas School, and led the secular Collegium Musicum at Zimmermann’s Coffeehouse. Here he forged his monumental sacred cycles and encyclopedic late contrapuntal masterworks.',
    highlights: [
      '1723–1727: Composed ~200 sacred cantatas (3+ complete annual cycles), Magnificat, St. John Passion, and St. Matthew Passion.',
      '1729–1741: Directed Zimmermann’s Collegium Musicum, writing harpsichord concertos, Coffee Cantata, and Clavier-Übung I–IV.',
      'May 1747: Visited King Frederick the Great in Potsdam, improvising on the "Royal Theme" → The Musical Offering (BWV 1079).',
      '1748–1750: Completed the Mass in B minor (BWV 232) and left The Art of Fugue (BWV 1080) unfinished after botched eye surgeries by John Taylor; died July 28, 1750.',
    ],
    anecdoteTitle: 'Coffeehouse Concerts, Potsdam, and the Unfinished Fugue',
    anecdoteBody:
      'In Leipzig, Bach wasn’t a dusty recluse—he led vibrant Friday-night coffeehouse concerts with university students and drank coffee alongside his family (immortalized in the Coffee Cantata). In 1747, King Frederick II famously exclaimed "Old Bach is here!" and challenged him to improvise a 3-voice fugue on a treacherous chromatic theme, sparking The Musical Offering.',
    keyWorks: [
      { bwv: 'BWV 244', label: 'St. Matthew Passion' },
      { bwv: 'BWV 245', label: 'St. John Passion' },
      { bwv: 'BWV 232', label: 'Mass in B minor' },
      { bwv: 'BWV 988', label: 'Goldberg Variations' },
      { bwv: 'BWV 1079', label: 'The Musical Offering' },
      { bwv: 'BWV 1080', label: 'The Art of Fugue' },
    ],
  },
]

export const BACH_FAMILY_TREE: FamilyMember[] = [
  {
    id: 'veit',
    name: 'Veit Bach',
    dates: 'c. 1550–1619',
    generation: 1,
    relation: 'Great-great-grandfather',
    city: 'Wechmar (Thuringia)',
    notes: 'Lutheran baker and miller who fled Hungary with his cittern (cythringen), founding the Thuringian musical dynasty.',
  },
  {
    id: 'johannes',
    name: 'Johannes (Hans) Bach',
    dates: 'c. 1580–1626',
    generation: 2,
    relation: 'Great-grandfather',
    city: 'Wechmar / Gotha',
    notes: 'Carpet weaver and "Der Spielmann" (professional town piper), first full-time musician of the family.',
  },
  {
    id: 'christoph-ggf',
    name: 'Christoph Bach',
    dates: '1613–1661',
    generation: 3,
    relation: 'Grandfather',
    city: 'Erfurt / Arnstadt',
    notes: 'Court and town musician; twin brother Heinrich Bach founded the Arnstadt line.',
  },
  {
    id: 'ambrosius',
    name: 'Johann Ambrosius Bach',
    dates: '1645–1695',
    generation: 4,
    relation: 'Father',
    city: 'Eisenach',
    notes: 'Director of town music and court trumpeter/violinist in Eisenach; taught young J.S. Bach violin.',
    childrenSummary: '8 children (incl. J.S. Bach)',
  },
  {
    id: 'elisabeth',
    name: 'Maria Elisabeth Lämmerhirt',
    dates: '1644–1694',
    generation: 4,
    relation: 'Mother',
    city: 'Erfurt / Eisenach',
    notes: 'Daughter of an Erfurt furrier and town councillor; died when Sebastian was nine.',
    childrenSummary: '8 children (incl. J.S. Bach)',
  },
  {
    id: 'jc-eisenach',
    name: 'Johann Christoph Bach (Eisenach)',
    dates: '1642–1703',
    generation: 4,
    relation: 'Father’s first cousin (Elder)',
    city: 'Eisenach',
    notes: 'Called "the great and expressive composer" by J.S. Bach; organist at Georgenkirche.',
  },
  {
    id: 'jc-ohrdruf',
    name: 'Johann Christoph Bach (Ohrdruf)',
    dates: '1671–1721',
    generation: 5,
    relation: 'Eldest Brother & Teacher',
    city: 'Ohrdruf',
    notes: 'Studied with Pachelbel; raised orphaned Sebastian (1695–1700) and taught him keyboard.',
  },
  {
    id: 'jsb',
    name: 'Johann Sebastian Bach',
    dates: '1685–1750',
    generation: 5,
    relation: 'Subject (Thomaskantor)',
    city: 'Eisenach → Leipzig',
    notes: 'Composed 1,128+ cataloged works across every Baroque vocal and instrumental genre except opera.',
    highlight: true,
    childrenSummary: '20 children across 2 marriages (10 reached adulthood)',
  },
  {
    id: 'maria-barbara',
    name: 'Maria Barbara Bach',
    dates: '1684–1720',
    generation: 5,
    relation: 'First Wife (m. 1707)',
    city: 'Arnstadt / Weimar / Köthen',
    notes: 'Second cousin and daughter of composer Johann Michael Bach; mother of 7 children including W.F. & C.P.E.',
    childrenSummary: '7 children (4 reached adulthood)',
  },
  {
    id: 'anna-magdalena',
    name: 'Anna Magdalena Wilcke',
    dates: '1701–1760',
    generation: 5,
    relation: 'Second Wife (m. 1721)',
    city: 'Köthen / Leipzig',
    notes: 'Accomplished court soprano, music copyist, and namesake of the Notebooks for Anna Magdalena Bach; mother of 13 children.',
    childrenSummary: '13 children (6 reached adulthood)',
  },
  {
    id: 'wf-bach',
    name: 'Wilhelm Friedemann Bach',
    dates: '1710–1784',
    generation: 6,
    relation: 'Eldest Son ("Halle Bach")',
    city: 'Dresden / Halle / Berlin',
    notes: 'Brilliant organist and improviser; dedicatee of the Klavierbüchlein für W.F. Bach.',
  },
  {
    id: 'cpe-bach',
    name: 'Carl Philipp Emanuel Bach',
    dates: '1714–1788',
    generation: 6,
    relation: 'Second Surviving Son ("Berlin/Hamburg Bach")',
    city: 'Berlin / Hamburg',
    notes: 'Architect of the Empfindsamkeit style, harpsichordist to Frederick the Great, and co-author of Bach’s Nekrolog.',
  },
  {
    id: 'jcf-bach',
    name: 'Johann Christoph Friedrich Bach',
    dates: '1732–1795',
    generation: 6,
    relation: 'Son ("Bückeburg Bach")',
    city: 'Bückeburg',
    notes: 'Konzertmeister in Bückeburg blending Italian Galant lyricism with his father’s counterpoint.',
    childrenSummary: '8 children (incl. W.F.E. Bach)',
  },
  {
    id: 'jc-bach',
    name: 'Johann Christian Bach',
    dates: '1735–1782',
    generation: 6,
    relation: 'Youngest Son ("London Bach")',
    city: 'Milan / London',
    notes: 'Opera & symphony master who profoundly influenced young Wolfgang Amadeus Mozart in London.',
  },
  {
    id: 'wfe-bach',
    name: 'Wilhelm Friedrich Ernst Bach',
    dates: '1759–1845',
    generation: 7,
    relation: 'Grandson (Last Musical Descendant)',
    city: 'Berlin',
    notes: 'Son of J.C.F. Bach and Kapellmeister to Queen Louise of Prussia; attended the 1843 Leipzig Bach Monument unveiling.',
  },
]

export const BACH_MARRIAGES: BachMarriage[] = [
  {
    id: 'maria-barbara',
    spouse: 'Maria Barbara Bach',
    familyId: 'maria-barbara',
    years: 'm. Oct 17, 1707 – Jul 1720',
    totalChildren: 7,
    survivedToAdulthood: 4,
    diedYoung: 3,
    summary: 'Married Bach in Dornheim at age 22; died suddenly at age 35 in Köthen.',
    whyNote:
      'While Bach traveled to Carlsbad with Prince Leopold in July 1720, Maria Barbara fell ill and was buried before he returned—leaving him widowed with four children aged 5 to 11.',
  },
  {
    id: 'anna-magdalena',
    spouse: 'Anna Magdalena Wilcke',
    familyId: 'anna-magdalena',
    years: 'm. Dec 3, 1721 – Jul 1750',
    totalChildren: 13,
    survivedToAdulthood: 6,
    diedYoung: 7,
    summary: '20-year-old court soprano and music copyist; married Bach 17 months after Maria Barbara’s death.',
    whyNote:
      'In Baroque Germany, a working Capellmeister with four young children needed a partner to manage a large musical household. Anna Magdalena became his indispensable copyist and mother to 13 more children.',
  },
]

export const BACH_CHILDREN: BachChild[] = [
  {
    order: 1,
    name: 'Catharina Dorothea Bach',
    dates: '1708–1774',
    mother: 'maria-barbara',
    motherLabel: 'Maria Barbara',
    survived: true,
    note: 'Eldest child; remained unmarried at home and helped care for younger siblings.',
  },
  {
    order: 2,
    name: 'Wilhelm Friedemann Bach',
    dates: '1710–1784',
    mother: 'maria-barbara',
    motherLabel: 'Maria Barbara',
    survived: true,
    isComposer: true,
    familyId: 'wf-bach',
    note: 'Brilliant organist & “Halle Bach”; dedicatee of the Klavierbüchlein für W.F. Bach.',
  },
  {
    order: 3,
    name: 'Johann Christoph Bach',
    dates: '1713–1713',
    mother: 'maria-barbara',
    motherLabel: 'Maria Barbara',
    survived: false,
    note: 'Twin brother of Maria Sophia; lived only days in Weimar.',
  },
  {
    order: 4,
    name: 'Maria Sophia Bach',
    dates: '1713–1713',
    mother: 'maria-barbara',
    motherLabel: 'Maria Barbara',
    survived: false,
    note: 'Twin sister of Johann Christoph; lived about three weeks.',
  },
  {
    order: 5,
    name: 'Carl Philipp Emanuel Bach',
    dates: '1714–1788',
    mother: 'maria-barbara',
    motherLabel: 'Maria Barbara',
    survived: true,
    isComposer: true,
    familyId: 'cpe-bach',
    note: '“Berlin/Hamburg Bach”; pioneer of Empfindsamkeit & co-author of Bach’s Nekrolog.',
  },
  {
    order: 6,
    name: 'Johann Gottfried Bernhard Bach',
    dates: '1715–1739',
    mother: 'maria-barbara',
    motherLabel: 'Maria Barbara',
    survived: true,
    note: 'Organist in Mühlhausen & Sangerhausen; died suddenly at age 24 while studying law.',
  },
  {
    order: 7,
    name: 'Leopold Augustus Bach',
    dates: '1718–1719',
    mother: 'maria-barbara',
    motherLabel: 'Maria Barbara',
    survived: false,
    note: 'Godson of Prince Leopold of Köthen; died at ten months.',
  },
  {
    order: 8,
    name: 'Christiana Sophia Henrietta Bach',
    dates: '1723–1726',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: false,
    note: 'First child of the second marriage; died in Leipzig at age three.',
  },
  {
    order: 9,
    name: 'Gottfried Heinrich Bach',
    dates: '1724–1763',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: true,
    note: 'Praised by C.P.E. Bach as a keyboard talent despite lifelong intellectual disability.',
  },
  {
    order: 10,
    name: 'Christian Gottlieb Bach',
    dates: '1725–1728',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: false,
    note: 'Died in early childhood in Leipzig at age three.',
  },
  {
    order: 11,
    name: 'Elisabeth Juliana Friederica Bach',
    dates: '1726–1781',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: true,
    note: 'Married Bach’s star Leipzig pupil and copyist Johann Christoph Altnickol.',
  },
  {
    order: 12,
    name: 'Ernestus Andreas Bach',
    dates: '1727–1727',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: false,
    note: 'Born and died in Leipzig; lived two days.',
  },
  {
    order: 13,
    name: 'Regina Johanna Bach',
    dates: '1728–1733',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: false,
    note: 'Died in Leipzig at age four.',
  },
  {
    order: 14,
    name: 'Christiana Benedicta Bach',
    dates: '1730–1730',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: false,
    note: 'Born on New Year’s Day in Leipzig; lived four days.',
  },
  {
    order: 15,
    name: 'Christiana Dorothea Bach',
    dates: '1731–1732',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: false,
    note: 'Died in Leipzig at age one.',
  },
  {
    order: 16,
    name: 'Johann Christoph Friedrich Bach',
    dates: '1732–1795',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: true,
    isComposer: true,
    familyId: 'jcf-bach',
    note: '“Bückeburg Bach”; Konzertmeister whose son carried the 7th generation.',
  },
  {
    order: 17,
    name: 'Johann August Abraham Bach',
    dates: '1733–1733',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: false,
    note: 'Lived one day in Leipzig.',
  },
  {
    order: 18,
    name: 'Johann Christian Bach',
    dates: '1735–1782',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: true,
    isComposer: true,
    familyId: 'jc-bach',
    note: '“London Bach”; opera & symphony master who mentored young Mozart.',
  },
  {
    order: 19,
    name: 'Johanna Carolina Bach',
    dates: '1737–1781',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: true,
    note: 'Lived unmarried in Leipzig alongside her mother and sisters.',
  },
  {
    order: 20,
    name: 'Regina Susanna Bach',
    dates: '1742–1809',
    mother: 'anna-magdalena',
    motherLabel: 'Anna Magdalena',
    survived: true,
    note: 'Youngest child; supported in old age by a public subscription including Beethoven.',
  },
]
