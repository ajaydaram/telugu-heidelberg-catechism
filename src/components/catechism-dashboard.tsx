"use client"

import * as React from "react"
import { CATECHISM_DATA } from "@/app/lib/data/catechism-data"
import { LIBRARY_DATA } from "@/app/lib/data/library-data"
import { LordsDayList } from "@/components/lords-day-list"
import { CatechismIntro } from "@/components/catechism-intro"
import { CatechismViewer } from "@/components/catechism-viewer"
import { FavoritesView } from "@/components/favorites-view"
import { LibraryPortal } from "@/components/library-portal"
import { DocumentViewer, FontScale } from "@/components/document-viewer"
import { SearchDialog, SearchTarget } from "@/components/search-dialog"
import { Button } from "@/components/ui/button"
import { Menu, BookOpen, X, Moon, Sun, BookMarked, Monitor, PlayCircle, Heart, Library } from "lucide-react"
import { cn } from "@/lib/utils"

type ActiveView = "intro" | "day" | "favorites" | "library" | "doc"

const FONT_SCALES: FontScale[] = ["sm", "md", "lg", "xl"]

function parseUrlState(): {
  view: ActiveView
  dayNum: number
  docId: string | null
  questionNum: number | null
  itemId: string | null
} {
  if (typeof window === "undefined") {
    return { view: "intro", dayNum: 0, docId: null, questionNum: null, itemId: null }
  }
  const params = new URLSearchParams(window.location.search)
  const viewParam = params.get("view")
  const dayParam = params.get("day")
  const docParam = params.get("doc")
  const qHashMatch = window.location.hash.match(/^#q-(\d+)$/)
  const itemHashMatch = window.location.hash.match(/^#item-(.+)$/)

  if (viewParam === "favorites") {
    return { view: "favorites", dayNum: 0, docId: null, questionNum: null, itemId: null }
  }
  if (viewParam === "library") {
    return { view: "library", dayNum: 0, docId: null, questionNum: null, itemId: null }
  }
  if (docParam) {
    if (docParam === "heidelberg") {
      return { view: "day", dayNum: 1, docId: null, questionNum: null, itemId: null }
    }
    if (LIBRARY_DATA.some((d) => d.id === docParam)) {
      return { view: "doc", dayNum: 0, docId: docParam, questionNum: null, itemId: itemHashMatch ? itemHashMatch[1] : null }
    }
  }
  if (dayParam) {
    const parsed = parseInt(dayParam, 10)
    if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 52) {
      return { view: "day", dayNum: parsed, docId: null, questionNum: qHashMatch ? parseInt(qHashMatch[1], 10) : null, itemId: null }
    }
  }
  return { view: "intro", dayNum: 0, docId: null, questionNum: null, itemId: null }
}

export function CatechismDashboard() {
  const [activeView, setActiveView] = React.useState<ActiveView>("intro")
  const [selectedDayNum, setSelectedDayNum] = React.useState(0)
  const [selectedDocId, setSelectedDocId] = React.useState<string | null>(null)
  const [pendingQuestionNum, setPendingQuestionNum] = React.useState<number | null>(null)
  const [pendingItemId, setPendingItemId] = React.useState<string | null>(null)
  const [isReadingMode, setIsReadingMode] = React.useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false)
  const [themeMode, setThemeMode] = React.useState<"light" | "dark" | "e-ink">("light")
  const [fontScale, setFontScale] = React.useState<FontScale>("lg")
  const [isSearchOpen, setIsSearchOpen] = React.useState(false)
  const [completedDays, setCompletedDays] = React.useState<number[]>([])
  const [favorites, setFavorites] = React.useState<number[]>([])
  const [notes, setNotes] = React.useState<Record<number, string>>({})
  const [lastReadDay, setLastReadDay] = React.useState<number | null>(null)

  const applyTheme = React.useCallback((mode: "light" | "dark" | "e-ink") => {
    document.documentElement.classList.remove("dark", "e-ink")
    if (mode === "dark") document.documentElement.classList.add("dark")
    if (mode === "e-ink") document.documentElement.classList.add("e-ink")
  }, [])

  React.useEffect(() => {
    try {
      const savedTheme = localStorage.getItem("theme") as "light" | "dark" | "e-ink" | null
      if (savedTheme === "light" || savedTheme === "dark" || savedTheme === "e-ink") {
        setThemeMode(savedTheme)
        applyTheme(savedTheme)
      }

      const savedScale = localStorage.getItem("fontScale") as FontScale | null
      if (savedScale && FONT_SCALES.includes(savedScale)) {
        setFontScale(savedScale)
      }

      const savedCompleted = localStorage.getItem("completedDays")
      if (savedCompleted) setCompletedDays(JSON.parse(savedCompleted))

      const savedFavorites = localStorage.getItem("favorites")
      if (savedFavorites) setFavorites(JSON.parse(savedFavorites))

      const savedNotes = localStorage.getItem("catechismNotes")
      if (savedNotes) setNotes(JSON.parse(savedNotes))

      const savedLastRead = localStorage.getItem("lastReadDay")
      if (savedLastRead) {
        const parsed = parseInt(savedLastRead, 10)
        if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 52) {
          setLastReadDay(parsed)
        }
      }
    } catch (err) {
      console.error("Failed to read localStorage:", err)
    }

    const initial = parseUrlState()
    setActiveView(initial.view)
    setSelectedDayNum(initial.dayNum)
    setSelectedDocId(initial.docId)
    if (initial.questionNum) setPendingQuestionNum(initial.questionNum)
    if (initial.itemId) setPendingItemId(initial.itemId)

    const handlePopState = () => {
      const next = parseUrlState()
      setActiveView(next.view)
      setSelectedDayNum(next.dayNum)
      setSelectedDocId(next.docId)
      setPendingQuestionNum(next.questionNum)
      setPendingItemId(next.itemId)
      setIsMobileMenuOpen(false)
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault()
        setIsSearchOpen((prev) => !prev)
      } else if (e.key === "Escape") {
        setIsMobileMenuOpen(false)
      }
    }

    window.addEventListener("popstate", handlePopState)
    window.addEventListener("keydown", handleKeyDown)
    return () => {
      window.removeEventListener("popstate", handlePopState)
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [applyTheme])

  React.useEffect(() => {
    if (activeView !== "day" || pendingQuestionNum === null) return

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`q-${pendingQuestionNum}`)
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" })
        el.classList.add("bg-primary/10")
        window.setTimeout(() => el.classList.remove("bg-primary/10"), 2000)
      }
      setPendingQuestionNum(null)
    }, 100)

    return () => window.clearTimeout(timer)
  }, [activeView, selectedDayNum, pendingQuestionNum])

  React.useEffect(() => {
    if (activeView !== "doc" || !pendingItemId) return

    const timer = window.setTimeout(() => {
      const el = document.getElementById(`item-${pendingItemId}`)
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" })
        el.classList.add("bg-primary/10")
        window.setTimeout(() => el.classList.remove("bg-primary/10"), 2000)
      }
      setPendingItemId(null)
    }, 120)

    return () => window.clearTimeout(timer)
  }, [activeView, selectedDocId, pendingItemId])

  const pushUrl = (url: string) => {
    const current = window.location.pathname + window.location.search + window.location.hash
    if (current !== url) {
      window.history.pushState({}, "", url)
    }
  }

  const cycleTheme = () => {
    let next: "light" | "dark" | "e-ink"
    if (themeMode === "light") next = "dark"
    else if (themeMode === "dark") next = "e-ink"
    else next = "light"

    setThemeMode(next)
    applyTheme(next)
    localStorage.setItem("theme", next)
  }

  const adjustFontScale = (delta: -1 | 1) => {
    const idx = FONT_SCALES.indexOf(fontScale)
    const nextIdx = Math.min(FONT_SCALES.length - 1, Math.max(0, idx + delta))
    const next = FONT_SCALES[nextIdx]
    setFontScale(next)
    localStorage.setItem("fontScale", next)
  }

  const handleSelectDay = (num: number, questionNumber?: number) => {
    setIsMobileMenuOpen(false)
    if (num === 0) {
      setActiveView("intro")
      setSelectedDayNum(0)
      setSelectedDocId(null)
      setPendingQuestionNum(null)
      pushUrl("/")
      document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" })
      return
    }

    setActiveView("day")
    setSelectedDayNum(num)
    setSelectedDocId(null)
    localStorage.setItem("lastReadDay", num.toString())
    setLastReadDay(num)

    const targetUrl = questionNumber ? `/?day=${num}#q-${questionNumber}` : `/?day=${num}`
    pushUrl(targetUrl)

    if (questionNumber) {
      setPendingQuestionNum(questionNumber)
    } else {
      setPendingQuestionNum(null)
      document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const handleSelectFavorites = () => {
    setIsMobileMenuOpen(false)
    setActiveView("favorites")
    setSelectedDocId(null)
    setPendingQuestionNum(null)
    pushUrl("/?view=favorites")
    document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleSelectLibrary = () => {
    setIsMobileMenuOpen(false)
    setActiveView("library")
    setSelectedDocId(null)
    setPendingQuestionNum(null)
    pushUrl("/?view=library")
    document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" })
  }

  const handleSelectDoc = (docId: string, itemId?: string) => {
    if (docId === "heidelberg") {
      handleSelectDay(lastReadDay || 1)
      return
    }
    setIsMobileMenuOpen(false)
    setActiveView("doc")
    setSelectedDocId(docId)
    setPendingQuestionNum(null)
    const targetUrl = itemId ? `/?doc=${docId}#item-${itemId}` : `/?doc=${docId}`
    pushUrl(targetUrl)
    if (itemId) {
      setPendingItemId(itemId)
    } else {
      setPendingItemId(null)
      document.getElementById("main-content")?.scrollTo({ top: 0, behavior: "smooth" })
    }
  }

  const handleSearchResult = (target: SearchTarget) => {
    if (target.type === "day") {
      handleSelectDay(target.lordsDay, target.questionNumber)
    } else {
      handleSelectDoc(target.docId, target.itemId)
    }
  }

  const handleToggleComplete = () => {
    if (selectedDayNum === 0) return
    const next = completedDays.includes(selectedDayNum)
      ? completedDays.filter((d) => d !== selectedDayNum)
      : [...completedDays, selectedDayNum]
    setCompletedDays(next)
    localStorage.setItem("completedDays", JSON.stringify(next))
  }

  const handleToggleFavorite = (entryId: number) => {
    const next = favorites.includes(entryId)
      ? favorites.filter((id) => id !== entryId)
      : [...favorites, entryId]
    setFavorites(next)
    localStorage.setItem("favorites", JSON.stringify(next))
  }

  const handleSaveNote = (entryId: number, text: string) => {
    setNotes((prev) => {
      const next = { ...prev }
      if (text) next[entryId] = text
      else delete next[entryId]
      localStorage.setItem("catechismNotes", JSON.stringify(next))
      return next
    })
  }

  const handleNavigate = (direction: "next" | "prev") => {
    if (direction === "next" && selectedDayNum < 52) handleSelectDay(selectedDayNum + 1)
    if (direction === "prev" && selectedDayNum > 1) handleSelectDay(selectedDayNum - 1)
  }

  const currentDayData = CATECHISM_DATA.find((d) => d.number === selectedDayNum)
  const currentDocData = selectedDocId ? LIBRARY_DATA.find((d) => d.id === selectedDocId) : null

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      <header className="flex items-center justify-between px-3 md:px-4 py-2.5 border-b bg-card z-40 shrink-0 shadow-sm gap-2">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle navigation">
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
          <button type="button" className="flex items-center gap-2 cursor-pointer text-left" onClick={() => handleSelectDay(0)}>
            <BookMarked className="h-6 w-6 text-primary/80 shrink-0" />
            <h1 className="text-lg md:text-2xl telugu-heading font-bold opacity-85 whitespace-nowrap">జ్ఞాన బోధ</h1>
          </button>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5">
          <SearchDialog
            open={isSearchOpen}
            onOpenChange={setIsSearchOpen}
            onResultClick={handleSearchResult}
          />
          {lastReadDay && activeView === "intro" && (
            <Button variant="outline" size="sm" onClick={() => handleSelectDay(lastReadDay)} className="hidden xl:flex gap-1.5 telugu-text border-primary/20 bg-primary/5 text-primary">
              <PlayCircle className="h-4 w-4" /> కొనసాగించండి
            </Button>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSelectLibrary}
            title="విశ్వాస గ్రంథాలయం (Library)"
            className={cn((activeView === "library" || activeView === "doc") && "bg-primary/10 text-primary")}
          >
            <Library className="h-5 w-5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={handleSelectFavorites}
            title="ఇష్టమైనవి (Favorites)"
            className={cn("relative", activeView === "favorites" && "bg-primary/10 text-primary")}
          >
            <Heart className={cn("h-5 w-5", activeView === "favorites" && "fill-red-500 text-red-500")} />
            {favorites.length > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </Button>
          <div className="hidden sm:flex items-center border rounded-full px-1 bg-muted/30">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => adjustFontScale(-1)}
              disabled={fontScale === "sm"}
              title="Decrease text size"
              className="h-7 px-2 text-xs font-bold rounded-full"
            >
              A-
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => adjustFontScale(1)}
              disabled={fontScale === "xl"}
              title="Increase text size"
              className="h-7 px-2 text-sm font-bold rounded-full"
            >
              A+
            </Button>
          </div>
          <Button variant="ghost" size="icon" onClick={() => setIsReadingMode(!isReadingMode)} title="Reading Mode" className={cn(isReadingMode && "bg-primary/10 text-primary")}>
            <BookOpen className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" onClick={cycleTheme} title={`Theme: ${themeMode}`}>
            {themeMode === "light" && <Sun className="h-5 w-5" />}
            {themeMode === "dark" && <Moon className="h-5 w-5" />}
            {themeMode === "e-ink" && <Monitor className="h-5 w-5" />}
          </Button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative">
        <aside className={cn(
          "fixed inset-y-0 left-0 w-80 border-r bg-card transition-transform duration-300 z-50 md:relative md:translate-x-0 shrink-0",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
          isReadingMode && "md:hidden"
        )}>
          <LordsDayList
            data={CATECHISM_DATA}
            selectedNumber={selectedDayNum}
            activeView={activeView}
            favoritesCount={favorites.length}
            onSelect={handleSelectDay}
            onSelectFavorites={handleSelectFavorites}
            onSelectLibrary={handleSelectLibrary}
            completedDays={completedDays}
          />
        </aside>

        {isMobileMenuOpen && <div className="fixed inset-0 bg-black/40 z-40 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />}

        <main id="main-content" className="flex-1 overflow-y-auto overflow-x-hidden bg-background scroll-smooth">
          <div className={cn("mx-auto max-w-5xl p-4 md:p-10 telugu-rendering", isReadingMode && "max-w-3xl")}>
            {activeView === "library" ? (
              <LibraryPortal
                onSelectDoc={(docId) => handleSelectDoc(docId)}
                onOpenSearch={() => setIsSearchOpen(true)}
              />
            ) : activeView === "doc" && currentDocData ? (
              <DocumentViewer
                document={currentDocData}
                fontScale={fontScale}
                onBackToLibrary={handleSelectLibrary}
              />
            ) : activeView === "favorites" ? (
              <FavoritesView
                favorites={favorites}
                isReadingMode={isReadingMode}
                onSelectEntry={(lordsDay, questionNumber) => handleSelectDay(lordsDay, questionNumber)}
                onToggleFavorite={handleToggleFavorite}
                onStartReading={() => handleSelectDay(1)}
              />
            ) : activeView === "intro" ? (
              <CatechismIntro
                isReadingMode={isReadingMode}
                completedDays={completedDays}
                onStart={() => handleSelectDay(1)}
                lastReadDay={lastReadDay}
                onResume={() => lastReadDay && handleSelectDay(lastReadDay)}
                onSelectDay={(dayNum) => handleSelectDay(dayNum)}
                onOpenLibrary={handleSelectLibrary}
              />
            ) : (
              currentDayData && (
                <CatechismViewer
                  day={currentDayData}
                  isReadingMode={isReadingMode}
                  fontScale={fontScale}
                  isCompleted={completedDays.includes(selectedDayNum)}
                  favorites={favorites}
                  notes={notes}
                  onToggleComplete={handleToggleComplete}
                  onToggleFavorite={handleToggleFavorite}
                  onSaveNote={handleSaveNote}
                  onNavigate={handleNavigate}
                />
              )
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
