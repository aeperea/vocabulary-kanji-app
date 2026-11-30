import React, { useState, useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { BookOpen, Play, Search, Sparkles, X } from 'lucide-react'
import { Chapter, KanjiItem } from '../../types'
import { KanjiCard } from './KanjiCard'
import { KanjiDetailModal } from './KanjiDetailModal'
import { KanjiSequenceStudy } from './KanjiSequenceStudy'
import { fuzzySearchList } from '../../utils/fuzzySearch'
import { useDebounce } from '../../hooks/useDebounce'

interface KanjiSectionViewProps {
  chapter: Chapter
  kanjiList: KanjiItem[]
}

export const KanjiSectionView: React.FC<KanjiSectionViewProps> = ({
  chapter,
  kanjiList,
}) => {
  const [studyMode, setStudyMode] = useState<'grid' | 'sequence'>('grid')
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearchQuery = useDebounce(searchQuery, 200)

  // Fuzzy filter kanji by character, meaning, readings, and example words
  const filteredKanjiList = useMemo(() => {
    if (!debouncedSearchQuery.trim()) return kanjiList

    return fuzzySearchList(kanjiList, debouncedSearchQuery, [
      (k) => k.character,
      (k) => k.meanings.join(' '),
      (k) => k.onyomi.join(' '),
      (k) => k.kunyomi.join(' '),
      (k) => k.examples?.map((e) => `${e.word} ${e.reading} ${e.meaning}`).join(' '),
    ])
  }, [kanjiList, debouncedSearchQuery])

  // Handle case where chapter has no kanji (Chapters 1 & 2)
  if (!chapter.hasKanji) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 rounded-2xl bg-accent-surface border border-accent/20 flex items-center justify-center mx-auto text-accent mb-4">
          <BookOpen className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-charcoal mb-2">
          Kanji Study Begins in Chapter 3
        </h2>
        <p className="text-sm text-charcoal-light mb-6">
          Genki Chapters 1 and 2 focus on hiragana, katakana, greetings, and basic grammar patterns. Kanji lessons start in Chapter 3.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/chapter/$chapterId/$section"
            params={{ chapterId: String(chapter.number), section: 'vocab' }}
            className="w-full sm:w-auto px-4 py-2 bg-accent text-white rounded-xl text-xs font-semibold hover:bg-accent-hover transition-colors shadow-soft"
          >
            Study Chapter {chapter.number} Vocabulary
          </Link>
          <Link
            to="/chapter/$chapterId/$section"
            params={{ chapterId: '3', section: 'kanji' }}
            className="w-full sm:w-auto px-4 py-2 bg-paper-card border border-paper-border text-charcoal rounded-xl text-xs font-semibold hover:bg-paper-muted transition-colors"
          >
            Jump to Chapter 3 Kanji &rarr;
          </Link>
        </div>
      </div>
    )
  }

  // Handle unpopulated chapters (Chapters 6-23)
  if (kanjiList.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center">
        <div className="w-12 h-12 rounded-2xl bg-paper-muted border border-paper-border flex items-center justify-center mx-auto text-charcoal-muted mb-4">
          <Sparkles className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-charcoal mb-2">
          Chapter {chapter.number} Kanji Coming Soon
        </h2>
        <p className="text-sm text-charcoal-light mb-6">
          Chapters 1 through 5 are fully populated with Genki 3rd Edition kanji and vocabulary. Chapters 6–23 placeholders are ready for future expansion.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Link
            to="/chapter/$chapterId/$section"
            params={{ chapterId: '3', section: 'kanji' }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-surface text-accent border border-accent/20 hover:bg-accent hover:text-white transition-colors"
          >
            Ch. 3 Kanji (15)
          </Link>
          <Link
            to="/chapter/$chapterId/$section"
            params={{ chapterId: '4', section: 'kanji' }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-surface text-accent border border-accent/20 hover:bg-accent hover:text-white transition-colors"
          >
            Ch. 4 Kanji (14)
          </Link>
          <Link
            to="/chapter/$chapterId/$section"
            params={{ chapterId: '5', section: 'kanji' }}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-accent-surface text-accent border border-accent/20 hover:bg-accent hover:text-white transition-colors"
          >
            Ch. 5 Kanji (16)
          </Link>
        </div>
      </div>
    )
  }

  // Sequence Study Mode
  if (studyMode === 'sequence') {
    return (
      <KanjiSequenceStudy
        kanjiList={kanjiList}
        onExit={() => setStudyMode('grid')}
      />
    )
  }

  // Grid View Mode
  return (
    <div className="max-w-5xl mx-auto px-4 pb-20">
      {/* Search and Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 pb-4 border-b border-paper-border">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-charcoal flex items-center gap-2">
            <span>Chapter {chapter.number} Kanji Grid</span>
            <span className="text-xs font-normal text-charcoal-muted">
              ({kanjiList.length} characters)
            </span>
          </h2>
          <p className="text-xs text-charcoal-light mt-0.5">
            Click any kanji card to view readings and textbook example words.
          </p>
        </div>

        {/* Study in Sequence Button */}
        <button
          onClick={() => setStudyMode('sequence')}
          className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-accent text-white hover:bg-accent-hover font-semibold text-xs shadow-soft hover:shadow-soft-md transition-all self-start sm:self-center"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Study in Sequence</span>
        </button>
      </div>

      {/* Fuzzy Search Bar */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search kanji by character, meaning, readings, or example words..."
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
        {searchQuery.trim() && (
          <div className="text-xs text-charcoal-light flex items-center gap-1.5 self-start sm:self-center px-1">
            <span>Found:</span>
            <span className="font-bold text-accent">{filteredKanjiList.length}</span>
            <span>of {kanjiList.length}</span>
          </div>
        )}
      </div>

      {/* Grid of Kanji Cards or Empty State */}
      {filteredKanjiList.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
          {filteredKanjiList.map((kanji) => (
            <KanjiCard
              key={kanji.id}
              kanji={kanji}
              onClick={() => setSelectedKanji(kanji)}
            />
          ))}
        </div>
      ) : (
        <div className="py-12 px-4 text-center bg-paper-card border border-paper-border rounded-2xl max-w-md mx-auto">
          <div className="w-10 h-10 rounded-full bg-paper-muted flex items-center justify-center mx-auto text-charcoal-muted mb-3">
            <Search className="w-5 h-5" />
          </div>
          <h3 className="text-sm font-bold text-charcoal mb-1">No kanji matched "{searchQuery}"</h3>
          <p className="text-xs text-charcoal-light mb-4">
            Try searching by English meaning (e.g. "sun", "person"), kana/romaji readings, or clear your query.
          </p>
          <button
            onClick={() => setSearchQuery('')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-accent text-white hover:bg-accent-hover transition-colors shadow-soft"
          >
            Clear Search
          </button>
        </div>
      )}

      {/* Detail / Flashcard Modal with Tap-to-Reveal */}
      <KanjiDetailModal
        kanji={selectedKanji}
        allKanji={filteredKanjiList}
        onClose={() => setSelectedKanji(null)}
        onSelectKanji={(k) => setSelectedKanji(k)}
      />
    </div>
  )
}
