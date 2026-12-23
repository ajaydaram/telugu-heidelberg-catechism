"use client"

import * as React from "react"
import { CATECHISM_DATA } from "@/app/lib/data/catechism-data"
import { LIBRARY_DATA } from "@/app/lib/data/library-data"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Info, LayoutGrid, Heart, Play, ArrowRightCircle, Calendar, Library, CheckCircle2 } from "lucide-react"

interface CatechismIntroProps {
  isReadingMode: boolean
  completedDays: number[]
  onStart: () => void
  lastReadDay: number | null
  onResume: () => void
  onSelectDay: (dayNum: number) => void
  onOpenLibrary: () => void
}

function getCurrentWeekOfYear(): number {
  const now = new Date()
  const start = new Date(now.getFullYear(), 0, 1)
  const diffDays = Math.floor((now.getTime() - start.getTime()) / 86400000)
  return Math.min(52, Math.max(1, Math.floor(diffDays / 7) + 1))
}

export function CatechismIntro({
  isReadingMode,
  completedDays,
  onStart,
  lastReadDay,
  onResume,
  onSelectDay,
  onOpenLibrary,
}: CatechismIntroProps) {
  const weekNum = React.useMemo(() => getCurrentWeekOfYear(), [])
  const thisWeeksDay = React.useMemo(
    () => CATECHISM_DATA.find((d) => d.number === weekNum) || CATECHISM_DATA[0],
    [weekNum]
  )
  const progressPercent = Math.round((completedDays.length / 52) * 100)

  return (
    <div className="animate-in fade-in slide-in-from-bottom-2 duration-500 space-y-10 pb-12">
      <div className="text-center mb-8">
        {!isReadingMode && (
          <Badge variant="outline" className="mb-2 text-primary/70 border-primary/20 px-4 py-1">
            Introduction • 52 Lord&apos;s Days
          </Badge>
        )}
        <h2 className={cn(
          "telugu-heading font-bold text-primary",
          isReadingMode ? "text-5xl md:text-6xl" : "text-4xl md:text-5xl"
        )}>
          హీడెల్‌బర్గ్ కాటెకిజమ్: ఒక పరిచయం
        </h2>
        <p className={cn(
          "telugu-text text-foreground/60 mt-2",
          isReadingMode ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"
        )}>
          విశ్వాసపు పునాదులను అర్థం చేసుకోవడం
        </p>
        <div className="mt-6 w-24 h-1 bg-accent mx-auto rounded-full opacity-40" />
      </div>

      {/* Study Plan Row: This Week's Lord's Day + Progress */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="bg-card border-2 border-primary/15 p-6 rounded-2xl flex flex-col justify-between gap-4 shadow-sm">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Badge variant="outline" className="telugu-text text-primary border-primary/20 bg-primary/5 gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> ఈ వారం పాఠం (వారం {weekNum} / 52)
              </Badge>
              {completedDays.includes(thisWeeksDay.number) && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-primary telugu-text">
                  <CheckCircle2 className="w-4 h-4" /> పూర్తయింది
                </span>
              )}
            </div>
            <h3 className="telugu-heading text-2xl font-bold text-foreground">
              {thisWeeksDay.title}
            </h3>
            {thisWeeksDay.subtitle && (
              <p className="telugu-text text-base text-muted-foreground line-clamp-2">
                {thisWeeksDay.subtitle}
              </p>
            )}
          </div>
          <Button
            onClick={() => onSelectDay(thisWeeksDay.number)}
            className="telugu-text rounded-full gap-2 self-start"
          >
            ఈ వారం పాఠం చదవండి <ArrowRightCircle className="w-4 h-4" />
          </Button>
        </div>

        <div className="bg-card border p-6 rounded-2xl flex flex-col justify-between gap-4 shadow-sm">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="telugu-heading text-xl font-bold opacity-85">52 వారాల అధ్యయన పురోగతి</h3>
              <span className="text-sm font-bold text-primary whitespace-nowrap shrink-0">
                {completedDays.length} / 52 ({progressPercent}%)
              </span>
            </div>
            <Progress value={progressPercent} className="h-2.5" />
            <p className="telugu-text text-sm text-muted-foreground">
              {completedDays.length === 0
                ? "ప్రతి ఆదివారం ఒక ప్రభు దినం చదువుతూ సంవత్సరంలో పూర్తి కాటెకిజమ్‌ను నేర్చుకోండి."
                : completedDays.length === 52
                ? "అభినందనలు! మీరు మొత్తం 52 ప్రభు దినాలను పూర్తి చేశారు."
                : `మీరు ఇప్పటివరకు ${completedDays.length} ప్రభు దినాలు పూర్తి చేశారు. మరో ${52 - completedDays.length} మిగిలి ఉన్నాయి.`}
            </p>
          </div>
          {lastReadDay ? (
            <Button
              onClick={onResume}
              variant="outline"
              className="telugu-text rounded-full gap-2 border-primary/30 text-primary hover:bg-primary/5 self-start"
            >
              <Play className="w-4 h-4 fill-primary" /> కొనసాగించండి (ప్రభు దినము {lastReadDay})
            </Button>
          ) : (
            <Button
              onClick={onStart}
              variant="outline"
              className="telugu-text rounded-full gap-2 border-primary/30 text-primary hover:bg-primary/5 self-start"
            >
              ప్రభు దినము 1 నుండి ప్రారంభించండి <ArrowRightCircle className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>

      {/* Multi-Creed Library Callout */}
      <div className="bg-primary/5 border border-primary/15 p-6 rounded-2xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Library className="w-6 h-6" />
          </div>
          <div>
            <h3 className="telugu-heading text-xl md:text-2xl font-bold text-primary">
              విశ్వాస ప్రమాణాల గ్రంథాలయం ({LIBRARY_DATA.length} గ్రంథాలు)
            </h3>
            <p className="telugu-text text-base text-foreground/75">
              అపొస్తలుల ప్రమాణం, నీసియ ప్రమాణం, కల్సెదోన్, అథనాసియస్, వెస్ట్‌మినిస్టర్ మరియు బెల్జిక్ విశ్వాస ప్రకటనలు తెలుగులో చదవండి.
            </p>
          </div>
        </div>
        <Button onClick={onOpenLibrary} variant="outline" className="telugu-text rounded-full gap-2 border-primary/30 text-primary hover:bg-primary/10 shrink-0">
          గ్రంథాలయం తెరవండి <ArrowRightCircle className="w-4 h-4" />
        </Button>
      </div>

      <div className="grid gap-8">
        <section className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl bg-primary/5 text-primary border border-primary/10 flex items-center justify-center">
              <Info className="w-6 h-6 opacity-70" />
            </div>
            <h3 className="telugu-heading text-2xl md:text-3xl font-bold opacity-80">1. కేటకిజం అంటే ఏమిటి?</h3>
          </div>
          <p className="telugu-text text-lg md:text-xl leading-relaxed text-foreground/80">
            &ldquo;కేటకిజం&rdquo; అనే పదం గ్రీకు భాషలోని <strong>katecheo</strong> నుండి వచ్చింది, దీని అర్థం <strong>&ldquo;నోటి మాట ద్వారా బోధించడం.&rdquo;</strong> ఇది క్రైస్తవ విశ్వాసంలోని ప్రాథమిక సత్యాలను ప్రశ్నలు మరియు జవాబుల రూపంలో నేర్చుకునే ఒక పద్ధతి.
          </p>
        </section>

        <section className="bg-card border rounded-2xl p-6 md:p-8 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-xl bg-secondary/20 text-secondary-foreground border border-secondary/30 flex items-center justify-center">
              <LayoutGrid className="w-6 h-6 opacity-70" />
            </div>
            <h3 className="telugu-heading text-2xl md:text-3xl font-bold opacity-80">2. దీని నిర్మాణం: మూడు &apos;G&apos;లు</h3>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 bg-muted/10 rounded-xl border border-border/50 hover:border-primary/20 transition-colors">
              <h4 className="telugu-heading text-2xl font-bold text-primary/80 mb-3">1. Guilt (దోషం)</h4>
              <p className="telugu-text text-lg opacity-80">మన పాపం ఎంత భయంకరమైనదో, మనకు రక్షకుడు ఎంత అవసరమో ఇది చూపిస్తుంది.</p>
            </div>
            <div className="p-6 bg-muted/10 rounded-xl border border-border/50 hover:border-primary/20 transition-colors">
              <h4 className="telugu-heading text-2xl font-bold text-primary/80 mb-3">2. Grace (కృప)</h4>
              <p className="telugu-text text-lg opacity-80">క్రీస్తు మనల్ని ఎలా రక్షించాడో, మనం ఏమి నమ్మాలో వివరిస్తుంది.</p>
            </div>
            <div className="p-6 bg-muted/10 rounded-xl border border-border/50 hover:border-primary/20 transition-colors">
              <h4 className="telugu-heading text-2xl font-bold text-primary/80 mb-3">3. Gratitude (కృతజ్ఞత)</h4>
              <p className="telugu-text text-lg opacity-80">రక్షించబడిన మనం దేవునికి ఎలా కృతజ్ఞత తెలుపుకోవాలి?</p>
            </div>
          </div>
        </section>

        <section className="bg-primary/5 text-foreground rounded-2xl p-8 border border-primary/10 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Heart className="w-24 h-24 text-primary" />
          </div>
          <h3 className="telugu-heading text-2xl md:text-3xl font-bold mb-6 border-b border-primary/10 pb-4 text-primary/70">ప్రధాన ప్రశ్న (The Theme)</h3>
          <div className="space-y-6">
            <p className="telugu-text text-xl md:text-2xl font-bold italic text-foreground/90">
              &ldquo;జీవితంలోను, మరణంలోను నీకు ఉన్న ఏకైక ఆదరణ (Comfort) ఏమిటి?&rdquo;
            </p>
            <p className="telugu-text text-lg md:text-xl leading-relaxed opacity-70">
              జవాబు: నేను నా సొంతవాడను కాను, కానీ నా నమ్మకమైన రక్షకుడైన యేసుక్రీస్తుకు చెందినవాడను.
            </p>
          </div>
        </section>

        <div className="text-center py-4">
          <Button size="lg" onClick={onStart} className="telugu-text text-2xl h-16 px-12 rounded-full shadow-md gap-3 bg-primary hover:bg-primary/90">
            మొదటి పాఠం నుండి ప్రారంభించండి <ArrowRightCircle className="h-6 w-6" />
          </Button>
        </div>
      </div>
    </div>
  )
}
