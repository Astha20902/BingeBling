import { useState } from 'react'

function uid() {
  return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`
}

// Pure helpers so all the array-of-phases-with-array-of-items editing logic
// lives in one place and stays easy to follow.
function addPhase(phases, title) {
  return [...phases, { id: uid(), title, items: [] }]
}
function removePhase(phases, phaseId) {
  return phases.filter((p) => p.id !== phaseId)
}
function addItem(phases, phaseId, text) {
  return phases.map((p) =>
    p.id === phaseId ? { ...p, items: [...p.items, { id: uid(), text, checked: false }] } : p
  )
}
function toggleItem(phases, phaseId, itemId) {
  return phases.map((p) =>
    p.id !== phaseId
      ? p
      : { ...p, items: p.items.map((i) => (i.id === itemId ? { ...i, checked: !i.checked } : i)) }
  )
}
function removeItem(phases, phaseId, itemId) {
  return phases.map((p) =>
    p.id !== phaseId ? p : { ...p, items: p.items.filter((i) => i.id !== itemId) }
  )
}

export default function UniverseChecklist({ universe, onUpdatePhases }) {
  const [newPhaseTitle, setNewPhaseTitle] = useState('')
  const [newItemText, setNewItemText] = useState({}) // { [phaseId]: text }
  const phases = universe.phases ?? []

  function commit(nextPhases) {
    onUpdatePhases(universe.id, nextPhases)
  }

  function handleAddPhase() {
    const title = newPhaseTitle.trim()
    if (!title) return
    commit(addPhase(phases, title))
    setNewPhaseTitle('')
  }

  function handleAddItem(phaseId) {
    const text = (newItemText[phaseId] || '').trim()
    if (!text) return
    commit(addItem(phases, phaseId, text))
    setNewItemText((s) => ({ ...s, [phaseId]: '' }))
  }

  const totalItems = phases.reduce((n, p) => n + p.items.length, 0)
  const checkedItems = phases.reduce((n, p) => n + p.items.filter((i) => i.checked).length, 0)

  return (
    <div className="card p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-white/80">
          Checklist & sub-headings
        </h3>
        {totalItems > 0 && (
          <span className="text-[11px] text-white/40">{checkedItems}/{totalItems} watched</span>
        )}
      </div>

      {phases.length === 0 && (
        <p className="text-xs text-white/40">
          No sub-headings yet. Add one below — e.g. "Phase 1" — then list the titles that belong in it.
        </p>
      )}

      <div className="space-y-4">
        {phases.map((phase) => (
          <div key={phase.id} className="rounded-lg bg-white/5 p-3">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-semibold text-amethyst uppercase tracking-wide">{phase.title}</h4>
              <button
                type="button"
                onClick={() => commit(removePhase(phases, phase.id))}
                className="text-white/30 hover:text-gem text-xs w-8 h-8 flex items-center justify-center"
                aria-label={`Remove ${phase.title}`}
              >
                ✕
              </button>
            </div>

            {phase.items.length > 0 && (
              <ul className="space-y-1.5 mb-2">
                {phase.items.map((item) => (
                  <li key={item.id} className="flex items-center gap-2 group">
                    <button
                      type="button"
                      onClick={() => commit(toggleItem(phases, phase.id, item.id))}
                      className={`w-6 h-6 shrink-0 rounded-md border flex items-center justify-center text-xs transition ${
                        item.checked
                          ? 'bg-jade/30 border-jade/50 text-jade'
                          : 'border-white/20 text-transparent hover:border-white/40'
                      }`}
                      aria-label={item.checked ? 'Mark as not watched' : 'Mark as watched'}
                    >
                      ✓
                    </button>
                    <span
                      className={`text-sm flex-1 ${item.checked ? 'text-white/35 line-through' : 'text-white/85'}`}
                    >
                      {item.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => commit(removeItem(phases, phase.id, item.id))}
                      className="text-white/20 hover:text-gem text-xs w-7 h-7 flex items-center justify-center opacity-0 group-hover:opacity-100 transition"
                      aria-label={`Remove ${item.text}`}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex gap-2">
              <input
                value={newItemText[phase.id] || ''}
                onChange={(e) => setNewItemText((s) => ({ ...s, [phase.id]: e.target.value }))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    handleAddItem(phase.id)
                  }
                }}
                placeholder="Add a title to this sub-heading…"
                className="flex-1 rounded-lg px-3 py-2 text-sm focus-ring"
              />
              <button
                type="button"
                onClick={() => handleAddItem(phase.id)}
                className="rounded-lg px-3.5 py-2 text-xs font-semibold bg-amethyst/20 text-amethyst active:scale-95 hover:bg-amethyst/30 transition min-h-[40px]"
              >
                Add
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="flex gap-2 pt-1 border-t border-white/10">
        <input
          value={newPhaseTitle}
          onChange={(e) => setNewPhaseTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              handleAddPhase()
            }
          }}
          placeholder="New sub-heading, e.g. Phase 1…"
          className="flex-1 rounded-lg px-3 py-2 text-sm focus-ring mt-3"
        />
        <button
          type="button"
          onClick={handleAddPhase}
          className="rounded-lg px-4 py-2.5 text-xs font-semibold bg-gem/20 text-gem active:scale-95 hover:bg-gem/30 transition min-h-[40px] mt-3"
        >
          + Sub-heading
        </button>
      </div>
    </div>
  )
}
