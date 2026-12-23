"use client"

import * as React from "react"
import { LordsDay } from "@/app/lib/data/catechism-data"
import { LIBRARY_DATA } from "@/app/lib/data/library-data"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { BookMarked, CheckCircle2, Circle, Heart, Layers, Library } from "lucide-react"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"

interface LordsDayListProps {
  data: LordsDay[]
  selectedNumber: number
  activeView: "intro" | "day" | "favorites" | "library" | "doc"
  favoritesCount: number
  onSelect: (num: number) => void
  onSelectFavorites: () => void
  onSelectLibrary: () => void
  completedDays: number[]
}

export function LordsDayList({
  data,
  selectedNumber,
  activeView,
  favoritesCount,
  onSelect,
  onSelectFavorites,
  onSelectLibrary,
  completedDays,
}: LordsDayListProps) {
  const sections = React.useMemo(
    () => [
      { title: "ప్రస్తావన (Intro)", range: [1, 1], subtitle: "ఏకైక ఆదరణ" },
      { title: "మొదటి భాగం: దోషం (Guilt)", range: [2, 4], subtitle: "నరుని దౌర్భాగ్యం" },
      { title: "రెండవ భాగం: కృప (Grace)", range: [5, 31], subtitle: "నరుని విమోచన" },
      { title: "మూడవ భాగం: కృతజ్ఞత (Gratitude)", range: [32, 52], subtitle: "దేవునికి విధేయత" },
    ],
    []
  )

  const getDayStatus = (num: number) => {
    if (completedDays.includes(num)) return <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
    return <Circle className="h-4 w-4 opacity-30 text-muted-foreground shrink-0" />
  }

  const [openSections, setOpenSections] = React.useState<string[]>(() => {
    const active = sections.find((s) => selectedNumber >= s.range[0] && selectedNumber <= s.range[1])
    return active ? [active.title] : [sections[0].title]
  })

  React.useEffect(() => {
    if (activeView === "day" && selectedNumber > 0) {
      const active = sections.find((s) => selectedNumber >= s.range[0] && selectedNumber <= s.range[1])
      if (active) {
        setOpenSections((prev) => (prev.includes(active.title) ? prev : [...prev, active.title]))
      }
    }
  }, [activeView, selectedNumber, sections])

  const progressPercent = Math.round((completedDays.length / 52) * 100)

  return (
    <div className="flex flex-col h-full bg-card">
      <div className="p-4 border-b space-y-2 bg-muted/10">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-muted-foreground telugu-text">విషయ సూచిక</h2>
          <div className="text-xs font-bold text-primary border border-primary/20 bg-primary/5 px-2 py-0.5 rounded-full">
            {completedDays.length} / 52
          </div>
        </div>
        <Progress value={progressPercent} className="h-1.5" />
      </div>

      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1.5">
          <button
            type="button"
            onClick={() => onSelect(0)}
            className={cn(
              "w-full text-left px-4 py-3.5 rounded-xl transition-all duration-200 group flex items-center gap-3 border-2",
              activeView === "intro"
                ? "bg-primary/5 border-primary text-primary shadow-sm"
                : "hover:bg-accent border-transparent"
            )}
          >
            <BookMarked className={cn("w-5 h-5", activeView === "intro" ? "text-primary" : "text-primary/60")} />
            <span className="telugu-heading text-xl font-bold">యాప్ పరిచయం</span>
          </button>

          <button
            type="button"
            onClick={onSelectLibrary}
            className={cn(
              "w-full text-left px-4 py-3 rounded-xl transition-all duration-200 group flex items-center justify-between border-2",
              activeView === "library" || activeView === "doc"
                ? "bg-primary/5 border-primary text-primary shadow-sm"
                : "hover:bg-accent border-transparent"
            )}
          >
            <div className="flex items-center gap-3">
              <Library className={cn("w-5 h-5", activeView === "library" || activeView === "doc" ? "text-primary" : "text-primary/60")} />
              <span className="telugu-heading text-xl font-bold">విశ్వాస గ్రంథాలయం</span>
            </div>
            <span className="text-xs font-bold text-primary border border-primary/20 bg-primary/5 px-2 py-0.5 rounded-full">
              {LIBRARY_DATA.length}
            </span>
          </button>

          <button
            type="button"
            onClick={onSelectFavorites}
            className={cn(
              "w-full text-left px-4 py-3 rounded-xl transition-all duration-200 group flex items-center justify-between border-2",
              activeView === "favorites"
                ? "bg-primary/5 border-primary text-primary shadow-sm"
                : "hover:bg-accent border-transparent"
            )}
          >
            <div className="flex items-center gap-3">
              <Heart className={cn("w-5 h-5", activeView === "favorites" ? "fill-red-500 text-red-500" : "text-red-500/70")} />
              <span className="telugu-heading text-xl font-bold">ఇష్టమైనవి</span>
            </div>
            {favoritesCount > 0 && (
              <span className="text-xs font-bold text-primary border border-primary/20 bg-primary/5 px-2 py-0.5 rounded-full">
                {favoritesCount}
              </span>
            )}
          </button>

          <Accordion type="multiple" value={openSections} onValueChange={setOpenSections} className="w-full pt-1">
            {sections.map((section) => (
              <AccordionItem value={section.title} key={section.title} className="border-none">
                <AccordionTrigger className="px-4 py-3 hover:no-underline hover:bg-accent/50 rounded-xl group">
                  <div className="flex items-center gap-3 text-left">
                    <Layers className="w-4 h-4 text-primary opacity-60 shrink-0" />
                    <div className="flex flex-col">
                      <span className="telugu-heading text-lg font-bold group-data-[state=open]:text-primary">{section.title}</span>
                      <span className="text-[10px] uppercase font-bold text-muted-foreground opacity-60 tracking-tighter">{section.subtitle}</span>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-1 pb-2">
                  <div className="space-y-1 ml-4 border-l-2 border-primary/10 pl-2">
                    {data
                      .filter((d) => d.number >= section.range[0] && d.number <= section.range[1])
                      .map((day) => {
                        const isSelected = activeView === "day" && selectedNumber === day.number
                        return (
                          <button
                            key={day.number}
                            type="button"
                            onClick={() => onSelect(day.number)}
                            className={cn(
                              "w-full text-left px-3 py-2.5 rounded-lg transition-all text-sm telugu-text relative group",
                              isSelected
                                ? "bg-primary/10 text-primary font-bold border-l-2 border-primary -ml-[2px] rounded-l-none"
                                : "hover:bg-accent text-foreground/70"
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                {getDayStatus(day.number)}
                                <span className="line-clamp-1">{day.title}</span>
                              </div>
                              {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse shrink-0" />}
                            </div>
                          </button>
                        )
                      })}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </ScrollArea>
    </div>
  )
}
