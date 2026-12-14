export type PageId =
  | 'overview'
  | 'catalog'
  | 'timeline'
  | 'taxonomies'
  | 'difficulty'
  | 'biography'
  | 'map'
  | 'archive'
  | 'analytics'

export interface PerformerLink {
  name: string
  short: string
  slug: string
  youtubeUrl: string
  videoId: string | null
  videoTitle: string | null
  duration: string | null
  verified: boolean
}

export interface DifficultyRating {
  technical: number
  musical: number
  sightReading: number
  overall: number
  source: string
}

export interface UserRating {
  technical: number
  musical: number
  sightReading: number
  note?: string
  updatedAt: string
}

export interface LocalAudioTrack {
  performer: string
  slug: string
  path: string
  sizeBytes?: number
  title: string
  duration?: string | null
}

export interface BwvWork {
  id: string
  bwv: string
  bwvSort: number
  chapter: string
  title: string
  dateRaw: string
  yearStart: number | null
  yearEnd: number | null
  yearMid: number | null
  period: string
  city: string
  key: string
  mode: string
  scoring: string
  nbaRef: string
  notes: string
  instrumentGroup: string
  musicalForm: string
  liturgicalSeason: string
  mood: string
  difficulty: DifficultyRating
  performerGroup: 'keyboard' | 'organ' | 'vocal' | 'cello' | 'violin' | 'orchestral'
  performers: PerformerLink[]
  imslpUrl: string
  bachDigitalUrl: string | null
  wikiUrl: string | null
  allOfBachUrl: string
  localScorePath: string | null
  localScoreSource: string | null
  localAudio: LocalAudioTrack[]
}

export interface CatalogMeta {
  totalWorks: number
  verifiedPerformerLinks: number
  localScoresCount: number
  localAudioTracksCount: number
  worksWithLocalAudio: number
  performerRosters: Record<string, { name: string; short: string; slug: string }[]>
  byPeriod: Record<string, number>
  byInstrumentGroup: Record<string, number>
  byMusicalForm: Record<string, number>
  topKeys: Record<string, number>
  timelineByYear: { year: number; count: number; period: string; city: string }[]
}

export interface GalleryItem {
  id: string
  filename: string
  src: string
  title: string
  year: string
  category: 'Portraits' | 'Locations' | 'Manuscripts' | 'Family' | 'Artifacts' | string
  location: string
  caption: string
  commonsPage?: string
}

export interface ActiveTrack {
  work: BwvWork
  track: LocalAudioTrack
}

export interface ActiveYouTube {
  bwv: string
  title: string
  performer: string
  videoId: string
  youtubeUrl: string
}
