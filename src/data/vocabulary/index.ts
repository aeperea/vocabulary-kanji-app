import { VocabularyItem } from '../../types'
import { CHAPTER_1_VOCAB } from './chapter1'
import { CHAPTER_2_VOCAB } from './chapter2'
import { CHAPTER_3_VOCAB } from './chapter3'
import { CHAPTER_4_VOCAB } from './chapter4'
import { CHAPTER_5_VOCAB } from './chapter5'
import { CHAPTER_6_VOCAB } from './chapter6'
import { CHAPTER_7_VOCAB } from './chapter7'
import { CHAPTER_8_VOCAB } from './chapter8'
import { CHAPTER_9_VOCAB } from './chapter9'
import { CHAPTER_10_VOCAB } from './chapter10'
import { CHAPTER_11_VOCAB } from './chapter11'
import { CHAPTER_12_VOCAB } from './chapter12'

const VOCAB_BY_CHAPTER: Record<number, VocabularyItem[]> = {
  1: CHAPTER_1_VOCAB,
  2: CHAPTER_2_VOCAB,
  3: CHAPTER_3_VOCAB,
  4: CHAPTER_4_VOCAB,
  5: CHAPTER_5_VOCAB,
  6: CHAPTER_6_VOCAB,
  7: CHAPTER_7_VOCAB,
  8: CHAPTER_8_VOCAB,
  9: CHAPTER_9_VOCAB,
  10: CHAPTER_10_VOCAB,
  11: CHAPTER_11_VOCAB,
  12: CHAPTER_12_VOCAB,
}

export function getVocabularyByChapter(chapterNumber: number): VocabularyItem[] {
  return VOCAB_BY_CHAPTER[chapterNumber] || []
}

export function getVocabularyById(id: string): VocabularyItem | undefined {
  for (const list of Object.values(VOCAB_BY_CHAPTER)) {
    const found = list.find((v) => v.id === id)
    if (found) return found
  }
  return undefined
}
