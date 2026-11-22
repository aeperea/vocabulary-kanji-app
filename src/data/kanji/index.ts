import { KanjiItem } from '../../types'
import { CHAPTER_3_KANJI } from './chapter3'
import { CHAPTER_4_KANJI } from './chapter4'
import { CHAPTER_5_KANJI } from './chapter5'
import { CHAPTER_6_KANJI } from './chapter6'
import { CHAPTER_7_KANJI } from './chapter7'
import { CHAPTER_8_KANJI } from './chapter8'
import { CHAPTER_9_KANJI } from './chapter9'
import { CHAPTER_10_KANJI } from './chapter10'
import { CHAPTER_11_KANJI } from './chapter11'
import { CHAPTER_12_KANJI } from './chapter12'

const KANJI_BY_CHAPTER: Record<number, KanjiItem[]> = {
  3: CHAPTER_3_KANJI,
  4: CHAPTER_4_KANJI,
  5: CHAPTER_5_KANJI,
  6: CHAPTER_6_KANJI,
  7: CHAPTER_7_KANJI,
  8: CHAPTER_8_KANJI,
  9: CHAPTER_9_KANJI,
  10: CHAPTER_10_KANJI,
  11: CHAPTER_11_KANJI,
  12: CHAPTER_12_KANJI,
}

export function getKanjiByChapter(chapterNumber: number): KanjiItem[] {
  return KANJI_BY_CHAPTER[chapterNumber] || []
}

export function getKanjiById(id: string): KanjiItem | undefined {
  for (const list of Object.values(KANJI_BY_CHAPTER)) {
    const found = list.find((k) => k.id === id)
    if (found) return found
  }
  return undefined
}
