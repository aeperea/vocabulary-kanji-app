import { VocabularyItem } from '../../types'
import { CHAPTER_1_VOCAB } from './chapter1'
import { CHAPTER_2_VOCAB } from './chapter2'
import { CHAPTER_3_VOCAB } from './chapter3'
import { CHAPTER_4_VOCAB } from './chapter4'
import { CHAPTER_5_VOCAB } from './chapter5'

const VOCAB_BY_CHAPTER: Record<number, VocabularyItem[]> = {
  1: CHAPTER_1_VOCAB,
  2: CHAPTER_2_VOCAB,
  3: CHAPTER_3_VOCAB,
  4: CHAPTER_4_VOCAB,
  5: CHAPTER_5_VOCAB,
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
