export interface HistoricalDocument {
  id: string
  title: string
  germanTitle: string
  date: string
  location: string
  recipient: string
  category: 'Letters' | 'Official Contracts' | 'Dedications' | 'Autobiographical'
  context: string
  excerpt: string
  takeaways: string[]
}

export interface ScholarlyResource {
  name: string
  category: string
  url: string
  description: string
}

export const HISTORICAL_DOCUMENTS: HistoricalDocument[] = [
  {
    id: 'arnstadt-consistory',
    title: 'Arnstadt Consistory Examination Minutes',
    germanTitle: 'Protokoll des Konsistoriums Arnstadt',
    date: 'February 21, 1706',
    location: 'Arnstadt',
    recipient: 'Consistory / Superintendent Olearius',
    category: 'Official Contracts',
    context:
      'Bach returned to Arnstadt after overstaying a 4-week leave by three months in Lübeck with Dietrich Buxtehude—and immediately faced formal interrogation over his absence and avant-garde organ harmonizations.',
    excerpt:
      '"He is asked where he has been for so long and who gave him leave of absence... Reproached for having hitherto made many curious variationes in the chorale, and mingled many strange tones in it, and for the fact that the congregation has been confused by it."',
    takeaways: [
      'Demonstrates the 20-year-old Bach’s hunger to learn from North German master Buxtehude.',
      'Proves Bach was already improvising daring chromatic reharmonizations during Lutheran hymns.',
      'Also documents the famous dispute with the choir prefect and bassoonist Geyersbach.',
    ],
  },
  {
    id: 'muehlhausen-resignation',
    title: 'Mühlhausen Letter of Resignation',
    germanTitle: 'Entlassungsgesuch an den Mühlhäuser Rat',
    date: 'June 25, 1708',
    location: 'Mühlhausen',
    recipient: 'Town Council of Mühlhausen',
    category: 'Letters',
    context:
      'Offered a lucrative post at the Weimar court after only one year in Mühlhausen, Bach wrote a remarkably tactful resignation explaining his artistic vision amid local Pietist resistance.',
    excerpt:
      '"Although it was always my intention to further the end of a well-regulated church music to the glory of God... yet this has not come to pass without opposition... Moreover, God has unexpectedly brought about an occasion whereby I am provided with a more sufficient subsistence and the realization of my ultimate goal."',
    takeaways: [
      'Contains Bach’s immortal phrase: "eine regulirte Kirchenmusik zu Gottes Ehren" ("a well-regulated church music to the glory of God").',
      'Even after resigning, Bach remained on good terms and returned to supervise the Divi Blasii organ rebuild.',
    ],
  },
  {
    id: 'brandenburg-dedication',
    title: 'Dedication of the Six Brandenburg Concertos',
    germanTitle: 'Six Concerts avec plusieurs Instruments (French Dedication)',
    date: 'March 24, 1721',
    location: 'Köthen',
    recipient: 'Margrave Christian Ludwig of Brandenburg-Schwedt',
    category: 'Dedications',
    context:
      'Having met the Prussian Margrave while purchasing a Mietke harpsichord in Berlin (1719), Bach sent a magnificent fair-copy score of six concertos written in courtly French.',
    excerpt:
      '"Two years ago, when I had the honor of playing before Your Royal Highness, I noted that You took some pleasure in the small talents Heaven has given me for music... I venture to render my very humble duty with the present Concertos, begging Your Highness not to judge their imperfection by the rigor of the fine and delicate taste which everyone knows You possess."',
    takeaways: [
      'Likely composed as a portfolio while Bach began looking beyond Köthen following Maria Barbara’s death.',
      'The score lay unplayed in the Margrave’s library and was sold at his estate auction for 24 groschen.',
    ],
  },
  {
    id: 'leipzig-contract',
    title: 'Leipzig Cantorate Undertaking (Thomaskantorat)',
    germanTitle: 'Revers bei Übernahme des Thomaskantorats',
    date: 'May 5, 1723',
    location: 'Leipzig',
    recipient: 'Leipzig Town Council',
    category: 'Official Contracts',
    context:
      'Only after Georg Philipp Telemann and Christoph Graupner turned down the Leipzig Thomaskantor post did the council hire Bach—imposing strict rules on his teaching, travel, and musical style.',
    excerpt:
      '"I shall set the boys a shining example of an honest, retiring manner of life... instruct them faithfully not only in vocal but also in instrumental music... compose music that shall not be too long, nor too operatic, but rather incite the listeners to devotion; and not leave the city without the permission of the Honorable Burgomaster."',
    takeaways: [
      'Shows the tension between Bach’s dramatic ambitions and conservative Leipzig councillors.',
      'Bach famously hated teaching elementary Latin and eventually paid a colleague to take over Latin classes.',
    ],
  },
  {
    id: 'entwurff-1730',
    title: 'Short but Most Necessary Draft for a Well-Appointed Church Music',
    germanTitle: 'Kurtzer, iedoch höchstnöthiger Entwurff einer wohlbestallten Kirchen Music',
    date: 'August 23, 1730',
    location: 'Leipzig',
    recipient: 'Leipzig Town Council',
    category: 'Official Contracts',
    context:
      'Frustrated by shrinking choral budgets and unmusical boarding pupils admitted to St. Thomas School, Bach laid out the exact ensemble sizes and voices needed to perform his cantatas.',
    excerpt:
      '"Every musical choir should contain at least 3 sopranos, 3 altos, 3 tenors, and as many basses, so that even if one happens to fall ill, at least a double-chorus motet may be sung... Yet out of 54 alumni, 17 are usable, 20 are not yet ready, and 17 are totally useless for music!"',
    takeaways: [
      'Cornerstone document for modern Historically Informed Performance (HIP) debates about one-voice-per-part vs. 12-singer choirs.',
      'Lists exact instrumental forces: 2–3 first violins, 2–3 seconds, 2–4 violas, 2 cellos, 1 violone, 2–3 oboes, 1–2 bassoons, 3 trumpets, timpani.',
    ],
  },
  {
    id: 'erdmann-letter',
    title: 'Candid Letter to Childhood Friend Georg Erdmann',
    germanTitle: 'Brief an Georg Erdmann in Danzig',
    date: 'October 28, 1730',
    location: 'Leipzig',
    recipient: 'Georg Erdmann (Imperial Russian Agent in Danzig)',
    category: 'Letters',
    context:
      'Disillusioned with Leipzig bureaucracy after seven years, Bach wrote an astonishingly personal letter to his former Lüneburg walking companion asking for job leads in Danzig.',
    excerpt:
      '"The authorities are odd and little interested in music, so that I must live amid almost continual vexation, envy, and persecution... My present post amounts to about 700 thalers, and when there are rather more funerals than usual, the fees rise accordingly; when a healthy wind blows, however, they fall... Yet I can already form a vocal and instrumental concert with my family!"',
    takeaways: [
      'Reveals Bach’s dry wit ("when a healthy wind blows" = fewer Leipzig funerals = lower income).',
      'Paints a warm picture of the Bach household making music together, with Anna Magdalena’s "very clear soprano".',
    ],
  },
  {
    id: 'ursprung-1735',
    title: 'Origin of the Musical-Bachian Family',
    germanTitle: 'Ursprung der musicalisch-Bachischen Familie',
    date: '1735',
    location: 'Leipzig',
    recipient: 'Bach Family Chronicle',
    category: 'Autobiographical',
    context:
      'At age 50, Bach compiled a genealogical chronicle of 53 musical relatives stretching back to his Hungarian-born great-great-grandfather Veit Bach.',
    excerpt:
      '"Veit Bach, a white-baker in Hungary, had to flee on account of his Lutheran religion... His greatest pleasure was a little cythringen (cittern), which he even took with him into the mill and played upon it while the mill was grinding. And this was, as it were, the beginning of music among his descendants."',
    takeaways: [
      'Primary source for nearly everything known about the early Bach musical dynasty.',
      'Shows Bach’s immense pride in his craft-guild heritage.',
    ],
  },
  {
    id: 'musical-offering-dedication',
    title: 'Dedication of The Musical Offering to King Frederick II',
    germanTitle: 'Musikalisches Opfer — Allerunterthänigste Zueignung',
    date: 'July 7, 1747',
    location: 'Leipzig → Potsdam',
    recipient: 'King Frederick II of Prussia (Frederick the Great)',
    category: 'Dedications',
    context:
      'Two months after his famous visit to Potsdam where the flute-playing Prussian monarch gave him the chromatic "Royal Theme", Bach engraved and dedicated a towering contrapuntal tribute.',
    excerpt:
      '"The noblest part of that gracious Potsdam visit was the Royal condescension to play before me a theme for a fugue on the clavier... I soon observed that for lack of necessary preparation, the execution did not succeed as fully as so excellent a theme demanded. I therefore resolved to work out this truly Royal Theme more completely and make it known to the world."',
    takeaways: [
      'Includes the famous Latin acrostic on RICERCAR: Regis Iussu Cantio Et Reliqua Canonica Arte Resoluta.',
      'Bridges Baroque polyphony with the Enlightenment court of Berlin where C.P.E. Bach served.',
    ],
  },
  {
    id: 'nekrolog-1754',
    title: 'The Obituary (Nekrolog) & 1750 Estate Inventory',
    germanTitle: 'Nekrolog auf Johann Sebastian Bach (Mizlers Musikalische Bibliothek)',
    date: '1750 / Published 1754',
    location: 'Leipzig / Berlin',
    recipient: 'Lorenz Mizler / Public Musical World',
    category: 'Autobiographical',
    context:
      'Co-written by Carl Philipp Emanuel Bach and Bach’s pupil Johann Friedrich Agricola, paired with the legal probate inventory taken shortly after Bach’s death on July 28, 1750.',
    excerpt:
      '"If ever a composer showed polyphony in its greatest strength, it was certainly our late lamented Bach. If ever a musician employed the most hidden secrets of harmony with the most skilled artistry, it was certainly our Bach... His hearing was so fine that he was able to detect the slightest error even in the largest ensembles."',
    takeaways: [
      'Estate inventory reveals Bach owned 5 harpsichords, 2 lute-harpsichords, 3 violins, 3 violas, 2 cellos, 1 viola da gamba, a spinet, and 81 theological books.',
      'Origin of the moonlight-copying story, Lübeck walk, and the eyewitness account of his final eye surgeries.',
    ],
  },
]

export const SCHOLARLY_RESOURCES: ScholarlyResource[] = [
  {
    name: 'Bach Digital',
    category: 'Definitive Manuscript & BWV Database',
    url: 'https://www.bachdigital.de/',
    description:
      'Maintained by Bach-Archiv Leipzig and Staatsbibliothek zu Berlin—high-resolution scans of original autographs, watermarks, scribe hands, and BWV3 scholarship.',
  },
  {
    name: 'IMSLP / Petrucci Music Library',
    category: 'Complete Public-Domain Scores',
    url: 'https://imslp.org/wiki/Category:Bach,_Johann_Sebastian',
    description:
      'Complete Bach-Gesellschaft Ausgabe (BGA) volumes, Urtext editions, parts, and modern typesets for nearly every BWV work.',
  },
  {
    name: 'All of Bach (Netherlands Bach Society)',
    category: 'HD Video & Essays',
    url: 'https://www.bachvereniging.nl/en/allofbach',
    description:
      'Ongoing project recording every single work by J.S. Bach on period instruments with historical essays and free 4K video.',
  },
  {
    name: 'Bach Cantatas Website (BCW)',
    category: 'Cantata Texts, Translations & Discography',
    url: 'https://www.bach-cantatas.com/',
    description:
      'Encyclopedic repository of German/English cantata librettos, liturgical calendars, performer biographies, and historical discographies.',
  },
  {
    name: 'Bach-Archiv Leipzig',
    category: 'Museum & Research Institute',
    url: 'https://www.bachmuseumleipzig.de/en',
    description:
      'Research center opposite Thomaskirche preserving Bach family artifacts, original instruments, and annual Bachfest Leipzig programs.',
  },
  {
    name: 'Mutopia Project (BachJS Archive)',
    category: 'Open-Source LilyPond & PDF Editions',
    url: 'https://www.mutopiaproject.org/cgibin/make-table.cgi?Composer=BachJS',
    description:
      'Clean computer-typeset public-domain PDFs, MIDI, and LilyPond source files across 260+ Bach compositions.',
  },
]
