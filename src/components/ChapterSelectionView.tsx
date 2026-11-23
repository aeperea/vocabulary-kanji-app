import React, { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { BookA, CheckCircle2, PenTool, Sparkles, ArrowRight } from 'lucide-react'
import { Chapter } from '../types'
import { JapaneseText } from './JapaneseText'

interface ChapterSelectionViewProps {
  chapters: Chapter[]
}

export const ChapterSelectionView: React.FC<ChapterSelectionViewProps> = ({ chapters }) => {
  const [selectedVolume, setSelectedVolume] = useState<'all' | 1 | 2>('all')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredChapters = chapters.filter((chapter) => {
    const matchesVolume =
      selectedVolume === 'all' || chapter.volume === selectedVolume

    const query = searchQuery.trim().toLowerCase()
    const matchesSearch =
      !query ||
      chapter.titleEn.toLowerCase().includes(query) ||
      chapter.titleJp.toLowerCase().includes(query) ||
      chapter.description.toLowerCase().includes(query) ||
      String(chapter.number).includes(query)

    return matchesVolume && matchesSearch
  })

  const genki1Count = chapters.filter((c) => c.volume === 1).length

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Hero / Welcome Intro */}
      <div className="mb-8 text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-surface border border-accent/20 text-xs font-semibold text-accent mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Genki 3rd Edition Study Companion</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-charcoal mb-2">
          Kanji & Vocabulary Master
        </h1>
        <p className="text-sm sm:text-base text-charcoal-light">
          Distraction-free, mobile-friendly study companion for Genki I & II. Select a chapter to study kanji cards, sequence drills, and audio-paced vocabulary.
        </p>
      </div>

      {/* Filter & Volume Selector Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 pb-4 border-b border-paper-border">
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

        {/* Quick Search */}
        <div className="w-full sm:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search chapters or topics..."
            className="w-full px-3.5 py-1.5 bg-paper-card border border-paper-border rounded-xl text-xs placeholder:text-charcoal-muted focus:outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>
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
                      <PenTool className="w-4 h-4 text-white group-hover/btn:scale-110 transition-transform flex-shrink-0" />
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
  )
}
