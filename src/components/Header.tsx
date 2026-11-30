import React from 'react'
import { Link } from '@tanstack/react-router'
import { BookOpen, ChevronRight, Home, Settings as SettingsIcon } from 'lucide-react'
import { Chapter } from '../types'
import { useSettings } from '../context/SettingsContext'

interface HeaderProps {
  currentChapter?: Chapter
  activeSection?: 'kanji' | 'vocab' | 'overview' | 'all-vocab' | 'all-kanji'
}

export const Header: React.FC<HeaderProps> = ({ currentChapter, activeSection }) => {
  const { openSettings } = useSettings()

  return (
    <header className="sticky top-0 z-30 bg-paper/90 backdrop-blur-md border-b border-paper-border px-4 py-3 transition-colors">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-2">
        {/* Left: Branding & Breadcrumbs */}
        <div className="flex items-center space-x-2 text-sm overflow-hidden min-w-0">
          <Link
            to="/"
            className="flex items-center gap-1.5 font-medium text-charcoal hover:text-accent transition-colors flex-shrink-0"
          >
            <div className="w-7 h-7 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
              <BookOpen className="w-4 h-4" />
            </div>
            <span className="font-semibold tracking-tight text-charcoal hidden xs:inline">GENKI STUDY</span>
          </Link>

          {currentChapter && (
            <>
              <ChevronRight className="w-4 h-4 text-charcoal-muted flex-shrink-0" />
              <Link
                to="/chapter/$chapterId"
                params={{ chapterId: String(currentChapter.number) }}
                className="font-medium text-charcoal-muted hover:text-accent truncate flex-shrink-0 text-xs sm:text-sm"
              >
                Ch. {currentChapter.number}
              </Link>
            </>
          )}

          {activeSection && (
            <>
              <ChevronRight className="w-4 h-4 text-charcoal-muted flex-shrink-0" />
              <span className="text-accent font-medium capitalize flex-shrink-0 text-xs sm:text-sm truncate">
                {activeSection === 'vocab'
                  ? 'Vocabulary'
                  : activeSection === 'all-vocab'
                  ? 'All Vocabulary'
                  : activeSection === 'all-kanji'
                  ? 'All Kanji'
                  : activeSection}
              </span>
            </>
          )}
        </div>

        {/* Center: Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 text-xs font-medium">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              !activeSection && !currentChapter
                ? 'bg-accent text-white font-semibold'
                : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
            }`}
          >
            Chapters
          </Link>
          <Link
            to="/all-vocab"
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeSection === 'all-vocab'
                ? 'bg-accent text-white font-semibold'
                : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
            }`}
          >
            All Vocabulary
          </Link>
          <Link
            to="/all-kanji"
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              activeSection === 'all-kanji'
                ? 'bg-accent text-white font-semibold'
                : 'text-charcoal-light hover:text-charcoal hover:bg-paper-muted'
            }`}
          >
            All Kanji
          </Link>
        </nav>

        {/* Right: Quick Links / Settings */}
        <div className="flex items-center space-x-1.5 sm:space-x-2 flex-shrink-0">
          <Link
            to="/all-vocab"
            title="Browse all 1,720 words"
            className={`md:hidden px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
              activeSection === 'all-vocab'
                ? 'bg-accent text-white'
                : 'text-charcoal-light bg-paper-card border border-paper-border hover:bg-paper-muted'
            }`}
          >
            Vocab
          </Link>
          <Link
            to="/all-kanji"
            title="Browse all 317 kanji"
            className={`md:hidden px-2 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
              activeSection === 'all-kanji'
                ? 'bg-accent text-white'
                : 'text-charcoal-light bg-paper-card border border-paper-border hover:bg-paper-muted'
            }`}
          >
            Kanji
          </Link>

          {currentChapter && (
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-accent-surface text-accent border border-accent/20">
              Genki {currentChapter.volume === 1 ? 'I' : 'II'}
            </span>
          )}

          <button
            type="button"
            onClick={openSettings}
            title="Open Audio & Study Settings"
            className="p-1.5 rounded-lg text-charcoal-muted hover:text-accent hover:bg-paper-muted transition-colors"
            aria-label="Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>

          <Link
            to="/"
            title="Return to Main Menu"
            className="p-1.5 rounded-lg text-charcoal-muted hover:text-charcoal hover:bg-paper-muted transition-colors"
          >
            <Home className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  )
}
