import React from 'react'

interface KanjiIconProps {
  className?: string
}

/**
 * Displays the kanji character 「漢」 sized and aligned to drop in cleanly
 * alongside Lucide icons (accepts standard w-* / h-* / text-* classes).
 */
export const KanjiIcon: React.FC<KanjiIconProps> = ({ className = 'w-4 h-4' }) => {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`inline-block flex-shrink-0 select-none ${className}`}
    >
      <text
        x="12"
        y="12.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill="currentColor"
        fontSize="19"
        fontWeight="700"
        style={{
          fontFamily:
            "'Noto Sans JP', 'BIZ UDPGothic', 'Hiragino Sans', 'Yu Gothic', sans-serif",
        }}
      >
        漢
      </text>
    </svg>
  )
}
