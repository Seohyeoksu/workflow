'use client'

import { useState, useMemo } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  Circle,
  FileText,
  Users,
  Bot,
  Download,
  ExternalLink,
  Star,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import {
  mockWorkPackages,
  mockChecklistItems,
  mockDocuments,
  mockExperts,
  categoryLabels,
  schoolTypeLabels,
  monthLabels,
} from '@/lib/mock-data'

export default function PackageDetailPage() {
  const params = useParams()
  const router = useRouter()
  const packageId = params.id as string

  const pkg = mockWorkPackages.find((p) => p.id === packageId)
  const checklistItems = mockChecklistItems[packageId] || []
  const relatedDocuments = mockDocuments.filter((d) => d.package_id === packageId)
  const relatedExperts = mockExperts.filter((e) =>
    e.expertise.some((exp) =>
      pkg?.title.includes(exp) || pkg?.description.includes(exp)
    )
  ).slice(0, 3)

  // 체크리스트 상태 관리
  const [completedItems, setCompletedItems] = useState<Set<string>>(new Set())

  const progress = useMemo(() => {
    if (checklistItems.length === 0) return 0
    return Math.round((completedItems.size / checklistItems.length) * 100)
  }, [completedItems, checklistItems.length])

  const toggleItem = (itemId: string) => {
    setCompletedItems((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(itemId)) {
        newSet.delete(itemId)
      } else {
        newSet.add(itemId)
      }
      return newSet
    })
  }

  const handleDownload = (docTitle: string) => {
    toast.success(`"${docTitle}" 다운로드를 시작합니다`)
  }

  const handleExpertConnect = (expertName: string) => {
    toast.success(`"${expertName}" 전문가에게 상담을 요청했습니다`)
  }

  const handleAIAssist = () => {
    toast.info('AI 어시스턴트 기능은 준비 중입니다')
  }

  if (!pkg) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <h2 className="text-xl font-semibold">업무 패키지를 찾을 수 없습니다</h2>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          돌아가기
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* 뒤로가기 */}
      <Button
        variant="ghost"
        className="gap-2 -ml-2"
        onClick={() => router.back()}
      >
        <ArrowLeft className="h-4 w-4" />
        업무 패키지 목록
      </Button>

      {/* 헤더 */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">{monthLabels[pkg.month - 1]}</Badge>
          <Badge variant="secondary">{categoryLabels[pkg.category]}</Badge>
          {pkg.school_types.map((st) => (
            <Badge key={st} variant="outline" className="bg-muted">
              {schoolTypeLabels[st]}
            </Badge>
          ))}
        </div>

        <div>
          <h1 className="text-2xl font-bold tracking-tight">{pkg.title}</h1>
          <p className="mt-2 text-muted-foreground">{pkg.description}</p>
        </div>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4" />
            {pkg.deadline_info}
          </span>
        </div>

        {/* 진행률 카드 */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">전체 진행률</span>
              <span className="text-sm font-bold">{progress}%</span>
            </div>
            <Progress value={progress} className="h-3" />
            <p className="mt-2 text-xs text-muted-foreground">
              {completedItems.size} / {checklistItems.length} 항목 완료
            </p>
          </CardContent>
        </Card>
      </div>

      {/* 서비스 연계 버튼 */}
      <div className="grid gap-3 sm:grid-cols-3">
        <Button
          variant="outline"
          className="h-auto flex-col gap-2 py-4"
          onClick={() => document.getElementById('documents-tab')?.click()}
        >
          <FileText className="h-5 w-5 text-blue-500" />
          <div className="text-center">
            <div className="font-medium">문서 다운로드</div>
            <div className="text-xs text-muted-foreground">업무배송 연결</div>
          </div>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col gap-2 py-4"
          onClick={() => document.getElementById('experts-tab')?.click()}
        >
          <Users className="h-5 w-5 text-green-500" />
          <div className="text-center">
            <div className="font-medium">전문가 연결</div>
            <div className="text-xs text-muted-foreground">인생도서관 연결</div>
          </div>
        </Button>

        <Button
          variant="outline"
          className="h-auto flex-col gap-2 py-4"
          onClick={handleAIAssist}
        >
          <Bot className="h-5 w-5 text-purple-500" />
          <div className="text-center">
            <div className="font-medium">AI 도움 요청</div>
            <div className="text-xs text-muted-foreground">AI 어시스턴트</div>
          </div>
        </Button>
      </div>

      {/* 탭 콘텐츠 */}
      <Tabs defaultValue="checklist" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="checklist">체크리스트</TabsTrigger>
          <TabsTrigger value="documents" id="documents-tab">관련 문서</TabsTrigger>
          <TabsTrigger value="experts" id="experts-tab">전문가</TabsTrigger>
        </TabsList>

        {/* 체크리스트 탭 */}
        <TabsContent value="checklist" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">업무 절차 체크리스트</CardTitle>
              <CardDescription>
                각 항목을 완료하면 체크하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              {checklistItems.length > 0 ? (
                <div className="space-y-3">
                  {checklistItems.map((item) => {
                    const isCompleted = completedItems.has(item.id)
                    return (
                      <div
                        key={item.id}
                        className={`flex items-start gap-3 rounded-lg border p-3 transition-colors ${
                          isCompleted ? 'bg-muted/50' : 'hover:bg-muted/30'
                        }`}
                      >
                        <Checkbox
                          id={item.id}
                          checked={isCompleted}
                          onCheckedChange={() => toggleItem(item.id)}
                          className="mt-0.5"
                        />
                        <div className="flex-1">
                          <label
                            htmlFor={item.id}
                            className={`cursor-pointer font-medium ${
                              isCompleted ? 'text-muted-foreground line-through' : ''
                            }`}
                          >
                            {item.order}. {item.title}
                          </label>
                          {item.description && (
                            <p className="mt-1 text-sm text-muted-foreground">
                              {item.description}
                            </p>
                          )}
                        </div>
                        {item.is_required && (
                          <Badge variant="destructive" className="text-xs shrink-0">
                            필수
                          </Badge>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  <Circle className="mx-auto h-8 w-8 mb-2" />
                  <p>체크리스트가 아직 등록되지 않았습니다</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 관련 문서 탭 */}
        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">관련 문서</CardTitle>
              <CardDescription>
                업무 수행에 필요한 문서를 다운로드하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              {relatedDocuments.length > 0 ? (
                <div className="space-y-3">
                  {relatedDocuments.map((doc) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between gap-4 rounded-lg border p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                          <FileText className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium">{doc.title}</p>
                          <p className="text-xs text-muted-foreground">
                            {doc.file_type.toUpperCase()} · {(doc.file_size / 1024).toFixed(0)}KB · 다운로드 {doc.download_count}회
                          </p>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="gap-1.5"
                        onClick={() => handleDownload(doc.title)}
                      >
                        <Download className="h-4 w-4" />
                        다운로드
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  <FileText className="mx-auto h-8 w-8 mb-2" />
                  <p>관련 문서가 없습니다</p>
                  <Link href="/documents">
                    <Button variant="link" className="mt-2">
                      업무배송에서 검색하기
                      <ExternalLink className="ml-1 h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {relatedDocuments.length > 0 && (
            <div className="text-center">
              <Link href="/documents">
                <Button variant="outline" className="gap-2">
                  업무배송에서 더 찾기
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </TabsContent>

        {/* 전문가 탭 */}
        <TabsContent value="experts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">추천 전문가</CardTitle>
              <CardDescription>
                이 업무와 관련된 전문가에게 도움을 요청하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              {relatedExperts.length > 0 ? (
                <div className="space-y-4">
                  {relatedExperts.map((expert) => (
                    <div
                      key={expert.id}
                      className="flex items-start gap-4 rounded-lg border p-4"
                    >
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={expert.avatar_url || ''} />
                        <AvatarFallback>{expert.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{expert.name}</span>
                          {expert.is_available ? (
                            <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                              상담가능
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs">
                              상담불가
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <span>{schoolTypeLabels[expert.school_type]}</span>
                          <span>·</span>
                          <span>경력 {expert.experience_years}년</span>
                          <span>·</span>
                          <span className="flex items-center gap-0.5">
                            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                            {expert.rating}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {expert.expertise.map((exp) => (
                            <Badge key={exp} variant="outline" className="text-xs">
                              {exp}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button
                        size="sm"
                        disabled={!expert.is_available}
                        onClick={() => handleExpertConnect(expert.name)}
                      >
                        상담요청
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-muted-foreground">
                  <Users className="mx-auto h-8 w-8 mb-2" />
                  <p>추천 전문가가 없습니다</p>
                  <Link href="/experts">
                    <Button variant="link" className="mt-2">
                      인생도서관에서 찾기
                      <ExternalLink className="ml-1 h-3 w-3" />
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>

          {relatedExperts.length > 0 && (
            <div className="text-center">
              <Link href="/experts">
                <Button variant="outline" className="gap-2">
                  인생도서관에서 더 찾기
                  <ExternalLink className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  )
}
