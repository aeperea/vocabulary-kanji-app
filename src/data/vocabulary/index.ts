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
import { CHAPTER_13_VOCAB } from './chapter13'
import { CHAPTER_14_VOCAB } from './chapter14'
import { CHAPTER_15_VOCAB } from './chapter15'
import { CHAPTER_16_VOCAB } from './chapter16'
import { CHAPTER_17_VOCAB } from './chapter17'
import { CHAPTER_18_VOCAB } from './chapter18'
import { CHAPTER_19_VOCAB } from './chapter19'
import { CHAPTER_20_VOCAB } from './chapter20'
import { CHAPTER_21_VOCAB } from './chapter21'
import { CHAPTER_22_VOCAB } from './chapter22'
import { CHAPTER_23_VOCAB } from './chapter23'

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
  13: CHAPTER_13_VOCAB,
  14: CHAPTER_14_VOCAB,
  15: CHAPTER_15_VOCAB,
  16: CHAPTER_16_VOCAB,
  17: CHAPTER_17_VOCAB,
  18: CHAPTER_18_VOCAB,
  19: CHAPTER_19_VOCAB,
  20: CHAPTER_20_VOCAB,
  21: CHAPTER_21_VOCAB,
  22: CHAPTER_22_VOCAB,
  23: CHAPTER_23_VOCAB,
}

export function getVocabularyByChapter(chapterNumber: number): VocabularyItem[] {
  return VOCAB_BY_CHAPTER[chapterNumber] || []
}

export const ALL_VOCABULARY: VocabularyItem[] = Object.values(VOCAB_BY_CHAPTER).flat()

export function getAllVocabulary(): VocabularyItem[] {
  return ALL_VOCABULARY
}

export function getVocabularyById(id: string): VocabularyItem | undefined {
  for (const list of Object.values(VOCAB_BY_CHAPTER)) {
    const found = list.find((v) => v.id === id)
    if (found) return found
  }
  return undefined
}
