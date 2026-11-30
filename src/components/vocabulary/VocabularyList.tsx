import React, { useState, useEffect, useRef, useMemo } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Headphones,
  Search,
  X,
  Volume2,
  Sparkles,
  Play,
  Pause,
} from 'lucide-react'
import {
  VocabularyItem,
  VocabCategory,
  VocabSectionType,
  VOCAB_CATEGORY_LABELS,
  VOCAB_SECTION_LABELS,
} from '../../types'
import { JapaneseText } from '../JapaneseText'
import { AudioPlayButton } from '../AudioPlayButton'
import { VocabDetailModal } from './VocabDetailModal'
import { useSettings } from '../../context/SettingsContext'
import { useAutoplaySequence } from '../../hooks/useAutoplaySequence'
import { useDebounce } from '../../hooks/useDebounce'
import { fuzzySearchList } from '../../utils/fuzzySearch'

interface VocabularyListProps {
  vocabulary: VocabularyItem[]
  chapterNumber?: number
  showChapter?: boolean
  title?: string
}

export const VocabularyList: React.FC<VocabularyListProps> = ({
  vocabulary,
  chapterNumber,
  showChapter = false,
  title,
}) => {
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearchQuery = useDebounce(searchQuery, 200)
  const [selectedSection, setSelectedSection] = useState<string>('all')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [focusedIndex, setFocusedIndex] = useState<number>(0)
  const [isMobileModalOpen, setIsMobileModalOpen] = useState<boolean>(false)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])
  const { settings } = useSettings()

  // Available sections in this chapter's vocab
  const availableSections = useMemo(() => {
    const sections = new Set<VocabSectionType>()
    vocabulary.forEach((v) => {
      if (v.sectionType) sections.add(v.sectionType)
    })
    return Array.from(sections)
  }, [vocabulary])

  // Available categories in current section filter
  const availableCategories = useMemo(() => {
    const categories = new Set<VocabCategory>()
    vocabulary
      .filter((v) => selectedSection === 'all' || (v.sectionType || 'main') === selectedSection)
      .forEach((v) => categories.add(v.category))
    return Array.from(categories)
  }, [vocabulary, selectedSection])

  // Filtered vocabulary with fuzzy search
  const filteredVocab = useMemo(() => {
    // 1. Filter by Section and Category
    const baseList = vocabulary.filter((item) => {
      const matchesSection =
        selectedSection === 'all' || (item.sectionType || 'main') === selectedSection

      const matchesCategory =
        selectedCategory === 'all' || item.category === selectedCategory

      return matchesSection && matchesCategory
    })

    // 2. Apply fuzzy search across word, reading, meaning, and subcategory
    if (!debouncedSearchQuery.trim()) {
      return baseList
    }

    return fuzzySearchList(baseList, debouncedSearchQuery, [
      (v) => v.word,
      (v) => v.reading,
      (v) => v.meaning,
      (v) => v.subCategory,
    ])
  }, [vocabulary, selectedSection, selectedCategory, debouncedSearchQuery])

  // Reset category if not available in current section
  useEffect(() => {
    if (selectedCategory !== 'all' && !availableCategories.includes(selectedCategory as VocabCategory)) {
      setSelectedCategory('all')
    }
  }, [availableCategories, selectedCategory])

  // Keep focusedIndex in valid bounds
  useEffect(() => {
    if (focusedIndex >= filteredVocab.length) {
      setFocusedIndex(Math.max(0, filteredVocab.length - 1))
    }
  }, [filteredVocab.length, focusedIndex])

  const focusedWord = filteredVocab[focusedIndex] || null

  // Autoplay sequence controller
  const {
    isRunning: isAutoplayRunning,
    countdown: autoplayCountdown,
    toggle: toggleAutoplay,
    start: startAutoplay,
  } = useAutoplaySequence({
    totalItems: filteredVocab.length,
    currentIndex: focusedIndex,
    onIndexChange: (idx) => {
      setFocusedIndex(idx)
      // Only scroll into view on desktop screen sizes (avoids mobile viewport jumping behind modal)
      if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
        itemRefs.current[idx]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        })
      }
    },
    getAudioText: (idx) => {
      const item = filteredVocab[idx]
      return item ? item.reading || item.word : ''
    },
    getTrackId: (idx) => {
      const item = filteredVocab[idx]
      return item ? `vocab-word-${item.id}` : `vocab-word-${idx}`
    },
    intervalSeconds: settings.autoplayInterval,
    speechRate: settings.speechRate,
  })

  // Fast keyboard navigation (Up / Down arrows to follow audio tracks)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't intercept when user is typing in the search input
      if (document.activeElement?.tagName === 'INPUT') return

      if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault()
        setFocusedIndex((prev) => {
          const next = Math.min(filteredVocab.length - 1, prev + 1)
          itemRefs.current[next]?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          })
          return next
        })
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault()
        setFocusedIndex((prev) => {
          const next = Math.max(0, prev - 1)
          itemRefs.current[next]?.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
          })
          return next
        })
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [filteredVocab.length])

  const handleSelectWord = (index: number, openModalOnMobile = false) => {
    setFocusedIndex(index)
    if (openModalOnMobile) {
      if (typeof window !== 'undefined' && window.innerWidth < 1024) {
        setIsMobileModalOpen(true)
        return
      }
    }
    itemRefs.current[index]?.scrollIntoView({
      behavior: 'smooth',
      block: 'nearest',
    })
  }

  const handlePrevWord = (keepModalOpen = false) => {
    if (focusedIndex > 0) {
      const prevIdx = focusedIndex - 1
      setFocusedIndex(prevIdx)
      if (isAutoplayRunning) {
        startAutoplay(prevIdx)
      }
      if (!keepModalOpen && typeof window !== 'undefined' && window.innerWidth >= 1024) {
        itemRefs.current[prevIdx]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        })
      }
    }
  }

  const handleNextWord = (keepModalOpen = false) => {
    if (focusedIndex < filteredVocab.length - 1) {
      const nextIdx = focusedIndex + 1
      setFocusedIndex(nextIdx)
      if (isAutoplayRunning) {
        startAutoplay(nextIdx)
      }
      if (!keepModalOpen && typeof window !== 'undefined' && window.innerWidth >= 1024) {
        itemRefs.current[nextIdx]?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        })
      }
    }
  }

  return (
    <div className="max-w-5xl mx-auto px-4 pb-20">
      {/* Audio Navigation Info Banner */}
      <div className="mb-5 p-3.5 bg-accent-surface/70 border border-accent/20 rounded-2xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-charcoal">
        <div className="flex items-center gap-2">
          <Headphones className="w-4 h-4 text-accent flex-shrink-0" />
          <span className="font-medium text-accent">
            {title || (chapterNumber ? `Genki Ch. ${chapterNumber} Audio Pacing Mode` : 'Genki Vocabulary Audio Pacing Mode')}
          </span>
          <span className="hidden md:inline text-charcoal-muted">
            &bull; Follow along with the textbook audio tracks
          </span>
        </div>
        <div className="flex items-center gap-2 text-charcoal-light">
          <span>Navigate with </span>
          <kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[11px] font-mono font-medium">↑</kbd>
          <kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[11px] font-mono font-medium">↓</kbd>
          <span> or tap to keep your place</span>
        </div>
      </div>

      {/* Section Tabs (Main, Additional, Useful Expressions, Culture Notes) */}
      {availableSections.length > 1 && (
        <div className="mb-4 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <button
            onClick={() => setSelectedSection('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
              selectedSection === 'all'
                ? 'bg-charcoal text-paper shadow-soft'
                : 'bg-paper-card border border-paper-border text-charcoal-light hover:bg-paper-muted'
            }`}
          >
            All Sections ({vocabulary.length})
          </button>
          {availableSections.map((sec) => {
            const secInfo = VOCAB_SECTION_LABELS[sec]
            const count = vocabulary.filter((v) => (v.sectionType || 'main') === sec).length
            const isSelected = selectedSection === sec
            return (
              <button
                key={sec}
                onClick={() => setSelectedSection(sec)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? `${secInfo?.color || 'bg-accent text-white'} shadow-soft`
                    : 'bg-paper-card border border-paper-border text-charcoal-light hover:bg-paper-muted'
                }`}
              >
                <span>{secInfo?.label || sec}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-paper-muted text-charcoal-muted'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="space-y-3 mb-6">
        {/* Search input */}
        <div className="relative">
          <Search className="w-4 h-4 text-charcoal-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search in English, Kanji, Kana, or subcategory (e.g. friend, 映画, School)..."
            className="w-full pl-10 pr-9 py-2.5 bg-paper-card border border-paper-border rounded-xl text-sm placeholder:text-charcoal-muted/70 focus:outline-none focus:ring-2 focus:ring-accent/40 focus:border-accent transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-charcoal-muted hover:text-charcoal"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none text-xs">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors ${
              selectedCategory === 'all'
                ? 'bg-charcoal text-paper font-semibold shadow-soft'
                : 'bg-paper-card border border-paper-border text-charcoal-light hover:bg-paper-muted'
            }`}
          >
            All Types ({
              vocabulary.filter((v) => selectedSection === 'all' || (v.sectionType || 'main') === selectedSection).length
            })
          </button>

          {availableCategories.map((cat) => {
            const info = VOCAB_CATEGORY_LABELS[cat]
            const count = vocabulary.filter(
              (v) =>
                (selectedSection === 'all' || (v.sectionType || 'main') === selectedSection) &&
                v.category === cat
            ).length
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap font-medium transition-colors ${
                  selectedCategory === cat
                    ? 'bg-accent text-white font-semibold shadow-soft'
                    : 'bg-paper-card border border-paper-border text-charcoal-light hover:bg-paper-muted'
                }`}
              >
                {info?.label || cat} ({count})
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Content Area: Responsive Grid / Focused Drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Easy-to-Scan Vocabulary List */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-2">
          {/* Autoplay & Word Count Bar */}
          <div className="flex items-center justify-between px-1 pb-1">
            <span className="text-xs text-charcoal-muted font-medium">
              {filteredVocab.length} words {searchQuery && `found for "${searchQuery}"`}
            </span>

            <button
              type="button"
              onClick={() => toggleAutoplay()}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl text-xs font-semibold shadow-soft transition-all duration-150 ${
                isAutoplayRunning
                  ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse'
                  : 'bg-accent hover:bg-accent-hover text-white'
              }`}
              title={isAutoplayRunning ? 'Pause autoplay' : 'Start hands-free autoplay'}
            >
              {isAutoplayRunning ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause Autoplay</span>
                  <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                    {autoplayCountdown !== null ? `Next in ${autoplayCountdown}s` : 'Playing'}
                  </span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Autoplay</span>
                  <span className="bg-white/20 text-white text-[10px] px-1.5 py-0.2 rounded-full font-mono">
                    {settings.autoplayInterval}s gap
                  </span>
                </>
              )}
            </button>
          </div>

          {filteredVocab.length === 0 ? (
            <div className="p-8 text-center bg-paper-card rounded-2xl border border-paper-border">
              <p className="text-sm text-charcoal-muted">No vocabulary matches your search.</p>
              <button
                onClick={() => {
                  setSearchQuery('')
                  setSelectedSection('all')
                  setSelectedCategory('all')
                }}
                className="mt-3 text-xs font-semibold text-accent hover:underline"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            filteredVocab.map((item, index) => {
              const isSelected = index === focusedIndex
              const catInfo = VOCAB_CATEGORY_LABELS[item.category]
              const secInfo = item.sectionType ? VOCAB_SECTION_LABELS[item.sectionType] : null

              return (
                <div
                  key={item.id}
                  ref={(el) => {
                    itemRefs.current[index] = el
                  }}
                  onClick={() => handleSelectWord(index, true)}
                  className={`group flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 p-3.5 sm:px-4 rounded-xl border transition-all duration-150 cursor-pointer ${
                    isSelected
                      ? 'bg-accent-surface border-accent shadow-soft ring-1 ring-accent/30'
                      : 'bg-paper-card border-paper-border hover:border-paper-border/90 hover:bg-paper-muted/60'
                  }`}
                >
                  {/* Left / Top: Index & Japanese word */}
                  <div className="flex items-center gap-2.5 min-w-0 sm:flex-shrink-0">
                    <span
                      className={`text-[11px] font-mono w-5 text-right flex-shrink-0 ${
                        isSelected ? 'text-accent font-bold' : 'text-charcoal-muted'
                      }`}
                    >
                      {index + 1}
                    </span>

                    <AudioPlayButton
                      text={item.reading || item.word}
                      id={`vocab-word-${item.id}`}
                      size="xs"
                      variant="subtle"
                    />

                    <div className="flex flex-col min-w-0">
                      <div className="flex items-baseline gap-2 flex-wrap">
                        {/* Kanji / Written Form with JapaneseText */}
                        <span className="text-base sm:text-lg font-medium text-charcoal font-japanese leading-snug">
                          <JapaneseText text={item.word} />
                        </span>

                        {/* Pure Kana Reading */}
                        {item.reading !== item.word && (
                          <span className="text-xs text-charcoal-muted font-japanese">
                            {item.reading}
                          </span>
                        )}
                      </div>

                      {/* Subcategory & Badges */}
                      <div className="flex items-center gap-1.5 mt-0.5">
                        {item.subCategory && (
                          <span className="text-[10px] text-charcoal-muted">
                            {item.subCategory}
                          </span>
                        )}
                        {item.dialogueWord && (
                          <span
                            className="text-[9px] font-semibold text-amber-800 bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200"
                            title="Word appears in the chapter dialogue"
                          >
                            * Dialogue
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right / Bottom: Meaning & Badges */}
                  <div className="flex items-center justify-between sm:justify-end gap-2 pl-14 sm:pl-0 sm:text-right min-w-0 sm:flex-1">
                    <span
                      className="text-xs sm:text-sm font-medium text-charcoal-light leading-snug"
                      title={item.meaning}
                    >
                      {item.meaning}
                    </span>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      {showChapter && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-bold bg-accent-surface text-accent border border-accent/20">
                          Ch. {item.chapter}
                        </span>
                      )}
                      {secInfo && item.sectionType !== 'main' && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded border border-amber-200 bg-amber-50 text-amber-800">
                          {secInfo.badge}
                        </span>
                      )}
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
            })
          )}
        </div>

        {/* Right Column: Sticky Focused Word Detail Card (Desktop) */}
        {focusedWord && (
          <div className="hidden lg:block lg:col-span-5 xl:col-span-4 sticky top-20">
            <div className="bg-paper-card rounded-2xl border border-paper-border shadow-soft-md p-6 overflow-hidden">
              {/* Header: Tracker & Category */}
              <div className="flex items-center justify-between text-xs text-charcoal-muted pb-3 mb-4 border-b border-paper-border">
                <span className="font-semibold text-accent flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4 text-accent" />
                  <span>Word {focusedIndex + 1} of {filteredVocab.length}</span>
                </span>

                <div className="flex items-center gap-1.5">
                  {focusedWord.sectionType && focusedWord.sectionType !== 'main' && (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                      {VOCAB_SECTION_LABELS[focusedWord.sectionType]?.label}
                    </span>
                  )}
                  {VOCAB_CATEGORY_LABELS[focusedWord.category] && (
                    <span
                      className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${
                        VOCAB_CATEGORY_LABELS[focusedWord.category].color
                      }`}
                    >
                      {VOCAB_CATEGORY_LABELS[focusedWord.category].label}
                    </span>
                  )}
                </div>
              </div>

              {/* SubCategory & Dialogue indicator */}
              <div className="flex items-center justify-center gap-2 mb-3">
                {focusedWord.subCategory && (
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-paper-muted text-charcoal-light font-medium">
                    {focusedWord.subCategory}
                  </span>
                )}
                {focusedWord.dialogueWord && (
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-200 font-medium flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-600" />
                    <span>Dialogue Word (*)</span>
                  </span>
                )}
              </div>

              {/* Main Kanji / Written Form */}
              <div className="text-center py-2">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <div className="text-3xl sm:text-4xl font-bold text-charcoal font-japanese leading-tight">
                    <JapaneseText text={focusedWord.word} />
                  </div>
                  <AudioPlayButton
                    text={focusedWord.reading || focusedWord.word}
                    id={`vocab-word-${focusedWord.id}`}
                    size="md"
                    variant="pill"
                  />
                </div>

                {/* Pure Kana Reading */}
                <div className="mt-2 py-1.5 px-3 rounded-lg bg-paper-muted inline-block">
                  <span className="text-xs text-charcoal-muted block text-[10px] uppercase font-semibold tracking-wider">
                    Pure Kana Reading
                  </span>
                  <span className="text-xl sm:text-2xl font-japanese font-medium text-accent">
                    {focusedWord.reading}
                  </span>
                </div>
              </div>

              {/* English Meaning */}
              <div className="mt-6 pt-4 border-t border-paper-border text-center">
                <span className="text-[10px] uppercase font-bold text-charcoal-muted tracking-wider block mb-1">
                  English Meaning
                </span>
                <p className="text-lg font-semibold text-charcoal">
                  {focusedWord.meaning}
                </p>
                {focusedWord.notes && (
                  <p className="text-xs text-charcoal-muted mt-2 italic">
                    Note: {focusedWord.notes}
                  </p>
                )}
              </div>

              {/* Fast Step Navigation Buttons */}
              <div className="mt-6 pt-4 border-t border-paper-border flex items-center justify-between gap-3">
                <button
                  onClick={() => handlePrevWord(false)}
                  disabled={focusedIndex === 0}
                  className={`flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                    focusedIndex > 0
                      ? 'bg-paper text-charcoal border-paper-border hover:bg-paper-muted'
                      : 'text-charcoal-muted/40 border-paper-border/40 cursor-not-allowed'
                  }`}
                >
                  <ChevronUp className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>

                <button
                  onClick={() => handleNextWord(false)}
                  disabled={focusedIndex === filteredVocab.length - 1}
                  className={`flex-1 flex items-center justify-center gap-1 py-2 px-3 rounded-xl text-xs font-semibold transition-colors ${
                    focusedIndex < filteredVocab.length - 1
                      ? 'bg-accent text-white hover:bg-accent-hover'
                      : 'bg-paper text-charcoal-muted/40 border border-paper-border/40 cursor-not-allowed'
                  }`}
                >
                  <span>Next</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="mt-3 text-center text-[11px] text-charcoal-muted hidden sm:block">
                Use <kbd className="px-1 py-0.5 bg-paper rounded border border-paper-border font-mono text-[10px]">↑</kbd> and <kbd className="px-1 py-0.5 bg-paper rounded border border-paper-border font-mono text-[10px]">↓</kbd> to keep audio sync
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Card Modal View */}
      <VocabDetailModal
        item={focusedWord}
        currentIndex={focusedIndex}
        totalCount={filteredVocab.length}
        isOpen={isMobileModalOpen}
        onClose={() => setIsMobileModalOpen(false)}
        onPrev={() => handlePrevWord(true)}
        onNext={() => handleNextWord(true)}
        isAutoplayRunning={isAutoplayRunning}
        autoplayCountdown={autoplayCountdown}
        onToggleAutoplay={toggleAutoplay}
      />
    </div>
  )
}
