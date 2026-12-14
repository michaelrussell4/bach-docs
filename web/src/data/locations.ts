export interface LocationStop {
  id: string
  order: number
  city: string
  years: string
  role: string
  lat: number
  lng: number
  image?: string
  summary: string
  journeyNote: string
  keyWorks: string[]
  isPilgrimage?: boolean
}

export const BACH_LOCATIONS: LocationStop[] = [
  {
    id: 'eisenach',
    order: 1,
    city: 'Eisenach',
    years: '1685–1695',
    role: 'Birthplace & Early Childhood',
    lat: 50.9746,
    lng: 10.3247,
    image: './images/bachhaus-eisenach.jpg',
    summary:
      'Born March 21, 1685 into a family of town musicians. Baptized at St. George’s Church under the shadow of Wartburg Castle.',
    journeyNote: 'Starting point of Bach’s lifelong orbit within Thuringia & Saxony.',
    keyWorks: ['Lutheran Chorale Foundations', 'Town Piper Tradition'],
  },
  {
    id: 'ohrdruf',
    order: 2,
    city: 'Ohrdruf',
    years: '1695–1700',
    role: 'Orphaned Pupil of Eldest Brother',
    lat: 50.8278,
    lng: 10.7314,
    summary:
      'Raised by brother Johann Christoph (a Pachelbel pupil) after his parents’ deaths. Copied forbidden keyboard manuscripts by moonlight.',
    journeyNote: '~50 km southeast of Eisenach through the Thuringian Forest.',
    keyWorks: ['Early Keyboard Studies', 'BWV 992 (family memory)'],
  },
  {
    id: 'lueneburg',
    order: 3,
    city: 'Lüneburg',
    years: '1700–1703',
    role: 'Mettenchor Scholar at St. Michael’s',
    lat: 53.2464,
    lng: 10.4115,
    summary:
      'Walked ~300 km north with friend Georg Erdmann at age 15. Studied with Georg Böhm and absorbed French court music at nearby Celle.',
    journeyNote: 'Bach’s farthest northern permanent residence.',
    keyWorks: ['BWV 766', 'BWV 767', 'BWV 768'],
  },
  {
    id: 'hamburg',
    order: 4,
    city: 'Hamburg',
    years: '1701, 1720',
    role: 'Organ Pilgrimages to Jan Adams Reincken',
    lat: 53.5511,
    lng: 9.9937,
    summary:
      'Walked from Lüneburg to hear Jan Adams Reincken at St. Catherine’s Church; returned in 1720 to audition at St. Jacobi where Reincken praised his improvisation on "An Wasserflüssen Babylon".',
    journeyNote: 'Site of the "two herring heads with gold ducats" legend.',
    keyWorks: ['BWV 542 (Fantasia & Fugue in G minor)', 'BWV 653b'],
  },
  {
    id: 'arnstadt',
    order: 5,
    city: 'Arnstadt',
    years: '1703–1707',
    role: 'First Organist Post (Neue Kirche)',
    lat: 50.8342,
    lng: 10.9467,
    image: './images/bachkirche-arnstadt.jpg',
    summary:
      'Appointed at age 18 after testing the new Wender organ. Famous for fiery improvisations and the Geyersbach street brawl.',
    journeyNote: 'Departed on foot in Oct 1705 for Lübeck.',
    keyWorks: ['BWV 565', 'BWV 578', 'BWV 992'],
  },
  {
    id: 'luebeck',
    order: 6,
    city: 'Lübeck',
    years: 'Oct 1705 – Jan 1706',
    role: '400 km Winter Walk to Buxtehude',
    lat: 53.8655,
    lng: 10.6866,
    image: './images/marienkirche-lubeck.jpg',
    summary:
      'Walked ~400 km each way from Arnstadt to hear Dietrich Buxtehude’s famed Abendmusiken at the Marienkirche, overstaying a 4-week leave by 3 months.',
    journeyNote: 'Epic ~400 km winter pilgrimage (dashed amber route).',
    keyWorks: ['BWV 531', 'BWV 535', 'BWV 549'],
    isPilgrimage: true,
  },
  {
    id: 'muehlhausen',
    order: 7,
    city: 'Mühlhausen',
    years: '1707–1708',
    role: 'Organist at Divi Blasii',
    lat: 51.2094,
    lng: 10.4534,
    image: './images/divi-blasii-muhlhausen.jpg',
    summary:
      'Married Maria Barbara Bach in nearby Dornheim. Composed his earliest surviving cantatas including Actus tragicus and the printed council cantata BWV 71.',
    journeyNote: 'Resigned politely in 1708 seeking "a well-regulated church music".',
    keyWorks: ['BWV 71', 'BWV 106', 'BWV 131', 'BWV 564'],
  },
  {
    id: 'weimar',
    order: 8,
    city: 'Weimar',
    years: '1708–1717',
    role: 'Court Organist & Konzertmeister',
    lat: 50.9795,
    lng: 11.3235,
    image: './images/wtc-autograph.jpg',
    summary:
      'Nine fertile years writing monumental organ masterpieces, Vivaldi transcriptions, and monthly cantatas—ending with 26 days in ducal jail for insisting on moving to Köthen.',
    journeyNote: 'Birthplace of W.F. Bach (1710) and C.P.E. Bach (1714).',
    keyWorks: ['BWV 582', 'BWV 599–644 (Orgelbüchlein)', 'BWV 21', 'BWV 182'],
  },
  {
    id: 'halle',
    order: 9,
    city: 'Halle',
    years: '1713, 1716, 1746',
    role: 'Organ Consultant & Handel’s Birthplace',
    lat: 51.4828,
    lng: 11.9693,
    summary:
      'Auditioned for Zachow’s post in 1713 and inspected the great Cuntius organ in 1716. Tried unsuccessfully in 1719 and 1729 to meet G.F. Handel here.',
    journeyNote: 'Later home to eldest son Wilhelm Friedemann Bach.',
    keyWorks: ['BWV 21 (candidate trial)', 'BWV 186'],
  },
  {
    id: 'dresden',
    order: 10,
    city: 'Dresden',
    years: '1717, 1731–1741',
    role: 'Marchand Contest & Royal Court Composer',
    lat: 51.0504,
    lng: 13.7373,
    summary:
      'Famed 1717 non-duel where Louis Marchand fled before dawn. Later earned the title Royal Polish & Electoral Saxon Court Composer (1736) and dedicated the Kyrie & Gloria of the Mass in B minor here.',
    journeyNote: 'Regularly attended Hasse operas with Friedemann ("let’s hear the pretty Dresden tunes").',
    keyWorks: ['BWV 232 (Missa 1733)', 'BWV 988 (Goldberg connection)', 'BWV 525–530'],
  },
  {
    id: 'koethen',
    order: 11,
    city: 'Köthen',
    years: '1717–1723',
    role: 'Hofkapellmeister to Prince Leopold',
    lat: 51.7511,
    lng: 11.9722,
    image: './images/schloss-koethen.jpg',
    summary:
      'Golden age of instrumental composition with a top-flight court orchestra: Brandenburg Concertos, Cello Suites, Violin Sonatas & Partitas, and WTC Book I.',
    journeyNote: 'Married Anna Magdalena Wilcke here in Dec 1721.',
    keyWorks: ['BWV 1046–1051', 'BWV 1007–1012', 'BWV 1001–1006', 'BWV 846–869'],
  },
  {
    id: 'carlsbad',
    order: 12,
    city: 'Carlsbad (Karlovy Vary)',
    years: '1718, 1720',
    role: 'Summer Spa Retreats with Prince Leopold',
    lat: 50.2305,
    lng: 12.8712,
    summary:
      'Accompanied Prince Leopold and six chamber musicians to the Bohemian spa town; returned in July 1720 to find Maria Barbara had died in his absence.',
    journeyNote: 'Farthest southern journey of Bach’s life.',
    keyWorks: ['Chamber Works & Violin Solos'],
  },
  {
    id: 'leipzig',
    order: 13,
    city: 'Leipzig',
    years: '1723–1750',
    role: 'Thomaskantor & Director Musices',
    lat: 51.3397,
    lng: 12.3731,
    image: './images/thomaskirche-leipzig.jpg',
    summary:
      'Twenty-seven years leading music at St. Thomas and St. Nicholas churches and Zimmermann’s Collegium Musicum—producing the Passions, Mass in B minor, Christmas Oratorio, and Art of Fugue.',
    journeyNote: 'Final home and resting place (buried at Thomaskirche).',
    keyWorks: ['BWV 244', 'BWV 245', 'BWV 248', 'BWV 232', 'BWV 1080'],
  },
  {
    id: 'potsdam',
    order: 14,
    city: 'Potsdam & Berlin',
    years: '1741, 1747',
    role: 'Royal Improvisation for Frederick the Great',
    lat: 52.4041,
    lng: 13.0385,
    image: './images/sanssouci-potsdam.jpg',
    summary:
      'Visited his son C.P.E. Bach at the Prussian court in May 1747. King Frederick II gave him a chromatic Royal Theme and invited him to try Silbermann’s new fortepianos.',
    journeyNote: 'Inspired The Musical Offering (BWV 1079), published later that year.',
    keyWorks: ['BWV 1079 (The Musical Offering)'],
  },
]
