import React from 'react'
import { Volume2, AudioLines } from 'lucide-react'
import { useJapaneseSpeech } from '../hooks/useJapaneseSpeech'

interface AudioPlayButtonProps {
  text: string
  id?: string
  rate?: number
  size?: 'xs' | 'sm' | 'md' | 'lg'
  variant?: 'subtle' | 'soft' | 'pill' | 'ghost'
  label?: string
  showText?: boolean
  className?: string
}

export const AudioPlayButton: React.FC<AudioPlayButtonProps> = ({
  text,
  id,
  rate = 0.85,
  size = 'sm',
  variant = 'soft',
  label,
  showText = false,
  className = '',
}) => {
  const { speak, isSpeaking, isSupported } = useJapaneseSpeech()
  const trackId = id || text
  const playing = isSpeaking(trackId)

  if (!isSupported) return null

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    speak(text, trackId, rate)
  }

  // Size styling
  const sizeClasses = {
    xs: 'w-6 h-6 p-1 text-[11px]',
    sm: 'w-7 h-7 p-1.5 text-xs',
    md: 'w-9 h-9 p-2 text-sm',
    lg: 'w-11 h-11 p-2.5 text-base',
  }[size]

  const iconSizes = {
    xs: 'w-3 h-3',
    sm: 'w-3.5 h-3.5',
    md: 'w-4 h-4',
    lg: 'w-5 h-5',
  }[size]

  // Variant styling
  const getVariantClasses = () => {
    if (playing) {
      return 'bg-accent text-white shadow-soft ring-2 ring-accent/30 animate-pulse'
    }

    switch (variant) {
      case 'pill':
        return 'bg-accent-surface text-accent hover:bg-accent hover:text-white border border-accent/20'
      case 'soft':
        return 'bg-paper-muted text-charcoal-light hover:text-accent hover:bg-accent-surface border border-paper-border/60'
      case 'ghost':
        return 'text-charcoal-muted hover:text-accent hover:bg-paper-muted'
      case 'subtle':
      default:
        return 'text-charcoal-muted hover:text-accent hover:bg-accent-surface/70'
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={label || `Listen to pronunciation of ${text}`}
      title={label || (playing ? 'Stop pronunciation' : 'Listen to pronunciation')}
      className={`inline-flex items-center justify-center rounded-full transition-all duration-150 flex-shrink-0 cursor-pointer ${
        showText ? 'w-auto px-2.5 py-1 gap-1.5 rounded-lg' : sizeClasses
      } ${getVariantClasses()} ${className}`}
    >
      {playing ? (
        <AudioLines className={`${iconSizes} animate-pulse`} />
      ) : (
        <Volume2 className={iconSizes} />
      )}
      {showText && (
        <span className="text-xs font-medium">
          {playing ? 'Playing...' : label || 'Listen'}
        </span>
      )}
    </button>
  )
}
