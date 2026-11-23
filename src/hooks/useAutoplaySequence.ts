import { useState, useRef, useEffect, useCallback } from 'react'
import { useJapaneseSpeech } from './useJapaneseSpeech'

interface UseAutoplaySequenceProps {
  totalItems: number
  currentIndex: number
  onIndexChange: (index: number) => void
  getAudioText: (index: number) => string
  getTrackId?: (index: number) => string
  intervalSeconds: number
  speechRate?: number
  onFinish?: () => void
}

export function useAutoplaySequence({
  totalItems,
  currentIndex,
  onIndexChange,
  getAudioText,
  getTrackId,
  intervalSeconds,
  speechRate,
  onFinish,
}: UseAutoplaySequenceProps) {
  const [isRunning, setIsRunning] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const isRunningRef = useRef(false)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const { speak, stop: stopSpeech } = useJapaneseSpeech()

  // Keep ref in sync for async callbacks
  isRunningRef.current = isRunning

  const cleanup = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current)
    if (intervalRef.current) clearInterval(intervalRef.current)
    timerRef.current = null
    intervalRef.current = null
    setCountdown(null)
  }, [])

  const stop = useCallback(() => {
    isRunningRef.current = false
    setIsRunning(false)
    cleanup()
    stopSpeech()
  }, [cleanup, stopSpeech])

  const playStep = useCallback(
    (index: number) => {
      if (!isRunningRef.current) return

      if (index >= totalItems) {
        stop()
        onFinish?.()
        return
      }

      onIndexChange(index)
      cleanup()

      const text = getAudioText(index)
      const trackId = getTrackId ? getTrackId(index) : `autoplay-${index}`

      speak(text, trackId, {
        rate: speechRate,
        force: true,
        onEnd: () => {
          if (!isRunningRef.current) return

          // After speech completes, countdown for intervalSeconds (e.g. 3s)
          let remaining = Math.max(1, Math.round(intervalSeconds))
          setCountdown(remaining)

          intervalRef.current = setInterval(() => {
            if (!isRunningRef.current) {
              cleanup()
              return
            }
            remaining -= 1
            if (remaining > 0) {
              setCountdown(remaining)
            } else {
              cleanup()
              playStep(index + 1)
            }
          }, 1000)
        },
        onError: () => {
          if (isRunningRef.current) {
            // Wait 1s and step to next word in case of audio interruption on mobile
            timerRef.current = setTimeout(() => {
              if (isRunningRef.current) {
                playStep(index + 1)
              }
            }, 1000)
          }
        },
      })
    },
    [
      totalItems,
      onIndexChange,
      cleanup,
      getAudioText,
      getTrackId,
      speak,
      speechRate,
      intervalSeconds,
      onFinish,
      stop,
    ]
  )

  const start = useCallback(
    (startIndex?: number) => {
      // Validate that startIndex is strictly a finite number (not an event object)
      const startIdx =
        typeof startIndex === 'number' && !isNaN(startIndex)
          ? startIndex
          : currentIndex
      isRunningRef.current = true
      setIsRunning(true)
      playStep(startIdx)
    },
    [currentIndex, playStep]
  )

  const toggle = useCallback(
    (startIndex?: number) => {
      if (isRunningRef.current) {
        stop()
      } else {
        const startIdx =
          typeof startIndex === 'number' && !isNaN(startIndex)
            ? startIndex
            : currentIndex
        start(startIdx)
      }
    },
    [currentIndex, start, stop]
  )

  // Clean up timers on unmount
  useEffect(() => {
    return () => {
      cleanup()
      stopSpeech()
    }
  }, [cleanup, stopSpeech])

  return {
    isRunning,
    countdown,
    start,
    stop,
    toggle,
  }
}
