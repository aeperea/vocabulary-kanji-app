import React, { createContext, useContext, useState, useEffect } from 'react'

export interface AppSettings {
  speechRate: number // Speed multiplier (e.g. 0.85)
  autoplayInterval: number // Wait time in seconds after speech finishes (e.g. 3)
}

export const DEFAULT_SETTINGS: AppSettings = {
  speechRate: 0.85,
  autoplayInterval: 3,
}

const SETTINGS_STORAGE_KEY = 'genki_study_settings_v1'

interface SettingsContextValue {
  settings: AppSettings
  updateSettings: (partial: Partial<AppSettings>) => void
  resetSettings: () => void
  isSettingsOpen: boolean
  openSettings: () => void
  closeSettings: () => void
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined)

function loadInitialSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    const parsed = JSON.parse(raw)
    return {
      speechRate:
        typeof parsed.speechRate === 'number' &&
        parsed.speechRate >= 0.5 &&
        parsed.speechRate <= 1.5
          ? parsed.speechRate
          : DEFAULT_SETTINGS.speechRate,
      autoplayInterval:
        typeof parsed.autoplayInterval === 'number' &&
        parsed.autoplayInterval >= 1 &&
        parsed.autoplayInterval <= 10
          ? parsed.autoplayInterval
          : DEFAULT_SETTINGS.autoplayInterval,
    }
  } catch (err) {
    console.warn('Failed to parse saved settings, using defaults', err)
    return DEFAULT_SETTINGS
  }
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [settings, setSettings] = useState<AppSettings>(loadInitialSettings)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)

  // Persist settings changes
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings))
    } catch (err) {
      console.warn('Failed to save settings to localStorage', err)
    }
  }, [settings])

  const updateSettings = (partial: Partial<AppSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }))
  }

  const resetSettings = () => {
    setSettings(DEFAULT_SETTINGS)
  }

  const openSettings = () => setIsSettingsOpen(true)
  const closeSettings = () => setIsSettingsOpen(false)

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        resetSettings,
        isSettingsOpen,
        openSettings,
        closeSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext)
  if (!context) {
    throw new Error('useSettings must be used within a SettingsProvider')
  }
  return context
}

/**
 * Direct accessor for current speech rate from localStorage for non-React contexts
 */
export function getStoredSpeechRate(): number {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS.speechRate
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS.speechRate
    const parsed = JSON.parse(raw)
    if (typeof parsed.speechRate === 'number') return parsed.speechRate
  } catch {
    // fallback
  }
  return DEFAULT_SETTINGS.speechRate
}
