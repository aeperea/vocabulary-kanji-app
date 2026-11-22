import React from 'react'

interface JapaneseTextProps {
  text: string
  className?: string
  kanjiClassName?: string
  kanaClassName?: string
  as?: React.ElementType
  boldKanji?: boolean
  scaleKanji?: boolean
}

// Unicode ranges for Kanji: CJK Unified Ideographs, Extension A, and Compatibility Ideographs
const KANJI_REGEX = /([\u4E00-\u9FAF\u3400-\u4DBF\uF900-\uFAFF]+)/g

export const JapaneseText: React.FC<JapaneseTextProps> = ({
  text,
  className = '',
  kanjiClassName = '',
  kanaClassName = '',
  as: Component = 'span',
  boldKanji = true,
  scaleKanji = true,
}) => {
  if (!text) return null

  // Split text by kanji chunks while preserving delimiters
  const parts = text.split(KANJI_REGEX)

  return (
    <Component className={`font-japanese tracking-normal ${className}`}>
      {parts.map((part, index) => {
        if (!part) return null

        const isKanji = /[\u4E00-\u9FAF\u3400-\u4DBF\uF900-\uFAFF]/.test(part)

        if (isKanji) {
          const kanjiStyles = [
            boldKanji ? 'font-bold' : '',
            scaleKanji ? 'text-[1.18em] inline-block leading-none align-baseline' : '',
            kanjiClassName,
          ]
            .filter(Boolean)
            .join(' ')

          return (
            <span key={index} className={kanjiStyles} lang="ja">
              {part}
            </span>
          )
        }

        return (
          <span key={index} className={`align-baseline ${kanaClassName}`} lang="ja">
            {part}
          </span>
        )
      })}
    </Component>
  )
}
