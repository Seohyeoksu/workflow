'use client'

import { useState, useMemo, useEffect, Suspense } from 'react'
import Link from 'next/link'
import { useSearchParams, useRouter } from 'next/navigation'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Search,
  Package,
  FileText,
  Users,
  Bot,
  Clock,
  ChevronRight,
  Star,
  Download,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from 'sonner'
import {
  mockWorkPackages,
  mockDocuments,
  mockExperts,
  categoryLabels,
  schoolTypeLabels,
  monthLabels,
} from '@/lib/mock-data'

// 검색 추천어
const suggestedSearches = [
  '학교폭력 대응',
  '학급편성',
  '생활기록부',
  '현장체험학습',
  '교육과정',
  '인사발령',
]

function SearchContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const initialQuery = searchParams.get('q') || ''

  const [searchQuery, setSearchQuery] = useState(initialQuery)
  const [isSearching, setIsSearching] = useState(false)
  const [hasSearched, setHasSearched] = useState(!!initialQuery)

  // 검색 결과
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) {
      return { packages: [], documents: [], experts: [] }
    }

    const query = searchQuery.toLowerCase()

    const packages = mockWorkPackages.filter(
      (pkg) =>
        pkg.title.toLowerCase().includes(query) ||
        pkg.description.toLowerCase().includes(query)
    )

    const documents = mockDocuments.filter(
      (doc) =>
        doc.title.toLowerCase().includes(query) ||
        doc.description?.toLowerCase().includes(query) ||
        doc.category.toLowerCase().includes(query)
    )

    const experts = mockExperts.filter(
      (expert) =>
        expert.name.includes(query) ||
        expert.expertise.some((exp) => exp.toLowerCase().includes(query)) ||
        expert.bio?.toLowerCase().includes(query)
    )

    return { packages, documents, experts }
  }, [searchQuery])

  const totalResults =
    searchResults.packages.length +
    searchResults.documents.length +
    searchResults.experts.length

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!searchQuery.trim()) return

    setIsSearching(true)
    setHasSearched(true)

    // URL 업데이트
    router.push(`/search?q=${encodeURIComponent(searchQuery)}`)

    // 검색 시뮬레이션
    setTimeout(() => {
      setIsSearching(false)
    }, 500)
  }

  const handleSuggestedSearch = (term: string) => {
    setSearchQuery(term)
    setIsSearching(true)
    setHasSearched(true)
    router.push(`/search?q=${encodeURIComponent(term)}`)
    setTimeout(() => {
      setIsSearching(false)
    }, 500)
  }

  const handleAIAssist = () => {
    toast.info('AI 어시스턴트 기능은 준비 중입니다')
  }

  useEffect(() => {
    if (initialQuery) {
      setSearchQuery(initialQuery)
      setHasSearched(true)
    }
  }, [initialQuery])

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">통합 검색</h1>
        <p className="text-muted-foreground">
          업무 패키지, 문서, 전문가를 한 번에 검색하세요
        </p>
      </div>

      {/* 검색 폼 */}
      <form onSubmit={handleSearch}>
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="검색어를 입력하세요 (예: 학교폭력 대응)"
              className="pl-10 h-12 text-base"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button type="submit" size="lg" disabled={isSearching}>
            {isSearching ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              '검색'
            )}
          </Button>
        </div>
      </form>

      {/* 검색 추천어 */}
      {!hasSearched && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">추천 검색어</p>
          <div className="flex flex-wrap gap-2">
            {suggestedSearches.map((term) => (
              <Button
                key={term}
                variant="outline"
                size="sm"
                onClick={() => handleSuggestedSearch(term)}
              >
                {term}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* 검색 결과 */}
      {hasSearched && !isSearching && (
        <>
          {/* 결과 요약 */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {searchQuery && (
                <>
                  &quot;{searchQuery}&quot; 검색 결과: 총 {totalResults}건
                </>
              )}
            </p>
          </div>

          {totalResults > 0 ? (
            <Tabs defaultValue="all" className="space-y-4">
              <TabsList>
                <TabsTrigger value="all">
                  전체 ({totalResults})
                </TabsTrigger>
                <TabsTrigger value="packages">
                  업무 패키지 ({searchResults.packages.length})
                </TabsTrigger>
                <TabsTrigger value="documents">
                  문서 ({searchResults.documents.length})
                </TabsTrigger>
                <TabsTrigger value="experts">
                  전문가 ({searchResults.experts.length})
                </TabsTrigger>
              </TabsList>

              {/* 전체 결과 */}
              <TabsContent value="all" className="space-y-6">
                {/* 업무 패키지 */}
                {searchResults.packages.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          업무 패키지
                        </CardTitle>
                        <Link href={`/packages?q=${searchQuery}`}>
                          <Button variant="ghost" size="sm">
                            더보기 <ChevronRight className="ml-1 h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {searchResults.packages.slice(0, 3).map((pkg) => (
                        <Link key={pkg.id} href={`/packages/${pkg.id}`}>
                          <div className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50">
                            <div className="space-y-1">
                              <p className="font-medium">{pkg.title}</p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <Badge variant="outline" className="text-xs">
                                  {monthLabels[pkg.month - 1]}
                                </Badge>
                                <span>{categoryLabels[pkg.category]}</span>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </Link>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* 문서 */}
                {searchResults.documents.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <FileText className="h-4 w-4" />
                          문서
                        </CardTitle>
                        <Link href={`/documents?q=${searchQuery}`}>
                          <Button variant="ghost" size="sm">
                            더보기 <ChevronRight className="ml-1 h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {searchResults.documents.slice(0, 3).map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50 cursor-pointer"
                          onClick={() => toast.success(`"${doc.title}" 다운로드를 시작합니다`)}
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="h-5 w-5 text-blue-500" />
                            <div>
                              <p className="font-medium">{doc.title}</p>
                              <p className="text-xs text-muted-foreground">
                                {doc.file_type.toUpperCase()} · {doc.category}
                              </p>
                            </div>
                          </div>
                          <Button size="sm" variant="outline" className="gap-1">
                            <Download className="h-3.5 w-3.5" />
                            다운로드
                          </Button>
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* 전문가 */}
                {searchResults.experts.length > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          전문가
                        </CardTitle>
                        <Link href={`/experts?q=${searchQuery}`}>
                          <Button variant="ghost" size="sm">
                            더보기 <ChevronRight className="ml-1 h-4 w-4" />
                          </Button>
                        </Link>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-2">
                      {searchResults.experts.slice(0, 3).map((expert) => (
                        <Link key={expert.id} href={`/experts/${expert.id}`}>
                          <div className="flex items-center justify-between rounded-lg border p-3 transition-colors hover:bg-muted/50">
                            <div className="flex items-center gap-3">
                              <Avatar className="h-10 w-10">
                                <AvatarImage src={expert.avatar_url || ''} />
                                <AvatarFallback>{expert.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="flex items-center gap-2">
                                  <p className="font-medium">{expert.name}</p>
                                  {expert.is_available && (
                                    <Badge className="bg-green-100 text-green-700 text-xs">
                                      상담가능
                                    </Badge>
                                  )}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                  <span>{schoolTypeLabels[expert.school_type]}</span>
                                  <span className="flex items-center gap-0.5">
                                    <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                    {expert.rating}
                                  </span>
                                </div>
                              </div>
                            </div>
                            <ChevronRight className="h-4 w-4 text-muted-foreground" />
                          </div>
                        </Link>
                      ))}
                    </CardContent>
                  </Card>
                )}

                {/* AI 도움 */}
                <Card className="border-dashed">
                  <CardContent className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-purple-100 dark:bg-purple-900/30">
                        <Bot className="h-5 w-5 text-purple-500" />
                      </div>
                      <div>
                        <p className="font-medium">AI에게 물어보기</p>
                        <p className="text-sm text-muted-foreground">
                          &quot;{searchQuery}&quot;에 대해 AI 어시스턴트에게 질문하세요
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" onClick={handleAIAssist}>
                      AI 도움 요청
                    </Button>
                  </CardContent>
                </Card>
              </TabsContent>

              {/* 업무 패키지 탭 */}
              <TabsContent value="packages" className="space-y-4">
                {searchResults.packages.map((pkg) => (
                  <Link key={pkg.id} href={`/packages/${pkg.id}`}>
                    <Card className="transition-all hover:border-primary/50 hover:shadow-md">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <h3 className="font-semibold">{pkg.title}</h3>
                            <p className="text-sm text-muted-foreground line-clamp-2">
                              {pkg.description}
                            </p>
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{monthLabels[pkg.month - 1]}</Badge>
                              <Badge variant="secondary">{categoryLabels[pkg.category]}</Badge>
                              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                <Clock className="h-3 w-3" />
                                {pkg.deadline_info}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </TabsContent>

              {/* 문서 탭 */}
              <TabsContent value="documents" className="space-y-4">
                {searchResults.documents.map((doc) => (
                  <Card key={doc.id} className="transition-all hover:border-primary/50 hover:shadow-md">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <FileText className="h-8 w-8 text-blue-500" />
                          <div>
                            <h3 className="font-semibold">{doc.title}</h3>
                            <p className="text-sm text-muted-foreground">{doc.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline">{doc.category}</Badge>
                              <span className="text-xs text-muted-foreground">
                                {doc.file_type.toUpperCase()} · 다운로드 {doc.download_count}회
                              </span>
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="outline"
                          onClick={() => toast.success(`"${doc.title}" 다운로드를 시작합니다`)}
                        >
                          <Download className="mr-2 h-4 w-4" />
                          다운로드
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              {/* 전문가 탭 */}
              <TabsContent value="experts" className="space-y-4">
                {searchResults.experts.map((expert) => (
                  <Link key={expert.id} href={`/experts/${expert.id}`}>
                    <Card className="transition-all hover:border-primary/50 hover:shadow-md">
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <Avatar className="h-14 w-14">
                            <AvatarImage src={expert.avatar_url || ''} />
                            <AvatarFallback className="text-lg">
                              {expert.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h3 className="font-semibold">{expert.name}</h3>
                              {expert.is_available ? (
                                <Badge className="bg-green-100 text-green-700">상담가능</Badge>
                              ) : (
                                <Badge variant="secondary">상담불가</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {schoolTypeLabels[expert.school_type]} · 경력 {expert.experience_years}년
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="flex items-center gap-0.5">
                                <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                                {expert.rating}
                              </span>
                              <span className="text-sm text-muted-foreground">
                                리뷰 {expert.review_count}개
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-2">
                              {expert.expertise.map((exp) => (
                                <Badge key={exp} variant="outline" className="text-xs">
                                  {exp}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                ))}
              </TabsContent>
            </Tabs>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-muted p-4">
                <Search className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="mt-4 text-lg font-semibold">검색 결과가 없습니다</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                다른 검색어를 시도해보세요
              </p>

              {/* AI 도움 제안 */}
              <Card className="mt-6 w-full max-w-md border-dashed">
                <CardContent className="flex items-center gap-3 p-4">
                  <Bot className="h-8 w-8 text-purple-500" />
                  <div className="flex-1 text-left">
                    <p className="font-medium">AI에게 물어보기</p>
                    <p className="text-sm text-muted-foreground">
                      원하는 정보를 AI가 찾아드립니다
                    </p>
                  </div>
                  <Button variant="outline" onClick={handleAIAssist}>
                    질문하기
                  </Button>
                </CardContent>
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  )
}

function SearchSkeleton() {
  return (
    <div className="space-y-6">
      <div>
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-4 w-64 mt-2" />
      </div>
      <Skeleton className="h-12 w-full" />
      <div className="grid gap-4">
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <SearchContent />
    </Suspense>
  )
}
