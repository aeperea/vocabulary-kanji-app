import React from 'react'
import { KanjiItem } from '../../types'

interface KanjiCardProps {
  kanji: KanjiItem
  onClick: () => void
  showChapter?: boolean
}

export const KanjiCard: React.FC<KanjiCardProps> = ({ kanji, onClick, showChapter = false }) => {
  return (
    <button
      onClick={onClick}
      className="group relative flex flex-col justify-between p-4 bg-paper-card rounded-2xl border border-paper-border hover:border-accent/40 shadow-soft hover:shadow-soft-md transition-all duration-200 text-left cursor-pointer active:scale-[0.98]"
    >
      {/* Top: Stroke count & Chapter tag */}
      <div className="flex items-center justify-between w-full text-xs text-charcoal-muted mb-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[11px] bg-paper-muted px-1.5 py-0.5 rounded">
            {kanji.strokeCount} strokes
          </span>
          {kanji.radical && (
            <span className="text-[11px] text-charcoal-muted hidden sm:inline">Rad: {kanji.radical}</span>
          )}
        </div>
        {showChapter && (
          <span className="text-[10px] font-semibold text-accent bg-accent-surface px-1.5 py-0.5 rounded border border-accent/20">
            Ch. {kanji.chapter}
          </span>
        )}
      </div>

      {/* Main Kanji Character */}
      <div className="py-2 text-center">
        <span className="font-japanese text-5xl font-bold text-charcoal group-hover:text-accent group-hover:scale-105 transition-transform duration-200 inline-block leading-none">
          {kanji.character}
        </span>
      </div>

      {/* Meanings */}
      <div className="mt-2 text-center">
        <p className="text-sm font-semibold text-charcoal truncate" title={kanji.meanings.join(', ')}>
          {kanji.meanings.join(', ')}
        </p>
      </div>

      {/* Readings snippet */}
      <div className="mt-3 pt-2.5 border-t border-paper-border/60 flex flex-col gap-1 text-[11px] text-charcoal-light">
        {kanji.onyomi.length > 0 && (
          <div className="flex items-baseline gap-1.5 overflow-hidden">
            <span className="text-[10px] uppercase font-bold text-accent/80 flex-shrink-0">On</span>
            <span className="font-japanese text-charcoal truncate">
              {kanji.onyomi.join('・')}
            </span>
          </div>
        )}
        {kanji.kunyomi.length > 0 && (
          <div className="flex items-baseline gap-1.5 overflow-hidden">
            <span className="text-[10px] uppercase font-bold text-teal-700/80 flex-shrink-0">Kun</span>
            <span className="font-japanese text-charcoal truncate">
              {kanji.kunyomi.join('・')}
            </span>
          </div>
        )}
      </div>

      {/* Example count badge */}
      <div className="mt-2 text-right">
        <span className="text-[10px] text-charcoal-muted group-hover:text-accent transition-colors">
          {kanji.examples.length} examples &rarr;
        </span>
      </div>
    </button>
  )
}
