import React, { useState, useMemo } from 'react'
import { Play, Search, X, Sparkles, Filter } from 'lucide-react'
import { KanjiItem } from '../../types'
import { getAllKanji } from '../../data/kanji'
import { CHAPTERS } from '../../data/chapters'
import { KanjiCard } from './KanjiCard'
import { KanjiDetailModal } from './KanjiDetailModal'
import { KanjiSequenceStudy } from './KanjiSequenceStudy'
import { fuzzySearchList } from '../../utils/fuzzySearch'
import { useDebounce } from '../../hooks/useDebounce'

export const AllKanjiView: React.FC = () => {
  const allKanji = useMemo(() => getAllKanji(), [])
  const [studyMode, setStudyMode] = useState<'grid' | 'sequence'>('grid')
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedVolume, setSelectedVolume] = useState<'all' | 1 | 2>('all')
  const [selectedChapter, setSelectedChapter] = useState<'all' | number>('all')

  const debouncedSearchQuery = useDebounce(searchQuery, 200)

  // Chapters that have kanji (Chapters 3 to 23)
  const kanjiChapters = useMemo(() => {
    return CHAPTERS.filter((c) => c.hasKanji)
  }, [])

  // Filter by volume & chapter
  const baseFilteredKanji = useMemo(() => {
    return allKanji.filter((k) => {
      if (selectedChapter !== 'all') {
        return k.chapter === selectedChapter
      }
      if (selectedVolume !== 'all') {
        const chapterObj = CHAPTERS.find((c) => c.number === k.chapter)
        return chapterObj?.volume === selectedVolume
      }
      return true
    })
  }, [allKanji, selectedVolume, selectedChapter])

  // Fuzzy filter by query
  const filteredKanjiList = useMemo(() => {
    if (!debouncedSearchQuery.trim()) return baseFilteredKanji

    return fuzzySearchList(baseFilteredKanji, debouncedSearchQuery, [
      (k) => k.character,
      (k) => k.meanings.join(' '),
      (k) => k.onyomi.join(' '),
      (k) => k.kunyomi.join(' '),
      (k) => k.examples?.map((e) => `${e.word} ${e.reading} ${e.meaning}`).join(' '),
    ])
  }, [baseFilteredKanji, debouncedSearchQuery])

  // Sequence Study Mode
  if (studyMode === 'sequence') {
    return (
      <KanjiSequenceStudy
        kanjiList={filteredKanjiList}
        onExit={() => setStudyMode('grid')}
      />
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 pb-20 pt-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-5 border-b border-paper-border">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-surface border border-accent/20 text-[11px] font-semibold text-accent mb-2">
            <Sparkles className="w-3 h-3" />
            <span>Complete Collection &bull; 317 Characters</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
            All Genki Kanji
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-light mt-1">
            Browse, search, and practice all kanji characters across Genki I &amp; II (Chapters 3–23).
          </p>
        </div>

        {/* Study in Sequence Button */}
        <button
          onClick={() => setStudyMode('sequence')}
          disabled={filteredKanjiList.length === 0}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white hover:bg-accent-hover font-semibold text-xs shadow-soft hover:shadow-soft-md transition-all self-start sm:self-center disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Study in Sequence ({filteredKanjiList.length})</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="space-y-3 mb-6">
        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Volume Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-paper-card border border-paper-border rounded-xl shadow-soft text-xs">
            <button
              onClick={() => {
                setSelectedVolume('all')
                setSelectedChapter('all')
              }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedVolume === 'all' && selectedChapter === 'all'
                  ? 'bg-accent text-white font-semibold'
                  : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
              }`}
            >
              All (317)
            </button>
            <button
              onClick={() => {
                setSelectedVolume(1)
                setSelectedChapter('all')
              }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedVolume === 1 && selectedChapter === 'all'
                  ? 'bg-accent text-white font-semibold'
                  : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
              }`}
            >
              Genki I (145)
            </button>
            <button
              onClick={() => {
                setSelectedVolume(2)
                setSelectedChapter('all')
              }}
              className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                selectedVolume === 2 && selectedChapter === 'all'
                  ? 'bg-accent text-white font-semibold'
                  : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
              }`}
            >
              Genki II (172)
            </button>
          </div>

          {/* Chapter Selector Dropdown */}
          <div className="flex items-center gap-2">
            <Filter className="w-3.5 h-3.5 text-charcoal-muted" />
            <select
              value={selectedChapter}
              onChange={(e) => {
                const val = e.target.value
                setSelectedChapter(val === 'all' ? 'all' : parseInt(val, 10))
              }}
              className="text-xs py-1.5 px-3 bg-paper-card border border-paper-border rounded-xl text-charcoal focus:outline-none focus:ring-2 focus:ring-accent/40 shadow-soft"
            >
              <option value="all">All Chapters (3–23)</option>
              {kanjiChapters.map((c) => (
                <option key={c.number} value={c.number}>
                  Chapter {c.number}: {c.titleEn} ({c.kanjiCount} kanji)
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Fuzzy Search Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search all kanji by character, meaning, readings, or example words..."
              className="w-full pl-9 pr-9 py-2.5 rounded-xl text-xs sm:text-sm bg-paper-card border border-paper-border text-charcoal placeholder:text-charcoal-muted focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent transition-all shadow-soft"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal p-0.5 transition-colors"
                title="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Result Count Indicator */}
          <div className="text-xs text-charcoal-light flex items-center gap-1.5 self-start sm:self-center px-1">
            <span>Showing:</span>
            <span className="font-bold text-accent">{filteredKanjiList.length}</span>
            <span>of {allKanji.length}</span>
          </div>
        </div>
      </div>

      {/* Grid of Kanji Cards or Empty State */}
      {filteredKanjiList.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {filteredKanjiList.map((kanji) => (
            <KanjiCard
              key={kanji.id}
              kanji={kanji}
              showChapter={true}
              onClick={() => setSelectedKanji(kanji)}
            />
          ))}
        </div>
      ) : (
        <div className="py-12 px-4 text-center bg-paper-card border border-paper-border rounded-2xl max-w-md mx-auto">
          <div className="w-10 h-10 rounded-full bg-paper-muted flex items-center justify-center mx-auto text-charcoal-muted mb-3">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-charcoal mb-1">
            No kanji matched "{searchQuery}"
          </h3>
          <p className="text-xs text-charcoal-light mb-4">
            Try searching by English meaning (e.g. "mountain", "see"), readings, or clear your query.
          </p>
          <button
            onClick={() => {
              setSearchQuery('')
              setSelectedChapter('all')
              setSelectedVolume('all')
            }}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-accent text-white hover:bg-accent-hover transition-colors shadow-soft"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Detail / Flashcard Modal */}
      <KanjiDetailModal
        kanji={selectedKanji}
        allKanji={filteredKanjiList}
        onClose={() => setSelectedKanji(null)}
        onSelectKanji={(k) => setSelectedKanji(k)}
      />
    </div>
  )
}
