import { useState, useEffect, useCallback } from 'react'
import { getStoredSpeechRate } from '../context/SettingsContext'
import { KanjiItem } from '../types'

/**
 * Cleans Japanese vocabulary readings / kanji compounds for clean TTS synthesis:
 * - Replaces slashes with slight pauses (Japanese comma 、)
 * - Removes tildes (～, 〜) so TTS doesn't read them as "kara" or "nyoro"
 * - Removes grammatical particles in parentheses like （～を） or （～に）
 * - Removes asterisks, bullets, and stray brackets
 */
export function cleanJapaneseForSpeech(raw: string): string {
  if (!raw) return ''

  return raw
    // Turn slashes into a short pause / comma (e.g., "まいねん / まいとし")
    .replace(/[/／]/g, '、')
    // Remove grammatical parenthetical notes e.g., （～を）, （～に）, （～が）, (to ...)
    .replace(/（[～〜\s]*[をにはがでともへ]*\s*）/g, '')
    .replace(/\([～〜\s]*[をにはがでともへ]*\s*\)/g, '')
    // Strip parenthetical brackets but keep contents for word variants e.g. あんぜん（な） -> あんぜんな
    .replace(/[（）\(\)]/g, '')
    // Remove tildes and hyphens
    .replace(/[～〜~-]/g, '')
    // Remove dialogue asterisks, bullets, dots
    .replace(/[\*・\.]/g, '')
    .trim()
}

/**
 * Returns the kanji readings in optimal learning order (most popular / primary taught reading first),
 * separated by natural pauses for speech synthesis.
 *
 * Heuristic:
 * - If the chapter's first example compound uses a Kun'yomi reading,
 *   Kun'yomi readings are placed first, followed by On'yomi.
 * - Otherwise, On'yomi readings are placed first, followed by Kun'yomi.
 */
export function getKanjiSpeechReadings(kanji: KanjiItem): {
  orderedReadings: string[]
  speechText: string
  primaryType: 'kun' | 'on'
} {
  const kun = kanji.kunyomi || []
  const on = kanji.onyomi || []

  if (kun.length === 0) {
    return {
      orderedReadings: on,
      speechText: on.join('、'),
      primaryType: 'on',
    }
  }
  if (on.length === 0) {
    return {
      orderedReadings: kun,
      speechText: kun.join('、'),
      primaryType: 'kun',
    }
  }

  // Check whether the first example compound uses Kun'yomi or On'yomi
  const firstEx = kanji.examples[0]
  let preferKun = false
  if (firstEx) {
    preferKun = kun.some((k) => {
      const cleanK = k.replace(/[\.・\s]/g, '')
      return firstEx.reading.includes(cleanK)
    })
  }

  const ordered = preferKun ? [...kun, ...on] : [...on, ...kun]
  return {
    orderedReadings: ordered,
    speechText: ordered.join('、'),
    primaryType: preferKun ? 'kun' : 'on',
  }
}

// Module-level state & listener store so all audio buttons stay in sync
let activeId: string | null = null
let activeUtterance: SpeechSynthesisUtterance | null = null
const stateListeners = new Set<(id: string | null) => void>()

function notifyListeners(id: string | null) {
  activeId = id
  stateListeners.forEach((listener) => listener(id))
}

// Voice cache
let cachedVoices: SpeechSynthesisVoice[] = []

function loadVoices(): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return []
  }
  if (cachedVoices.length === 0) {
    cachedVoices = window.speechSynthesis.getVoices()
  }
  return cachedVoices
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  loadVoices()
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoices = window.speechSynthesis.getVoices()
  }
}

/**
 * Finds the highest quality Japanese voice available on the device
 */
export function getBestJapaneseVoice(): SpeechSynthesisVoice | null {
  const voices = loadVoices()
  if (!voices || voices.length === 0) return null

  const jaVoices = voices.filter(
    (v) => v.lang === 'ja-JP' || v.lang.toLowerCase().startsWith('ja')
  )
  if (jaVoices.length === 0) return null

  // Priority 1: High quality iOS / macOS Japanese voices (Kyoko / Otoya)
  const kyoko = jaVoices.find(
    (v) => v.name.includes('Kyoko') || v.name.includes('京子')
  )
  if (kyoko) return kyoko

  const otoya = jaVoices.find(
    (v) => v.name.includes('Otoya') || v.name.includes('音也')
  )
  if (otoya) return otoya

  // Priority 2: Google Japanese (Android / Chrome)
  const google = jaVoices.find(
    (v) =>
      v.name.toLowerCase().includes('google') || v.name.includes('日本語')
  )
  if (google) return google

  // Priority 3: Enhanced / Siri / Premium voices
  const enhanced = jaVoices.find(
    (v) =>
      v.name.includes('Siri') ||
      v.name.includes('Enhanced') ||
      v.name.includes('Premium')
  )
  if (enhanced) return enhanced

  // Priority 4: System default Japanese voice
  const defaultJa = jaVoices.find((v) => v.default)
  if (defaultJa) return defaultJa

  return jaVoices[0]
}

/**
 * Cancels any currently playing Japanese speech
 */
export function stopJapaneseSpeech() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel()
    if (activeUtterance) {
      activeUtterance = null
    }
    notifyListeners(null)
  }
}

export interface SpeechOptions {
  rate?: number
  force?: boolean
  onEnd?: () => void
  onError?: () => void
}

/**
 * Standalone speech function callable outside React components
 */
export function speakJapanese(
  text: string,
  id?: string,
  optionsOrRate?: SpeechOptions | number
): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return
  }

  const trackId = id || text

  // Options normalization
  const options: SpeechOptions =
    typeof optionsOrRate === 'number'
      ? { rate: optionsOrRate }
      : optionsOrRate || {}

  const rate = options.rate ?? getStoredSpeechRate()

  // If already playing this exact item, toggle off (stop) unless force is true
  if (activeId === trackId && !options.force) {
    stopJapaneseSpeech()
    return
  }

  // Cancel prior speech only if speech synthesis is actively running or pending
  if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
    window.speechSynthesis.cancel()
  }

  // Resume in case mobile Safari suspended audio
  if (window.speechSynthesis.paused) {
    window.speechSynthesis.resume()
  }

  const cleanText = cleanJapaneseForSpeech(text)
  if (!cleanText) return

  const utterance = new SpeechSynthesisUtterance(cleanText)
  utterance.lang = 'ja-JP'
  utterance.rate = rate

  const voice = getBestJapaneseVoice()
  if (voice) {
    utterance.voice = voice
  }

  // Watchdog timer in case iOS Safari drops onend event
  const estimatedDuration = Math.max(
    3000,
    Math.round((cleanText.length * 600) / (rate || 0.85)) + 1500
  )
  let timerCleared = false
  const safetyTimer = setTimeout(() => {
    if (!timerCleared && activeId === trackId) {
      timerCleared = true
      notifyListeners(null)
      activeUtterance = null
      options.onEnd?.()
    }
  }, estimatedDuration)

  utterance.onstart = () => {
    notifyListeners(trackId)
  }

  utterance.onend = () => {
    if (!timerCleared) {
      timerCleared = true
      clearTimeout(safetyTimer)
      if (activeId === trackId) {
        notifyListeners(null)
      }
      activeUtterance = null
      options.onEnd?.()
    }
  }

  utterance.onerror = () => {
    if (!timerCleared) {
      timerCleared = true
      clearTimeout(safetyTimer)
      if (activeId === trackId) {
        notifyListeners(null)
      }
      activeUtterance = null
      options.onError?.()
    }
  }

  // Retain utterance in module scope to prevent Safari garbage collection bug
  activeUtterance = utterance
  window.speechSynthesis.speak(utterance)
}

/**
 * React hook for Japanese speech synthesis
 */
export function useJapaneseSpeech() {
  const [currentId, setCurrentId] = useState<string | null>(activeId)
  const isSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    const handleStateChange = (newId: string | null) => {
      setCurrentId(newId)
    }
    stateListeners.add(handleStateChange)
    return () => {
      stateListeners.delete(handleStateChange)
    }
  }, [])

  const speak = useCallback(
    (
      text: string,
      id?: string,
      optionsOrRate?: SpeechOptions | number
    ) => {
      speakJapanese(text, id, optionsOrRate)
    },
    []
  )

  const stop = useCallback(() => {
    stopJapaneseSpeech()
  }, [])

  const isSpeaking = useCallback(
    (id?: string) => {
      if (!id) return currentId !== null
      return currentId === id
    },
    [currentId]
  )

  return {
    speak,
    stop,
    isSpeaking,
    currentId,
    isSupported,
  }
}
