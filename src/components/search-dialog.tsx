"use client"

import * as React from "react"
import { Search, Sparkles, ChevronRight, AlertCircle, BookOpen, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { globalSearch, GlobalSearchOutput } from "@/ai/flows/global-search-flow"
import { CATECHISM_DATA } from "@/app/lib/data/catechism-data"
import { LIBRARY_DATA } from "@/app/lib/data/library-data"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import { Badge } from "@/components/ui/badge"

export type SearchTarget =
  | { type: "day"; lordsDay: number; questionNumber?: number }
  | { type: "doc"; docId: string; itemId?: string }

interface SearchDialogProps {
  open?: boolean
  onOpenChange?: (open: boolean) => void
  onResultClick: (target: SearchTarget) => void
}

interface KeywordMatch {
  key: string
  target: SearchTarget
  docTitle: string
  badgeText: string
  heading: string
  preview: string
  matchedIn: string
  score: number
}

const SUGGESTED_TOPICS = ["ఆదరణ", "త్రిత్వము", "విశ్వాసము", "ప్రార్థన", "నీసియ", "బాప్తిస్మము"]

function cleanMarkup(text: string): string {
  return text.replace(/<[^>]+>/g, "").replace(/\[[\d,\s]+\]/g, "")
}

const ALL_CATECHISM_ENTRIES = CATECHISM_DATA.flatMap((day) =>
  day.entries.map((entry) => ({
    entry,
    dayTitle: day.title,
    daySubtitle: day.subtitle,
  }))
)

const NON_HEIDELBERG_DOCS = LIBRARY_DATA.filter((d) => d.id !== "heidelberg")

function searchLocally(rawQuery: string): KeywordMatch[] {
  const q = rawQuery.trim().toLowerCase()
  if (!q) return []

  const dayNumMatch = q.match(/^(?:day|lords?\s*day|ప్రభు\s*దినము?)\s*(\d{1,2})$/i)
  const qNumMatch = q.match(/^(?:q|ప్రశ్న)?\s*(\d{1,3})$/i)

  const matches: KeywordMatch[] = []

  // 1. Search Heidelberg Catechism (all 129 Q&As)
  for (const { entry, dayTitle, daySubtitle } of ALL_CATECHISM_ENTRIES) {
    let score = 0
    let matchedIn = ""

    if (dayNumMatch && entry.lordsDay === parseInt(dayNumMatch[1], 10)) {
      score += 100
      matchedIn = dayTitle
    }
    if (qNumMatch && entry.questionNumber === parseInt(qNumMatch[1], 10)) {
      score += 120
      matchedIn = `ప్రశ్న ${entry.questionNumber}`
    }

    const questionLower = entry.question.toLowerCase()
    const answerLower = cleanMarkup(entry.answer).toLowerCase()
    const explanationLower = (entry.explanation || "").toLowerCase()
    const titleLower = `${dayTitle} ${daySubtitle || ""} హీడెల్‌బర్గ్ heidelberg`.toLowerCase()
    const refsLower = (entry.scriptureReferences || []).map((r) => r.text.toLowerCase()).join(" ")

    if (questionLower.includes(q)) {
      score += 60
      matchedIn = matchedIn || "ప్రశ్న"
    }
    if (titleLower.includes(q)) {
      score += 45
      matchedIn = matchedIn || dayTitle
    }
    if (answerLower.includes(q)) {
      score += 35
      matchedIn = matchedIn || "జవాబు"
    }
    if (explanationLower.includes(q)) {
      score += 20
      matchedIn = matchedIn || "వివరణ"
    }
    if (refsLower.includes(q)) {
      score += 15
      matchedIn = matchedIn || "లేఖన ఆధారాలు"
    }

    if (score > 0) {
      matches.push({
        key: `hc-${entry.id}`,
        target: { type: "day", lordsDay: entry.lordsDay, questionNumber: entry.questionNumber },
        docTitle: "హీడెల్‌బర్గ్ కాటెకిజమ్",
        badgeText: `${dayTitle} • ప్రశ్న ${entry.questionNumber}`,
        heading: entry.question,
        preview: cleanMarkup(entry.answer),
        matchedIn,
        score,
      })
    }
  }

  // 2. Search all other Creeds & Confessions in LIBRARY_DATA
  for (const doc of NON_HEIDELBERG_DOCS) {
    const docHeaderLower = `${doc.title_te} ${doc.title_en} ${doc.category}`.toLowerCase()
    const docTitleMatched = docHeaderLower.includes(q)

    for (const section of doc.sections) {
      for (const item of section.items) {
        let score = docTitleMatched ? 50 : 0
        let matchedIn = docTitleMatched ? doc.title_te : ""

        const headingText = item.question
          ? `ప్రశ్న ${item.number}: ${item.question}`
          : item.title || section.title
        const bodyText = cleanMarkup(item.content || item.answer || "")
        const refsText = (item.scripture || []).join(" ")

        if (headingText.toLowerCase().includes(q)) {
          score += 65
          matchedIn = matchedIn || section.title
        }
        if (bodyText.toLowerCase().includes(q)) {
          score += 40
          matchedIn = matchedIn || doc.title_te
        }
        if (refsText.toLowerCase().includes(q)) {
          score += 15
          matchedIn = matchedIn || "లేఖన ఆధారాలు"
        }

        if (score > 0) {
          matches.push({
            key: `doc-${doc.id}-${item.id}`,
            target: { type: "doc", docId: doc.id, itemId: item.id },
            docTitle: doc.title_te,
            badgeText: doc.title_te,
            heading: headingText,
            preview: bodyText,
            matchedIn,
            score,
          })
        }
      }
    }
  }

  return matches.sort((a, b) => b.score - a.score)
}

function resolveAiSnippetTarget(snippet: GlobalSearchOutput["snippets"][number]): SearchTarget | null {
  const docId = snippet.documentId?.trim()
  if (docId && docId !== "heidelberg") {
    const doc = LIBRARY_DATA.find((d) => d.id === docId)
    if (doc) return { type: "doc", docId: doc.id }
  }

  if (snippet.questionNumber) {
    const found = ALL_CATECHISM_ENTRIES.find((x) => x.entry.questionNumber === snippet.questionNumber)
    if (found) return { type: "day", lordsDay: found.entry.lordsDay, questionNumber: found.entry.questionNumber }
  }

  const digits = snippet.referenceId?.match(/\d+/)
  if (digits && (!docId || docId === "heidelberg")) {
    const num = parseInt(digits[0], 10)
    const found = ALL_CATECHISM_ENTRIES.find((x) => x.entry.questionNumber === num || x.entry.id === num)
    if (found) return { type: "day", lordsDay: found.entry.lordsDay, questionNumber: found.entry.questionNumber }
  }

  if (snippet.lordsDayNumber && snippet.lordsDayNumber >= 1 && snippet.lordsDayNumber <= 52) {
    return { type: "day", lordsDay: snippet.lordsDayNumber }
  }

  const matchedDoc = LIBRARY_DATA.find(
    (d) => snippet.documentTitle && (snippet.documentTitle.includes(d.title_te) || snippet.documentTitle.toLowerCase().includes(d.title_en.toLowerCase()))
  )
  if (matchedDoc) {
    return matchedDoc.id === "heidelberg"
      ? { type: "day", lordsDay: 1 }
      : { type: "doc", docId: matchedDoc.id }
  }

  return null
}

export function SearchDialog({ open: controlledOpen, onOpenChange, onResultClick }: SearchDialogProps) {
  const [internalOpen, setInternalOpen] = React.useState(false)
  const open = controlledOpen ?? internalOpen
  const setOpen = onOpenChange ?? setInternalOpen

  const [activeTab, setActiveTab] = React.useState<"keyword" | "ai">("keyword")
  const [query, setQuery] = React.useState("")
  const [aiLoading, setAiLoading] = React.useState(false)
  const [aiError, setAiError] = React.useState<string | null>(null)
  const [aiResults, setAiResults] = React.useState<GlobalSearchOutput | null>(null)

  const keywordMatches = React.useMemo(() => searchLocally(query), [query])

  const handleAiSearch = async (e?: React.FormEvent) => {
    e?.preventDefault()
    if (!query.trim()) return

    setAiLoading(true)
    setAiError(null)
    try {
      const response = await globalSearch({ query: query.trim() })
      setAiResults(response)
    } catch (error) {
      console.error("AI search failed:", error)
      setAiError("AI శోధన ప్రస్తుతం అందుబాటులో లేదు. ఇంటర్నెట్ కనెక్షన్ తనిఖీ చేయండి లేదా 'త్వరిత శోధన' ఉపయోగించండి.")
    } finally {
      setAiLoading(false)
    }
  }

  const handleSelect = (target: SearchTarget) => {
    onResultClick(target)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 text-muted-foreground bg-muted/20 border-primary/20 hover:border-primary/50 transition-all rounded-full px-3 md:px-5">
          <Search className="h-4 w-4 text-primary" />
          <span className="hidden md:inline telugu-text">వెతకండి...</span>
          <kbd className="hidden lg:inline-flex items-center rounded border bg-muted px-1.5 text-[10px] font-mono text-muted-foreground">
            ⌘K
          </kbd>
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[720px] max-h-[90vh] flex flex-col p-0 overflow-hidden border-primary/20 shadow-2xl">
        <DialogHeader className="p-6 pb-3 bg-primary/5 border-b border-primary/10">
          <DialogTitle className="telugu-heading text-2xl flex items-center gap-2">
            <Search className="h-6 w-6 text-primary" />
            గ్రంథాలయ శోధన (Search)
          </DialogTitle>
        </DialogHeader>

        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as "keyword" | "ai")}
          className="flex flex-col flex-1 min-h-0"
        >
          <div className="px-6 pt-4 pb-2 bg-background space-y-3 border-b">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="keyword" className="telugu-text gap-2">
                <BookOpen className="h-4 w-4" /> త్వరిత శోధన (ఆఫ్‌లైన్)
              </TabsTrigger>
              <TabsTrigger value="ai" className="telugu-text gap-2">
                <Sparkles className="h-4 w-4" /> AI శోధన
              </TabsTrigger>
            </TabsList>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                if (activeTab === "ai") handleAiSearch()
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Input
                  placeholder={
                    activeTab === "keyword"
                      ? "పదం, ప్రమాణం, ప్రశ్న సంఖ్య (ఉదా: 1, ఆదరణ, త్రిత్వము, నీసియ)..."
                      : "ప్రశ్న అడగండి (ఉదా: 'పరిశుద్ధాత్మ గురించి వివిధ ప్రమాణాలు ఏమి చెబుతున్నాయి?')"
                  }
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  className="telugu-text h-12 text-base md:text-lg pr-9 focus-visible:ring-primary/50 border-primary/20"
                  autoFocus
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => {
                      setQuery("")
                      setAiResults(null)
                      setAiError(null)
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1"
                    aria-label="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {activeTab === "ai" && (
                <Button type="submit" disabled={aiLoading || !query.trim()} className="telugu-text h-12 px-6 bg-primary hover:bg-primary/90 shadow-md">
                  {aiLoading ? "వెతుకుతోంది..." : "అడగండి"}
                </Button>
              )}
            </form>
          </div>

          <ScrollArea className="flex-1 px-6 pb-6 bg-background">
            <TabsContent value="keyword" className="mt-4 space-y-4">
              {!query.trim() ? (
                <div className="py-6 space-y-4 text-center">
                  <p className="telugu-text text-muted-foreground text-base">
                    హీడెల్‌బర్గ్ కాటెకిజమ్ మరియు అన్ని విశ్వాస ప్రమాణాలలో తక్షణమే వెతకండి.
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {SUGGESTED_TOPICS.map((topic) => (
                      <Button
                        key={topic}
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => setQuery(topic)}
                        className="telugu-text rounded-full border-primary/20 hover:bg-primary/5"
                      >
                        {topic}
                      </Button>
                    ))}
                  </div>
                </div>
              ) : keywordMatches.length === 0 ? (
                <div className="text-center py-10 space-y-4 bg-muted/10 rounded-2xl border border-dashed">
                  <p className="text-muted-foreground telugu-text text-lg">
                    &ldquo;{query}&rdquo; కోసం ఫలితాలు కనుగొనబడలేదు.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setActiveTab("ai")
                      handleAiSearch()
                    }}
                    className="telugu-text rounded-full gap-2 border-primary/30 text-primary"
                  >
                    <Sparkles className="h-4 w-4" /> AI శోధనలో ప్రయత్నించండి
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground telugu-text">
                    {keywordMatches.length} ఫలితాలు కనుగొనబడ్డాయి
                  </p>
                  <div className="grid gap-3">
                    {keywordMatches.slice(0, 30).map((match) => (
                      <button
                        key={match.key}
                        type="button"
                        onClick={() => handleSelect(match.target)}
                        className="text-left p-4 rounded-2xl border border-border/60 bg-card hover:border-primary/40 hover:bg-primary/5 transition-all group shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <Badge variant="outline" className="telugu-text bg-background font-bold text-primary border-primary/20">
                            {match.badgeText}
                          </Badge>
                          <span className="text-[11px] text-muted-foreground telugu-text opacity-75">
                            {match.matchedIn}
                          </span>
                        </div>
                        <div className="telugu-text font-bold text-base md:text-lg text-foreground mb-1">
                          {match.heading}
                        </div>
                        <div className="telugu-text text-sm md:text-base text-muted-foreground line-clamp-2 leading-relaxed">
                          {match.preview}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="ai" className="mt-4 space-y-6">
              {aiLoading && (
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-muted/20 space-y-3">
                    <Skeleton className="h-4 w-1/4" />
                    <Skeleton className="h-20 w-full" />
                  </div>
                  <Skeleton className="h-28 w-full rounded-2xl" />
                  <Skeleton className="h-28 w-full rounded-2xl" />
                </div>
              )}

              {aiError && !aiLoading && (
                <div className="p-5 rounded-2xl border border-destructive/30 bg-destructive/5 space-y-3">
                  <div className="flex items-start gap-3 text-destructive">
                    <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
                    <p className="telugu-text text-base">{aiError}</p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab("keyword")}
                    className="telugu-text rounded-full"
                  >
                    త్వరిత శోధనకు మారండి
                  </Button>
                </div>
              )}

              {!aiLoading && !aiError && !aiResults && (
                <div className="py-8 text-center space-y-2 text-muted-foreground">
                  <Sparkles className="h-8 w-8 mx-auto text-primary/50" />
                  <p className="telugu-text text-base">
                    కాటెకిజమ్ మరియు విశ్వాస ప్రమాణాలపై ఏదైనా ప్రశ్న అడగండి — AI సంబంధిత బోధనలను క్రోడీకరించి చూపిస్తుంది.
                  </p>
                </div>
              )}

              {aiResults && !aiLoading && (
                <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                  {aiResults.answer && (
                    <div className="p-5 bg-primary/5 border border-primary/10 rounded-2xl shadow-sm">
                      <h3 className="telugu-heading text-sm font-bold uppercase tracking-widest text-primary mb-2 flex items-center gap-2">
                        <Sparkles className="h-4 w-4" /> AI సారాంశం
                      </h3>
                      <div className="telugu-text text-lg leading-relaxed text-foreground/90 font-medium">
                        {aiResults.answer}
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <h3 className="telugu-heading text-sm font-bold uppercase tracking-widest text-muted-foreground ml-1">
                      ఆధారాలు (Relevant Passages)
                    </h3>
                    {aiResults.snippets.length > 0 ? (
                      <div className="grid gap-3">
                        {aiResults.snippets.map((snippet, idx) => {
                          const target = resolveAiSnippetTarget(snippet)
                          return (
                            <button
                              key={idx}
                              type="button"
                              disabled={!target}
                              onClick={() => target && handleSelect(target)}
                              className="text-left p-4 rounded-2xl border border-border/50 bg-card hover:border-primary/30 hover:bg-primary/5 transition-all group shadow-sm disabled:opacity-60 disabled:cursor-default"
                            >
                              <div className="flex justify-between items-start gap-2 mb-2">
                                <Badge variant="outline" className="telugu-text bg-background font-bold text-primary border-primary/20">
                                  {snippet.documentTitle} • {snippet.sectionTitle}
                                </Badge>
                                {snippet.questionNumber && (
                                  <span className="text-xs font-bold text-muted-foreground telugu-text shrink-0">
                                    ప్రశ్న {snippet.questionNumber}
                                  </span>
                                )}
                              </div>
                              <div className="telugu-text text-base text-foreground/80 line-clamp-4 leading-relaxed italic mb-2">
                                &ldquo;{snippet.content}&rdquo;
                              </div>
                              {target && (
                                <div className="flex items-center text-primary font-bold text-sm telugu-text gap-1">
                                  పూర్తిగా చదవండి <ChevronRight className="h-4 w-4" />
                                </div>
                              )}
                            </button>
                          )
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground telugu-text text-lg bg-muted/10 rounded-2xl border border-dashed">
                        సంబంధిత ఆధారాలు కనుగొనబడలేదు. దయచేసి మరో ప్రశ్న అడగండి.
                      </div>
                    )}
                  </div>
                </div>
              )}
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
