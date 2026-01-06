'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format, setMonth, getMonth } from 'date-fns'
import { ko } from 'date-fns/locale'
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  AlertCircle,
  Package,
  FileText,
  Users,
  Sparkles,
  Workflow,
  List,
  ZoomIn,
  ZoomOut,
  Maximize2,
  PenTool,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { MonthlyWorkflow, PackagePalette, CustomWorkflowCanvas } from '@/components/workflow'
import { useFilterStore } from '@/store/use-filter-store'

// 월별 업무 데이터 (워크플로우 노드용)
const workflowTasksByMonth: Record<number, Array<{
  id: string
  title: string
  category: string
  status: 'completed' | 'in-progress' | 'pending' | 'overdue'
  progress: number
  documents: { id: string; title: string }[]
  experts: { id: string; name: string; field: string }[]
  checklistItems: { label: string; done: boolean }[]
}>> = {
  1: [
    {
      id: 'jan-1',
      title: '학교교육계획서 수립',
      category: '교무기획',
      status: 'completed',
      progress: 100,
      documents: [
        { id: 'd1', title: '학교교육계획서 양식' },
        { id: 'd2', title: '전년도 학교교육계획서' },
      ],
      experts: [
        { id: 'e1', name: '김교육', field: '교육과정 전문가' },
      ],
      checklistItems: [
        { label: '비전 및 목표 수립', done: true },
        { label: '중점 추진과제 선정', done: true },
        { label: '세부 실행계획 작성', done: true },
      ],
    },
    {
      id: 'jan-2',
      title: '교원 인사 준비',
      category: '인사',
      status: 'completed',
      progress: 100,
      documents: [
        { id: 'd3', title: '인사발령 양식' },
      ],
      experts: [
        { id: 'e2', name: '박인사', field: '인사행정 전문가' },
      ],
      checklistItems: [
        { label: '전보대상자 파악', done: true },
        { label: '인사자료 정리', done: true },
      ],
    },
  ],
  2: [
    {
      id: 'feb-1',
      title: '졸업식 준비',
      category: '학생지원',
      status: 'completed',
      progress: 100,
      documents: [
        { id: 'd4', title: '졸업식 진행 계획서' },
        { id: 'd5', title: '졸업장 양식' },
      ],
      experts: [
        { id: 'e3', name: '이행사', field: '학교행사 전문가' },
      ],
      checklistItems: [
        { label: '졸업장 인쇄', done: true },
        { label: '식순 확정', done: true },
        { label: '내빈 초청', done: true },
      ],
    },
    {
      id: 'feb-2',
      title: '신학기 준비',
      category: '교무기획',
      status: 'completed',
      progress: 100,
      documents: [
        { id: 'd6', title: '학급편성 기준' },
      ],
      experts: [],
      checklistItems: [
        { label: '학급편성 기초자료 수집', done: true },
        { label: '교실 배치 계획', done: true },
      ],
    },
  ],
  3: [
    {
      id: 'mar-1',
      title: '학급편성 및 담임배정',
      category: '교무학적',
      status: 'in-progress',
      progress: 75,
      documents: [
        { id: 'd7', title: '학급편성 기준표' },
        { id: 'd8', title: '담임배정 원칙' },
        { id: 'd9', title: '학급편성안 양식' },
      ],
      experts: [
        { id: 'e4', name: '최학적', field: '학적관리 전문가' },
        { id: 'e5', name: '정교무', field: '교무행정 전문가' },
      ],
      checklistItems: [
        { label: '학생 배정 기준 수립', done: true },
        { label: '학급 편성안 작성', done: true },
        { label: '담임 배정 협의', done: false },
        { label: '최종 확정 및 공지', done: false },
      ],
    },
    {
      id: 'mar-2',
      title: '교육과정 편성',
      category: '교무학적',
      status: 'in-progress',
      progress: 50,
      documents: [
        { id: 'd10', title: '국가교육과정 지침' },
        { id: 'd11', title: '시도교육청 편성지침' },
      ],
      experts: [
        { id: 'e6', name: '김교육', field: '교육과정 전문가' },
      ],
      checklistItems: [
        { label: '교육과정 분석', done: true },
        { label: '시간표 편성', done: false },
        { label: '교과협의회 개최', done: false },
      ],
    },
    {
      id: 'mar-3',
      title: '학교생활기록부 점검',
      category: '교무학적',
      status: 'pending',
      progress: 30,
      documents: [
        { id: 'd12', title: '학생부 기재요령' },
      ],
      experts: [
        { id: 'e7', name: '박기록', field: '학생부 전문가' },
      ],
      checklistItems: [
        { label: '전년도 기록 점검', done: true },
        { label: '이관 준비', done: false },
        { label: '오류 수정', done: false },
      ],
    },
    {
      id: 'mar-4',
      title: '신학기 교원 인사발령',
      category: '인사',
      status: 'completed',
      progress: 100,
      documents: [
        { id: 'd13', title: '인사발령 공문' },
      ],
      experts: [
        { id: 'e2', name: '박인사', field: '인사행정 전문가' },
      ],
      checklistItems: [
        { label: '발령 공문 접수', done: true },
        { label: '인수인계', done: true },
        { label: '업무분장 확정', done: true },
      ],
    },
  ],
  4: [
    {
      id: 'apr-1',
      title: '학교폭력 실태조사',
      category: '생활지도',
      status: 'pending',
      progress: 0,
      documents: [
        { id: 'd14', title: '실태조사 매뉴얼' },
      ],
      experts: [
        { id: 'e8', name: '강상담', field: '학교상담 전문가' },
      ],
      checklistItems: [
        { label: '조사 일정 안내', done: false },
        { label: '온라인 조사 실시', done: false },
        { label: '결과 분석', done: false },
      ],
    },
    {
      id: 'apr-2',
      title: '1학기 지필평가 준비',
      category: '평가',
      status: 'pending',
      progress: 0,
      documents: [
        { id: 'd15', title: '평가계획서 양식' },
        { id: 'd16', title: '출제 원칙' },
      ],
      experts: [
        { id: 'e9', name: '이평가', field: '교육평가 전문가' },
      ],
      checklistItems: [
        { label: '평가계획 수립', done: false },
        { label: '출제 범위 확정', done: false },
        { label: '감독 계획 수립', done: false },
      ],
    },
  ],
}

// 오늘의 할 일
const todayTasks = [
  { id: '1', title: '학급편성안 검토', completed: true },
  { id: '2', title: '담임배정 회의', completed: true },
  { id: '3', title: '교육과정 위원회 자료 준비', completed: false },
  { id: '4', title: '학부모 안내문 발송', completed: false },
]

// 이번 주 마감
const weeklyDeadlines = [
  { id: '1', title: '학급편성 최종 확정', date: '3월 1일', daysLeft: 2 },
  { id: '2', title: '담임 발표', date: '3월 1일', daysLeft: 2 },
  { id: '3', title: '교육과정 편성 완료', date: '3월 5일', daysLeft: 6 },
]

const months = [
  '1월', '2월', '3월', '4월', '5월', '6월',
  '7월', '8월', '9월', '10월', '11월', '12월',
]

export default function DashboardPage() {
  const router = useRouter()
  const { selectedMonth, setMonth: setFilterMonth } = useFilterStore()
  const [view, setView] = useState<'workflow' | 'custom' | 'list'>('workflow')
  const [selectedDate, setSelectedDate] = useState(new Date(2024, selectedMonth - 1, 1))
  const [zoom, setZoom] = useState(100)

  const handleMonthChange = (date: Date) => {
    setSelectedDate(date)
    setFilterMonth(getMonth(date) + 1)
  }

  const handlePrevMonth = () => {
    const newDate = new Date(selectedDate)
    newDate.setMonth(newDate.getMonth() - 1)
    handleMonthChange(newDate)
  }

  const handleNextMonth = () => {
    const newDate = new Date(selectedDate)
    newDate.setMonth(newDate.getMonth() + 1)
    handleMonthChange(newDate)
  }

  const currentMonthTasks = workflowTasksByMonth[selectedMonth] || []
  const completedToday = todayTasks.filter((t) => t.completed).length
  const totalToday = todayTasks.length

  const handleTaskClick = (taskId: string) => {
    router.push(`/packages/${taskId}`)
  }

  const handleDocumentClick = (docId: string) => {
    router.push(`/documents?highlight=${docId}`)
  }

  const handleExpertClick = (expertId: string) => {
    router.push(`/experts/${expertId}`)
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Workflow className="h-6 w-6 text-primary" />
            업무 워크플로우
          </h1>
          <p className="text-muted-foreground">
            {format(new Date(), 'yyyy년 M월 d일 EEEE', { locale: ko })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Tabs value={view} onValueChange={(v) => setView(v as 'workflow' | 'custom' | 'list')}>
            <TabsList>
              <TabsTrigger value="workflow" className="gap-1">
                <Workflow className="h-4 w-4" />
                월별 업무
              </TabsTrigger>
              <TabsTrigger value="custom" className="gap-1">
                <PenTool className="h-4 w-4" />
                내 워크플로우
              </TabsTrigger>
              <TabsTrigger value="list" className="gap-1">
                <List className="h-4 w-4" />
                목록
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>
      </div>

      {/* 요약 카드 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300">
          <Card className="border-l-4 border-l-blue-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">이번 달 업무</CardTitle>
              <Package className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{currentMonthTasks.length}건</div>
              <p className="text-xs text-muted-foreground">
                진행 중 {currentMonthTasks.filter((t) => t.status === 'in-progress').length}건
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-100">
          <Card className="border-l-4 border-l-green-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">오늘의 할 일</CardTitle>
              <CheckCircle2 className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {completedToday}/{totalToday}
              </div>
              <Progress value={(completedToday / totalToday) * 100} className="mt-2" />
            </CardContent>
          </Card>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-200">
          <Card className="border-l-4 border-l-amber-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">관련 문서</CardTitle>
              <FileText className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {currentMonthTasks.reduce((acc, t) => acc + t.documents.length, 0)}개
              </div>
              <p className="text-xs text-muted-foreground">
                업무 연결 문서
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="animate-in fade-in slide-in-from-bottom-4 duration-300 delay-300">
          <Card className="border-l-4 border-l-purple-500">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">도움 전문가</CardTitle>
              <Users className="h-4 w-4 text-purple-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {new Set(currentMonthTasks.flatMap((t) => t.experts.map((e) => e.id))).size}명
              </div>
              <p className="text-xs text-muted-foreground">
                이번 달 연결 가능
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* 메인 콘텐츠 */}
      {view === 'workflow' ? (
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Workflow className="h-5 w-5" />
                  {selectedMonth}월 업무 워크플로우
                </CardTitle>
                <CardDescription>
                  노드를 클릭하여 관련 문서와 전문가를 확인하세요
                </CardDescription>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setZoom(Math.max(50, zoom - 10))}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-sm text-muted-foreground w-12 text-center">
                  {zoom}%
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setZoom(Math.min(150, zoom + 10))}
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={() => setZoom(100)}>
                  <Maximize2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div
              className="transition-transform origin-top-left"
              style={{ transform: `scale(${zoom / 100})` }}
            >
              <MonthlyWorkflow
                tasks={currentMonthTasks}
                selectedMonth={selectedDate}
                onMonthChange={handleMonthChange}
                onTaskClick={handleTaskClick}
                onDocumentClick={handleDocumentClick}
                onExpertClick={handleExpertClick}
              />
            </div>
          </CardContent>
        </Card>
      ) : view === 'custom' ? (
        <div className="space-y-6">
          {/* 업무 패키지 팔레트 */}
          <PackagePalette />

          {/* 커스텀 워크플로우 캔버스 */}
          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <PenTool className="h-5 w-5" />
                    내 워크플로우
                  </CardTitle>
                  <CardDescription>
                    위의 업무 패키지를 드래그하여 나만의 워크플로우를 만드세요
                  </CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CustomWorkflowCanvas />
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          {/* 월별 업무 목록 */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>{selectedMonth}월 업무 패키지</CardTitle>
                    <CardDescription>
                      이번 달 진행해야 할 주요 업무 목록입니다
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="icon" onClick={handlePrevMonth}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <div className="flex min-w-[100px] items-center justify-center gap-2 rounded-md border px-4 py-2">
                      <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{months[selectedMonth - 1]}</span>
                    </div>
                    <Button variant="outline" size="icon" onClick={handleNextMonth}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {currentMonthTasks.map((task, index) => (
                    <div
                      key={task.id}
                      onClick={() => handleTaskClick(task.id)}
                      className="flex items-center gap-4 rounded-lg border p-4 transition-colors hover:bg-muted/50 cursor-pointer animate-in fade-in slide-in-from-left-4 duration-300"
                      style={{ animationDelay: `${index * 100}ms` }}
                    >
                      <div className="flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{task.title}</span>
                          <Badge variant="outline" className="text-xs">
                            {task.category}
                          </Badge>
                          <Badge
                            variant={
                              task.status === 'completed'
                                ? 'default'
                                : task.status === 'in-progress'
                                ? 'secondary'
                                : 'outline'
                            }
                            className={
                              task.status === 'completed'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : task.status === 'overdue'
                                ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                : ''
                            }
                          >
                            {task.status === 'completed'
                              ? '완료'
                              : task.status === 'in-progress'
                              ? '진행중'
                              : task.status === 'overdue'
                              ? '지연'
                              : '대기'}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <FileText className="h-3 w-3" />
                            문서 {task.documents.length}개
                          </span>
                          <span className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            전문가 {task.experts.length}명
                          </span>
                        </div>
                      </div>
                      <div className="w-24">
                        <div className="mb-1 flex justify-between text-xs">
                          <span>진행률</span>
                          <span>{task.progress}%</span>
                        </div>
                        <Progress value={task.progress} className="h-2" />
                      </div>
                      <Button variant="outline" size="sm">
                        상세보기
                      </Button>
                    </div>
                  ))}

                  {currentMonthTasks.length === 0 && (
                    <div className="text-center py-12 text-muted-foreground">
                      <Package className="h-12 w-12 mx-auto mb-4 opacity-20" />
                      <p>이번 달 등록된 업무가 없습니다</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 사이드 패널 */}
          <div className="space-y-6">
            {/* 오늘의 할 일 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">오늘의 할 일</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {todayTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex items-center gap-3"
                    >
                      <div className={`flex h-5 w-5 items-center justify-center rounded-full ${
                        task.completed
                          ? 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400'
                          : 'border-2 border-muted-foreground/30'
                      }`}>
                        {task.completed && <CheckCircle2 className="h-3 w-3" />}
                      </div>
                      <span className={task.completed ? 'text-muted-foreground line-through' : ''}>
                        {task.title}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 이번 주 마감 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">이번 주 마감</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {weeklyDeadlines.map((deadline) => (
                    <div
                      key={deadline.id}
                      className="flex items-center justify-between rounded-lg border p-3"
                    >
                      <div className="space-y-1">
                        <p className="text-sm font-medium">{deadline.title}</p>
                        <p className="text-xs text-muted-foreground">{deadline.date}</p>
                      </div>
                      <Badge
                        variant={deadline.daysLeft <= 2 ? 'destructive' : 'secondary'}
                        className="shrink-0"
                      >
                        {deadline.daysLeft <= 0 ? '오늘' : `D-${deadline.daysLeft}`}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* 빠른 연결 */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">빠른 연결</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => router.push('/documents')}
                >
                  <FileText className="h-4 w-4" />
                  문서 보관함
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start gap-2"
                  onClick={() => router.push('/experts')}
                >
                  <Users className="h-4 w-4" />
                  전문가 연결
                </Button>
                <Button variant="outline" className="w-full justify-start gap-2">
                  <Sparkles className="h-4 w-4" />
                  AI 도움 요청
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  )
}
