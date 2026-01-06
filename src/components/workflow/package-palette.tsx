"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { Package, GripVertical, ChevronDown, ChevronUp, Search } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  mockWorkPackages, 
  mockChecklistItems, 
  mockDocuments, 
  mockExperts,
  categoryLabels 
} from "@/lib/mock-data"

interface PackageItem {
  id: string
  title: string
  category: string
  month: number
  checklistItems: { id: string; label: string; done: boolean }[]
  documents: { id: string; title: string }[]
  experts: { id: string; name: string; field: string }[]
}

interface PackagePaletteProps {
  onDragStart?: (pkg: PackageItem) => void
  className?: string
}

const categoryColors: Record<string, string> = {
  academic: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  hr: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
  research: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  guidance: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
}

function getPackageRelatedData(packageId: string) {
  const checklistItems = (mockChecklistItems[packageId] || []).map(item => ({
    id: item.id,
    label: item.title,
    done: false,
  }))

  const documents = mockDocuments
    .filter(doc => doc.package_id === packageId)
    .map(doc => ({
      id: doc.id,
      title: doc.title,
    }))

  const pkg = mockWorkPackages.find(p => p.id === packageId)
  const expertiseMap: Record<string, string[]> = {
    academic: ["학급경영", "교육과정", "생활기록부"],
    hr: ["인사업무", "예산관리"],
    guidance: ["학교폭력", "학생상담", "학교안전", "현장체험학습"],
    research: ["수업혁신", "교육연구", "AI교육"],
  }
  
  const relevantExpertise = expertiseMap[pkg?.category || ""] || []
  const experts = mockExperts
    .filter(exp => exp.expertise.some(e => relevantExpertise.includes(e)))
    .slice(0, 3)
    .map(exp => ({
      id: exp.id,
      name: exp.name,
      field: exp.expertise[0],
    }))

  return { checklistItems, documents, experts }
}

export function PackagePalette({ onDragStart, className }: PackagePaletteProps) {
  const [isExpanded, setIsExpanded] = React.useState(true)
  const [searchQuery, setSearchQuery] = React.useState("")
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null)

  const filteredPackages = React.useMemo(() => {
    return mockWorkPackages.filter((pkg) => {
      const matchesSearch = pkg.title.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = !selectedCategory || pkg.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [searchQuery, selectedCategory])

  const handleDragStart = (
    e: React.DragEvent<HTMLDivElement>,
    pkg: typeof mockWorkPackages[0]
  ) => {
    const relatedData = getPackageRelatedData(pkg.id)
    
    const packageData: PackageItem = {
      id: pkg.id,
      title: pkg.title,
      category: categoryLabels[pkg.category as keyof typeof categoryLabels] || pkg.category,
      month: pkg.month,
      checklistItems: relatedData.checklistItems,
      documents: relatedData.documents,
      experts: relatedData.experts,
    }
    e.dataTransfer.setData("application/json", JSON.stringify(packageData))
    e.dataTransfer.effectAllowed = "copy"
    onDragStart?.(packageData)
  }

  const categories = [
    { key: "academic", label: "교무학적" },
    { key: "hr", label: "인사" },
    { key: "research", label: "연구" },
    { key: "guidance", label: "생활지도" },
  ]

  return (
    <div className={cn("rounded-xl border bg-card shadow-sm", className)}>
      <div
        className="flex items-center justify-between p-4 cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">업무 패키지</h3>
          <Badge variant="secondary" className="text-xs">
            {mockWorkPackages.length}개
          </Badge>
        </div>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          {isExpanded ? (
            <ChevronUp className="h-4 w-4" />
          ) : (
            <ChevronDown className="h-4 w-4" />
          )}
        </Button>
      </div>

      {isExpanded && (
        <div className="px-4 pb-4 space-y-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="업무 검색..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-9"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <Badge
              variant={selectedCategory === null ? "default" : "outline"}
              className="cursor-pointer text-xs"
              onClick={() => setSelectedCategory(null)}
            >
              전체
            </Badge>
            {categories.map((cat) => (
              <Badge
                key={cat.key}
                variant={selectedCategory === cat.key ? "default" : "outline"}
                className="cursor-pointer text-xs"
                onClick={() => setSelectedCategory(cat.key)}
              >
                {cat.label}
              </Badge>
            ))}
          </div>

          <ScrollArea className="h-[200px]">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-2 pr-3">
              {filteredPackages.map((pkg) => (
                <div
                  key={pkg.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, pkg)}
                  className={cn(
                    "group flex items-center gap-2 p-2.5 rounded-lg border-2 border-dashed",
                    "bg-gradient-to-br from-background to-muted/30",
                    "cursor-grab active:cursor-grabbing",
                    "hover:border-primary hover:shadow-md hover:scale-[1.02]",
                    "transition-all duration-200"
                  )}
                >
                  <GripVertical className="h-4 w-4 text-muted-foreground shrink-0 opacity-50 group-hover:opacity-100" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{pkg.title}</p>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Badge
                        variant="secondary"
                        className={cn(
                          "text-[10px] px-1.5 py-0",
                          categoryColors[pkg.category]
                        )}
                      >
                        {categoryLabels[pkg.category as keyof typeof categoryLabels]}
                      </Badge>
                      <span className="text-[10px] text-muted-foreground">
                        {pkg.month}월
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredPackages.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="h-8 w-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">검색 결과가 없습니다</p>
              </div>
            )}
          </ScrollArea>

          <p className="text-xs text-muted-foreground text-center">
            패키지를 드래그하여 아래 캔버스에 놓으세요
          </p>
        </div>
      )}
    </div>
  )
}
