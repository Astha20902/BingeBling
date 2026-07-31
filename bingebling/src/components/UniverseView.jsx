import { useMemo, useState } from 'react'

export default function UniverseView({ universes, entries, onEdit }) {
  const [activeUniverse, setActiveUniverse] = useState(universes[0]?.id ?? null)
  const [orderMode, setOrderMode] = useState('release') // 'release' | 'chronological'

  const universeEntries = useMemo(() => {
    return entries.filter((e) => e.universe_id === activeUniverse)
  }, [entries, activeUniverse])

  const grouped = useMemo(() => {
    const key = orderMode === 'release' ? 'release_order_index' : 'chronological_order_index'
    const sorted = [...universeEntries].sort((a, b) => {
      const av = a[key] ?? 9999
      const bv = b[key] ?? 9999
      return av - bv
    })
    const groups = new Map()
    for (const e of sorted) {
      const phase = e.phase || 'Unsorted'
      if (!groups.has(phase)) groups.set(phase, [])
      groups.get(phase).push(e)
    }
    return groups
  }, [universeEntries, orderMode])

  if (universes.length === 0) {
    return (
      <div className="card p-10 text-center text-white/40 text-sm">
        No universes yet. Open an entry's editor and use "Create new universe" to start one — e.g. Marvel
        Cinematic Universe, The Conjuring Universe.
      </div>
    )
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between mb-5">
        <div className="flex gap-1.5 flex-wrap">
          {universes.map((u) => (
            <button
              key={u.id}
              onClick={() => setActiveUniverse(u.id)}
              className={`rounded-full px-4 py-2.5 sm:py-1.5 text-xs font-medium transition min-h-[40px] sm:min-h-0 ${
                activeUniverse === u.id
                  ? 'bg-gradient-to-r from-amethyst to-gem text-white'
                  : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}
            >
              {u.name}
            </button>
          ))}
        </div>

        <div className="flex rounded-full bg-white/5 p-0.5 text-xs">
          <button
            onClick={() => setOrderMode('release')}
            className={`px-3.5 py-2.5 sm:py-1.5 rounded-full transition min-h-[40px] sm:min-h-0 ${orderMode === 'release' ? 'bg-amethyst text-white' : 'text-white/50'}`}
          >
            Release order
          </button>
          <button
            onClick={() => setOrderMode('chronological')}
            className={`px-3.5 py-2.5 sm:py-1.5 rounded-full transition min-h-[40px] sm:min-h-0 ${orderMode === 'chronological' ? 'bg-amethyst text-white' : 'text-white/50'}`}
          >
            Chronological
          </button>
        </div>
      </div>

      {universeEntries.length === 0 ? (
        <div className="card p-10 text-center text-white/40 text-sm">
          Nothing assigned to this universe yet.
        </div>
      ) : (
        <div className="space-y-6">
          {[...grouped.entries()].map(([phase, items]) => (
            <div key={phase}>
              <h3 className="font-display text-sm font-semibold text-amethyst mb-2.5 flex items-center gap-2">
                <span className="h-px flex-1 bg-amethyst/20" />
                {phase}
                <span className="h-px flex-1 bg-amethyst/20" />
              </h3>
              <div className="relative pl-4 border-l border-white/10 space-y-3">
                {items.map((e, i) => (
                  <button
                    key={e.id}
                    onClick={() => onEdit(e)}
                    className="w-full text-left card p-3.5 min-h-[56px] flex items-center gap-3 hover:border-amethyst/40 active:scale-[0.99] transition relative"
                  >
                    <span className="absolute -left-[21px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-amethyst" />
                    {e.cover_image_url && (
                      <img src={e.cover_image_url} alt="" className="w-10 h-14 object-cover rounded-md" />
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{e.title}</p>
                      <p className="text-[11px] text-white/40">
                        {e.part_label || e.category || '—'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
