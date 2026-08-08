import { useEffect, useState } from 'react'
import { supabase, supabaseConfigured } from './lib/supabase'
import Auth from './components/Auth'
import Dashboard from './components/Dashboard'
import UniverseView from './components/UniverseView'
import EntryForm from './components/EntryForm'

export default function App() {
  const [session, setSession] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [view, setView] = useState('dashboard') // 'dashboard' | 'universes'
  const [entries, setEntries] = useState([])
  const [universes, setUniverses] = useState([])
  const [formOpen, setFormOpen] = useState(false)
  const [editingEntry, setEditingEntry] = useState(null)

  // --- Setup screen if .env hasn't been filled in yet ---
  if (!supabaseConfigured) {
    return <SetupNeeded />
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session)
      setCheckingSession(false)
    })
    const { data: listener } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    if (!session) return
    loadAll()

    // Realtime: keep laptop + phone in sync live
    const channel = supabase
      .channel('bingebling-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'entries' }, () => loadAll())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'universes' }, () => loadAll())
      .subscribe()

    return () => supabase.removeChannel(channel)
  }, [session])

  async function loadAll() {
    const [{ data: entryData }, { data: universeData }] = await Promise.all([
      supabase.from('entries').select('*').order('created_at', { ascending: false }),
      supabase.from('universes').select('*').order('name'),
    ])
    setEntries(entryData ?? [])
    setUniverses(universeData ?? [])
  }

  async function handleSaveEntry(payload) {
    const userId = session.user.id
    if (payload.id) {
      const { id, ...rest } = payload
      await supabase.from('entries').update(rest).eq('id', id)
    } else {
      await supabase.from('entries').insert({ ...payload, user_id: userId })
    }
    setFormOpen(false)
    setEditingEntry(null)
    loadAll()
  }

  async function handleDeleteEntry(entry) {
    if (!confirm(`Delete "${entry.title}"? This can't be undone.`)) return
    await supabase.from('entries').delete().eq('id', entry.id)
    loadAll()
  }

  async function handleQuickIncrement(entry) {
    if (entry.media_type === 'show') {
      await supabase.from('entries').update({ episodes_watched: entry.episodes_watched + 1 }).eq('id', entry.id)
    } else if (entry.media_type === 'manga') {
      await supabase.from('entries').update({ chapters_read: entry.chapters_read + 1 }).eq('id', entry.id)
    }
    loadAll()
  }

  async function handleCreateUniverse(name) {
    const { data, error } = await supabase
      .from('universes')
      .insert({ name, user_id: session.user.id, phases: [] })
      .select()
      .single()
    if (error) return null
    setUniverses((u) => [...u, data])
    return data
  }

  async function handleUpdateUniversePhases(universeId, phases) {
    // Optimistic update so checking off an item feels instant
    setUniverses((list) => list.map((u) => (u.id === universeId ? { ...u, phases } : u)))
    await supabase.from('universes').update({ phases }).eq('id', universeId)
  }

  if (checkingSession) return null
  if (!session) return <Auth />

  return (
    <div className="min-h-screen pb-28 sm:pb-16">
      <header className="sticky top-0 z-30 backdrop-blur bg-onyx/80 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 py-3 sm:py-3.5 flex items-center justify-between">
          <h1 className="flex items-center gap-2 font-display text-lg sm:text-xl font-extrabold tracking-tight">
            <img
              src="/brand/emblem-badge.png"
              alt="BingeBling"
              className="w-8 h-8 sm:w-9 sm:h-9 shrink-0"
            />
            <span>
              <span className="text-gem">Binge</span>
              <span className="text-amethyst">Bling</span>
            </span>
          </h1>

          <div className="flex items-center gap-2">
            {/* Tab pills: tablet/desktop only. Phones use the bottom nav bar instead. */}
            <nav className="hidden sm:flex rounded-full bg-white/5 p-0.5 text-xs">
              <button
                onClick={() => setView('dashboard')}
                className={`px-3.5 py-2 rounded-full transition ${view === 'dashboard' ? 'bg-gem text-white' : 'text-white/50'}`}
              >
                Library
              </button>
              <button
                onClick={() => setView('universes')}
                className={`px-3.5 py-2 rounded-full transition ${view === 'universes' ? 'bg-amethyst text-white' : 'text-white/50'}`}
              >
                Universes
              </button>
            </nav>
            <button
              onClick={() => supabase.auth.signOut()}
              className="text-[11px] text-white/30 hover:text-white/60 transition ml-1 min-h-[44px] px-2 flex items-center"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {view === 'dashboard' ? (
          <Dashboard
            entries={entries}
            onEdit={(e) => { setEditingEntry(e); setFormOpen(true) }}
            onDelete={handleDeleteEntry}
            onQuickIncrement={handleQuickIncrement}
          />
        ) : (
          <UniverseView
            universes={universes}
            entries={entries}
            onEdit={(e) => { setEditingEntry(e); setFormOpen(true) }}
            onCreateUniverse={handleCreateUniverse}
            onUpdatePhases={handleUpdateUniversePhases}
          />
        )}
      </main>
<footer className="max-w-6xl mx-auto px-4 pb-6 text-center sm:text-left">
        <p className="text-[11px] text-white/30">
          Built &amp; designed by{' '}
          
            href="https://stately-sorbet-dce7cc.netlify.app/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-gem hover:text-amethyst transition"
          >
            Astha Jain
          </a>{' '}
          · 2026
        </p>
      </footer>
      {/* Desktop/tablet: floating add button */}
      <button
        onClick={() => { setEditingEntry(null); setFormOpen(true) }}
        className="hidden sm:block fixed bottom-6 right-6 rounded-full px-5 py-3.5 text-sm font-semibold text-white bg-gradient-to-r from-gem to-amethyst shadow-glow hover:opacity-90 transition"
      >
        + Add entry
      </button>

      {/* Phone: real bottom tab bar, not a squeezed desktop nav */}
      <nav
        className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-slate/95 backdrop-blur border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
        aria-label="Primary"
      >
        <div className="grid grid-cols-3 items-center px-2">
          <button
            onClick={() => setView('dashboard')}
            className={`flex flex-col items-center gap-0.5 py-2.5 min-h-[56px] justify-center transition ${
              view === 'dashboard' ? 'text-gem' : 'text-white/40'
            }`}
          >
            <span className="text-xl leading-none">▦</span>
            <span className="text-[11px] font-medium">Library</span>
          </button>

          <div className="flex justify-center">
            <button
              onClick={() => { setEditingEntry(null); setFormOpen(true) }}
              aria-label="Add entry"
              className="rounded-full w-14 h-14 -translate-y-3 flex items-center justify-center text-2xl font-semibold text-white bg-gradient-to-r from-gem to-amethyst shadow-glow active:scale-95 transition"
            >
              +
            </button>
          </div>

          <button
            onClick={() => setView('universes')}
            className={`flex flex-col items-center gap-0.5 py-2.5 min-h-[56px] justify-center transition ${
              view === 'universes' ? 'text-amethyst' : 'text-white/40'
            }`}
          >
            <span className="text-xl leading-none">✦</span>
            <span className="text-[11px] font-medium">Universes</span>
          </button>
        </div>
      </nav>

      {formOpen && (
        <EntryForm
          initial={editingEntry}
          existingEntries={entries}
          universes={universes}
          onSave={handleSaveEntry}
          onCancel={() => { setFormOpen(false); setEditingEntry(null) }}
          onCreateUniverse={handleCreateUniverse}
        />
      )}
    </div>
  )
}

function SetupNeeded() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="card max-w-md p-6 text-center space-y-3">
        <h1 className="font-display text-2xl font-bold">
          <span className="text-gem">Binge</span><span className="text-amethyst">Bling</span> needs its keys
        </h1>
        <p className="text-sm text-white/50">
          Create a <code className="text-gold">.env</code> file (copy <code className="text-gold">.env.example</code>)
          and add your Supabase project URL and anon key, then restart the app. See the setup guide for the
          exact steps.
        </p>
      </div>
    </div>
  )
}
