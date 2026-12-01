import React, { useState, useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import {
  BookA,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Search,
  X,
} from 'lucide-react'
import { Chapter, KanjiItem, VOCAB_CATEGORY_LABELS } from '../types'
import { JapaneseText } from './JapaneseText'
import { KanjiIcon } from './KanjiIcon'
import { AudioPlayButton } from './AudioPlayButton'
import { KanjiCard } from './kanji/KanjiCard'
import { KanjiDetailModal } from './kanji/KanjiDetailModal'
import { VocabDetailModal } from './vocabulary/VocabDetailModal'
import { ALL_VOCABULARY } from '../data/vocabulary'
import { ALL_KANJI } from '../data/kanji'
import { fuzzySearchList } from '../utils/fuzzySearch'
import { useDebounce } from '../hooks/useDebounce'

interface ChapterSelectionViewProps {
  chapters: Chapter[]
}

export const ChapterSelectionView: React.FC<ChapterSelectionViewProps> = ({ chapters }) => {
  const [selectedVolume, setSelectedVolume] = useState<'all' | 1 | 2>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTab, setActiveTab] = useState<'all' | 'vocab' | 'kanji'>('all')
  const [selectedChapterFilter, setSelectedChapterFilter] = useState<'all' | number>('all')

  // Modals for search result interaction
  const [selectedKanji, setSelectedKanji] = useState<KanjiItem | null>(null)
  const [selectedVocabIndex, setSelectedVocabIndex] = useState<number | null>(null)

  const debouncedQuery = useDebounce(searchQuery, 220)
  const isSearching = Boolean(debouncedQuery.trim())

  // 1. Regular chapter filtering (when not doing global direct search)
  const filteredChapters = useMemo(() => {
    return chapters.filter((chapter) => {
      const matchesVolume =
        selectedVolume === 'all' || chapter.volume === selectedVolume

      const query = debouncedQuery.trim().toLowerCase()
      const matchesSearch =
        !query ||
        chapter.titleEn.toLowerCase().includes(query) ||
        chapter.titleJp.toLowerCase().includes(query) ||
        chapter.description.toLowerCase().includes(query) ||
        String(chapter.number).includes(query)

      return matchesVolume && matchesSearch
    })
  }, [chapters, selectedVolume, debouncedQuery])

  // 2. Global fuzzy search across all vocabulary
  const vocabHits = useMemo(() => {
    if (!isSearching) return []
    return fuzzySearchList(ALL_VOCABULARY, debouncedQuery, [
      (v) => v.word,
      (v) => v.reading,
      (v) => v.meaning,
      (v) => v.subCategory,
    ])
  }, [debouncedQuery, isSearching])

  // 3. Global fuzzy search across all kanji
  const kanjiHits = useMemo(() => {
    if (!isSearching) return []
    return fuzzySearchList(ALL_KANJI, debouncedQuery, [
      (k) => k.character,
      (k) => k.meanings.join(' '),
      (k) => k.onyomi.join(' '),
      (k) => k.kunyomi.join(' '),
      (k) => k.examples?.map((e) => `${e.word} ${e.reading} ${e.meaning}`).join(' '),
    ])
  }, [debouncedQuery, isSearching])

  // 4. Compute unique chapters containing search hits
  const chaptersWithHits = useMemo(() => {
    if (!isSearching) return []
    const chapterMap = new Map<number, { vocabCount: number; kanjiCount: number }>()

    vocabHits.forEach((v) => {
      const entry = chapterMap.get(v.chapter) || { vocabCount: 0, kanjiCount: 0 }
      entry.vocabCount++
      chapterMap.set(v.chapter, entry)
    })

    kanjiHits.forEach((k) => {
      const entry = chapterMap.get(k.chapter) || { vocabCount: 0, kanjiCount: 0 }
      entry.kanjiCount++
      chapterMap.set(k.chapter, entry)
    })

    const sortedChapterNums = Array.from(chapterMap.keys()).sort((a, b) => a - b)
    return sortedChapterNums.map((num) => {
      const ch = chapters.find((c) => c.number === num)
      const counts = chapterMap.get(num)!
      return {
        chapterNumber: num,
        chapter: ch,
        vocabCount: counts.vocabCount,
        kanjiCount: counts.kanjiCount,
        total: counts.vocabCount + counts.kanjiCount,
      }
    })
  }, [vocabHits, kanjiHits, chapters, isSearching])

  // Filter hits by selected chapter pill (if user clicked a chapter pill)
  const displayedVocabHits = useMemo(() => {
    if (selectedChapterFilter === 'all') return vocabHits
    return vocabHits.filter((v) => v.chapter === selectedChapterFilter)
  }, [vocabHits, selectedChapterFilter])

  const displayedKanjiHits = useMemo(() => {
    if (selectedChapterFilter === 'all') return kanjiHits
    return kanjiHits.filter((k) => k.chapter === selectedChapterFilter)
  }, [kanjiHits, selectedChapterFilter])

  const totalHits = vocabHits.length + kanjiHits.length
  const genki1Count = chapters.filter((c) => c.volume === 1).length

  // Selected vocabulary item for detail modal
  const activeVocabItem = selectedVocabIndex !== null ? displayedVocabHits[selectedVocabIndex] : null

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Hero / Welcome Intro */}
      <div className="mb-6 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-surface border border-accent/20 text-xs font-semibold text-accent mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Genki 3rd Edition Study Companion</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-charcoal mb-2">
          Kanji &amp; Vocabulary Master
        </h1>
        <p className="text-sm sm:text-base text-charcoal-light">
          Distraction-free, mobile-friendly study companion for Genki I &amp; II. Select a chapter or search across all vocabulary and kanji directly.
        </p>
      </div>

      {/* Quick Access Tiles: All Vocabulary & All Kanji */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
        {/* All Vocabulary Banner Card */}
        <Link
          to="/all-vocab"
          className="group flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-paper-card border border-paper-border hover:border-accent/40 shadow-soft hover:shadow-soft-md transition-all duration-200"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent flex-shrink-0 group-hover:scale-105 transition-transform">
              <BookA className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-charcoal group-hover:text-accent transition-colors">
                  All Vocabulary
                </h2>
                <span className="text-[10px] font-semibold text-accent bg-accent-surface px-1.5 py-0.5 rounded border border-accent/15">
                  1,720 words
                </span>
              </div>
              <p className="text-xs text-charcoal-muted mt-0.5 truncate">
                Browse, search, and listen to all words across Ch. 1–23
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-charcoal-muted group-hover:text-accent group-hover:translate-x-1 transition-all flex-shrink-0 ml-2" />
        </Link>

        {/* All Kanji Banner Card */}
        <Link
          to="/all-kanji"
          className="group flex items-center justify-between p-4 sm:p-5 rounded-2xl bg-paper-card border border-paper-border hover:border-accent/40 shadow-soft hover:shadow-soft-md transition-all duration-200"
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 flex-shrink-0 group-hover:scale-105 transition-transform">
              <KanjiIcon className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-charcoal group-hover:text-accent transition-colors">
                  All Kanji
                </h2>
                <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                  317 characters
                </span>
              </div>
              <p className="text-xs text-charcoal-muted mt-0.5 truncate">
                Browse, practice drills, and view compounds across Ch. 3–23
              </p>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-charcoal-muted group-hover:text-accent group-hover:translate-x-1 transition-all flex-shrink-0 ml-2" />
        </Link>
      </div>

      {/* Global Unified Search Bar */}
      <div className="mb-8">
        <div className="relative">
          <Search className="w-5 h-5 text-charcoal-muted absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search both vocabulary and kanji directly (e.g. 'water', '食べる', 'see', 'school')..."
            className="w-full pl-11 pr-10 py-3.5 bg-paper-card border border-paper-border rounded-2xl text-sm sm:text-base text-charcoal placeholder:text-charcoal-muted focus:outline-none focus:ring-2 focus:ring-accent/30 focus:border-accent transition-all shadow-soft"
          />
          {searchQuery && (
            <button
              onClick={() => {
                setSearchQuery('')
                setSelectedChapterFilter('all')
              }}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-muted hover:text-charcoal p-1 rounded-full transition-colors"
              title="Clear search"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Direct Global Search Results View */}
      {isSearching ? (
        <div className="space-y-6 animate-fade-in">
          {/* Search Result Summary Banner */}
          <div className="p-4 sm:p-5 rounded-2xl bg-paper-card border border-paper-border shadow-soft">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-paper-border/70">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-charcoal flex items-center gap-2">
                  <span>Results for "{debouncedQuery}"</span>
                  <span className="text-xs font-normal text-charcoal-muted">
                    ({totalHits} {totalHits === 1 ? 'match' : 'matches'})
                  </span>
                </h2>
                {chaptersWithHits.length > 0 ? (
                  <p className="text-xs text-charcoal-light mt-0.5">
                    Found in{' '}
                    <span className="font-semibold text-charcoal">
                      {chaptersWithHits.length} {chaptersWithHits.length === 1 ? 'chapter' : 'chapters'}
                    </span>
                    :{' '}
                    {chaptersWithHits.map((ch, idx) => (
                      <span key={ch.chapterNumber}>
                        <button
                          onClick={() => setSelectedChapterFilter(ch.chapterNumber)}
                          className={`font-semibold underline hover:text-accent transition-colors ${
                            selectedChapterFilter === ch.chapterNumber ? 'text-accent' : 'text-charcoal'
                          }`}
                        >
                          Ch. {ch.chapterNumber}
                        </button>
                        {idx < chaptersWithHits.length - 1 ? ', ' : ''}
                      </span>
                    ))}
                  </p>
                ) : (
                  <p className="text-xs text-charcoal-muted mt-0.5">
                    No vocabulary or kanji matched your query.
                  </p>
                )}
              </div>

              {/* Result Type Tabs */}
              <div className="flex items-center gap-1 p-1 bg-paper-muted rounded-xl self-start sm:self-center text-xs">
                <button
                  onClick={() => setActiveTab('all')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    activeTab === 'all'
                      ? 'bg-paper-card text-charcoal font-semibold shadow-soft'
                      : 'text-charcoal-light hover:text-charcoal'
                  }`}
                >
                  All ({totalHits})
                </button>
                <button
                  onClick={() => setActiveTab('vocab')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    activeTab === 'vocab'
                      ? 'bg-paper-card text-charcoal font-semibold shadow-soft'
                      : 'text-charcoal-light hover:text-charcoal'
                  }`}
                >
                  Vocab ({vocabHits.length})
                </button>
                <button
                  onClick={() => setActiveTab('kanji')}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-colors ${
                    activeTab === 'kanji'
                      ? 'bg-paper-card text-charcoal font-semibold shadow-soft'
                      : 'text-charcoal-light hover:text-charcoal'
                  }`}
                >
                  Kanji ({kanjiHits.length})
                </button>
              </div>
            </div>

            {/* Chapter Filter Pills */}
            {chaptersWithHits.length > 1 && (
              <div className="pt-3 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-[11px] font-semibold text-charcoal-muted uppercase mr-1">
                  Filter Chapter:
                </span>
                <button
                  onClick={() => setSelectedChapterFilter('all')}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-colors ${
                    selectedChapterFilter === 'all'
                      ? 'bg-accent text-white font-semibold'
                      : 'bg-paper border border-paper-border text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
                  }`}
                >
                  All Chapters ({totalHits})
                </button>
                {chaptersWithHits.map((ch) => (
                  <button
                    key={ch.chapterNumber}
                    onClick={() => setSelectedChapterFilter(ch.chapterNumber)}
                    className={`px-2.5 py-1 rounded-lg font-medium transition-colors flex items-center gap-1 ${
                      selectedChapterFilter === ch.chapterNumber
                        ? 'bg-accent text-white font-semibold'
                        : 'bg-paper border border-paper-border text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
                    }`}
                  >
                    <span>Ch. {ch.chapterNumber}</span>
                    <span className="opacity-70 text-[10px]">({ch.total})</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Results Display */}
          {totalHits === 0 ? (
            <div className="py-16 px-4 text-center bg-paper-card border border-paper-border rounded-3xl max-w-md mx-auto">
              <div className="w-12 h-12 rounded-2xl bg-paper-muted flex items-center justify-center mx-auto text-charcoal-muted mb-3">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-charcoal mb-1">
                No matches for "{debouncedQuery}"
              </h3>
              <p className="text-xs text-charcoal-light mb-5">
                Try searching by English meaning (e.g. "student", "to eat", "book"), kanji glyph (e.g. "私"), or hiragana reading.
              </p>
              <button
                onClick={() => setSearchQuery('')}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-accent text-white hover:bg-accent-hover transition-colors shadow-soft"
              >
                Clear Search &amp; View All Chapters
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* 1. Kanji Matches Section */}
              {(activeTab === 'all' || activeTab === 'kanji') && displayedKanjiHits.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-sm font-bold text-charcoal flex items-center gap-2 uppercase tracking-wider text-xs">
                      <KanjiIcon className="w-4 h-4 text-accent" />
                      <span>Kanji Hits ({displayedKanjiHits.length})</span>
                    </h3>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {displayedKanjiHits.map((kanji) => (
                      <KanjiCard
                        key={kanji.id}
                        kanji={kanji}
                        showChapter={true}
                        onClick={() => setSelectedKanji(kanji)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Vocabulary Matches Section */}
              {(activeTab === 'all' || activeTab === 'vocab') && displayedVocabHits.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3 px-1">
                    <h3 className="text-sm font-bold text-charcoal flex items-center gap-2 uppercase tracking-wider text-xs">
                      <BookA className="w-3.5 h-3.5 text-accent" />
                      <span>Vocabulary Hits ({displayedVocabHits.length})</span>
                    </h3>
                  </div>

                  <div className="space-y-2">
                    {displayedVocabHits.map((item, index) => {
                      const catInfo = VOCAB_CATEGORY_LABELS[item.category]

                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedVocabIndex(index)}
                          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-3.5 sm:px-4 rounded-xl border border-paper-border bg-paper-card hover:border-accent/40 hover:bg-paper-muted/60 transition-all cursor-pointer shadow-soft"
                        >
                          {/* Left: Audio + Japanese Word */}
                          <div className="flex items-center gap-2.5 min-w-0 sm:flex-shrink-0">
                            <AudioPlayButton
                              text={item.reading || item.word}
                              id={`search-vocab-${item.id}`}
                              size="xs"
                              variant="subtle"
                            />

                            <div className="flex flex-col min-w-0">
                              <div className="flex items-baseline gap-2 flex-wrap">
                                <span className="text-base sm:text-lg font-medium text-charcoal font-japanese leading-snug">
                                  <JapaneseText text={item.word} />
                                </span>
                                {item.reading !== item.word && (
                                  <span className="text-xs text-charcoal-muted font-japanese">
                                    {item.reading}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Right: Meaning + Chapter Badge & Link */}
                          <div className="flex items-center justify-between sm:justify-end gap-2 pl-8 sm:pl-0 sm:text-right min-w-0 sm:flex-1">
                            <span
                              className="text-xs sm:text-sm font-medium text-charcoal-light leading-snug"
                              title={item.meaning}
                            >
                              {item.meaning}
                            </span>

                            <div className="flex items-center gap-1.5 flex-shrink-0">
                              {/* Prominent Clickable Chapter Link */}
                              <Link
                                to="/chapter/$chapterId/$section"
                                params={{ chapterId: String(item.chapter), section: 'vocab' }}
                                onClick={(e) => e.stopPropagation()}
                                className="text-[10px] px-2 py-0.5 rounded font-bold bg-accent-surface text-accent border border-accent/20 hover:bg-accent hover:text-white transition-colors"
                                title={`Open Chapter ${item.chapter} Vocabulary`}
                              >
                                Ch. {item.chapter} &rarr;
                              </Link>

                              {catInfo && (
                                <span
                                  className={`text-[10px] px-2 py-0.5 rounded-full border ${catInfo.color}`}
                                >
                                  {catInfo.shortLabel}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Kanji Detail Modal for direct hit inspection */}
          <KanjiDetailModal
            kanji={selectedKanji}
            allKanji={displayedKanjiHits}
            onClose={() => setSelectedKanji(null)}
            onSelectKanji={(k) => setSelectedKanji(k)}
          />

          {/* Vocabulary Detail Modal for direct hit inspection */}
          <VocabDetailModal
            item={activeVocabItem}
            currentIndex={selectedVocabIndex ?? 0}
            totalCount={displayedVocabHits.length}
            isOpen={selectedVocabIndex !== null}
            onClose={() => setSelectedVocabIndex(null)}
            onPrev={() => setSelectedVocabIndex((i) => (i !== null && i > 0 ? i - 1 : i))}
            onNext={() =>
              setSelectedVocabIndex((i) =>
                i !== null && i < displayedVocabHits.length - 1 ? i + 1 : i
              )
            }
          />
        </div>
      ) : (
        /* Regular Chapter Browser View (when not actively searching) */
        <div>
          {/* Filter & Volume Selector Bar */}
          <div className="flex items-center justify-between gap-4 mb-6 pb-4 border-b border-paper-border">
            {/* Volume selector tabs */}
            <div className="flex items-center gap-1.5 p-1 bg-paper-card border border-paper-border rounded-xl shadow-soft">
              <button
                onClick={() => setSelectedVolume('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  selectedVolume === 'all'
                    ? 'bg-accent text-white font-semibold'
                    : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
                }`}
              >
                All Chapters (23)
              </button>
              <button
                onClick={() => setSelectedVolume(1)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  selectedVolume === 1
                    ? 'bg-accent text-white font-semibold'
                    : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
                }`}
              >
                Genki I (Ch 1–{genki1Count})
              </button>
              <button
                onClick={() => setSelectedVolume(2)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                  selectedVolume === 2
                    ? 'bg-accent text-white font-semibold'
                    : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
                }`}
              >
                Genki II (Ch 13–23)
              </button>
            </div>

            <span className="text-xs text-charcoal-muted">
              Showing {filteredChapters.length} chapters
            </span>
          </div>

          {/* Chapters Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredChapters.map((chapter) => {
              const isPopulated = chapter.isPopulated

              return (
                <div
                  key={chapter.id}
                  className={`flex flex-col justify-between p-5 rounded-2xl border transition-all duration-200 ${
                    isPopulated
                      ? 'bg-paper-card border-paper-border hover:border-accent/50 shadow-soft hover:shadow-soft-md'
                      : 'bg-paper-card/60 border-paper-border/60 opacity-80'
                  }`}
                >
                  {/* Top area: Entire top is a clickable link directly into the chapter */}
                  <Link
                    to="/chapter/$chapterId/$section"
                    params={{ chapterId: String(chapter.number), section: 'vocab' }}
                    className="block group/card cursor-pointer focus:outline-none"
                  >
                    {/* Chapter Meta Badges */}
                    <div className="flex items-center justify-between mb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-accent-surface text-accent border border-accent/15">
                          Chapter {chapter.number}
                        </span>
                        <span className="text-[11px] text-charcoal-muted font-medium">
                          Genki {chapter.volume === 1 ? 'I' : 'II'}
                        </span>
                      </div>

                      {isPopulated ? (
                        <span className="flex items-center gap-1 text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Ready to study</span>
                        </span>
                      ) : (
                        <span className="text-[11px] font-medium text-charcoal-muted bg-paper-muted px-2 py-0.5 rounded-full">
                          Coming soon
                        </span>
                      )}
                    </div>

                    {/* Chapter Titles */}
                    <h3 className="text-lg font-bold text-charcoal group-hover/card:text-accent transition-colors flex items-baseline gap-2">
                      <span>{chapter.titleEn}</span>
                      <span className="text-sm font-normal text-charcoal-muted font-japanese">
                        <JapaneseText text={chapter.titleJp} />
                      </span>
                    </h3>

                    {/* Description */}
                    <p className="text-xs text-charcoal-light mt-1.5 line-clamp-2">
                      {chapter.description}
                    </p>
                  </Link>

                  {/* Bottom Action Tiles: Prominent, Thumb-Friendly Study Buttons */}
                  <div className="mt-4 pt-3.5 border-t border-paper-border/70">
                    {chapter.hasKanji ? (
                      <div className="grid grid-cols-2 gap-2">
                        {/* Vocabulary Action Tile */}
                        <Link
                          to="/chapter/$chapterId/$section"
                          params={{ chapterId: String(chapter.number), section: 'vocab' }}
                          className="flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl text-xs font-semibold bg-paper border border-paper-border hover:bg-paper-muted text-charcoal shadow-soft hover:shadow transition-all group/btn"
                        >
                          <BookA className="w-4 h-4 text-accent group-hover/btn:scale-110 transition-transform flex-shrink-0" />
                          <div className="flex flex-col text-left min-w-0">
                            <span className="leading-tight text-charcoal font-bold">Vocab</span>
                            <span className="text-[10px] text-charcoal-muted font-normal truncate">
                              {chapter.vocabCount} words
                            </span>
                          </div>
                        </Link>

                        {/* Kanji Action Tile */}
                        <Link
                          to="/chapter/$chapterId/$section"
                          params={{ chapterId: String(chapter.number), section: 'kanji' }}
                          className="flex items-center justify-center gap-2.5 py-2.5 px-3 rounded-xl text-xs font-semibold bg-accent text-white hover:bg-accent-hover shadow-soft hover:shadow transition-all group/btn"
                        >
                          <KanjiIcon className="w-4 h-4 text-white group-hover/btn:scale-110 transition-transform flex-shrink-0" />
                          <div className="flex flex-col text-left min-w-0">
                            <span className="leading-tight text-white font-bold">Kanji</span>
                            <span className="text-[10px] text-white/80 font-normal truncate">
                              {chapter.kanjiCount} kanji
                            </span>
                          </div>
                        </Link>
                      </div>
                    ) : (
                      <div>
                        {/* Full-width Vocab for Chapters without Kanji (Ch 1 & 2) */}
                        <Link
                          to="/chapter/$chapterId/$section"
                          params={{ chapterId: String(chapter.number), section: 'vocab' }}
                          className="w-full flex items-center justify-between py-2.5 px-4 rounded-xl text-xs font-semibold bg-accent text-white hover:bg-accent-hover shadow-soft hover:shadow transition-all group/btn"
                        >
                          <div className="flex items-center gap-2.5">
                            <BookA className="w-4 h-4 text-white group-hover/btn:scale-110 transition-transform flex-shrink-0" />
                            <div className="flex flex-col text-left">
                              <span className="leading-tight font-bold">Study Vocabulary</span>
                              <span className="text-[10px] text-white/80 font-normal">
                                {chapter.vocabCount} words &bull; No kanji in Ch. {chapter.number}
                              </span>
                            </div>
                          </div>
                          <span className="text-xs font-bold text-white/90 flex items-center gap-1">
                            Start <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-0.5 transition-transform" />
                          </span>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
