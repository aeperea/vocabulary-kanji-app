# Genki Kanji & Vocabulary Study App (3rd Edition)

A minimalist, mobile-first responsive web application for studying Japanese Kanji and Vocabulary based on the **Genki (3rd Edition, Volumes I & II)** textbook series.

## Features

- **Offline-Ready Architecture:** Instant loading with zero backend dependencies. Built using React, TypeScript, Vite, and TanStack Router.
- **Main Menu (Chapters 1–23):**
  - Grouped by Genki Volume I (Chapters 1–12) and Volume II (Chapters 13–23).
  - Clear section indicators (Chapters 1–2 are Vocabulary only; Kanji begins at Chapter 3).
  - Chapters 1–5 are fully populated with accurate Genki 3rd edition vocabulary and kanji; Chapters 6–23 placeholders are structured for continuous expansion.
- **Kanji Section:**
  - **Grid View:** Compact, informative kanji cards with stroke counts, radicals, and readings.
  - **Flashcard / Detail View:** Large kanji glyph with On'yomi and Kun'yomi readings, meanings, and **Tap-to-Reveal** example compounds with furigana/readings and English translations.
  - **Sequence Study Mode:** Step through all kanji one-by-one with Previous/Next controls, mobile swipe gestures, and desktop keyboard arrow support.
- **Vocabulary Section:**
  - **Audio-Paced List View:** High-density, easily scannable list optimized for following along with official textbook audio CDs and mp3s.
  - **Focused Word Card:** Shows written form, pure kana reading (hiragana/katakana without kanji), and English meaning.
  - **Fast Navigation:** Use `↑` and `↓` arrow keys or `j` / `k` to advance along with audio playback without losing your place.
- **Design & Typography:**
  - Focus-optimized warm paper palette (`#FAF9F6`), high-contrast dark charcoal text (`#1F2933`), and muted indigo accent (`#3B5B92`).
  - Font support for **Noto Sans JP** and **BIZ UDPGothic**.
  - Reusable `<JapaneseText />` component that automatically detects Kanji characters (`\u4E00-\u9FAF`) inside mixed words (e.g. **食**べる) and renders the Kanji bold and scaled up relative to surrounding kana.

## Keyboard Controls

### Kanji Sequence Study & Detail
- `←` / `→` : Previous / Next Kanji
- `Space` / `Enter` / `↓` : Tap to Reveal / Hide Example Compounds
- `Esc` : Exit to Grid View

### Vocabulary Audio Tracker
- `↓` or `j` : Next word (auto-scrolls into view)
- `↑` or `k` : Previous word (auto-scrolls into view)

## Development & Local Server

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```
