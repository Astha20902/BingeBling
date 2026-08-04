import { STATUS_LABELS } from '../lib/constants'

const STATUS_DOT = {
  plan: 'bg-white/30',
  in_progress: 'bg-jade',
  completed: 'bg-amethyst',
}

const TYPE_ICON = { movie: '🎬', show: '📺', manga: '📖' }
const TYPE_GRADIENT = {
  movie: 'from-gem/25 to-onyx',
  show: 'from-gem/25 to-amethyst/20',
  manga: 'from-gold/25 to-onyx',
}

export default function EntryCard({ entry, onEdit, onDelete, onQuickIncrement }) {
  const labels = STATUS_LABELS[entry.media_type]
  const isManga = entry.media_type === 'manga'
  const isShow = entry.media_type === 'show'

  const progress = isShow
    ? { current: entry.episodes_watched, total: entry.episodes_total, unit: 'ep' }
    : isManga
    ? { current: entry.chapters_read, total: entry.chapters_total, unit: 'ch' }
    : null

  const pct =
    progress && progress.total ? Math.min(100, Math.round((progress.current / progress.total) * 100)) : null

  return (
    <div className="card overflow-hidden relative flex flex-col hover:shadow-glow transition-shadow">
      {/* No poster/cover image in BingeBling — a colored icon header stands in for one */}
      <div className={`relative h-20 bg-gradient-to-br ${TYPE_GRADIENT[entry.media_type]} flex items-center justify-center`}>
        <span className="text-3xl opacity-80">{TYPE_ICON[entry.media_type]}</span>

        {isManga && (
          <span className="absolute top-2 left-2 rounded-full bg-gold/90 text-onyx text-[10px] font-bold px-2 py-0.5">
            MANGA
          </span>
        )}
        {entry.universe_id && (
          <span
            className="absolute top-2 left-2 rounded-full bg-amethyst/90 text-white text-[10px] font-bold px-2 py-0.5"
            style={isManga ? { top: '1.75rem' } : undefined}
          >
            ✦ Universe
          </span>
        )}

        {/* Always-visible controls — hover overlays don't work reliably with touch */}
        <div className="absolute top-1.5 right-1.5 flex gap-1.5">
          <button
            onClick={(e) => { e.stopPropagation(); onEdit(entry) }}
            aria-label="Edit"
            className="w-9 h-9 rounded-full bg-black/45 backdrop-blur flex items-center justify-center text-white/90 active:scale-95 transition"
          >
            ✎
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(entry) }}
            aria-label="Delete"
            className="w-9 h-9 rounded-full bg-black/45 backdrop-blur flex items-center justify-center text-gem active:scale-95 transition"
          >
            ✕
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 py-1.5 flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT[entry.status]}`} />
          <span className="text-[11px] text-white/80">{labels[entry.status]}</span>
        </div>
      </div>

      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <h3 className="font-display font-semibold text-sm leading-snug line-clamp-2">{entry.title}</h3>
        {entry.category && <p className="text-[11px] text-white/40">{entry.category}</p>}

        {entry.part_label && (
          <p className="text-[11px] text-amethyst/80 italic">{entry.part_label}</p>
        )}

        {progress && (
          <div className="mt-1">
            <div className="flex items-center justify-between text-[11px] text-white/50 mb-1">
              <span>{progress.current}{progress.total ? ` / ${progress.total}` : ''} {progress.unit}</span>
              <button
                onClick={(e) => { e.stopPropagation(); onQuickIncrement(entry) }}
                className={`rounded-full px-3 py-1.5 min-h-[32px] text-[11px] font-semibold ${
                  isManga ? 'bg-gold/20 text-gold' : 'bg-gem/20 text-gem'
                } active:scale-95 transition`}
              >
                +1
              </button>
            </div>
            {pct !== null && (
              <div className="h-1 rounded-full bg-white/10 overflow-hidden">
                <div
                  className={`h-full ${isManga ? 'bg-gold' : 'bg-gem'}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            )}
          </div>
        )}

        {isManga && entry.side_story_ongoing && (
          <p className="text-[10px] text-gold/80">
            Main ended • Side stories {entry.side_story_progress}
            {entry.side_story_total ? `/${entry.side_story_total}` : ''}
          </p>
        )}

        {entry.rating != null && (
          <p className="text-[11px] text-white/60">★ {entry.rating}/10</p>
        )}

        {entry.platforms?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-auto pt-1">
            {entry.platforms.slice(0, 3).map((p) => (
              <span key={p} className="rounded-full bg-jade/15 text-jade text-[10px] px-2 py-0.5">
                {p}
              </span>
            ))}
            {entry.platforms.length > 3 && (
              <span className="text-[10px] text-white/30">+{entry.platforms.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
