import React, { useState, useEffect, useCallback } from 'react'
import { ChevronLeft, ChevronRight, Eye, EyeOff, X, Play, Pause } from 'lucide-react'
import { KanjiItem } from '../../types'
import { JapaneseText } from '../JapaneseText'
import { AudioPlayButton } from '../AudioPlayButton'
import { getKanjiSpeechReadings } from '../../hooks/useJapaneseSpeech'
import { useSettings } from '../../context/SettingsContext'
import { useAutoplaySequence } from '../../hooks/useAutoplaySequence'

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
  const [isRevealed, setIsRevealed] = useState(true)
  const [activeExampleIndex, setActiveExampleIndex] = useState<number | null>(null)
  const { settings } = useSettings()

  const {
    isRunning: isAutoplayRunning,
    countdown: exampleCountdown,
    toggle: toggleExampleAutoplay,
    stop: stopExampleAutoplay,
    start: startExampleAutoplay,
  } = useAutoplaySequence({
    totalItems: kanji?.examples.length || 0,
    currentIndex: activeExampleIndex ?? 0,
    onIndexChange: (idx) => {
      setActiveExampleIndex(idx)
    },
    getAudioText: (idx) => {
      const ex = kanji?.examples[idx]
      return ex ? ex.reading || ex.word : ''
    },
    getTrackId: (idx) => {
      return `kanji-modal-ex-${kanji?.id}-${idx}`
    },
    intervalSeconds: settings.autoplayInterval,
    speechRate: settings.speechRate,
    onFinish: () => {
      setActiveExampleIndex(null)
    },
  })

  // Reset state when active kanji changes
  useEffect(() => {
    setIsRevealed(true)
    setActiveExampleIndex(null)
    stopExampleAutoplay()
  }, [kanji?.id, stopExampleAutoplay])

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (kanji) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [kanji])

  const kanjiReadingsInfo = kanji ? getKanjiSpeechReadings(kanji) : null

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/40 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-paper-card rounded-3xl border border-paper-border shadow-soft-lg overflow-hidden flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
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

            <div className="mt-4 flex items-center justify-center gap-2">
              <h2 className="text-xl sm:text-2xl font-bold text-charcoal">
                {kanji.meanings.join(', ')}
              </h2>
              {kanjiReadingsInfo && (
                <AudioPlayButton
                  text={kanjiReadingsInfo.speechText}
                  id={`kanji-glyph-${kanji.id}`}
                  size="md"
                  variant="pill"
                  label={`Read all kanji readings: ${kanjiReadingsInfo.orderedReadings.join('、')}`}
                />
              )}
            </div>

            {kanjiReadingsInfo && (
              <p className="text-[11px] text-charcoal-muted mt-1">
                Readings:{' '}
                <span className="font-japanese font-medium text-charcoal">
                  {kanjiReadingsInfo.orderedReadings.join('・')}
                </span>
              </p>
            )}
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

              <div className="flex items-center gap-2">
                {kanji.examples.length > 0 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setIsRevealed(true)
                      toggleExampleAutoplay()
                    }}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold shadow-soft transition-all ${
                      isAutoplayRunning
                        ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse'
                        : 'bg-accent hover:bg-accent-hover text-white'
                    }`}
                    title={
                      isAutoplayRunning
                        ? 'Pause autoplay'
                        : 'Autoplay through all example words in sequence'
                    }
                  >
                    {isAutoplayRunning ? (
                      <>
                        <Pause className="w-3 h-3" />
                        <span>
                          {exampleCountdown !== null
                            ? `Next in ${exampleCountdown}s`
                            : 'Speaking'}
                        </span>
                      </>
                    ) : (
                      <>
                        <Play className="w-3 h-3 fill-current" />
                        <span>Autoplay</span>
                      </>
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsRevealed((prev) => !prev)
                  }}
                  className="flex items-center gap-1 text-xs font-medium text-accent hover:text-accent-hover transition-colors"
                  title={isRevealed ? 'Hide example words' : 'Show example words'}
                >
                  {isRevealed ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Hide</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Show</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {isRevealed ? (
              <div className="space-y-2.5 animate-fade-in">
                {kanji.examples.map((example, i) => {
                  const isCurrentActive =
                    isAutoplayRunning && activeExampleIndex === i

                  return (
                    <div
                      key={i}
                      onClick={(e) => {
                        if (isAutoplayRunning) {
                          e.stopPropagation()
                          setActiveExampleIndex(i)
                          startExampleAutoplay(i)
                        } else {
                          setIsRevealed(false)
                        }
                      }}
                      className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4 transition-all duration-150 cursor-pointer ${
                        isCurrentActive
                          ? 'ring-2 ring-accent bg-accent-surface/70 border-accent shadow-soft'
                          : 'bg-paper border-paper-border hover:bg-paper-muted'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 sm:flex-shrink-0">
                        <AudioPlayButton
                          text={example.reading || example.word}
                          id={`kanji-modal-ex-${kanji.id}-${i}`}
                          size="xs"
                          variant="soft"
                        />
                        <div className="flex flex-col min-w-0">
                          <span className="text-lg font-medium text-charcoal font-japanese leading-snug">
                            <JapaneseText text={example.word} />
                          </span>
                          <span className="text-xs text-charcoal-muted font-japanese">
                            {example.reading}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:justify-end gap-2 pl-8 sm:pl-0 sm:text-right min-w-0 sm:flex-1">
                        <span
                          className="text-xs sm:text-sm font-medium text-charcoal-light leading-snug"
                          title={example.meaning}
                        >
                          {example.meaning}
                        </span>
                        {isCurrentActive && exampleCountdown !== null && (
                          <span className="text-[10px] font-mono text-accent bg-accent-surface px-1.5 py-0.5 rounded border border-accent/20 flex-shrink-0">
                            {exampleCountdown}s
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="py-8 px-4 rounded-2xl bg-paper/50 border border-dashed border-paper-border text-center">
                <p className="text-sm text-charcoal-light font-medium">
                  Tap anywhere to show example words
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
