import React, { useState, useMemo } from 'react'
import { Filter, Sparkles } from 'lucide-react'
import { getAllVocabulary } from '../../data/vocabulary'
import { CHAPTERS } from '../../data/chapters'
import { VocabularyList } from './VocabularyList'

export const AllVocabularyView: React.FC = () => {
  const allVocab = useMemo(() => getAllVocabulary(), [])
  const [selectedVolume, setSelectedVolume] = useState<'all' | 1 | 2>('all')
  const [selectedChapter, setSelectedChapter] = useState<'all' | number>('all')

  // Filter vocabulary by volume and chapter
  const filteredVocabulary = useMemo(() => {
    return allVocab.filter((v) => {
      if (selectedChapter !== 'all') {
        return v.chapter === selectedChapter
      }
      if (selectedVolume !== 'all') {
        const chapterObj = CHAPTERS.find((c) => c.number === v.chapter)
        return chapterObj?.volume === selectedVolume
      }
      return true
    })
  }, [allVocab, selectedVolume, selectedChapter])

  return (
    <div className="pt-6">
      {/* Top Header Banner */}
      <div className="max-w-5xl mx-auto px-4 mb-6 pb-5 border-b border-paper-border">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-surface border border-accent/20 text-[11px] font-semibold text-accent mb-2">
              <Sparkles className="w-3 h-3" />
              <span>Complete Dictionary &bull; 1,720 Words</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-charcoal tracking-tight">
              All Genki Vocabulary
            </h1>
            <p className="text-xs sm:text-sm text-charcoal-light mt-1">
              Search, filter, and listen to native audio for all vocabulary across Genki I &amp; II (Chapters 1–23).
            </p>
          </div>

          {/* Quick Volume & Chapter Selector (Top Right) */}
          <div className="flex flex-col items-start md:items-end gap-2.5 flex-shrink-0">
            {/* Volume selector tabs */}
            <div className="flex items-center gap-1 p-1 bg-paper-card border border-paper-border rounded-xl shadow-soft text-xs">
              <button
                onClick={() => {
                  setSelectedVolume('all')
                  setSelectedChapter('all')
                }}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  selectedVolume === 'all' && selectedChapter === 'all'
                    ? 'bg-accent text-white font-semibold'
                    : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
                }`}
              >
                All (1,720)
              </button>
              <button
                onClick={() => {
                  setSelectedVolume(1)
                  setSelectedChapter('all')
                }}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  selectedVolume === 1 && selectedChapter === 'all'
                    ? 'bg-accent text-white font-semibold'
                    : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
                }`}
              >
                Genki I (Ch 1–12)
              </button>
              <button
                onClick={() => {
                  setSelectedVolume(2)
                  setSelectedChapter('all')
                }}
                className={`px-3 py-1.5 rounded-lg font-medium whitespace-nowrap transition-colors ${
                  selectedVolume === 2 && selectedChapter === 'all'
                    ? 'bg-accent text-white font-semibold'
                    : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
                }`}
              >
                Genki II (Ch 13–23)
              </button>
            </div>

            {/* Chapter Dropdown */}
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
                <option value="all">All Chapters (1–23)</option>
                {CHAPTERS.map((c) => (
                  <option key={c.number} value={c.number}>
                    Chapter {c.number}: {c.titleEn} ({c.vocabCount} words)
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Vocabulary List Container */}
      <VocabularyList
        vocabulary={filteredVocabulary}
        showChapter={true}
        title={
          selectedChapter !== 'all'
            ? `Genki Ch. ${selectedChapter} Vocabulary Pacing Mode`
            : selectedVolume !== 'all'
            ? `Genki Volume ${selectedVolume === 1 ? 'I' : 'II'} Audio Pacing Mode`
            : 'All Vocabulary Audio Pacing Mode'
        }
      />
    </div>
  )
}
