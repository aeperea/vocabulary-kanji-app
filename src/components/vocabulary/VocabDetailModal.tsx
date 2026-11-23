import React, { useEffect, useRef } from 'react'
import { ChevronLeft, ChevronRight, X, Sparkles, Volume2, Play, Pause } from 'lucide-react'
import {
  VocabularyItem,
  VOCAB_CATEGORY_LABELS,
  VOCAB_SECTION_LABELS,
} from '../../types'
import { JapaneseText } from '../JapaneseText'
import { AudioPlayButton } from '../AudioPlayButton'

interface VocabDetailModalProps {
  item: VocabularyItem | null
  currentIndex: number
  totalCount: number
  isOpen: boolean
  onClose: () => void
  onPrev: () => void
  onNext: () => void
  isAutoplayRunning?: boolean
  autoplayCountdown?: number | null
  onToggleAutoplay?: () => void
}

export const VocabDetailModal: React.FC<VocabDetailModalProps> = ({
  item,
  currentIndex,
  totalCount,
  isOpen,
  onClose,
  onPrev,
  onNext,
  isAutoplayRunning = false,
  autoplayCountdown = null,
  onToggleAutoplay,
}) => {
  const touchStartX = useRef<number | null>(null)
  const touchStartY = useRef<number | null>(null)

  // Keyboard navigation
  useEffect(() => {
    if (!isOpen || !item) return

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault()
        onPrev()
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault()
        onNext()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, item, onClose, onPrev, onNext])

  // Prevent background scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  if (!isOpen || !item) return null

  const catInfo = VOCAB_CATEGORY_LABELS[item.category]
  const secInfo = item.sectionType ? VOCAB_SECTION_LABELS[item.sectionType] : null

  // Touch swipe support for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX
    touchStartY.current = e.touches[0].clientY
  }

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return
    const diffX = touchStartX.current - e.changedTouches[0].clientX
    const diffY = touchStartY.current - e.changedTouches[0].clientY

    // Ensure horizontal gesture dominant
    if (Math.abs(diffX) > Math.abs(diffY) && Math.abs(diffX) > 40) {
      if (diffX > 0) {
        onNext()
      } else {
        onPrev()
      }
    }
    touchStartX.current = null
    touchStartY.current = null
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/50 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md bg-paper-card rounded-3xl border border-paper-border shadow-soft-lg overflow-hidden flex flex-col max-h-[92vh] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {/* Top Header Bar */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-paper-border bg-paper">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent bg-accent-surface px-2.5 py-1 rounded-full border border-accent/20 flex items-center gap-1">
              <Volume2 className="w-3.5 h-3.5" />
              <span>Ch. {item.chapter} &bull; {currentIndex + 1} of {totalCount}</span>
            </span>

            {secInfo && item.sectionType !== 'main' && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                {secInfo.badge}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {onToggleAutoplay && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleAutoplay()
                }}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold shadow-soft transition-all ${
                  isAutoplayRunning
                    ? 'bg-amber-600 hover:bg-amber-700 text-white animate-pulse'
                    : 'bg-accent hover:bg-accent-hover text-white'
                }`}
                title={isAutoplayRunning ? 'Pause autoplay' : 'Start autoplay'}
              >
                {isAutoplayRunning ? (
                  <>
                    <Pause className="w-3 h-3" />
                    <span>{autoplayCountdown !== null ? `${autoplayCountdown}s` : 'Playing'}</span>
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
              onClick={onClose}
              className="p-1.5 rounded-full text-charcoal-muted hover:text-charcoal hover:bg-paper-muted transition-colors"
              title="Close (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 text-center select-none">
          {/* Subcategory & Dialogue indicator */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 mb-4">
            {catInfo && (
              <span
                className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${catInfo.color}`}
              >
                {catInfo.label}
              </span>
            )}
            {item.subCategory && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-paper-muted text-charcoal-light font-medium">
                {item.subCategory}
              </span>
            )}
            {item.dialogueWord && (
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-medium flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-600" />
                <span>Dialogue Word (*)</span>
              </span>
            )}
          </div>

          {/* Main Japanese Word Form */}
          <div className="py-3">
            <div className="flex items-center justify-center gap-3 mb-3">
              <h2 className="text-4xl sm:text-5xl font-bold text-charcoal font-japanese leading-tight tracking-wide">
                <JapaneseText text={item.word} />
              </h2>
              <AudioPlayButton
                text={item.reading || item.word}
                id={`vocab-word-${item.id}`}
                size="md"
                variant="pill"
              />
            </div>

            {/* Pure Kana Reading */}
            <div className="py-1.5 px-4 rounded-xl bg-paper-muted inline-block border border-paper-border/60">
              <span className="text-xs text-charcoal-muted block text-[10px] uppercase font-semibold tracking-wider">
                Reading
              </span>
              <span className="text-2xl font-japanese font-medium text-accent">
                {item.reading}
              </span>
            </div>
          </div>

          {/* English Meaning */}
          <div className="mt-5 pt-4 border-t border-paper-border">
            <span className="text-[10px] uppercase font-bold text-charcoal-muted tracking-wider block mb-1">
              English Meaning
            </span>
            <p className="text-xl font-semibold text-charcoal leading-snug">
              {item.meaning}
            </p>
            {item.notes && (
              <p className="text-xs text-charcoal-muted mt-2.5 italic bg-paper-muted/50 p-2 rounded-lg">
                Note: {item.notes}
              </p>
            )}
          </div>

          {/* Mobile Swipe Tip */}
          <div className="mt-4 text-[11px] text-charcoal-muted/70">
            Swipe left/right or use buttons to navigate
          </div>
        </div>

        {/* Bottom Navigation Buttons */}
        <div className="p-4 border-t border-paper-border bg-paper flex items-center justify-between gap-3">
          <button
            onClick={onPrev}
            disabled={currentIndex === 0}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-2xl border text-sm font-semibold transition-all ${
              currentIndex > 0
                ? 'bg-paper-card text-charcoal border-paper-border active:scale-95 hover:bg-paper-muted shadow-soft'
                : 'text-charcoal-muted/40 border-paper-border/40 cursor-not-allowed opacity-50'
            }`}
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            onClick={onNext}
            disabled={currentIndex === totalCount - 1}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 px-4 rounded-2xl text-sm font-semibold transition-all ${
              currentIndex < totalCount - 1
                ? 'bg-accent text-white active:scale-95 hover:bg-accent-hover shadow-soft'
                : 'bg-paper text-charcoal-muted/40 border border-paper-border/40 cursor-not-allowed opacity-50'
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
