"use client"

import * as React from "react"
import { CATECHISM_DATA, CatechismEntry } from "@/app/lib/data/catechism-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { Heart, ChevronRight, Share2, BookOpen } from "lucide-react"
import { toast } from "@/hooks/use-toast"

interface FavoritesViewProps {
  favorites: number[]
  isReadingMode: boolean
  onSelectEntry: (lordsDay: number, questionNumber: number) => void
  onToggleFavorite: (id: number) => void
  onStartReading: () => void
}

export function FavoritesView({
  favorites,
  isReadingMode,
  onSelectEntry,
  onToggleFavorite,
  onStartReading,
}: FavoritesViewProps) {
  const favoriteEntries = React.useMemo(() => {
    const favSet = new Set(favorites)
    const results: { entry: CatechismEntry; dayTitle: string }[] = []
    for (const day of CATECHISM_DATA) {
      for (const entry of day.entries) {
        if (favSet.has(entry.id)) {
          results.push({ entry, dayTitle: day.title })
        }
      }
    }
    return results
  }, [favorites])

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
        description: "లింక్‌తో సహా కాపీ చేయబడింది. మీరు ఇప్పుడు ఎక్కడైనా షేర్ చేయవచ్చు.",
      })
    }
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20 space-y-10">
      <div className="text-center">
        <Badge variant="outline" className="mb-3 text-primary/70 border-primary/20 px-4 py-1 telugu-text">
          ఇష్టమైన ప్రశ్నలు ({favoriteEntries.length})
        </Badge>
        <h2 className={cn("telugu-heading font-bold text-primary", isReadingMode ? "text-5xl md:text-6xl" : "text-4xl md:text-5xl")}>
          ఇష్టమైనవి
        </h2>
        <p className="telugu-text text-foreground/60 mt-2 text-lg md:text-xl">
          మీరు సేవ్ చేసుకున్న ముఖ్యమైన ప్రశ్నలు మరియు జవాబులు
        </p>
        <div className="mt-6 w-24 h-1 bg-accent mx-auto rounded-full opacity-60" />
      </div>

      {favoriteEntries.length === 0 ? (
        <div className="max-w-xl mx-auto text-center bg-card border border-dashed border-primary/20 rounded-2xl p-10 space-y-6 shadow-sm">
          <div className="w-16 h-16 rounded-full bg-primary/5 border border-primary/10 mx-auto flex items-center justify-center">
            <Heart className="h-8 w-8 text-primary/50" />
          </div>
          <div className="space-y-2">
            <h3 className="telugu-heading text-2xl font-bold opacity-80">ఇంకా ఏ ప్రశ్నలు సేవ్ చేయలేదు</h3>
            <p className="telugu-text text-muted-foreground text-lg">
              మీరు చదువుతున్నప్పుడు ఏదైనా ప్రశ్న పక్కన ఉన్న ❤️ బటన్ నొక్కితే అది ఇక్కడ కనిపిస్తుంది.
            </p>
          </div>
          <Button size="lg" onClick={onStartReading} className="telugu-text rounded-full px-8 gap-2">
            <BookOpen className="h-5 w-5" /> చదవడం ప్రారంభించండి
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {favoriteEntries.map(({ entry, dayTitle }) => (
            <div
              key={entry.id}
              className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm hover:border-primary/30 transition-all space-y-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <Badge variant="outline" className="telugu-text text-primary border-primary/20 bg-primary/5">
                    {dayTitle}
                  </Badge>
                  <h3 className={cn("telugu-text font-bold text-primary/90", isReadingMode ? "text-2xl md:text-3xl" : "text-xl md:text-2xl")}>
                    ప్రశ్న {entry.questionNumber}: {entry.question}
                  </h3>
                </div>
                <div className="flex gap-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onToggleFavorite(entry.id)}
                    title="ఇష్టమైన వాటి నుండి తొలగించు"
                    className="h-9 w-9"
                  >
                    <Heart className="h-5 w-5 fill-red-500 text-red-500" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleShare(entry)}
                    title="షేర్ చేయండి"
                    className="h-9 w-9 text-muted-foreground"
                  >
                    <Share2 className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              <p className="telugu-text text-lg md:text-xl text-foreground/80 line-clamp-3 leading-relaxed">
                {entry.answer.replace(/\[\d+\]/g, "")}
              </p>

              <div className="pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectEntry(entry.lordsDay, entry.questionNumber)}
                  className="telugu-text rounded-full gap-1 border-primary/20 text-primary hover:bg-primary/5"
                >
                  పూర్తిగా చదవండి <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
