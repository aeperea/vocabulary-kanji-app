import React, { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { BookOpen, Play, Sparkles } from 'lucide-react'
import { Chapter, KanjiItem } from '../../types'
import { KanjiCard } from './KanjiCard'
import { KanjiDetailModal } from './KanjiDetailModal'
import { KanjiSequenceStudy } from './KanjiSequenceStudy'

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
      {/* Control / Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6 pb-4 border-b border-paper-border">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-charcoal flex items-center gap-2">
            <span>Chapter {chapter.number} Kanji Grid</span>
            <span className="text-xs font-normal text-charcoal-muted">
              ({kanjiList.length} characters)
            </span>
          </h2>
          <p className="text-xs text-charcoal-light mt-0.5">
            Click any kanji card to view readings and tap to reveal textbook example words.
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

      {/* Grid of Kanji Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
        {kanjiList.map((kanji) => (
          <KanjiCard
            key={kanji.id}
            kanji={kanji}
            onClick={() => setSelectedKanji(kanji)}
          />
        ))}
      </div>

      {/* Detail / Flashcard Modal with Tap-to-Reveal */}
      <KanjiDetailModal
        kanji={selectedKanji}
        allKanji={kanjiList}
        onClose={() => setSelectedKanji(null)}
        onSelectKanji={(k) => setSelectedKanji(k)}
      />
    </div>
  )
}
