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
import { CHAPTER_13_KANJI } from './chapter13'
import { CHAPTER_14_KANJI } from './chapter14'
import { CHAPTER_15_KANJI } from './chapter15'
import { CHAPTER_16_KANJI } from './chapter16'
import { CHAPTER_17_KANJI } from './chapter17'
import { CHAPTER_18_KANJI } from './chapter18'
import { CHAPTER_19_KANJI } from './chapter19'
import { CHAPTER_20_KANJI } from './chapter20'
import { CHAPTER_21_KANJI } from './chapter21'
import { CHAPTER_22_KANJI } from './chapter22'
import { CHAPTER_23_KANJI } from './chapter23'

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
  13: CHAPTER_13_KANJI,
  14: CHAPTER_14_KANJI,
  15: CHAPTER_15_KANJI,
  16: CHAPTER_16_KANJI,
  17: CHAPTER_17_KANJI,
  18: CHAPTER_18_KANJI,
  19: CHAPTER_19_KANJI,
  20: CHAPTER_20_KANJI,
  21: CHAPTER_21_KANJI,
  22: CHAPTER_22_KANJI,
  23: CHAPTER_23_KANJI,
}

export function getKanjiByChapter(chapterNumber: number): KanjiItem[] {
  return KANJI_BY_CHAPTER[chapterNumber] || []
}

export const ALL_KANJI: KanjiItem[] = Object.values(KANJI_BY_CHAPTER).flat()

export function getAllKanji(): KanjiItem[] {
  return ALL_KANJI
}

export function getKanjiById(id: string): KanjiItem | undefined {
  for (const list of Object.values(KANJI_BY_CHAPTER)) {
    const found = list.find((k) => k.id === id)
    if (found) return found
  }
  return undefined
}
