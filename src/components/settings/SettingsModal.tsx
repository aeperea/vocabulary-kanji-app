import React from 'react'
import {
  X,
  Sliders,
  RotateCcw,
  Volume2,
  Timer,
  Gauge,
} from 'lucide-react'
import { useSettings, DEFAULT_SETTINGS } from '../../context/SettingsContext'
import { speakJapanese } from '../../hooks/useJapaneseSpeech'

export const SettingsModal: React.FC = () => {
  const {
    settings,
    updateSettings,
    resetSettings,
    isSettingsOpen,
    closeSettings,
  } = useSettings()

  if (!isSettingsOpen) return null

  const handleTestSpeech = () => {
    speakJapanese('こんにちは、お元気ですか？', 'settings-voice-test', settings.speechRate)
  }

  const speedPresets = [
    { label: '0.7x (Slow)', value: 0.7 },
    { label: '0.85x (Genki)', value: 0.85 },
    { label: '1.0x (Normal)', value: 1.0 },
    { label: '1.25x (Fast)', value: 1.25 },
  ]

  const intervalPresets = [
    { label: '2s', value: 2 },
    { label: '3s (Default)', value: 3 },
    { label: '5s', value: 5 },
    { label: '8s', value: 8 },
  ]

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/50 backdrop-blur-sm animate-fade-in"
      onClick={closeSettings}
    >
      <div
        className="relative w-full max-w-md bg-paper-card rounded-3xl border border-paper-border shadow-soft-xl overflow-hidden flex flex-col max-h-[92vh] animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-paper-border bg-paper">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-accent-surface border border-accent/20 flex items-center justify-center text-accent">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-charcoal">
                Study Settings
              </h2>
              <p className="text-xs text-charcoal-muted">
                Voice pronunciation &amp; autoplay
              </p>
            </div>
          </div>

          <button
            onClick={closeSettings}
            className="p-1.5 rounded-full text-charcoal-muted hover:text-charcoal hover:bg-paper-muted transition-colors"
            title="Close (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* SECTION 1: SPEECH SPEED */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                <Gauge className="w-3.5 h-3.5 text-accent" />
                <span>Speech Speed (話す速度)</span>
              </label>

              <span className="font-mono text-xs font-bold text-accent bg-accent-surface px-2 py-0.5 rounded-md border border-accent/20">
                {settings.speechRate.toFixed(2)}x
                {settings.speechRate === DEFAULT_SETTINGS.speechRate && ' (Default)'}
              </span>
            </div>

            {/* Slider */}
            <div className="space-y-2">
              <input
                type="range"
                min="0.5"
                max="1.5"
                step="0.05"
                value={settings.speechRate}
                onChange={(e) =>
                  updateSettings({ speechRate: parseFloat(e.target.value) })
                }
                className="w-full h-2 bg-paper-muted rounded-lg appearance-none cursor-pointer accent-accent"
              />
              <div className="flex justify-between text-[11px] text-charcoal-muted font-mono">
                <span>0.5x (Slow)</span>
                <span>1.0x (Normal)</span>
                <span>1.5x (Fast)</span>
              </div>
            </div>

            {/* Preset Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
              {speedPresets.map((preset) => {
                const isSelected =
                  Math.abs(settings.speechRate - preset.value) < 0.01
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() => updateSettings({ speechRate: preset.value })}
                    className={`py-1.5 px-2 rounded-xl text-xs font-medium border transition-colors ${
                      isSelected
                        ? 'bg-accent text-white border-accent'
                        : 'bg-paper text-charcoal border-paper-border hover:bg-paper-muted'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>

            {/* Test Voice Button */}
            <button
              type="button"
              onClick={handleTestSpeech}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-paper-muted text-accent hover:bg-accent-surface border border-accent/20 text-xs font-semibold transition-colors mt-2"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Test Pronunciation (こんにちは！)</span>
            </button>
          </div>

          <div className="border-t border-paper-border pt-4"></div>

          {/* SECTION 2: AUTOPLAY INTERVAL */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-charcoal flex items-center gap-1.5">
                  <Timer className="w-3.5 h-3.5 text-accent" />
                  <span>Autoplay Interval (間隔)</span>
                </label>
                <p className="text-[11px] text-charcoal-muted mt-0.5">
                  Wait time between words to recall meaning
                </p>
              </div>

              <span className="font-mono text-xs font-bold text-accent bg-accent-surface px-2 py-0.5 rounded-md border border-accent/20">
                {settings.autoplayInterval}s
                {settings.autoplayInterval === DEFAULT_SETTINGS.autoplayInterval && ' (Default)'}
              </span>
            </div>

            {/* Slider */}
            <div className="space-y-2">
              <input
                type="range"
                min="1"
                max="10"
                step="0.5"
                value={settings.autoplayInterval}
                onChange={(e) =>
                  updateSettings({ autoplayInterval: parseFloat(e.target.value) })
                }
                className="w-full h-2 bg-paper-muted rounded-lg appearance-none cursor-pointer accent-accent"
              />
              <div className="flex justify-between text-[11px] text-charcoal-muted font-mono">
                <span>1s (Brisk)</span>
                <span>3s (Recommended)</span>
                <span>10s (Long)</span>
              </div>
            </div>

            {/* Preset Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
              {intervalPresets.map((preset) => {
                const isSelected =
                  Math.abs(settings.autoplayInterval - preset.value) < 0.1
                return (
                  <button
                    key={preset.value}
                    type="button"
                    onClick={() =>
                      updateSettings({ autoplayInterval: preset.value })
                    }
                    className={`py-1.5 px-2 rounded-xl text-xs font-medium border transition-colors ${
                      isSelected
                        ? 'bg-accent text-white border-accent'
                        : 'bg-paper text-charcoal border-paper-border hover:bg-paper-muted'
                    }`}
                  >
                    {preset.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-t border-paper-border pt-4"></div>

          {/* Reset button */}
          <div className="flex items-center justify-between pt-1">
            <button
              type="button"
              onClick={resetSettings}
              className="flex items-center gap-1.5 text-xs text-charcoal-muted hover:text-charcoal transition-colors py-1 px-2 rounded-lg hover:bg-paper-muted"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset to defaults</span>
            </button>

            <button
              type="button"
              onClick={closeSettings}
              className="py-2 px-5 rounded-xl bg-accent text-white hover:bg-accent-hover text-xs font-semibold shadow-soft transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
