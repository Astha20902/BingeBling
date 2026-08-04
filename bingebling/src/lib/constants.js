export const MEDIA_TYPES = [
  { value: 'movie', label: 'Movie' },
  { value: 'show', label: 'Show / Drama' },
  { value: 'manga', label: 'Manga' },
]

export const CATEGORIES = {
  movie: ['Cartoon/Animated', 'South Indian', 'Bollywood', 'Hollywood', 'Custom'],
  show: ['K-Dramas', 'C-Dramas', 'BL Dramas', 'Bollywood Web Series', 'Hollywood Web Series', 'Anime'],
  manga: ['BL Manga', 'Manhwa', 'Manhua', 'Shounen'],
}

export const STATUS_LABELS = {
  movie: { plan: 'Plan to Watch', in_progress: 'Watching', completed: 'Completed' },
  show: { plan: 'Plan to Watch', in_progress: 'Watching', completed: 'Completed' },
  manga: { plan: 'Plan to Read', in_progress: 'Reading', completed: 'Completed' },
}

export const PLATFORMS = [
  'Amazon Prime',
  'Zee5',
  'Disney Hotstar',
  'SonyLIV',
  'Netflix',
  'Telegram',
  'YouTube',
  'Dailymotion',
  'MangaGo',
  'Asian TV',
  'Physical / Owned',
  'Other',
]

// Badge colors, tied to the BingeBling design system
export const MEDIA_TYPE_ACCENT = {
  movie: 'gem',
  show: 'gem',
  manga: 'gold',
}
