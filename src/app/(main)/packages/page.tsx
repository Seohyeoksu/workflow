'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Search,
  Filter,
  Calendar,
  ChevronRight,
  Clock,
  CheckCircle2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { mockWorkPackages, categoryLabels, schoolTypeLabels, monthLabels } from '@/lib/mock-data'
import type { SchoolType, WorkCategory } from '@/types/database.types'

const priorityColors: Record<number, string> = {
  1: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  2: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  3: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
}

const priorityLabels: Record<number, string> = {
  1: '긴급',
  2: '보통',
  3: '낮음',
}

export default function PackagesPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedMonth, setSelectedMonth] = useState<string>('all')
  const [selectedCategories, setSelectedCategories] = useState<WorkCategory[]>([])
  const [selectedSchoolTypes, setSelectedSchoolTypes] = useState<SchoolType[]>([])

  // 임시 진행률 데이터
  const progressData: Record<string, number> = {
    '1': 75,
    '2': 50,
    '3': 30,
    '4': 100,
    '5': 0,
    '6': 0,
    '7': 0,
    '8': 60,
  }

  const filteredPackages = useMemo(() => {
    return mockWorkPackages.filter((pkg) => {
      // 검색어 필터
      if (searchQuery && !pkg.title.toLowerCase().includes(searchQuery.toLowerCase())) {
        return false
      }

      // 월 필터
      if (selectedMonth !== 'all' && pkg.month !== parseInt(selectedMonth)) {
        return false
      }

      // 카테고리 필터
      if (selectedCategories.length > 0 && !selectedCategories.includes(pkg.category)) {
        return false
      }

      // 학교급 필터
      if (selectedSchoolTypes.length > 0) {
        const hasMatchingSchoolType = pkg.school_types.some((st) =>
          selectedSchoolTypes.includes(st)
        )
        if (!hasMatchingSchoolType) return false
      }

      return true
    })
  }, [searchQuery, selectedMonth, selectedCategories, selectedSchoolTypes])

  const toggleCategory = (category: WorkCategory) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    )
  }

  const toggleSchoolType = (schoolType: SchoolType) => {
    setSelectedSchoolTypes((prev) =>
      prev.includes(schoolType)
        ? prev.filter((st) => st !== schoolType)
        : [...prev, schoolType]
    )
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedMonth('all')
    setSelectedCategories([])
    setSelectedSchoolTypes([])
  }

  const hasActiveFilters =
    searchQuery || selectedMonth !== 'all' || selectedCategories.length > 0 || selectedSchoolTypes.length > 0

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">업무 패키지</h1>
        <p className="text-muted-foreground">
          월별 주요 업무 목록을 확인하고 진행 상황을 관리하세요
        </p>
      </div>

      {/* 필터 영역 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="업무 검색..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Select value={selectedMonth} onValueChange={setSelectedMonth}>
            <SelectTrigger className="w-[120px]">
              <Calendar className="mr-2 h-4 w-4" />
              <SelectValue placeholder="월 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">전체</SelectItem>
              {monthLabels.map((label, index) => (
                <SelectItem key={index} value={String(index + 1)}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                필터
                {(selectedCategories.length > 0 || selectedSchoolTypes.length > 0) && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                    {selectedCategories.length + selectedSchoolTypes.length}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>업무 영역</DropdownMenuLabel>
              {(Object.keys(categoryLabels) as WorkCategory[]).map((category) => (
                <DropdownMenuCheckboxItem
                  key={category}
                  checked={selectedCategories.includes(category)}
                  onCheckedChange={() => toggleCategory(category)}
                >
                  {categoryLabels[category]}
                </DropdownMenuCheckboxItem>
              ))}
              <DropdownMenuSeparator />
              <DropdownMenuLabel>학교급</DropdownMenuLabel>
              {(Object.keys(schoolTypeLabels) as SchoolType[]).map((schoolType) => (
                <DropdownMenuCheckboxItem
                  key={schoolType}
                  checked={selectedSchoolTypes.includes(schoolType)}
                  onCheckedChange={() => toggleSchoolType(schoolType)}
                >
                  {schoolTypeLabels[schoolType]}
                </DropdownMenuCheckboxItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>

          {hasActiveFilters && (
            <Button variant="ghost" onClick={clearFilters}>
              초기화
            </Button>
          )}
        </div>
      </div>

      {/* 결과 수 */}
      <div className="text-sm text-muted-foreground">
        총 {filteredPackages.length}개의 업무 패키지
      </div>

      {/* 업무 패키지 목록 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredPackages.map((pkg, index) => {
          const progress = progressData[pkg.id] || 0

          return (
            <Link key={pkg.id} href={`/packages/${pkg.id}`}>
              <Card
                className="h-full cursor-pointer transition-all hover:border-primary/50 hover:shadow-md animate-in fade-in slide-in-from-bottom-4 duration-300"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <CardTitle className="text-base line-clamp-1">
                        {pkg.title}
                      </CardTitle>
                      <CardDescription className="line-clamp-2">
                        {pkg.description}
                      </CardDescription>
                    </div>
                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 태그 */}
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline" className="text-xs">
                      {monthLabels[pkg.month - 1]}
                    </Badge>
                    <Badge variant="secondary" className="text-xs">
                      {categoryLabels[pkg.category]}
                    </Badge>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${priorityColors[pkg.priority]}`}
                    >
                      {priorityLabels[pkg.priority]}
                    </span>
                  </div>

                  {/* 학교급 */}
                  <div className="flex flex-wrap gap-1">
                    {pkg.school_types.map((st) => (
                      <span
                        key={st}
                        className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground"
                      >
                        {schoolTypeLabels[st]}
                      </span>
                    ))}
                  </div>

                  {/* 마감일 */}
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{pkg.deadline_info}</span>
                  </div>

                  {/* 진행률 */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">진행률</span>
                      <span className="flex items-center gap-1 font-medium">
                        {progress === 100 && (
                          <CheckCircle2 className="h-3.5 w-3.5 text-green-500" />
                        )}
                        {progress}%
                      </span>
                    </div>
                    <Progress value={progress} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </Link>
          )
        })}
      </div>

      {/* 결과 없음 */}
      {filteredPackages.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">검색 결과가 없습니다</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            다른 검색어나 필터를 시도해보세요
          </p>
          <Button variant="outline" className="mt-4" onClick={clearFilters}>
            필터 초기화
          </Button>
        </div>
      )}
    </div>
  )
}
