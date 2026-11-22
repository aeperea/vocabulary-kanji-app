import React from 'react'
import {
  createRouter,
  createRoute,
  createRootRoute,
  Outlet,
  Navigate,
  useParams,
  useRouterState,
  Link,
} from '@tanstack/react-router'
import { Header } from '../components/Header'
import { ChapterTabs } from '../components/ChapterTabs'
import { ChapterSelectionView } from '../components/ChapterSelectionView'
import { KanjiSectionView } from '../components/kanji/KanjiSectionView'
import { VocabularyList } from '../components/vocabulary/VocabularyList'
import { CHAPTERS } from '../data/chapters'
import { getKanjiByChapter } from '../data/kanji'
import { getVocabularyByChapter } from '../data/vocabulary'

// 1. Root Layout Route
const RootLayout: React.FC = () => {
  const routerState = useRouterState()
  const pathname = routerState.location.pathname

  // Extract chapter number from pathname if present (e.g. /chapter/3/kanji)
  const chapterMatch = pathname.match(/\/chapter\/(\d+)(?:\/(\w+))?/)
  const currentChapterNum = chapterMatch ? parseInt(chapterMatch[1], 10) : undefined
  const currentSection = chapterMatch && chapterMatch[2] ? (chapterMatch[2] as 'kanji' | 'vocab') : undefined

  const currentChapter = currentChapterNum
    ? CHAPTERS.find((c) => c.number === currentChapterNum)
    : undefined

  return (
    <div className="min-h-screen bg-paper flex flex-col font-sans text-charcoal">
      <Header currentChapter={currentChapter} activeSection={currentSection} />

      <main className="flex-1">
        <Outlet />
      </main>

      {/* Clean Distraction-Free Footer */}
      <footer className="border-t border-paper-border py-6 px-4 bg-paper-card text-center text-xs text-charcoal-muted">
        <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          <p>
            Genki (3rd Edition) Kanji &amp; Vocabulary Companion &bull; Built with React &amp; Tailwind CSS
          </p>
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-charcoal transition-colors">
              Chapters 1–23
            </Link>
            <span className="text-paper-border">&bull;</span>
            <span>Offline Ready</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

const rootRoute = createRootRoute({
  component: RootLayout,
})

// 2. Index Route (Chapter Selection)
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => <ChapterSelectionView chapters={CHAPTERS} />,
})

// 3. Chapter Redirect Route (/chapter/:chapterId -> /chapter/:chapterId/vocab)
const ChapterRedirectComponent: React.FC = () => {
  const { chapterId } = useParams({ from: chapterRedirectRoute.id })
  return (
    <Navigate
      to="/chapter/$chapterId/$section"
      params={{ chapterId, section: 'vocab' }}
      replace
    />
  )
}

const chapterRedirectRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/chapter/$chapterId',
  component: ChapterRedirectComponent,
})

// 4. Chapter Section Route (/chapter/:chapterId/:section)
const ChapterSectionComponent: React.FC = () => {
  const { chapterId, section } = useParams({ from: chapterSectionRoute.id })
  const chapterNumber = parseInt(chapterId, 10)
  const chapter = CHAPTERS.find((c) => c.number === chapterNumber)

  if (!chapter) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <h2 className="text-2xl font-bold mb-2">Chapter Not Found</h2>
        <p className="text-sm text-charcoal-muted mb-6">
          Chapter {chapterId} is not a valid Genki chapter (1–23).
        </p>
        <Link
          to="/"
          className="px-4 py-2 bg-accent text-white rounded-xl text-xs font-semibold"
        >
          Return to Main Menu
        </Link>
      </div>
    )
  }

  const activeSection: 'kanji' | 'vocab' = section === 'kanji' ? 'kanji' : 'vocab'
  const kanjiList = getKanjiByChapter(chapter.number)
  const vocabList = getVocabularyByChapter(chapter.number)

  return (
    <div>
      <ChapterTabs
        chapter={chapter}
        activeTab={activeSection}
        totalChapters={CHAPTERS.length}
      />

      {activeSection === 'kanji' ? (
        <KanjiSectionView chapter={chapter} kanjiList={kanjiList} />
      ) : (
        <VocabularyList
          vocabulary={vocabList}
          chapterNumber={chapter.number}
        />
      )}
    </div>
  )
}

const chapterSectionRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/chapter/$chapterId/$section',
  component: ChapterSectionComponent,
})

// Route tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  chapterRedirectRoute,
  chapterSectionRoute,
])

export const router = createRouter({
  routeTree,
  defaultPreload: 'intent',
})

// Register module for type safety with TanStack Router
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
