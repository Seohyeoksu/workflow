'use client'

import { useState } from 'react'
import { useTheme } from 'next-themes'
import {
  User,
  Bell,
  Palette,
  Shield,
  HelpCircle,
  LogOut,
  Moon,
  Sun,
  Monitor,
  Save,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { toast } from 'sonner'
import { useUserStore } from '@/store/use-user-store'
import { schoolTypeLabels } from '@/lib/mock-data'
import type { SchoolType } from '@/types/database.types'

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { user, setUser, clearUser } = useUserStore()

  const [name, setName] = useState(user?.name || '')
  const [schoolName, setSchoolName] = useState(user?.school_name || '')
  const [schoolType, setSchoolType] = useState<SchoolType>(user?.school_type || 'high')

  // 알림 설정
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    deadline: true,
    newDocument: false,
    expertReply: true,
  })

  const handleSaveProfile = () => {
    if (user) {
      setUser({
        ...user,
        name,
        school_name: schoolName,
        school_type: schoolType,
      })
    }
    toast.success('프로필이 저장되었습니다')
  }

  const handleSaveNotifications = () => {
    toast.success('알림 설정이 저장되었습니다')
  }

  const handleLogout = () => {
    clearUser()
    window.location.href = '/auth/login'
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">설정</h1>
        <p className="text-muted-foreground">
          계정 정보와 앱 설정을 관리하세요
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* 사이드 네비게이션 */}
        <div className="lg:col-span-1">
          <Card>
            <CardContent className="p-4">
              <nav className="space-y-1">
                <a
                  href="#profile"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <User className="h-4 w-4" />
                  프로필
                </a>
                <a
                  href="#notifications"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <Bell className="h-4 w-4" />
                  알림
                </a>
                <a
                  href="#appearance"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <Palette className="h-4 w-4" />
                  테마
                </a>
                <a
                  href="#security"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <Shield className="h-4 w-4" />
                  보안
                </a>
                <a
                  href="#help"
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
                >
                  <HelpCircle className="h-4 w-4" />
                  도움말
                </a>
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* 메인 콘텐츠 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 프로필 설정 */}
          <Card id="profile">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5" />
                프로필 설정
              </CardTitle>
              <CardDescription>
                계정 정보를 수정하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 아바타 */}
              <div className="flex items-center gap-4">
                <Avatar className="h-20 w-20">
                  <AvatarImage src={user?.avatar_url || ''} />
                  <AvatarFallback className="text-2xl">
                    {user?.name?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <Button variant="outline" size="sm">
                    사진 변경
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">
                    JPG, PNG 최대 2MB
                  </p>
                </div>
              </div>

              <Separator />

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name">이름</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">이메일</Label>
                  <Input
                    id="email"
                    value={user?.email || ''}
                    disabled
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="schoolType">학교급</Label>
                  <Select value={schoolType} onValueChange={(v) => setSchoolType(v as SchoolType)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(Object.keys(schoolTypeLabels) as SchoolType[]).map((st) => (
                        <SelectItem key={st} value={st}>
                          {schoolTypeLabels[st]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="schoolName">학교명</Label>
                  <Input
                    id="schoolName"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                  />
                </div>
              </div>

              <Button onClick={handleSaveProfile} className="gap-2">
                <Save className="h-4 w-4" />
                저장
              </Button>
            </CardContent>
          </Card>

          {/* 알림 설정 */}
          <Card id="notifications">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                알림 설정
              </CardTitle>
              <CardDescription>
                알림 수신 방법을 설정하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>이메일 알림</Label>
                  <p className="text-sm text-muted-foreground">
                    이메일로 알림을 받습니다
                  </p>
                </div>
                <Switch
                  checked={notifications.email}
                  onCheckedChange={(checked) =>
                    setNotifications((prev) => ({ ...prev, email: checked }))
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>푸시 알림</Label>
                  <p className="text-sm text-muted-foreground">
                    브라우저 푸시 알림을 받습니다
                  </p>
                </div>
                <Switch
                  checked={notifications.push}
                  onCheckedChange={(checked) =>
                    setNotifications((prev) => ({ ...prev, push: checked }))
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>마감일 알림</Label>
                  <p className="text-sm text-muted-foreground">
                    업무 마감일 전 알림을 받습니다
                  </p>
                </div>
                <Switch
                  checked={notifications.deadline}
                  onCheckedChange={(checked) =>
                    setNotifications((prev) => ({ ...prev, deadline: checked }))
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>새 문서 알림</Label>
                  <p className="text-sm text-muted-foreground">
                    새 문서가 등록되면 알림을 받습니다
                  </p>
                </div>
                <Switch
                  checked={notifications.newDocument}
                  onCheckedChange={(checked) =>
                    setNotifications((prev) => ({ ...prev, newDocument: checked }))
                  }
                />
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>전문가 답변 알림</Label>
                  <p className="text-sm text-muted-foreground">
                    전문가가 답변하면 알림을 받습니다
                  </p>
                </div>
                <Switch
                  checked={notifications.expertReply}
                  onCheckedChange={(checked) =>
                    setNotifications((prev) => ({ ...prev, expertReply: checked }))
                  }
                />
              </div>

              <Button onClick={handleSaveNotifications} className="gap-2">
                <Save className="h-4 w-4" />
                저장
              </Button>
            </CardContent>
          </Card>

          {/* 테마 설정 */}
          <Card id="appearance">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                테마 설정
              </CardTitle>
              <CardDescription>
                앱의 외관을 설정하세요
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-3">
                <div
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-4 transition-colors hover:border-primary ${
                    theme === 'light' ? 'border-primary bg-primary/5' : ''
                  }`}
                  onClick={() => setTheme('light')}
                >
                  <Sun className="h-8 w-8" />
                  <span className="font-medium">라이트</span>
                </div>
                <div
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-4 transition-colors hover:border-primary ${
                    theme === 'dark' ? 'border-primary bg-primary/5' : ''
                  }`}
                  onClick={() => setTheme('dark')}
                >
                  <Moon className="h-8 w-8" />
                  <span className="font-medium">다크</span>
                </div>
                <div
                  className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border p-4 transition-colors hover:border-primary ${
                    theme === 'system' ? 'border-primary bg-primary/5' : ''
                  }`}
                  onClick={() => setTheme('system')}
                >
                  <Monitor className="h-8 w-8" />
                  <span className="font-medium">시스템</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 보안 설정 */}
          <Card id="security">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                보안 설정
              </CardTitle>
              <CardDescription>
                계정 보안을 관리하세요
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">비밀번호 변경</p>
                  <p className="text-sm text-muted-foreground">
                    정기적인 비밀번호 변경을 권장합니다
                  </p>
                </div>
                <Button variant="outline">변경하기</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-destructive">계정 삭제</p>
                  <p className="text-sm text-muted-foreground">
                    계정을 영구적으로 삭제합니다
                  </p>
                </div>
                <Button variant="destructive">삭제하기</Button>
              </div>
            </CardContent>
          </Card>

          {/* 도움말 */}
          <Card id="help">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5" />
                도움말
              </CardTitle>
              <CardDescription>
                사용 안내 및 지원
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">사용 가이드</p>
                  <p className="text-sm text-muted-foreground">
                    플랫폼 사용 방법을 확인하세요
                  </p>
                </div>
                <Button variant="outline">보기</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">문의하기</p>
                  <p className="text-sm text-muted-foreground">
                    기술 지원이 필요하시면 문의하세요
                  </p>
                </div>
                <Button variant="outline">문의</Button>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">버전 정보</p>
                  <p className="text-sm text-muted-foreground">
                    v1.0.0
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 로그아웃 */}
          <Button
            variant="outline"
            className="w-full gap-2 text-destructive hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="h-4 w-4" />
            로그아웃
          </Button>
        </div>
      </div>
    </div>
  )
}
