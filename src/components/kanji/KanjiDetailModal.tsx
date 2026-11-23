import React, { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Eye, EyeOff, X } from 'lucide-react'
import { KanjiItem } from '../../types'
import { JapaneseText } from '../JapaneseText'
import { AudioPlayButton } from '../AudioPlayButton'

interface KanjiDetailModalProps {
  kanji: KanjiItem | null
  allKanji?: KanjiItem[]
  onClose: () => void
  onSelectKanji?: (kanji: KanjiItem) => void
}

export const KanjiDetailModal: React.FC<KanjiDetailModalProps> = ({
  kanji,
  allKanji = [],
  onClose,
  onSelectKanji,
}) => {
  const [isRevealed, setIsRevealed] = useState(false)

  // Reset revealed state when active kanji changes
  useEffect(() => {
    setIsRevealed(false)
  }, [kanji?.id])

  const currentIndex = kanji ? allKanji.findIndex((k) => k.id === kanji.id) : -1
  const prevKanji = currentIndex > 0 ? allKanji[currentIndex - 1] : null
  const nextKanji = currentIndex >= 0 && currentIndex < allKanji.length - 1 ? allKanji[currentIndex + 1] : null

  const handlePrev = useCallback(() => {
    if (prevKanji && onSelectKanji) {
      onSelectKanji(prevKanji)
    }
  }, [prevKanji, onSelectKanji])

  const handleNext = useCallback(() => {
    if (nextKanji && onSelectKanji) {
      onSelectKanji(nextKanji)
    }
  }, [nextKanji, onSelectKanji])

  // Keyboard navigation
  useEffect(() => {
    if (!kanji) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft') {
        handlePrev()
      } else if (e.key === 'ArrowRight') {
        handleNext()
      } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault()
        setIsRevealed((prev) => !prev)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [kanji, handlePrev, handleNext, onClose])

  if (!kanji) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-paper-card rounded-3xl border border-paper-border shadow-soft-lg overflow-hidden flex flex-col max-h-[90vh]">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-paper-border/70 bg-paper">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent-surface px-2.5 py-1 rounded-full border border-accent/20">
              Ch. {kanji.chapter} &bull; Kanji {currentIndex >= 0 ? `${currentIndex + 1}/${allKanji.length}` : ''}
            </span>
            <span className="text-xs text-charcoal-muted">
              {kanji.strokeCount} strokes {kanji.radical ? `&bull; Rad: ${kanji.radical}` : ''}
            </span>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-charcoal-muted hover:text-charcoal hover:bg-paper-muted transition-colors"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Card Body */}
        <div
          onClick={() => setIsRevealed((prev) => !prev)}
          className="flex-1 overflow-y-auto p-6 sm:p-8 cursor-pointer select-none group"
        >
          {/* Main Kanji Glyph (Very Large) */}
          <div className="text-center py-4">
            <div className="inline-block p-6 rounded-3xl bg-paper/60 border border-paper-border/60 transition-transform group-hover:scale-105 duration-200 shadow-soft">
              <span className="font-japanese text-7xl sm:text-8xl font-bold text-charcoal leading-none">
                {kanji.character}
              </span>
            </div>
            <h2 className="mt-4 text-xl sm:text-2xl font-bold text-charcoal">
              {kanji.meanings.join(', ')}
            </h2>
          </div>

          {/* Readings Section */}
          <div className="mt-4 grid grid-cols-2 gap-3 max-w-sm mx-auto">
            {/* Onyomi */}
            <div className="p-3 rounded-xl bg-paper border border-paper-border text-center">
              <span className="text-[10px] uppercase font-bold text-accent tracking-wider block mb-1">
                On'yomi (音読み)
              </span>
              <div className="flex items-center justify-center gap-1.5">
                <p className="font-japanese text-base font-medium text-charcoal">
                  {kanji.onyomi.length > 0 ? kanji.onyomi.join('・') : '—'}
                </p>
                {kanji.onyomi.length > 0 && (
                  <AudioPlayButton
                    text={kanji.onyomi.join('、')}
                    id={`kanji-modal-on-${kanji.id}`}
                    size="xs"
                    variant="ghost"
                  />
                )}
              </div>
            </div>

            {/* Kunyomi */}
            <div className="p-3 rounded-xl bg-paper border border-paper-border text-center">
              <span className="text-[10px] uppercase font-bold text-teal-700 tracking-wider block mb-1">
                Kun'yomi (訓読み)
              </span>
              <div className="flex items-center justify-center gap-1.5">
                <p className="font-japanese text-base font-medium text-charcoal">
                  {kanji.kunyomi.length > 0 ? kanji.kunyomi.join('・') : '—'}
                </p>
                {kanji.kunyomi.length > 0 && (
                  <AudioPlayButton
                    text={kanji.kunyomi.join('、')}
                    id={`kanji-modal-kun-${kanji.id}`}
                    size="xs"
                    variant="ghost"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Tap-to-Reveal Example Compounds */}
          <div className="mt-6 pt-5 border-t border-paper-border">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-charcoal-muted uppercase tracking-wider">
                <span>Genki Example Compounds</span>
                <span className="text-[11px] font-normal lowercase text-charcoal-muted">
                  ({kanji.examples.length})
                </span>
              </div>

              <div className="flex items-center gap-1 text-xs font-medium text-accent">
                {isRevealed ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" />
                    <span>Hide</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" />
                    <span>Tap card to reveal</span>
                  </>
                )}
              </div>
            </div>

            {isRevealed ? (
              <div className="space-y-2.5 animate-fade-in">
                {kanji.examples.map((example, i) => (
                  <div
                    key={i}
                    className="p-3 rounded-xl bg-paper border border-paper-border flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <AudioPlayButton
                        text={example.reading || example.word}
                        id={`kanji-modal-ex-${kanji.id}-${i}`}
                        size="xs"
                        variant="soft"
                      />
                      <div className="flex flex-col min-w-0">
                        <span className="text-lg font-medium text-charcoal font-japanese">
                          <JapaneseText text={example.word} />
                        </span>
                        <span className="text-xs text-charcoal-muted font-japanese">
                          {example.reading}
                        </span>
                      </div>
                    </div>
                    <span className="text-sm font-medium text-charcoal-light text-right flex-shrink-0">
                      {example.meaning}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 px-4 rounded-2xl bg-paper/50 border border-dashed border-paper-border text-center">
                <p className="text-sm text-charcoal-light font-medium">
                  Tap anywhere to reveal example words
                </p>
                <p className="text-xs text-charcoal-muted mt-1">
                  Or press <kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[10px]">Space</kbd> / <kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[10px]">Enter</kbd>
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Pagination Bar */}
        <div className="px-6 py-3.5 bg-paper border-t border-paper-border/70 flex items-center justify-between">
          <button
            onClick={handlePrev}
            disabled={!prevKanji}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              prevKanji
                ? 'bg-paper-card border border-paper-border text-charcoal hover:bg-paper-muted'
                : 'text-charcoal-muted/40 cursor-not-allowed'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <span className="text-xs text-charcoal-muted">
            <span className="hidden sm:inline">Use </span>
            <kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[10px]">←</kbd>
            {' '}<kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[10px]">→</kbd>
            <span className="hidden sm:inline"> to navigate</span>
          </span>

          <button
            onClick={handleNext}
            disabled={!nextKanji}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              nextKanji
                ? 'bg-paper-card border border-paper-border text-charcoal hover:bg-paper-muted'
                : 'text-charcoal-muted/40 cursor-not-allowed'
            }`}
          >
            <span>Next</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  )
}
