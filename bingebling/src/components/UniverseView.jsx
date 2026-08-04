import { useMemo, useState } from 'react'
import UniverseChecklist from './UniverseChecklist'

export default function UniverseView({ universes, entries, onEdit, onCreateUniverse, onUpdatePhases }) {
  const [activeUniverse, setActiveUniverse] = useState(universes[0]?.id ?? null)
  const [orderMode, setOrderMode] = useState('release') // 'release' | 'chronological'
  const [creating, setCreating] = useState(false)
  const [newName, setNewName] = useState('')

  const current = universes.find((u) => u.id === activeUniverse)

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

  async function handleCreate() {
    const name = newName.trim()
    if (!name) return
    const created = await onCreateUniverse(name)
    if (created) {
      setActiveUniverse(created.id)
      setNewName('')
      setCreating(false)
    }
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
          <button
            onClick={() => setCreating((v) => !v)}
            className="rounded-full px-4 py-2.5 sm:py-1.5 text-xs font-medium min-h-[40px] sm:min-h-0 bg-white/5 text-white/50 hover:bg-white/10 transition"
          >
            + New universe
          </button>
        </div>

        {universes.length > 0 && (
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
        )}
      </div>

      {creating && (
        <div className="card p-4 mb-5 flex gap-2">
          <input
            autoFocus
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleCreate()}
            placeholder="Universe title, e.g. Marvel Cinematic Universe…"
            className="flex-1 rounded-lg px-3 py-2.5 text-sm focus-ring"
          />
          <button
            onClick={handleCreate}
            className="rounded-lg px-4 py-2.5 text-xs font-semibold bg-gradient-to-r from-gem to-amethyst min-h-[44px]"
          >
            Create
          </button>
        </div>
      )}

      {universes.length === 0 && !creating ? (
        <div className="card p-10 text-center text-white/40 text-sm">
          No universes yet. Tap <span className="text-gem font-medium">+ New universe</span> to start one — e.g.
          Marvel Cinematic Universe, The Conjuring Universe.
        </div>
      ) : current ? (
        <div className="space-y-6">
          {/* Nested checklist hierarchy: universe title (tabs above) → sub-headings → checkable items */}
          <UniverseChecklist universe={current} onUpdatePhases={onUpdatePhases} />

          {/* Actual tracked entries assigned to this universe, grouped the same way */}
          {universeEntries.length === 0 ? (
            <div className="card p-6 text-center text-white/40 text-sm">
              No tracked entries assigned to this universe yet. Assign one from the entry editor's
              "Universe / franchise" section.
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
                    {items.map((e) => (
                      <button
                        key={e.id}
                        onClick={() => onEdit(e)}
                        className="w-full text-left card p-3.5 min-h-[56px] flex items-center gap-3 hover:border-amethyst/40 active:scale-[0.99] transition relative"
                      >
                        <span className="absolute -left-[21px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-amethyst" />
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
      ) : null}
    </div>
  )
}
