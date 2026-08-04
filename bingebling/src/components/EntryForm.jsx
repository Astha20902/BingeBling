import { useMemo, useState } from 'react'
import { CATEGORIES, PLATFORMS, STATUS_LABELS } from '../lib/constants'

const EMPTY = {
  title: '',
  media_type: 'show',
  category: '',
  status: 'plan',
  rating: '',
  notes: '',
  platforms: [],
  episodes_watched: 0,
  episodes_total: '',
  chapters_read: 0,
  chapters_total: '',
  side_story_ongoing: false,
  side_story_progress: 0,
  side_story_total: '',
  sequel_group_id: null,
  part_label: '',
  universe_id: null,
  phase: '',
  release_order_index: '',
  chronological_order_index: '',
}

export default function EntryForm({ initial, existingEntries, universes, onSave, onCancel, onCreateUniverse }) {
  // Strip any leftover cover_image_url from old entries so it never resurfaces in state
  const seed = initial ? { ...EMPTY, ...initial } : EMPTY
  delete seed.cover_image_url

  const [form, setForm] = useState(seed)
  const [saving, setSaving] = useState(false)
  const [newUniverseName, setNewUniverseName] = useState('')
  const [showOtherPlatform, setShowOtherPlatform] = useState(false)
  const [customPlatformText, setCustomPlatformText] = useState('')

  function set(field, value) {
    setForm((f) => ({ ...f, [field]: value }))
  }

  function togglePlatform(p) {
    if (p === 'Other') {
      setShowOtherPlatform((v) => !v)
      return
    }
    setForm((f) => ({
      ...f,
      platforms: f.platforms.includes(p) ? f.platforms.filter((x) => x !== p) : [...f.platforms, p],
    }))
  }

  function addCustomPlatform() {
    const val = customPlatformText.trim()
    if (!val) return
    setForm((f) => (f.platforms.includes(val) ? f : { ...f, platforms: [...f.platforms, val] }))
    setCustomPlatformText('')
  }

  function removePlatform(p) {
    setForm((f) => ({ ...f, platforms: f.platforms.filter((x) => x !== p) }))
  }

  async function handleCreateUniverse() {
    if (!newUniverseName.trim()) return
    const created = await onCreateUniverse(newUniverseName.trim())
    if (created) {
      set('universe_id', created.id)
      setNewUniverseName('')
    }
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    const payload = {
      ...form,
      rating: form.rating === '' ? null : Number(form.rating),
      episodes_total: form.episodes_total === '' ? null : Number(form.episodes_total),
      chapters_total: form.chapters_total === '' ? null : Number(form.chapters_total),
      side_story_total: form.side_story_total === '' ? null : Number(form.side_story_total),
      release_order_index: form.release_order_index === '' ? null : Number(form.release_order_index),
      chronological_order_index:
        form.chronological_order_index === '' ? null : Number(form.chronological_order_index),
    }
    await onSave(payload)
    setSaving(false)
  }

  const statusLabels = STATUS_LABELS[form.media_type]
  const linkCandidates = existingEntries.filter((e) => e.id !== form.id)

  // Sub-headings (phases) that belong to the currently selected universe —
  // this is what makes the "assign to a sub-heading" picker dynamic per req #5.
  const selectedUniverse = universes.find((u) => u.id === form.universe_id)
  const phaseOptions = useMemo(() => selectedUniverse?.phases ?? [], [selectedUniverse])

  // "Custom" platforms are anything already selected that isn't one of the
  // fixed options — shown as removable chips so users can see what they typed.
  const customSelectedPlatforms = form.platforms.filter((p) => !PLATFORMS.includes(p))

  return (
    <div className="fixed inset-0 bg-black/70 flex items-start md:items-center justify-center z-50 p-3 overflow-y-auto">
      <form onSubmit={handleSubmit} className="card w-full max-w-lg p-5 my-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{form.id ? 'Edit entry' : 'Add a new entry'}</h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="text-white/40 hover:text-white text-2xl leading-none w-10 h-10 flex items-center justify-center -mr-2"
          >
            ×
          </button>
        </div>

        {/* Media type */}
        <div className="grid grid-cols-3 gap-2">
          {['movie', 'show', 'manga'].map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => set('media_type', t)}
              className={`rounded-lg py-3 sm:py-2 text-sm font-medium capitalize transition min-h-[44px] sm:min-h-0 ${
                form.media_type === t
                  ? 'bg-gradient-to-r from-gem to-amethyst'
                  : 'bg-white/5 text-white/60 hover:bg-white/10'
              }`}
            >
              {t === 'show' ? 'Show / Drama' : t}
            </button>
          ))}
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs uppercase tracking-wide text-white/50 mb-1.5">Title</label>
          <input
            required
            value={form.title}
            onChange={(e) => set('title', e.target.value)}
            className="w-full rounded-lg px-3 py-2 text-sm focus-ring"
            placeholder="e.g. Semantic Error"
          />
        </div>

        {/* Category & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs uppercase tracking-wide text-white/50 mb-1.5">Category</label>
            <input
              list="category-options"
              value={form.category}
              onChange={(e) => set('category', e.target.value)}
              className="w-full rounded-lg px-3 py-2 text-sm focus-ring"
              placeholder="Pick or type your own…"
            />
            <datalist id="category-options">
              {CATEGORIES[form.media_type].map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wide text-white/50 mb-1.5">Status</label>
            <select
              value={form.status}
              onChange={(e) => set('status', e.target.value)}
              className="w-full rounded-lg px-3 py-2 text-sm focus-ring"
            >
              <option value="plan">{statusLabels.plan}</option>
              <option value="in_progress">{statusLabels.in_progress}</option>
              <option value="completed">{statusLabels.completed}</option>
            </select>
          </div>
        </div>

        {/* Conditional trackers */}
        {form.media_type === 'show' && (
          <div className="rounded-lg bg-white/5 p-3">
            <label className="block text-xs uppercase tracking-wide text-white/50 mb-2">Episode tracker</label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="0"
                value={form.episodes_watched}
                onChange={(e) => set('episodes_watched', Number(e.target.value))}
                className="w-20 rounded-lg px-2 py-2 text-sm text-center focus-ring"
              />
              <span className="text-white/40">/</span>
              <input
                type="number"
                min="0"
                value={form.episodes_total}
                onChange={(e) => set('episodes_total', e.target.value)}
                className="w-20 rounded-lg px-2 py-2 text-sm text-center focus-ring"
                placeholder="total"
              />
              <button
                type="button"
                onClick={() => set('episodes_watched', form.episodes_watched + 1)}
                className="ml-auto rounded-lg px-4 py-2.5 text-xs font-semibold bg-gem/20 text-gem active:scale-95 hover:bg-gem/30 transition min-h-[40px]"
              >
                +1 episode
              </button>
            </div>
          </div>
        )}

        {form.media_type === 'manga' && (
          <div className="rounded-lg bg-white/5 p-3 space-y-3">
            <div>
              <label className="block text-xs uppercase tracking-wide text-white/50 mb-2">Chapter tracker</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min="0"
                  value={form.chapters_read}
                  onChange={(e) => set('chapters_read', Number(e.target.value))}
                  className="w-20 rounded-lg px-2 py-2 text-sm text-center focus-ring"
                />
                <span className="text-white/40">/</span>
                <input
                  type="number"
                  min="0"
                  value={form.chapters_total}
                  onChange={(e) => set('chapters_total', e.target.value)}
                  className="w-20 rounded-lg px-2 py-2 text-sm text-center focus-ring"
                  placeholder="total"
                />
                <button
                  type="button"
                  onClick={() => set('chapters_read', form.chapters_read + 1)}
                  className="ml-auto rounded-lg px-4 py-2.5 text-xs font-semibold bg-gold/20 text-gold active:scale-95 hover:bg-gold/30 transition min-h-[40px]"
                >
                  +1 chapter
                </button>
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={form.side_story_ongoing}
                onChange={(e) => set('side_story_ongoing', e.target.checked)}
                className="accent-gold w-4 h-4"
              />
              Main story ended • Side stories ongoing
            </label>

            {form.side_story_ongoing && (
              <div className="flex items-center gap-2 pl-6">
                <span className="text-xs text-white/50">Side chapters:</span>
                <input
                  type="number"
                  min="0"
                  value={form.side_story_progress}
                  onChange={(e) => set('side_story_progress', Number(e.target.value))}
                  className="w-16 rounded-lg px-2 py-1.5 text-sm text-center focus-ring"
                />
                <span className="text-white/40">/</span>
                <input
                  type="number"
                  min="0"
                  value={form.side_story_total}
                  onChange={(e) => set('side_story_total', e.target.value)}
                  className="w-16 rounded-lg px-2 py-1.5 text-sm text-center focus-ring"
                  placeholder="?"
                />
              </div>
            )}
          </div>
        )}

        {/* Rating & notes */}
        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-xs uppercase tracking-wide text-white/50 mb-1.5">Rating /10</label>
            <input
              type="number"
              min="0"
              max="10"
              step="0.5"
              value={form.rating}
              onChange={(e) => set('rating', e.target.value)}
              className="w-full rounded-lg px-3 py-2 text-sm focus-ring"
            />
          </div>
          <div className="col-span-2">
            <label className="block text-xs uppercase tracking-wide text-white/50 mb-1.5">Notes</label>
            <input
              value={form.notes}
              onChange={(e) => set('notes', e.target.value)}
              className="w-full rounded-lg px-3 py-2 text-sm focus-ring"
              placeholder="Personal thoughts…"
            />
          </div>
        </div>

        {/* Platforms */}
        <div>
          <label className="block text-xs uppercase tracking-wide text-white/50 mb-2">Platforms</label>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <button
                type="button"
                key={p}
                onClick={() => togglePlatform(p)}
                className={`rounded-full px-3.5 py-2 text-xs transition min-h-[36px] ${
                  (p === 'Other' ? showOtherPlatform : form.platforms.includes(p))
                    ? 'bg-jade/25 text-jade border border-jade/40'
                    : 'bg-white/5 text-white/50 border border-transparent hover:bg-white/10'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {showOtherPlatform && (
            <div className="flex gap-2 mt-2">
              <input
                value={customPlatformText}
                onChange={(e) => setCustomPlatformText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    addCustomPlatform()
                  }
                }}
                placeholder="Type a platform name…"
                className="flex-1 rounded-lg px-3 py-2 text-sm focus-ring"
              />
              <button
                type="button"
                onClick={addCustomPlatform}
                className="rounded-lg px-4 py-2.5 text-xs font-semibold bg-jade/20 text-jade active:scale-95 hover:bg-jade/30 transition min-h-[40px]"
              >
                Add
              </button>
            </div>
          )}

          {customSelectedPlatforms.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {customSelectedPlatforms.map((p) => (
                <span
                  key={p}
                  className="flex items-center gap-1.5 rounded-full pl-3.5 pr-2 py-2 text-xs bg-jade/25 text-jade border border-jade/40"
                >
                  {p}
                  <button
                    type="button"
                    onClick={() => removePlatform(p)}
                    aria-label={`Remove ${p}`}
                    className="w-4 h-4 flex items-center justify-center"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Sequel / multi-part linker */}
        <div className="rounded-lg bg-white/5 p-3 space-y-2">
          <label className="block text-xs uppercase tracking-wide text-white/50">Part of a series?</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <select
              value={form.sequel_group_id ?? ''}
              onChange={(e) => set('sequel_group_id', e.target.value || null)}
              className="rounded-lg px-3 py-2 text-sm focus-ring"
            >
              <option value="">Not linked</option>
              {linkCandidates.map((e) => (
                <option key={e.id} value={e.sequel_group_id || e.id}>
                  Link with: {e.title}
                </option>
              ))}
            </select>
            <input
              value={form.part_label}
              onChange={(e) => set('part_label', e.target.value)}
              placeholder="e.g. Season 2, Prequel"
              className="rounded-lg px-3 py-2 text-sm focus-ring"
            />
          </div>
        </div>

        {/* Universe assignment */}
        <div className="rounded-lg bg-white/5 p-3 space-y-2">
          <label className="block text-xs uppercase tracking-wide text-white/50">Universe / franchise</label>
          <select
            value={form.universe_id ?? ''}
            onChange={(e) => {
              set('universe_id', e.target.value || null)
              set('phase', '') // reset sub-heading when switching universes
            }}
            className="w-full rounded-lg px-3 py-2 text-sm focus-ring"
          >
            <option value="">None</option>
            {universes.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
          <div className="flex gap-2">
            <input
              value={newUniverseName}
              onChange={(e) => setNewUniverseName(e.target.value)}
              placeholder="Create new universe…"
              className="flex-1 rounded-lg px-3 py-2 text-sm focus-ring"
            />
            <button
              type="button"
              onClick={handleCreateUniverse}
              className="rounded-lg px-4 py-2.5 text-xs font-semibold bg-amethyst/20 text-amethyst active:scale-95 hover:bg-amethyst/30 transition min-h-[40px]"
            >
              Create
            </button>
          </div>

          {form.universe_id && (
            <>
              <div>
                <label className="block text-[11px] uppercase tracking-wide text-white/40 mb-1 pt-1">
                  Sub-heading (Phase/Era)
                </label>
                {phaseOptions.length > 0 ? (
                  <select
                    value={form.phase}
                    onChange={(e) => set('phase', e.target.value)}
                    className="w-full rounded-lg px-3 py-2 text-sm focus-ring"
                  >
                    <option value="">Unsorted</option>
                    {phaseOptions.map((ph) => (
                      <option key={ph.id} value={ph.title}>{ph.title}</option>
                    ))}
                  </select>
                ) : (
                  <input
                    value={form.phase}
                    onChange={(e) => set('phase', e.target.value)}
                    placeholder="e.g. Phase 1 — this universe has no sub-headings yet"
                    className="w-full rounded-lg px-3 py-2 text-sm focus-ring"
                  />
                )}
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <input
                  type="number"
                  value={form.release_order_index}
                  onChange={(e) => set('release_order_index', e.target.value)}
                  placeholder="Release #"
                  className="rounded-lg px-2 py-1.5 text-xs focus-ring"
                />
                <input
                  type="number"
                  value={form.chronological_order_index}
                  onChange={(e) => set('chronological_order_index', e.target.value)}
                  placeholder="Chrono #"
                  className="rounded-lg px-2 py-1.5 text-xs focus-ring"
                />
              </div>
            </>
          )}
        </div>

        <div className="flex gap-3 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 rounded-lg py-3 sm:py-2.5 text-sm font-medium bg-white/5 hover:bg-white/10 transition min-h-[44px]"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="flex-1 rounded-lg py-3 sm:py-2.5 text-sm font-semibold bg-gradient-to-r from-gem to-amethyst hover:opacity-90 transition disabled:opacity-50 min-h-[44px]"
          >
            {saving ? 'Saving…' : 'Save entry'}
          </button>
        </div>
      </form>
    </div>
  )
}
