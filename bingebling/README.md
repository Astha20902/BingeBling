# BingeBling 💎

A personal, jewel-toned tracker for movies, shows/dramas, and manga — syncs
between your laptop and iPhone via Supabase.

## Quick start (local)

1. `npm install`
2. Copy `.env.example` to `.env` and fill in your Supabase URL + anon key
3. Run `supabase-schema.sql` in your Supabase project's SQL Editor (once)
4. `npm run dev`

## Deploying

See the full step-by-step walkthrough your guide (Claude) gave you in chat —
it covers extracting this zip, setting up Supabase, and deploying to Netlify,
including adding it to your iPhone home screen.

## Project structure

```
src/
  components/
    Auth.jsx          → sign in / sign up screen
    Dashboard.jsx      → filterable grid of all entries
    EntryCard.jsx       → one title's card (episode/chapter tracker, badges)
    EntryForm.jsx       → add/edit modal, all conditional fields
    UniverseView.jsx  → universe timeline builder
  lib/
    supabase.js        → Supabase client
    constants.js        → categories, platforms, status labels
supabase-schema.sql       → run this once in Supabase to create your tables
```
