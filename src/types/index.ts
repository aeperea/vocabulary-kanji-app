export type VocabCategory =
  | 'noun'
  | 'u-verb'
  | 'ru-verb'
  | 'irr-verb'
  | 'i-adj'
  | 'na-adj'
  | 'adverb'
  | 'expression'
  | 'number-counter'
  | 'phrase'
  | 'other'

export type VocabSectionType =
  | 'main'
  | 'additional'
  | 'useful-expressions'
  | 'culture-notes'

export interface VocabCategoryInfo {
  label: string
  shortLabel: string
  color: string
}

export const VOCAB_SECTION_LABELS: Record<
  VocabSectionType,
  { label: string; badge: string; color: string }
> = {
  main: { label: 'Main Vocabulary', badge: 'Main', color: 'bg-stone-700 text-white' },
  additional: { label: 'Additional Vocabulary', badge: 'Additional', color: 'bg-emerald-700 text-white' },
  'useful-expressions': { label: 'Useful Expressions', badge: 'Expressions', color: 'bg-amber-700 text-white' },
  'culture-notes': { label: 'Culture Notes', badge: 'Culture', color: 'bg-purple-700 text-white' },
}

export const VOCAB_CATEGORY_LABELS: Record<VocabCategory, VocabCategoryInfo> = {
  noun: { label: 'Noun', shortLabel: 'N', color: 'bg-stone-100 text-stone-700 border-stone-200' },
  'u-verb': { label: 'U-Verb', shortLabel: 'U-V', color: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  'ru-verb': { label: 'Ru-Verb', shortLabel: 'Ru-V', color: 'bg-teal-50 text-teal-800 border-teal-200' },
  'irr-verb': { label: 'Irregular Verb', shortLabel: 'Irr-V', color: 'bg-cyan-50 text-cyan-800 border-cyan-200' },
  'i-adj': { label: 'い-Adjective', shortLabel: 'い-Adj', color: 'bg-amber-50 text-amber-800 border-amber-200' },
  'na-adj': { label: 'な-Adjective', shortLabel: 'な-Adj', color: 'bg-orange-50 text-orange-800 border-orange-200' },
  adverb: { label: 'Adverb', shortLabel: 'Adv', color: 'bg-purple-50 text-purple-800 border-purple-200' },
  expression: { label: 'Expression', shortLabel: 'Expr', color: 'bg-blue-50 text-blue-800 border-blue-200' },
  'number-counter': { label: 'Number / Counter', shortLabel: 'Num', color: 'bg-slate-100 text-slate-700 border-slate-200' },
  phrase: { label: 'Phrase', shortLabel: 'Phr', color: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  other: { label: 'Other', shortLabel: 'Other', color: 'bg-gray-100 text-gray-700 border-gray-200' },
}

export interface KanjiExample {
  word: string
  reading: string
  meaning: string
}

export interface KanjiItem {
  id: string
  character: string
  chapter: number
  strokeCount: number
  meanings: string[]
  onyomi: string[] // Katakana
  kunyomi: string[] // Hiragana
  radical?: string
  examples: KanjiExample[]
}

export interface VocabularyItem {
  id: string
  chapter: number
  word: string // Written form (with Kanji if applicable)
  reading: string // Pure Kana reading
  meaning: string
  category: VocabCategory
  sectionType?: VocabSectionType
  subCategory?: string
  dialogueWord?: boolean
  notes?: string
}

export interface Chapter {
  id: number
  number: number
  volume: 1 | 2
  titleEn: string
  titleJp: string
  description: string
  hasKanji: boolean
  isPopulated: boolean
  kanjiCount: number
  vocabCount: number
}
