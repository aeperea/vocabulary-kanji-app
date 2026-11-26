import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
  LayoutGrid,
  Sparkles,
  Play,
  Pause,
} from 'lucide-react'
import { KanjiItem } from '../../types'
import { JapaneseText } from '../JapaneseText'
import { AudioPlayButton } from '../AudioPlayButton'
import { getKanjiSpeechReadings } from '../../hooks/useJapaneseSpeech'
import { useSettings } from '../../context/SettingsContext'
import { useAutoplaySequence } from '../../hooks/useAutoplaySequence'

interface KanjiSequenceStudyProps {
  kanjiList: KanjiItem[]
  onExit: () => void
}

export const KanjiSequenceStudy: React.FC<KanjiSequenceStudyProps> = ({
  kanjiList,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isRevealed, setIsRevealed] = useState(true)
  const [activeExampleIndex, setActiveExampleIndex] = useState<number | null>(null)
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)
  const { settings } = useSettings()

  const currentKanji = kanjiList[currentIndex]
  const total = kanjiList.length
  const progressPercent = Math.round(((currentIndex + 1) / total) * 100)

  const {
    isRunning: isAutoplayRunning,
    countdown: exampleCountdown,
    toggle: toggleExampleAutoplay,
    stop: stopExampleAutoplay,
    start: startExampleAutoplay,
  } = useAutoplaySequence({
    totalItems: currentKanji?.examples.length || 0,
    currentIndex: activeExampleIndex ?? 0,
    onIndexChange: (idx) => {
      setActiveExampleIndex(idx)
    },
    getAudioText: (idx) => {
      const ex = currentKanji?.examples[idx]
      return ex ? ex.reading || ex.word : ''
    },
    getTrackId: (idx) => {
      return `kanji-seq-ex-${currentKanji?.id}-${idx}`
    },
    intervalSeconds: settings.autoplayInterval,
    speechRate: settings.speechRate,
    onFinish: () => {
      setActiveExampleIndex(null)
    },
  })

  // Reset reveal and autoplay when index changes
  useEffect(() => {
    setIsRevealed(true)
    setActiveExampleIndex(null)
    stopExampleAutoplay()
  }, [currentIndex, stopExampleAutoplay])

  const kanjiReadingsInfo = currentKanji
    ? getKanjiSpeechReadings(currentKanji)
    : null

  const handleNext = useCallback(() => {
    if (currentIndex < total - 1) {
      setCurrentIndex((i) => i + 1)
    }
  }, [currentIndex, total])

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((i) => i - 1)
    }
  }, [currentIndex])

  const handleToggleReveal = useCallback(() => {
    setIsRevealed((prev) => !prev)
  }, [])

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        handleNext()
      } else if (e.key === 'ArrowLeft') {
        handlePrev()
      } else if (e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowDown') {
        e.preventDefault()
        handleToggleReveal()
      } else if (e.key === 'Escape') {
        onExit()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [handleNext, handlePrev, handleToggleReveal, onExit])

  // Touch Swipe Handlers for Mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return
    const diffX = touchStartX.current - e.changedTouches[0].clientX
    const diffY = touchStartY.current - e.changedTouches[0].clientY

    // Ensure horizontal gesture dominant
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 45) {
      if (diffX > 0) {
        // Swipe left -> Next
        handleNext()
      } else {
        // Swipe right -> Previous
        handlePrev()
      }
    }
    touchStartX.current = null
    touchStartY.current = null
  }

  if (!currentKanji) {
    return (
      <div className="text-center py-16">
        <p className="text-charcoal-muted">No kanji available for sequence study.</p>
        <button
          onClick={onExit}
          className="mt-4 px-4 py-2 bg-accent text-white rounded-xl text-sm font-medium"
        >
          Return to Grid View
        </button>
      </div>
    )
  }

  return (
    <div
      className="max-w-xl mx-auto px-4 pb-12 animate-fade-in select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Controls: Exit & Progress */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onExit}
          className="flex items-center gap-1.5 text-xs font-medium text-charcoal-light hover:text-charcoal px-3 py-1.5 rounded-lg bg-paper-card border border-paper-border hover:bg-paper-muted transition-colors"
        >
          <LayoutGrid className="w-3.5 h-3.5" />
          <span>Exit to Grid</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-charcoal">
            Kanji {currentIndex + 1} of {total}
          </span>
          <span className="text-xs text-charcoal-muted">({progressPercent}%)</span>
        </div>

        <button
          onClick={() => setCurrentIndex(0)}
          title="Restart from beginning"
          className="p-1.5 text-charcoal-muted hover:text-charcoal rounded-lg hover:bg-paper-card transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-paper-border/60 rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-accent transition-all duration-300 ease-out rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* Main Flashcard */}
      <div
        onClick={handleToggleReveal}
        className="relative bg-paper-card rounded-3xl border border-paper-border shadow-soft-md hover:shadow-soft-lg transition-all duration-200 cursor-pointer overflow-hidden group min-h-[460px] flex flex-col justify-between"
      >
        {/* Subtle Watermark or Stroke indicator */}
        <div className="p-6 pb-2 flex items-center justify-between text-xs text-charcoal-muted">
          <span className="font-mono bg-paper-muted px-2 py-0.5 rounded text-[11px]">
            {currentKanji.strokeCount} strokes
          </span>
          <span className="text-xs text-accent font-medium flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Genki Ch. {currentKanji.chapter}</span>
          </span>
        </div>

        {/* Center: Enormous Kanji Character */}
        <div className="py-6 text-center my-auto">
          <div className="inline-block p-6 sm:p-8 rounded-3xl bg-paper/50 group-hover:scale-105 transition-transform duration-200">
            <span className="font-japanese text-8xl sm:text-9xl font-bold text-charcoal leading-none block">
              {currentKanji.character}
            </span>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            <h3 className="text-2xl font-bold text-charcoal">
              {currentKanji.meanings.join(', ')}
            </h3>
            {kanjiReadingsInfo && (
              <AudioPlayButton
                text={kanjiReadingsInfo.speechText}
                id={`kanji-seq-glyph-${currentKanji.id}`}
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

          {/* Readings */}
          <div className="mt-4 flex items-center justify-center gap-6 text-sm">
            {currentKanji.onyomi.length > 0 && (
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-accent tracking-wider block">
                  On'yomi
                </span>
                <div className="flex items-center justify-center gap-1">
                  <span className="font-japanese text-charcoal font-medium text-base">
                    {currentKanji.onyomi.join('・')}
                  </span>
                  <AudioPlayButton
                    text={currentKanji.onyomi.join('、')}
                    id={`kanji-seq-on-${currentKanji.id}`}
                    size="xs"
                    variant="ghost"
                  />
                </div>
              </div>
            )}
            {currentKanji.kunyomi.length > 0 && (
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-teal-700 tracking-wider block">
                  Kun'yomi
                </span>
                <div className="flex items-center justify-center gap-1">
                  <span className="font-japanese text-charcoal font-medium text-base">
                    {currentKanji.kunyomi.join('・')}
                  </span>
                  <AudioPlayButton
                    text={currentKanji.kunyomi.join('、')}
                    id={`kanji-seq-kun-${currentKanji.id}`}
                    size="xs"
                    variant="ghost"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Section: Tap to Reveal Example Words */}
        <div className="p-6 pt-4 border-t border-paper-border/80 bg-paper/40">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-charcoal-muted uppercase tracking-wider">
              Example Compounds ({currentKanji.examples.length})
            </span>

            <div className="flex items-center gap-2">
              {currentKanji.examples.length > 0 && (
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
                  handleToggleReveal()
                }}
                className="text-xs text-accent font-medium flex items-center gap-1 hover:text-accent-hover transition-colors"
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
            <div className="space-y-2 mt-3 animate-fade-in max-h-56 overflow-y-auto pr-1">
              {currentKanji.examples.map((ex, i) => {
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
                        handleToggleReveal()
                      }
                    }}
                    className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-3 transition-all duration-150 cursor-pointer ${
                      isCurrentActive
                        ? 'ring-2 ring-accent bg-accent-surface/70 border-accent shadow-soft'
                        : 'bg-paper-card border-paper-border hover:bg-paper-muted'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0 sm:flex-shrink-0">
                      <AudioPlayButton
                        text={ex.reading || ex.word}
                        id={`kanji-seq-ex-${currentKanji.id}-${i}`}
                        size="xs"
                        variant="soft"
                      />
                      <div className="flex flex-col min-w-0">
                        <div className="text-base font-semibold text-charcoal font-japanese leading-snug">
                          <JapaneseText text={ex.word} />
                        </div>
                        <div className="text-xs text-charcoal-muted font-japanese">
                          {ex.reading}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-2 pl-8 sm:pl-0 sm:text-right min-w-0 sm:flex-1">
                      <span
                        className="text-xs sm:text-sm font-medium text-charcoal-light leading-snug"
                        title={ex.meaning}
                      >
                        {ex.meaning}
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
            <div className="py-6 px-4 rounded-xl border border-dashed border-paper-border text-center bg-paper-card/60">
              <p className="text-xs text-charcoal-light font-medium">
                Tap card to show Genki textbook examples
              </p>
              <p className="text-[11px] text-charcoal-muted mt-0.5">
                Swipe left / right or use arrow keys
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex items-center justify-between gap-4 mt-6">
        <button
          onClick={handlePrev}
          disabled={currentIndex === 0}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl border font-medium text-sm transition-all ${
            currentIndex > 0
              ? 'bg-paper-card border-paper-border text-charcoal hover:bg-paper-muted shadow-soft'
              : 'border-paper-border/50 text-charcoal-muted/30 cursor-not-allowed bg-paper/50'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Previous</span>
        </button>

        <button
          onClick={handleToggleReveal}
          className="flex items-center justify-center gap-1.5 py-3 px-5 rounded-2xl bg-paper border border-paper-border text-charcoal hover:bg-paper-muted text-xs font-semibold shadow-soft"
          title="Toggle Reveal (Spacebar)"
        >
          {isRevealed ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>{isRevealed ? 'Hide' : 'Show'}</span>
        </button>

        <button
          onClick={handleNext}
          disabled={currentIndex === total - 1}
          className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-2xl font-medium text-sm transition-all ${
            currentIndex < total - 1
              ? 'bg-accent text-white hover:bg-accent-hover shadow-soft'
              : 'border-paper-border/50 text-charcoal-muted/30 cursor-not-allowed bg-paper/50'
          }`}
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Keyboard Helper Tips (Desktop) */}
      <div className="hidden sm:flex items-center justify-center gap-4 text-[11px] text-charcoal-muted mt-4">
        <span><kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[10px]">←</kbd> Prev</span>
        <span><kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[10px]">→</kbd> Next</span>
        <span><kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[10px]">Space</kbd> Reveal</span>
        <span><kbd className="px-1.5 py-0.5 bg-paper-card border border-paper-border rounded text-[10px]">Esc</kbd> Exit</span>
      </div>
    </div>
  )
}
