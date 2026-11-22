import { KanjiItem } from '../../types'
import { CHAPTER_3_KANJI } from './chapter3'
import { CHAPTER_4_KANJI } from './chapter4'
import { CHAPTER_5_KANJI } from './chapter5'

const KANJI_BY_CHAPTER: Record<number, KanjiItem[]> = {
  3: CHAPTER_3_KANJI,
  4: CHAPTER_4_KANJI,
  5: CHAPTER_5_KANJI,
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
