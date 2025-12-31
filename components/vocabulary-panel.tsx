"use client"

import { Clock } from "lucide-react"
import { toast } from "@/hooks/use-toast"
import { useI18n } from "@/contexts/i18n-context"

export interface VocabularyWord {
    word: string
    phonetic: string
    definition: string
    timestamp: string
    timeInSeconds: number
}

const mockVocabulary: VocabularyWord[] = [
    {
        word: "Perspective",
        phonetic: "/pəˈspektɪv/",
        definition: "观点；视角",
        timestamp: "0:45",
        timeInSeconds: 45
    },
    {
        word: "Endeavour",
        phonetic: "/ɪnˈdevə(r)/",
        definition: "努力；尝试",
        timestamp: "1:23",
        timeInSeconds: 83
    },
    {
        word: "Nuance",
        phonetic: "/ˈnjuːɑːns/",
        definition: "细微差别",
        timestamp: "2:10",
        timeInSeconds: 130
    },
    {
        word: "Articulate",
        phonetic: "/ɑːˈtɪkjuleɪt/",
        definition: "清楚表达",
        timestamp: "3:05",
        timeInSeconds: 185
    },
    {
        word: "Contemporary",
        phonetic: "/kənˈtemprəri/",
        definition: "当代的；现代的",
        timestamp: "4:17",
        timeInSeconds: 257
    },
    {
        word: "Facilitate",
        phonetic: "/fəˈsɪlɪteɪt/",
        definition: "促进；使便利",
        timestamp: "5:32",
        timeInSeconds: 332
    },
    {
        word: "Coherent",
        phonetic: "/kəʊˈhɪərənt/",
        definition: "连贯的；一致的",
        timestamp: "6:48",
        timeInSeconds: 408
    },
    {
        word: "Discern",
        phonetic: "/dɪˈsɜːn/",
        definition: "识别；辨别",
        timestamp: "7:55",
        timeInSeconds: 475
    }
]

function VocabularyCard({ word }: { word: VocabularyWord }) {
    const { t } = useI18n()

    const handleTimestampClick = () => {
        toast({
            title: t("toast.jumpingTo"),
            description: t("toast.jumpingToTime", { time: word.timestamp }),
        })
    }

    return (
        <div className="group rounded-lg border border-border bg-background p-5 transition-all hover:border-primary/30 hover:shadow-md">
            <div className="mb-3 flex items-start justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-foreground transition-colors group-hover:text-primary">
                        {word.word}
                    </h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        {word.phonetic}
                    </p>
                </div>
                <button
                    onClick={handleTimestampClick}
                    className="flex items-center gap-1.5 rounded-md bg-muted px-3 py-1.5 text-xs font-medium transition-all hover:bg-primary hover:text-primary-foreground"
                >
                    <Clock className="h-3.5 w-3.5" />
                    {word.timestamp}
                </button>
            </div>
            <p className="text-sm text-foreground/80">
                {word.definition}
            </p>
        </div>
    )
}

export function VocabularyPanel() {
    const { t } = useI18n()

    return (
        <div className="flex h-full flex-col rounded-lg border border-border bg-background">
            <div className="border-b border-border px-6 py-5">
                <h2 className="font-serif text-2xl font-semibold text-foreground">
                    {t("vocabulary.title")}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                    {t("vocabulary.subtitle")}
                </p>
            </div>

            <div className="custom-scrollbar flex-1 space-y-3 overflow-y-auto p-6">
                {mockVocabulary.map((word, index) => (
                    <VocabularyCard key={index} word={word} />
                ))}
            </div>
        </div>
    )
}
