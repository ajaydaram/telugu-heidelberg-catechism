"use client"

import * as React from "react"
import { LordsDay, CatechismEntry } from "@/app/lib/data/catechism-data"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Textarea } from "@/components/ui/textarea"
import { cn } from "@/lib/utils"
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Share2,
  Heart,
  Eye,
  EyeOff,
  Brain,
  StickyNote,
  Trash2,
  Save,
} from "lucide-react"
import { toast } from "@/hooks/use-toast"
import type { FontScale } from "@/components/document-viewer"

const QUESTION_SCALE: Record<FontScale, string> = {
  sm: "text-xl md:text-2xl",
  md: "text-2xl md:text-3xl",
  lg: "text-2xl md:text-3xl",
  xl: "text-3xl md:text-4xl",
}

const ANSWER_SCALE: Record<FontScale, string> = {
  sm: "text-base md:text-lg",
  md: "text-lg md:text-xl",
  lg: "text-xl md:text-2xl",
  xl: "text-2xl md:text-3xl",
}

interface CatechismViewerProps {
  day: LordsDay
  isReadingMode: boolean
  fontScale: FontScale
  isCompleted: boolean
  favorites: number[]
  notes: Record<number, string>
  onToggleComplete: () => void
  onToggleFavorite: (id: number) => void
  onSaveNote: (id: number, text: string) => void
  onNavigate: (direction: "next" | "prev") => void
}

export function CatechismViewer({
  day,
  isReadingMode,
  fontScale,
  isCompleted,
  favorites,
  notes,
  onToggleComplete,
  onToggleFavorite,
  onSaveNote,
  onNavigate,
}: CatechismViewerProps) {
  const [isQuizMode, setIsQuizMode] = React.useState(false)
  const [revealedIds, setRevealedIds] = React.useState<number[]>([])
  const [editingNoteId, setEditingNoteId] = React.useState<number | null>(null)
  const [draftNote, setDraftNote] = React.useState("")

  // Reset per-day reveal/editing state when switching Lord's Day
  React.useEffect(() => {
    setRevealedIds([])
    setEditingNoteId(null)
  }, [day.number])

  const effectiveScale: FontScale = isReadingMode && fontScale !== "xl"
    ? fontScale === "sm"
      ? "md"
      : fontScale === "md"
      ? "lg"
      : "xl"
    : fontScale

  const toggleReveal = (id: number) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const allRevealed = day.entries.length > 0 && day.entries.every((e) => revealedIds.includes(e.id))

  const toggleRevealAll = () => {
    if (allRevealed) {
      setRevealedIds([])
    } else {
      setRevealedIds(day.entries.map((e) => e.id))
    }
  }

  const openNoteEditor = (entryId: number) => {
    if (editingNoteId === entryId) {
      setEditingNoteId(null)
      return
    }
    setEditingNoteId(entryId)
    setDraftNote(notes[entryId] || "")
  }

  const handleSaveNote = (entryId: number) => {
    onSaveNote(entryId, draftNote.trim())
    setEditingNoteId(null)
    toast({
      title: draftNote.trim() ? "నోట్ సేవ్ చేయబడింది" : "నోట్ తొలగించబడింది",
    })
  }

  const handleShare = async (entry: CatechismEntry) => {
    const shareUrl = `${window.location.origin}/?day=${entry.lordsDay}#q-${entry.questionNumber}`
    const text = `జ్ఞాన బోధ (Heidelberg Catechism)\n\nప్రశ్న ${entry.questionNumber}: ${entry.question}\n\nజవాబు: ${entry.answer.replace(/\[\d+\]/g, "")}`

    if (navigator.share) {
      try {
        await navigator.share({
          title: `జ్ఞాన బోధ - ప్రశ్న ${entry.questionNumber}`,
          text,
          url: shareUrl,
        })
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") {
          console.error("Share failed", err)
        }
      }
    } else {
      navigator.clipboard.writeText(`${text}\n\n${shareUrl}`)
      toast({
        title: "క్లిప్‌బోర్డ్‌కు కాపీ చేయబడింది",
        description: "లింక్‌తో సహా కాపీ చేయబడింది. మీరు ఇప్పుడు దీనిని ఎక్కడైనా షేర్ చేయవచ్చు.",
      })
    }
  }

  const scrollToFootnote = (entryId: number, refId: string) => {
    const element = document.getElementById(`ref-${entryId}-${refId}`)
    if (element) {
      element.scrollIntoView({ behavior: "smooth", block: "center" })
      element.classList.add("bg-primary/20")
      setTimeout(() => element.classList.remove("bg-primary/20"), 2000)
    }
  }

  const renderAnswer = (entry: CatechismEntry) => {
    const isHidden = isQuizMode && !revealedIds.includes(entry.id)

    if (isHidden) {
      return (
        <div className="pl-5">
          <button
            type="button"
            onClick={() => toggleReveal(entry.id)}
            className="w-full py-6 px-6 rounded-2xl border-2 border-dashed border-primary/30 bg-primary/5 hover:bg-primary/10 transition-all flex flex-col items-center justify-center gap-2 text-primary group"
          >
            <Eye className="w-6 h-6 group-hover:scale-110 transition-transform" />
            <span className="telugu-text text-lg font-bold">జవాబు చూడటానికి ఇక్కడ నొక్కండి (Tap to Reveal)</span>
          </button>
        </div>
      )
    }

    const parts = entry.answer.split(/(\[\d+\])/g)

    return (
      <div className={cn("telugu-text pl-5 whitespace-pre-wrap", ANSWER_SCALE[effectiveScale])}>
        <div className="flex items-center justify-between mb-3">
          <span className="telugu-heading font-bold opacity-90 text-primary">జవాబు:</span>
          {isQuizMode && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => toggleReveal(entry.id)}
              className="telugu-text text-xs gap-1.5 text-muted-foreground h-7"
            >
              <EyeOff className="w-3.5 h-3.5" /> దాచు
            </Button>
          )}
        </div>
        {parts.map((part, index) => {
          const match = part.match(/\[(\d+)\]/)
          if (match) {
            const refId = match[1]
            return (
              <button
                key={index}
                type="button"
                onClick={() => scrollToFootnote(entry.id, refId)}
                className="inline-flex items-center justify-center w-6 h-6 -translate-y-2 text-xs font-bold text-primary hover:text-primary-foreground hover:bg-primary rounded-full transition-colors mx-0.5 border border-primary/30"
              >
                {refId}
              </button>
            )
          }
          return <span key={index}>{part}</span>
        })}
      </div>
    )
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      <div className="mb-8 text-center relative">
        <div className="flex flex-wrap justify-between items-center gap-2 mb-6">
          <Button variant="ghost" size="sm" onClick={() => onNavigate("prev")} disabled={day.number === 1} className="telugu-text">
            <ChevronLeft className="h-4 w-4 mr-1" /> మునుపటి
          </Button>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="flex items-center gap-2 bg-muted/50 px-3.5 py-1.5 rounded-full border border-primary/10">
              <Checkbox
                id="complete-day"
                checked={isCompleted}
                onCheckedChange={onToggleComplete}
                className="h-4 w-4 data-[state=checked]:bg-primary"
              />
              <label htmlFor="complete-day" className="telugu-text text-xs md:text-sm font-bold cursor-pointer">
                {isCompleted ? "పూర్తయింది" : "పూర్తి చేయండి"}
              </label>
            </div>

            <Button
              type="button"
              variant={isQuizMode ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setIsQuizMode((prev) => !prev)
                setRevealedIds([])
              }}
              className="telugu-text rounded-full gap-1.5 text-xs md:text-sm h-8 px-3.5"
              title="Memorization / Quiz Mode"
            >
              <Brain className="w-3.5 h-3.5" />
              {isQuizMode ? "క్విజ్ ఆన్" : "జ్ఞాపకశక్తి పరీక్ష"}
            </Button>

            {isQuizMode && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={toggleRevealAll}
                className="telugu-text rounded-full gap-1 text-xs h-8"
              >
                {allRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {allRevealed ? "అన్నీ దాచు" : "అన్నీ చూపు"}
              </Button>
            )}
          </div>

          <Button variant="ghost" size="sm" onClick={() => onNavigate("next")} disabled={day.number === 52} className="telugu-text">
            తరువాతి <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        </div>

        <h2 className={cn("telugu-heading font-bold", isReadingMode ? "text-5xl md:text-6xl" : "text-4xl md:text-5xl")}>
          {day.title}
        </h2>
        {day.subtitle && (
          <p className={cn("telugu-text text-foreground/60 mt-2", isReadingMode ? "text-2xl md:text-3xl" : "text-xl md:text-2xl")}>
            {day.subtitle}
          </p>
        )}
        <div className="mt-6 w-24 h-1 bg-accent mx-auto rounded-full opacity-60" />
      </div>

      <div className="space-y-16">
        {day.entries.map((entry) => {
          const savedNote = notes[entry.id]
          const isEditingNote = editingNoteId === entry.id
          const showAnswerDetails = !isQuizMode || revealedIds.includes(entry.id)

          return (
            <div key={entry.id} id={`q-${entry.questionNumber}`} className="group relative scroll-mt-6 rounded-2xl transition-colors duration-700 p-2 -m-2">
              <div className="flex flex-col space-y-6">
                <div className="flex justify-between items-start gap-2">
                  <h3 className={cn(
                    "telugu-text font-bold border-l-4 border-accent pl-4 text-primary/90 flex-1",
                    QUESTION_SCALE[effectiveScale]
                  )}>
                    ప్రశ్న {entry.questionNumber}: {entry.question}
                  </h3>
                  <div className="flex gap-1 ml-2 shrink-0">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => openNoteEditor(entry.id)}
                      title="వ్యక్తిగత నోట్ (Personal Note)"
                      className={cn("h-8 w-8 relative", savedNote ? "text-primary" : "text-muted-foreground")}
                    >
                      <StickyNote className={cn("h-4 w-4", savedNote && "fill-primary/20")} />
                      {savedNote && <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-primary" />}
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => onToggleFavorite(entry.id)}
                      title="ఇష్టమైన వాటిలో చేర్చు"
                      className="h-8 w-8"
                    >
                      <Heart className={cn("h-5 w-5", favorites.includes(entry.id) ? "fill-red-500 text-red-500" : "text-muted-foreground")} />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleShare(entry)}
                      title="షేర్ చేయండి"
                      className="h-8 w-8 text-muted-foreground"
                    >
                      <Share2 className="h-5 w-5" />
                    </Button>
                  </div>
                </div>

                {renderAnswer(entry)}

                {/* Inline Personal Note Editor / Saved Note */}
                {isEditingNote ? (
                  <div className="ml-5 p-4 rounded-xl border-2 border-primary/25 bg-card space-y-3 shadow-sm">
                    <label className="telugu-heading text-sm font-bold text-primary flex items-center gap-1.5">
                      <StickyNote className="w-4 h-4" /> మీ వ్యక్తిగత నోట్ (ప్రశ్న {entry.questionNumber})
                    </label>
                    <Textarea
                      value={draftNote}
                      onChange={(e) => setDraftNote(e.target.value)}
                      placeholder="ఈ ప్రశ్నపై మీ ఆలోచనలు లేదా అధ్యయన నోట్స్ ఇక్కడ రాయండి..."
                      className="telugu-text text-base min-h-[90px]"
                      autoFocus
                    />
                    <div className="flex items-center justify-between gap-2">
                      {savedNote ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            onSaveNote(entry.id, "")
                            setEditingNoteId(null)
                            toast({ title: "నోట్ తొలగించబడింది" })
                          }}
                          className="telugu-text text-destructive hover:text-destructive gap-1"
                        >
                          <Trash2 className="w-4 h-4" /> తొలగించు
                        </Button>
                      ) : (
                        <div />
                      )}
                      <div className="flex gap-2">
                        <Button type="button" variant="ghost" size="sm" onClick={() => setEditingNoteId(null)} className="telugu-text">
                          రద్దు
                        </Button>
                        <Button type="button" size="sm" onClick={() => handleSaveNote(entry.id)} className="telugu-text gap-1.5">
                          <Save className="w-4 h-4" /> సేవ్ చేయి
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : savedNote ? (
                  <div className="ml-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start justify-between gap-3">
                    <div className="space-y-1 flex-1">
                      <span className="telugu-heading text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                        <StickyNote className="w-3.5 h-3.5" /> నా నోట్
                      </span>
                      <p className="telugu-text text-base text-foreground/90 whitespace-pre-wrap">{savedNote}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => openNoteEditor(entry.id)}
                      className="telugu-text text-xs shrink-0"
                    >
                      మార్చు
                    </Button>
                  </div>
                ) : null}

                {showAnswerDetails && entry.explanation && (
                  <div className="mt-4 p-5 bg-muted/40 border-l-4 border-primary/30 rounded-r-lg italic telugu-text ml-5 text-foreground/80">
                    <span className="font-bold not-italic block mb-2 telugu-heading text-sm uppercase opacity-70">వివరణ:</span>
                    {entry.explanation}
                  </div>
                )}

                {showAnswerDetails && entry.scriptureReferences && entry.scriptureReferences.length > 0 && (
                  <div className="mt-8 pl-5 pt-8 border-t border-accent/20">
                    <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-4 telugu-text opacity-70">లేఖన ఆధారాలు</h4>
                    <ul className="space-y-4">
                      {entry.scriptureReferences.map((ref) => (
                        <li key={ref.id} id={`ref-${entry.id}-${ref.id}`} className="text-base md:text-lg text-muted-foreground telugu-text flex gap-3 transition-colors duration-500 rounded p-1">
                          <span className="font-bold text-primary/70 shrink-0">[{ref.id}]</span>
                          <span>{ref.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )
        })}

        {day.insights && day.insights.length > 0 && (
          <div className="mt-16 p-8 bg-primary/5 rounded-2xl border border-primary/10 shadow-inner">
            <h3 className="telugu-heading text-2xl mb-6 flex items-center gap-3">
              <span className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm">💡</span>
              ముఖ్యమైన అంశాలు
            </h3>
            <ul className="space-y-4">
              {day.insights.map((insight, idx) => (
                <li key={idx} className="telugu-text text-lg md:text-xl flex gap-3">
                  <span className="text-primary font-bold">•</span>
                  <span>{insight}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <div className="mt-20 flex flex-col items-center gap-8 border-t pt-12">
        {isCompleted ? (
          <div className="flex flex-col items-center gap-2 animate-in zoom-in">
            <div className="bg-primary text-primary-foreground p-4 rounded-full shadow-xl">
              <CheckCircle2 className="h-12 w-12" />
            </div>
            <p className="telugu-heading text-2xl font-bold text-primary">ఈ దినమును పూర్తి చేశారు!</p>
          </div>
        ) : (
          <Button size="lg" onClick={onToggleComplete} className="telugu-text text-xl h-14 px-10 rounded-full shadow-lg">
            నేను దీనిని చదివి పూర్తి చేశాను
          </Button>
        )}
      </div>
    </div>
  )
}
