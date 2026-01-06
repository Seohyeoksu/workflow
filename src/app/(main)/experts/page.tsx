'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
  Search,
  Filter,
  Star,
  MessageSquare,
  ChevronRight,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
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
import { mockExperts, schoolTypeLabels } from '@/lib/mock-data'
import type { SchoolType } from '@/types/database.types'

const expertiseOptions = [
  '학급경영',
  '교육과정',
  '생활기록부',
  '인사업무',
  '예산관리',
  '학교폭력',
  '학생상담',
  '수업혁신',
  '특수교육',
  '학교안전',
]

export default function ExpertsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSchoolTypes, setSelectedSchoolTypes] = useState<SchoolType[]>([])
  const [selectedExpertise, setSelectedExpertise] = useState<string[]>([])
  const [availableOnly, setAvailableOnly] = useState(false)
  const [sortBy, setSortBy] = useState<'rating' | 'experience' | 'reviews'>('rating')

  const filteredExperts = useMemo(() => {
    let experts = [...mockExperts]

    // 검색어 필터
    if (searchQuery) {
      experts = experts.filter(
        (expert) =>
          expert.name.includes(searchQuery) ||
          expert.expertise.some((exp) => exp.includes(searchQuery)) ||
          expert.bio?.includes(searchQuery)
      )
    }

    // 학교급 필터
    if (selectedSchoolTypes.length > 0) {
      experts = experts.filter((expert) =>
        selectedSchoolTypes.includes(expert.school_type)
      )
    }

    // 전문분야 필터
    if (selectedExpertise.length > 0) {
      experts = experts.filter((expert) =>
        expert.expertise.some((exp) => selectedExpertise.includes(exp))
      )
    }

    // 상담 가능 필터
    if (availableOnly) {
      experts = experts.filter((expert) => expert.is_available)
    }

    // 정렬
    switch (sortBy) {
      case 'experience':
        experts.sort((a, b) => b.experience_years - a.experience_years)
        break
      case 'reviews':
        experts.sort((a, b) => b.review_count - a.review_count)
        break
      case 'rating':
      default:
        experts.sort((a, b) => b.rating - a.rating)
    }

    return experts
  }, [searchQuery, selectedSchoolTypes, selectedExpertise, availableOnly, sortBy])

  const toggleSchoolType = (schoolType: SchoolType) => {
    setSelectedSchoolTypes((prev) =>
      prev.includes(schoolType)
        ? prev.filter((st) => st !== schoolType)
        : [...prev, schoolType]
    )
  }

  const toggleExpertise = (expertise: string) => {
    setSelectedExpertise((prev) =>
      prev.includes(expertise)
        ? prev.filter((e) => e !== expertise)
        : [...prev, expertise]
    )
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedSchoolTypes([])
    setSelectedExpertise([])
    setAvailableOnly(false)
  }

  const hasActiveFilters =
    searchQuery || selectedSchoolTypes.length > 0 || selectedExpertise.length > 0 || availableOnly

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">인생도서관</h1>
        <p className="text-muted-foreground">
          경력 있는 교육 전문가에게 업무 관련 조언을 구하세요
        </p>
      </div>

      {/* 통계 카드 */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
              <Users className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{mockExperts.length}명</p>
              <p className="text-sm text-muted-foreground">등록된 전문가</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-500/10">
              <MessageSquare className="h-6 w-6 text-green-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {mockExperts.filter((e) => e.is_available).length}명
              </p>
              <p className="text-sm text-muted-foreground">상담 가능</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-4 p-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-yellow-500/10">
              <Star className="h-6 w-6 text-yellow-500" />
            </div>
            <div>
              <p className="text-2xl font-bold">
                {(mockExperts.reduce((acc, e) => acc + e.rating, 0) / mockExperts.length).toFixed(1)}
              </p>
              <p className="text-sm text-muted-foreground">평균 평점</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 필터 및 검색 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="전문가 또는 전문분야 검색..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
            <SelectTrigger className="w-[120px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="rating">평점순</SelectItem>
              <SelectItem value="experience">경력순</SelectItem>
              <SelectItem value="reviews">리뷰순</SelectItem>
            </SelectContent>
          </Select>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <Filter className="h-4 w-4" />
                필터
                {hasActiveFilters && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 rounded-full p-0 text-xs">
                    {selectedSchoolTypes.length + selectedExpertise.length + (availableOnly ? 1 : 0)}
                  </Badge>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuCheckboxItem
                checked={availableOnly}
                onCheckedChange={setAvailableOnly}
              >
                상담 가능한 전문가만
              </DropdownMenuCheckboxItem>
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
              <DropdownMenuSeparator />
              <DropdownMenuLabel>전문분야</DropdownMenuLabel>
              {expertiseOptions.map((expertise) => (
                <DropdownMenuCheckboxItem
                  key={expertise}
                  checked={selectedExpertise.includes(expertise)}
                  onCheckedChange={() => toggleExpertise(expertise)}
                >
                  {expertise}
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
        총 {filteredExperts.length}명의 전문가
      </div>

      {/* 전문가 목록 */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredExperts.map((expert, index) => (
          <Link key={expert.id} href={`/experts/${expert.id}`}>
            <Card
              className="h-full cursor-pointer transition-all hover:border-primary/50 hover:shadow-md animate-in fade-in slide-in-from-bottom-4 duration-300"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <CardContent className="p-5">
                <div className="flex gap-4">
                  <Avatar className="h-16 w-16">
                    <AvatarImage src={expert.avatar_url || ''} />
                    <AvatarFallback className="text-lg">
                      {expert.name.charAt(0)}
                    </AvatarFallback>
                  </Avatar>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{expert.name}</h3>
                          {expert.is_available ? (
                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                              상담가능
                            </Badge>
                          ) : (
                            <Badge variant="secondary">상담불가</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {schoolTypeLabels[expert.school_type]} · 경력 {expert.experience_years}년
                        </p>
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground" />
                    </div>

                    {/* 평점 */}
                    <div className="flex items-center gap-3 mt-2">
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{expert.rating}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">
                        리뷰 {expert.review_count}개
                      </span>
                    </div>

                    {/* 전문분야 */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {expert.expertise.map((exp) => (
                        <Badge key={exp} variant="outline" className="text-xs">
                          {exp}
                        </Badge>
                      ))}
                    </div>

                    {/* 소개 */}
                    {expert.bio && (
                      <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                        {expert.bio}
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* 결과 없음 */}
      {filteredExperts.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-4">
            <Users className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">전문가를 찾을 수 없습니다</h3>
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
