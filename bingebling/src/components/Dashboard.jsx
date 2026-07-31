import { useMemo, useState } from 'react'
import EntryCard from './EntryCard'

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'movie', label: 'Movies' },
  { value: 'show', label: 'Shows & Dramas' },
  { value: 'manga', label: 'Manga' },
]

export default function Dashboard({ entries, onEdit, onDelete, onQuickIncrement }) {
  const [tab, setTab] = useState('all')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const filtered = useMemo(() => {
    return entries.filter((e) => {
      if (tab !== 'all' && e.media_type !== tab) return false
      if (statusFilter !== 'all' && e.status !== statusFilter) return false
      if (query && !e.title.toLowerCase().includes(query.toLowerCase())) return false
      return true
    })
  }, [entries, tab, statusFilter, query])

  return (
    <div>
      <div className="flex flex-col gap-3 mb-5">
        <div className="flex gap-1.5 flex-wrap">
          {TABS.map((t) => (
            <button
              key={t.value}
              onClick={() => setTab(t.value)}
              className={`rounded-full px-4 py-2.5 sm:py-1.5 text-xs font-medium transition min-h-[40px] sm:min-h-0 ${
                tab === t.value
                  ? 'bg-gradient-to-r from-gem to-amethyst text-white'
                  : 'bg-white/5 text-white/50 hover:bg-white/10'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg px-3 py-2.5 sm:py-1.5 text-sm sm:text-xs focus-ring sm:w-auto"
          >
            <option value="all">Any status</option>
            <option value="plan">Plan</option>
            <option value="in_progress">In progress</option>
            <option value="completed">Completed</option>
          </select>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search titles…"
            className="rounded-lg px-3 py-2.5 sm:py-1.5 text-sm sm:text-xs w-full sm:w-40 focus-ring"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card p-10 text-center text-white/40 text-sm">
          Nothing here yet — tap <span className="text-gem font-medium">+ Add entry</span> to start tracking.
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-3.5">
          {filtered.map((entry) => (
            <EntryCard
              key={entry.id}
              entry={entry}
              onEdit={onEdit}
              onDelete={onDelete}
              onQuickIncrement={onQuickIncrement}
            />
          ))}
        </div>
      )}
    </div>
  )
}
