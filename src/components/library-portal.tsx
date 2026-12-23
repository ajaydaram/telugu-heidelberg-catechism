"use client"

import * as React from "react"
import { LIBRARY_DATA, Category } from "@/app/lib/data/library-data"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import {
  Globe,
  Anchor,
  BookOpen,
  ChevronRight,
  Search,
  Sparkles,
  ScrollText,
  Landmark,
  BookMarked,
} from "lucide-react"
import { cn } from "@/lib/utils"

interface LibraryPortalProps {
  onSelectDoc: (id: string) => void
  onOpenSearch: () => void
}

const DAILY_TRUTHS = [
  {
    title: "హీడెల్‌బర్గ్ కాటెకిజమ్ — ప్రశ్న 1",
    content: "జీవితంలోను, మరణంలోను నేను నా సొంతవాడను కాను; నా నమ్మకమైన రక్షకుడైన యేసుక్రీస్తుకు చెందినవాడను.",
    docId: "heidelberg",
  },
  {
    title: "అపొస్తలుల విశ్వాస ప్రమాణము — ప్రకటన 1",
    content: "భూమ్యాకాశములను సృజించిన సర్వశక్తిగల తండ్రియైన దేవుని నేను నమ్ముచున్నాను.",
    docId: "apostles-creed",
  },
  {
    title: "నీసియ విశ్వాస ప్రమాణము",
    content: "దేవుని నుండి దేవుడు, వెలుగు నుండి వెలుగు, నిజమైన దేవుని నుండి నిజమైన దేవుడు; సృజింపబడక జనించినవాడు.",
    docId: "nicene-creed",
  },
  {
    title: "వెస్ట్‌మినిస్టర్ లఘు కాటెకిజమ్ — ప్రశ్న 1",
    content: "దేవుని మహిమపరచుట మరియు ఆయనయందు నిత్యము ఆనందించుటయే మానవుని ముఖ్య గమ్యం.",
    docId: "westminster-shorter",
  },
  {
    title: "బెల్జిక్ విశ్వాస ప్రకటన — ప్రకరణ 22",
    content: "విశ్వాసము అనేది క్రీస్తు యొక్క నీతిని అందుకునే సాధనము మాత్రమే; మన నీతి స్వయంగా యేసుక్రీస్తే.",
    docId: "belgic-confession",
  },
]

const CATEGORY_OPTIONS: { id: Category | "All"; name: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "All", name: "అన్నీ (All)", icon: Sparkles },
  { id: "Ecumenical", name: "సార్వత్రిక ప్రమాణాలు", icon: Globe },
  { id: "Reformed", name: "రీఫార్మ్డ్", icon: Anchor },
  { id: "Presbyterian", name: "ప్రెస్బిటేరియన్", icon: Landmark },
]

export function LibraryPortal({ onSelectDoc, onOpenSearch }: LibraryPortalProps) {
  const [selectedCategory, setSelectedCategory] = React.useState<Category | "All">("All")

  const truthOfTheDay = React.useMemo(() => {
    const now = new Date()
    const startOfYear = new Date(now.getFullYear(), 0, 0)
    const dayOfYear = Math.floor((now.getTime() - startOfYear.getTime()) / 86400000)
    return DAILY_TRUTHS[dayOfYear % DAILY_TRUTHS.length]
  }, [])

  const filteredDocs = React.useMemo(() => {
    const list =
      selectedCategory === "All"
        ? LIBRARY_DATA
        : LIBRARY_DATA.filter((d) => d.category === selectedCategory)
    return [...list].sort((a, b) => a.year - b.year)
  }, [selectedCategory])

  return (
    <div className="space-y-12 pb-20 animate-in fade-in duration-500">
      {/* Hero Section */}
      <section className="relative py-10 md:py-14 px-6 rounded-3xl bg-primary/5 border border-primary/15 overflow-hidden text-center">
        <Badge variant="outline" className="mb-4 telugu-text border-primary/30 text-primary px-5 py-1 text-base rounded-full">
          విశ్వాస సంగ్రహం • {LIBRARY_DATA.length} గ్రంథాలు
        </Badge>

        <h2 className="telugu-heading text-3xl md:text-5xl font-bold mb-4 max-w-3xl mx-auto leading-tight text-primary">
          క్రైస్తవ విశ్వాస ప్రమాణాలు మరియు జ్ఞానబోధల గ్రంథాలయం
        </h2>

        <p className="telugu-text text-lg md:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed">
          అపొస్తలుల కాలం నుండి సంస్కరణ యుగం వరకు క్రైస్తవ సంఘం అంగీకరించిన చారిత్రక విశ్వాస ప్రమాణాలు మరియు జ్ఞానబోధలు — తెలుగులో ఒకే చోట.
        </p>

        <div className="max-w-md mx-auto">
          <Button
            size="lg"
            variant="outline"
            onClick={onOpenSearch}
            className="w-full h-14 rounded-full border-2 border-primary/20 bg-background shadow-md hover:bg-accent/30 flex justify-between px-6 group transition-all"
          >
            <div className="flex items-center gap-3">
              <Search className="w-5 h-5 text-primary" />
              <span className="telugu-text text-base text-muted-foreground">అన్ని ప్రమాణాలలో వెతకండి...</span>
            </div>
            <div className="bg-primary text-primary-foreground p-1.5 rounded-full group-hover:scale-105 transition-transform">
              <ChevronRight className="w-4 h-4" />
            </div>
          </Button>
        </div>
      </section>

      {/* Category Filter Pills */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h3 className="telugu-heading text-2xl md:text-3xl font-bold">గ్రంథాల జాబితా</h3>
          <div className="flex flex-wrap gap-2">
            {CATEGORY_OPTIONS.map((cat) => {
              const Icon = cat.icon
              const active = selectedCategory === cat.id
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    "inline-flex items-center gap-2 px-4 py-2 rounded-full border text-sm font-bold telugu-text transition-all",
                    active
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-card text-foreground/80 border-border hover:border-primary/40 hover:bg-primary/5"
                  )}
                >
                  <Icon className="w-4 h-4" />
                  <span>{cat.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Document Cards Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {filteredDocs.map((doc) => {
            const totalItems = doc.sections.reduce((acc, s) => acc + s.items.length, 0)
            return (
              <Card
                key={doc.id}
                className="border-2 hover:border-primary/40 transition-all shadow-sm hover:shadow-md group overflow-hidden flex flex-col"
              >
                <CardContent className="p-6 flex flex-col flex-1 justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="text-xs font-bold border-primary/20 text-primary bg-primary/5">
                        {doc.category} • {doc.year} AD
                      </Badge>
                      <span className="text-xs text-muted-foreground telugu-text inline-flex items-center gap-1">
                        {doc.type === "catechism" ? (
                          <BookMarked className="w-3.5 h-3.5 text-primary/70" />
                        ) : (
                          <ScrollText className="w-3.5 h-3.5 text-primary/70" />
                        )}
                        {totalItems} {doc.type === "catechism" ? "ప్రశ్నలు" : "విభాగాలు"}
                      </span>
                    </div>

                    <div>
                      <h4 className="telugu-heading text-2xl font-bold group-hover:text-primary transition-colors">
                        {doc.title_te}
                      </h4>
                      <p className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mt-0.5">
                        {doc.title_en}
                      </p>
                    </div>

                    <p className="telugu-text text-base text-foreground/75 leading-relaxed">
                      {doc.summary_te}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-border/50 flex justify-end">
                    <Button
                      variant={doc.id === "heidelberg" ? "default" : "outline"}
                      size="sm"
                      onClick={() => onSelectDoc(doc.id)}
                      className="telugu-text rounded-full gap-1.5"
                    >
                      <BookOpen className="w-4 h-4" />
                      చదవండి <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Truth of the Day Card */}
      <section>
        <Card className="border-2 border-accent/50 relative overflow-hidden bg-accent/5 rounded-3xl">
          <CardContent className="p-8 md:p-12 space-y-5">
            <Badge className="bg-accent text-accent-foreground hover:bg-accent/90 px-4 py-1 text-sm telugu-text">
              నేటి సత్యం (Truth of the Day)
            </Badge>
            <h3 className="telugu-heading text-2xl md:text-3xl font-bold text-primary">
              {truthOfTheDay.title}
            </h3>
            <p className="telugu-text text-xl md:text-2xl leading-relaxed font-medium text-foreground/90 italic">
              &ldquo;{truthOfTheDay.content}&rdquo;
            </p>
            <div>
              <Button
                onClick={() => onSelectDoc(truthOfTheDay.docId)}
                size="lg"
                className="telugu-text rounded-full px-8 gap-2"
              >
                పూర్తిగా చదవండి <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}
