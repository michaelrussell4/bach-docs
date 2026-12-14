# Johann Sebastian Bach — The Complete Compendium & Interactive Archive

[![Deploy to GitHub Pages](https://github.com/michaelrussell4/bach-docs/actions/workflows/deploy.yml/badge.svg)](https://github.com/michaelrussell4/bach-docs/actions/workflows/deploy.yml)

**Live Archive:** [https://michaelrussell4.github.io/bach-docs/](https://michaelrussell4.github.io/bach-docs/)

An interactive, mobile-and-desktop responsive musicological fan site and digital archive dedicated to **Johann Sebastian Bach (1685–1750)**—combining the complete **Bach-Werke-Verzeichnis (BWV)** catalog, top-5 performer recordings, locally hosted MP3s and public-domain sheet music PDFs, historical letters, an interactive map of Bach's Germany, a 7-generation family tree, difficulty ratings, and data visualizations.

---

## Features

- **Complete BWV Master Index (`1,593` cataloged works)**: Search, filter, and sort every Bach composition by BWV number, life period, instrumentation, musical form, key, or difficulty.
- **Top-5 Reference Performer Columns**: Genre-tailored performer columns with direct/verified YouTube performance links and in-app video playback:
  - **Keyboard**: Glenn Gould, Arthur Loesser, András Schiff, Angela Hewitt, Rosalyn Tureck
  - **Organ**: Helmut Walcha, Marie-Claire Alain, Ton Koopman, E. Power Biggs, Karl Richter
  - **Vocal / Cantatas / Passions**: Masaaki Suzuki, John Eliot Gardiner, Nikolaus Harnoncourt, Ton Koopman, Karl Richter
  - **Solo Cello**: Yo-Yo Ma, Pablo Casals, Mstislav Rostropovich, Jean-Guihen Queyras, Anner Bylsma
  - **Solo Violin**: Hilary Hahn, Nathan Milstein, Arthur Grumiaux, Rachel Podger, Itzhak Perlman
  - **Orchestral & Chamber**: Trevor Pinnock, Café Zimmermann, Freiburger Barockorchester, Netherlands Bach Society (*All of Bach*), Akademie für Alte Musik Berlin
- **Hosted Local MP3 Vault & Persistent Player**: Organized under `web/public/media/audio/BWV-XXXX/<performer>.mp3` with continuous playback, scrubbing, and queue controls.
- **Sheet Music Library**: Locally hosted public-domain PDFs (`web/public/media/scores/BWV-XXXX.pdf`) with an embedded in-app PDF viewer, plus direct **IMSLP**, **Bach Digital**, and **All of Bach** links for every BWV entry.
- **Chronological Timeline (1700–1750)**: Interactive productivity bar chart and year-by-year compositional explorer.
- **Non-BWV Taxonomies & Interactive Circle of Fifths**: Explore Bach's works by Musical Form, clickable 24-Key Circle of Fifths with Baroque *Affektenlehre*, Liturgical Calendar, Life Period, Instrumentation, and Listening Mood.
- **1–9 Difficulty Scale & Personal Rater**: Curated Henle/ABRSM-aligned difficulty grades separating Technical Execution, Polyphonic/Musical Depth, and Sight-Reading—plus a personal rating & practice-note editor saved in `localStorage` with JSON export/import.
- **Personal History, 7-Generation Dynasty & Portraits Gallery**: Eight narrative chapters (Eisenach to Leipzig), famous anecdotes, clickable family tree, and public-domain portraits, churches, and autograph manuscripts.
- **Interactive Map of Bach's Germany**: Leaflet map tracing 14 cities across Thuringia, Saxony, Hamburg, Potsdam, and Carlsbad, including the dashed 400 km winter pilgrimage from Arnstadt to Lübeck.
- **Primary Letters, Documents & B-A-C-H Synth Lab**: Annotated translations of Bach's surviving letters and contracts alongside a pure Web Audio API harpsichord synthesizer playing the **B–A–C–H** motif and comparing Well-Tempered vs. Meantone tuning.
- **Charts & Analytics ("Bach by the Numbers")**: Recharts visualizations of instrumentation, keys, periods, tonal balance, and difficulty across genres.

---

## Expanding Local Audio & Sheet Music (`bach-docs` CLI)

This repository includes a Python (`uv`) data & media pipeline (`src/bach_docs/`) powered by `yt-dlp` and `ffmpeg` so you can download additional MP3 recordings or public-domain PDFs locally into the organized media folders:

```bash
# 1. Install Python dependencies into .venv
uv sync

# 2. Download an MP3 for any BWV work + performer into web/public/media/audio/BWV-XXXX/
uv run bach-docs fetch-audio --bwv "BWV 1004" --performer "Hilary Hahn"

# 3. Download additional public-domain PDF scores from Wikimedia Commons
uv run bach-docs fetch-scores --max 60

# 4. Re-sync the complete BWV catalog & verify YouTube performer links
uv run bach-docs sync-catalog
uv run bach-docs verify-links
```

---

## Local Development (Frontend)

```bash
cd web
npm install
npm run dev
```

To build the production static site:

```bash
cd web
npm run build
```

---

## Attribution & Public-Domain Sources

- Catalog metadata compiled from Wikipedia (*List of compositions by Johann Sebastian Bach*), **Bach Digital**, and **IMSLP**.
- Historical portraits, church photographs, manuscript facsimiles, and locally hosted PDF scores are public-domain assets retrieved from **Wikimedia Commons**.
- Reference audio tracks in `web/public/media/audio/` are indexed for personal/educational listening alongside official performer YouTube links.
