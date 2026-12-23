"use client"

import * as React from "react"
import { LibraryDocument, LibraryItem } from "@/app/lib/data/library-data"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { Share2, Lightbulb, BookOpenCheck, Settings2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { toast } from "@/hooks/use-toast"
import {
  Tooltip,
  TooltipProvider,
  TooltipTrigger,
  TooltipContent,
} from "@/components/ui/tooltip"
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

export type FontScale = "sm" | "md" | "lg" | "xl"

const BODY_SCALE_CLASS: Record<FontScale, string> = {
  sm: "text-base md:text-lg",
  md: "text-lg md:text-xl",
  lg: "text-xl md:text-2xl",
  xl: "text-2xl md:text-3xl",
}

interface DocumentViewerProps {
  document: LibraryDocument
  fontScale?: FontScale
  onBackToLibrary?: () => void
}

export function DocumentViewer({ document: libDoc, fontScale = "lg", onBackToLibrary }: DocumentViewerProps) {
  const [showAllFootnotes, setShowAllFootnotes] = React.useState(true)
  const [selectedFootnote, setSelectedFootnote] = React.useState<{ itemId: string; refNum: string; content: string } | null>(null)

  const defaultOpenSections = React.useMemo(() => libDoc.sections.map((s) => s.id), [libDoc])

  const findFootnoteContent = (itemId: string, refNum: string) => {
    const item = libDoc.sections.flatMap((s) => s.items).find((i) => i.id === itemId)
    if (!item || !item.scripture) return "సమాచారం అందుబాటులో లేదు."

    const ref = item.scripture.find((s) => s.trim().startsWith(`${refNum}.`))
    return ref || item.scripture[parseInt(refNum, 10) - 1] || "లేఖనము కనుగొనబడలేదు."
  }

  const handleFootnoteClick = (itemId: string, refNum: string) => {
    const content = findFootnoteContent(itemId, refNum)
    setSelectedFootnote({ itemId, refNum, content })
  }

  const handleShareItem = async (item: LibraryItem) => {
    const shareUrl = `${window.location.origin}/?doc=${libDoc.id}#item-${item.id}`
    const cleanText = (item.content || item.answer || "")
      .replace(/<[^>]+>/g, "")
      .replace(/\[[\d,\s]+\]/g, "")
    const header = item.question
      ? `ప్రశ్న ${item.number}: ${item.question}`
      : item.title || libDoc.title_te
    const text = `${libDoc.title_te}\n\n${header}\n\n${cleanText}`

    if (navigator.share) {
      try {
        await navigator.share({ title: libDoc.title_te, text, url: shareUrl })
      } catch (err) {
        if ((err as Error)?.name !== "AbortError") console.error("Share failed", err)
      }
    } else {
      navigator.clipboard.writeText(`${text}\n\n${shareUrl}`)
      toast({
        title: "క్లిప్‌బోర్డ్‌కు కాపీ చేయబడింది",
        description: "లింక్‌తో సహా కాపీ చేయబడింది.",
      })
    }
  }

  const renderFormattedText = (text: string, itemId: string) => {
    if (!text) return null

    const parts = text.split(/(<glossary term=".*?">.*?<\/glossary>|<b>.*?<\/b>|\[[\d,\s]+\])/g)

    return parts.map((part, index) => {
      if (part.startsWith("<glossary")) {
        const termMatch = part.match(/term="(.*?)"/)
        const contentMatch = part.match(/>(.*?)<\/glossary>/)
        const term = termMatch ? termMatch[1] : ""
        const content = contentMatch ? contentMatch[1] : ""

        let explanation = ""
        if (term === "Substance") explanation = "గ్రీకులో 'Homoousios' అంటే తండ్రి మరియు కుమారుడు ఒకే దైవిక సారము కలిగినవారని అర్థం."
        else if (term === "Incomprehensible") explanation = "దేవుని మన పరిమితమైన బుద్ధితో పూర్తిగా గ్రహించలేము అని అర్థం."
        else if (term === "Co-eternal") explanation = "ముగ్గురు వ్యక్తులు ఎల్లప్పుడూ ఒకే సమయంలో నిత్యముగా ఉనికిలో ఉన్నారు."

        return (
          <TooltipProvider key={index}>
            <Tooltip>
              <TooltipTrigger asChild>
                <span className="text-primary border-b border-dotted border-primary cursor-help font-bold">
                  {content}
                </span>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs p-3 telugu-text text-sm bg-card border-primary/20">
                <p>{explanation}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        )
      }

      if (part.startsWith("<b>")) {
        const content = part.replace(/<\/?b>/g, "")
        return <strong key={index} className="font-bold text-foreground">{content}</strong>
      }

      const footnoteMatch = part.match(/^\[([\d,\s]+)\]$/)
      if (footnoteMatch) {
        const numbers = footnoteMatch[1].split(",").map((n) => n.trim())
        return (
          <span key={index} className="inline-flex gap-0.5">
            {numbers.map((num, i) => (
              <button
                key={i}
                type="button"
                onClick={() => handleFootnoteClick(itemId, num)}
                className="inline-flex items-center justify-center w-6 h-6 -translate-y-1.5 text-[11px] font-bold text-primary hover:text-primary-foreground hover:bg-primary rounded-full transition-all border border-primary/30 bg-background mx-0.5"
                title={`రిఫరెన్స్ ${num} చూడండి`}
              >
                {num}
              </button>
            ))}
          </span>
        )
      }

      return <span key={index} className="whitespace-pre-wrap">{part}</span>
    })
  }

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 pb-20">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
        {onBackToLibrary && (
          <Button variant="ghost" size="sm" onClick={onBackToLibrary} className="telugu-text gap-1.5">
            <ArrowLeft className="w-4 h-4" /> గ్రంథాలయానికి తిరిగి వెళ్ళు
          </Button>
        )}
        <div className="flex items-center gap-2 bg-muted/30 px-3 py-1.5 rounded-full border ml-auto">
          <Settings2 className="w-4 h-4 text-muted-foreground" />
          <Switch
            id="show-all-refs"
            checked={showAllFootnotes}
            onCheckedChange={setShowAllFootnotes}
          />
          <Label htmlFor="show-all-refs" className="telugu-text text-xs font-bold cursor-pointer">
            లేఖన ఆధారాలు చూపు
          </Label>
        </div>
      </div>

      <header className="mb-10 text-center">
        <Badge variant="outline" className="mb-3 px-4 py-1 text-primary border-primary/30 uppercase tracking-tighter">
          {libDoc.category} • {libDoc.year} AD
        </Badge>
        <h2 className="telugu-heading text-3xl md:text-5xl font-bold mb-2 text-primary">{libDoc.title_te}</h2>
        <p className="text-base md:text-lg text-muted-foreground italic">{libDoc.title_en}</p>
        <div className="mt-6 w-24 h-1 bg-accent mx-auto rounded-full opacity-60" />
      </header>

      <Accordion type="multiple" defaultValue={defaultOpenSections} className="w-full space-y-5">
        {libDoc.sections.map((section) => (
          <AccordionItem
            key={section.id}
            value={section.id}
            className="border-2 rounded-2xl bg-card overflow-hidden transition-all data-[state=open]:border-primary/30 shadow-sm"
          >
            <AccordionTrigger className="px-6 py-4 hover:no-underline hover:bg-accent/20">
              <div className="flex flex-col items-start text-left">
                <span className="telugu-heading text-xl md:text-2xl font-bold text-primary">{section.title}</span>
                <span className="text-xs uppercase tracking-widest text-muted-foreground font-bold mt-0.5">
                  {section.items.length} {libDoc.type === "catechism" ? "ప్రశ్నలు" : "విభాగాలు"}
                </span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-6 pb-8 pt-4">
              <div className="space-y-10">
                {section.items.map((item) => (
                  <div key={item.id} id={`item-${item.id}`} className="group relative scroll-mt-6">
                    {libDoc.type === "catechism" ? (
                      <div className="space-y-4">
                        <div className="flex justify-between items-start gap-3">
                          <h3 className="telugu-text text-xl md:text-2xl font-bold text-primary border-l-4 border-accent pl-4">
                            ప్రశ్న {item.number}: {item.question}
                          </h3>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleShareItem(item)}
                            title="షేర్ చేయండి"
                            className="h-8 w-8 text-muted-foreground hover:text-primary shrink-0"
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className={cn("telugu-text pl-5 whitespace-pre-wrap leading-relaxed", BODY_SCALE_CLASS[fontScale])}>
                          <span className="font-bold opacity-80 block mb-2 telugu-heading text-base text-primary">జవాబు:</span>
                          {renderFormattedText(item.answer || "", item.id)}
                        </div>
                        {item.explanation && (
                          <div className="mt-4 p-5 bg-muted/40 border-l-4 border-primary/30 rounded-r-xl italic telugu-text ml-5 text-foreground/80">
                            <span className="font-bold not-italic block mb-2 telugu-heading text-sm uppercase opacity-70">వివరణ:</span>
                            {item.explanation}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="flex justify-between items-start gap-3">
                          <h3 className="telugu-heading text-xl md:text-2xl font-bold text-foreground">
                            {item.title || `ప్రకరణ ${item.number || ""}`}
                          </h3>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleShareItem(item)}
                            title="షేర్ చేయండి"
                            className="h-8 w-8 text-muted-foreground hover:text-primary shrink-0"
                          >
                            <Share2 className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className={cn("telugu-text leading-relaxed text-foreground/90 bg-accent/5 p-5 md:p-7 rounded-2xl border border-accent/20", BODY_SCALE_CLASS[fontScale])}>
                          {renderFormattedText(item.content || "", item.id)}
                        </div>
                      </div>
                    )}

                    {item.scripture && item.scripture.length > 0 && showAllFootnotes && (
                      <div className="mt-6 pl-5 space-y-3">
                        <Separator className="opacity-50" />
                        <p className="text-xs uppercase font-bold text-primary telugu-text tracking-widest opacity-70 flex items-center gap-2">
                          <BookOpenCheck className="w-3.5 h-3.5" /> లేఖన ఆధారాలు
                        </p>
                        <ul className="grid gap-2.5">
                          {item.scripture.map((ref, i) => (
                            <li
                              key={i}
                              className="telugu-text text-sm md:text-base text-foreground/80 p-3 rounded-xl border border-border/50 bg-muted/20"
                            >
                              {ref}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}

                {section.insights && section.insights.length > 0 && (
                  <div className="mt-8 p-6 bg-primary/5 rounded-2xl border border-primary/15">
                    <h3 className="telugu-heading text-xl mb-3 flex items-center gap-2 text-primary">
                      <Lightbulb className="w-5 h-5" />
                      ముఖ్యమైన అంశాలు
                    </h3>
                    <ul className="space-y-2.5">
                      {section.insights.map((insight, idx) => (
                        <li key={idx} className="telugu-text text-base md:text-lg flex gap-2.5">
                          <span className="text-primary font-bold">•</span>
                          <span>{insight}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      {/* Side Panel for Footnotes */}
      <Sheet open={!!selectedFootnote} onOpenChange={(open) => !open && setSelectedFootnote(null)}>
        <SheetContent side="right" className="sm:max-w-md bg-card border-l-4 border-primary/20 p-0 overflow-hidden">
          <div className="flex flex-col h-full">
            <SheetHeader className="p-6 bg-primary/5 border-b">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-9 h-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold">
                  {selectedFootnote?.refNum}
                </div>
                <SheetTitle className="telugu-heading text-2xl font-bold text-primary">లేఖన ఆధారము</SheetTitle>
              </div>
              <SheetDescription className="telugu-text text-sm">
                ఈ విభాగం యొక్క బైబిలు రిఫరెన్స్ ఇక్కడ ఉంది.
              </SheetDescription>
            </SheetHeader>
            <div className="flex-1 overflow-y-auto p-6 bg-background">
              <div className="telugu-text text-lg md:text-xl leading-relaxed text-foreground/90 italic p-5 rounded-2xl bg-accent/5 border-2 border-dashed border-accent/20">
                &ldquo;{selectedFootnote?.content}&rdquo;
              </div>
              <div className="mt-8 text-center">
                <Button variant="outline" className="telugu-text rounded-full" onClick={() => setSelectedFootnote(null)}>
                  మూసివేయి
                </Button>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
