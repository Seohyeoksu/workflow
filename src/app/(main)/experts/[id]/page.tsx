'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import {
  ArrowLeft,
  Star,
  Mail,
  Phone,
  MessageSquare,
  Calendar,
  Award,
  CheckCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { toast } from 'sonner'
import { mockExperts, schoolTypeLabels } from '@/lib/mock-data'

// 임시 리뷰 데이터
const mockReviews = [
  {
    id: '1',
    author: '김OO',
    rating: 5,
    content: '학급경영에 대해 정말 많은 도움을 받았습니다. 실제 경험에 기반한 조언이 매우 유용했어요.',
    date: '2024-02-15',
  },
  {
    id: '2',
    author: '이OO',
    rating: 4,
    content: '교육과정 편성에 대해 상담받았는데 친절하게 설명해주셨습니다.',
    date: '2024-02-10',
  },
  {
    id: '3',
    author: '박OO',
    rating: 5,
    content: '신규 교사로서 어려웠던 점들을 잘 짚어주셨습니다. 감사합니다!',
    date: '2024-01-28',
  },
]

export default function ExpertDetailPage() {
  const params = useParams()
  const router = useRouter()
  const expertId = params.id as string

  const expert = mockExperts.find((e) => e.id === expertId)
  const [isConsultDialogOpen, setIsConsultDialogOpen] = useState(false)
  const [consultTitle, setConsultTitle] = useState('')
  const [consultContent, setConsultContent] = useState('')

  const handleSubmitConsult = () => {
    if (!consultTitle || !consultContent) {
      toast.error('제목과 내용을 모두 입력해주세요')
      return
    }
    toast.success(`${expert?.name} 전문가에게 상담을 요청했습니다`)
    setIsConsultDialogOpen(false)
    setConsultTitle('')
    setConsultContent('')
  }

  if (!expert) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <h2 className="text-xl font-semibold">전문가를 찾을 수 없습니다</h2>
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
        전문가 목록
      </Button>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 프로필 카드 */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex flex-col items-center text-center">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={expert.avatar_url || ''} />
                  <AvatarFallback className="text-2xl">
                    {expert.name.charAt(0)}
                  </AvatarFallback>
                </Avatar>

                <div className="mt-4">
                  <div className="flex items-center justify-center gap-2">
                    <h1 className="text-xl font-bold">{expert.name}</h1>
                    {expert.is_available ? (
                      <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
                        상담가능
                      </Badge>
                    ) : (
                      <Badge variant="secondary">상담불가</Badge>
                    )}
                  </div>
                  <p className="text-muted-foreground mt-1">
                    {schoolTypeLabels[expert.school_type]} 전문가
                  </p>
                </div>

                {/* 평점 */}
                <div className="flex items-center gap-4 mt-4">
                  <div className="flex items-center gap-1">
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                    <span className="text-lg font-bold">{expert.rating}</span>
                  </div>
                  <Separator orientation="vertical" className="h-6" />
                  <div className="text-sm text-muted-foreground">
                    리뷰 {expert.review_count}개
                  </div>
                </div>

                {/* 상담 요청 버튼 */}
                <Dialog open={isConsultDialogOpen} onOpenChange={setIsConsultDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="w-full mt-6" disabled={!expert.is_available}>
                      <MessageSquare className="mr-2 h-4 w-4" />
                      상담 요청하기
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>상담 요청</DialogTitle>
                      <DialogDescription>
                        {expert.name} 전문가에게 상담을 요청합니다
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">상담 제목</Label>
                        <Input
                          id="title"
                          placeholder="상담 제목을 입력하세요"
                          value={consultTitle}
                          onChange={(e) => setConsultTitle(e.target.value)}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="content">상담 내용</Label>
                        <Textarea
                          id="content"
                          placeholder="궁금한 내용을 자세히 작성해주세요"
                          rows={5}
                          value={consultContent}
                          onChange={(e) => setConsultContent(e.target.value)}
                        />
                      </div>
                      <Button className="w-full" onClick={handleSubmitConsult}>
                        요청하기
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <Separator className="my-6" />

              {/* 연락처 */}
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span>{expert.email}</span>
                </div>
                {expert.phone && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span>{expert.phone}</span>
                  </div>
                )}
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span>경력 {expert.experience_years}년</span>
                </div>
              </div>

              <Separator className="my-6" />

              {/* 전문분야 */}
              <div>
                <h3 className="font-medium mb-3">전문분야</h3>
                <div className="flex flex-wrap gap-2">
                  {expert.expertise.map((exp) => (
                    <Badge key={exp} variant="secondary">
                      {exp}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 상세 정보 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 소개 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">소개</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">
                {expert.bio || '등록된 소개가 없습니다.'}
              </p>
            </CardContent>
          </Card>

          {/* 경력 하이라이트 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">경력 하이라이트</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <Award className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">{schoolTypeLabels[expert.school_type]} 경력 {expert.experience_years}년</p>
                    <p className="text-sm text-muted-foreground">교육 현장 실무 경험</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <CheckCircle className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">상담 완료 {expert.review_count}건</p>
                    <p className="text-sm text-muted-foreground">다양한 교육 현장 문제 해결</p>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10">
                    <Star className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-medium">평균 평점 {expert.rating}점</p>
                    <p className="text-sm text-muted-foreground">높은 만족도의 상담 서비스</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 리뷰 */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">리뷰</CardTitle>
              <CardDescription>
                {expert.name} 전문가의 상담 후기입니다
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockReviews.map((review) => (
                  <div key={review.id} className="border-b pb-4 last:border-0 last:pb-0">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{review.author}</span>
                        <div className="flex items-center gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`h-3.5 w-3.5 ${
                                i < review.rating
                                  ? 'fill-yellow-400 text-yellow-400'
                                  : 'text-muted-foreground/30'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <span className="text-sm text-muted-foreground">{review.date}</span>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{review.content}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
