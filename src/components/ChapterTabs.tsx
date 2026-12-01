import React from 'react'
import { Link } from '@tanstack/react-router'
import { BookA, ChevronLeft, ChevronRight } from 'lucide-react'
import { Chapter } from '../types'
import { JapaneseText } from './JapaneseText'
import { KanjiIcon } from './KanjiIcon'

interface ChapterTabsProps {
  chapter: Chapter
  activeTab: 'vocab' | 'kanji'
  totalChapters?: number
}

export const ChapterTabs: React.FC<ChapterTabsProps> = ({
  chapter,
  activeTab,
  totalChapters = 23,
}) => {
  const prevChapter = chapter.number > 1 ? chapter.number - 1 : null
  const nextChapter = chapter.number < totalChapters ? chapter.number + 1 : null

  return (
    <div className="bg-paper-card border-b border-paper-border mb-6">
      <div className="max-w-5xl mx-auto px-4 pt-6 pb-4">
        {/* Chapter Header & Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-5 border-b border-paper-border/60">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="px-2 py-0.5 rounded text-xs font-semibold uppercase tracking-wider bg-accent-surface text-accent border border-accent/15">
                Chapter {chapter.number}
              </span>
              <span className="text-xs text-charcoal-muted">
                Genki {chapter.volume === 1 ? 'Volume I' : 'Volume II'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-charcoal flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span>{chapter.titleEn}</span>
              <span className="text-lg sm:text-xl font-normal text-charcoal-muted font-japanese">
                <JapaneseText text={chapter.titleJp} />
              </span>
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-light mt-1 max-w-2xl">
              {chapter.description}
            </p>
          </div>

          {/* Quick Prev / Next Chapter Buttons */}
          <div className="flex items-center gap-2 self-start sm:self-center">
            {prevChapter ? (
              <Link
                to="/chapter/$chapterId/$section"
                params={{ chapterId: String(prevChapter), section: activeTab }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-paper-border bg-paper hover:bg-paper-muted text-xs font-medium text-charcoal transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Ch. {prevChapter}</span>
              </Link>
            ) : (
              <div className="w-20" />
            )}

            {nextChapter && (
              <Link
                to="/chapter/$chapterId/$section"
                params={{ chapterId: String(nextChapter), section: activeTab }}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-paper-border bg-paper hover:bg-paper-muted text-xs font-medium text-charcoal transition-colors"
              >
                <span>Ch. {nextChapter}</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 pt-4">
          {/* Vocabulary Tab */}
          <Link
            to="/chapter/$chapterId/$section"
            params={{ chapterId: String(chapter.number), section: 'vocab' }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all ${
              activeTab === 'vocab'
                ? 'bg-accent text-white shadow-soft font-semibold'
                : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
            }`}
          >
            <BookA className="w-4 h-4" />
            <span>Vocabulary</span>
            {chapter.vocabCount > 0 && (
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${
                  activeTab === 'vocab'
                    ? 'bg-white/20 text-white'
                    : 'bg-paper-muted text-charcoal-muted'
                }`}
              >
                {chapter.vocabCount}
              </span>
            )}
          </Link>

          {/* Kanji Tab */}
          {chapter.hasKanji ? (
            <Link
              to="/chapter/$chapterId/$section"
              params={{ chapterId: String(chapter.number), section: 'kanji' }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-sm transition-all ${
                activeTab === 'kanji'
                  ? 'bg-accent text-white shadow-soft font-semibold'
                  : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
              }`}
            >
              <KanjiIcon className="w-4 h-4" />
              <span>Kanji</span>
              {chapter.kanjiCount > 0 && (
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    activeTab === 'kanji'
                      ? 'bg-white/20 text-white'
                      : 'bg-paper-muted text-charcoal-muted'
                  }`}
                >
                  {chapter.kanjiCount}
                </span>
              )}
            </Link>
          ) : (
            <div
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-xs text-charcoal-muted/60 bg-paper-muted/50 cursor-not-allowed"
              title="Kanji study begins in Chapter 3"
            >
              <KanjiIcon className="w-4 h-4 opacity-50" />
              <span>Kanji (Begins Ch. 3)</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
