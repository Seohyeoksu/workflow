'use client'

import { useState, useMemo } from 'react'
import {
  Search,
  Filter,
  Download,
  FileText,
  FileSpreadsheet,
  FileImage,
  File,
  Upload,
  Grid,
  List,
  SortAsc,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { mockDocuments } from '@/lib/mock-data'
import { format } from 'date-fns'
import { ko } from 'date-fns/locale'

const categories = ['전체', '교무학적', '인사', '생활지도', '일반']

const getFileIcon = (fileType: string) => {
  switch (fileType.toLowerCase()) {
    case 'hwp':
    case 'doc':
    case 'docx':
    case 'pdf':
      return <FileText className="h-5 w-5 text-blue-500" />
    case 'xls':
    case 'xlsx':
      return <FileSpreadsheet className="h-5 w-5 text-green-500" />
    case 'ppt':
    case 'pptx':
      return <FileImage className="h-5 w-5 text-orange-500" />
    default:
      return <File className="h-5 w-5 text-gray-500" />
  }
}

const formatFileSize = (bytes: number) => {
  if (bytes < 1024) return `${bytes}B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
}

export default function DocumentsPage() {
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('전체')
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'name'>('recent')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)

  const filteredDocuments = useMemo(() => {
    let docs = [...mockDocuments]

    // 검색어 필터
    if (searchQuery) {
      docs = docs.filter(
        (doc) =>
          doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          doc.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    // 카테고리 필터
    if (selectedCategory !== '전체') {
      docs = docs.filter((doc) => doc.category === selectedCategory)
    }

    // 정렬
    switch (sortBy) {
      case 'popular':
        docs.sort((a, b) => b.download_count - a.download_count)
        break
      case 'name':
        docs.sort((a, b) => a.title.localeCompare(b.title))
        break
      case 'recent':
      default:
        docs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
    }

    return docs
  }, [searchQuery, selectedCategory, sortBy])

  const handleDownload = (doc: typeof mockDocuments[0]) => {
    toast.success(`"${doc.title}" 다운로드를 시작합니다`)
  }

  const handleUpload = () => {
    toast.success('문서가 업로드되었습니다')
    setIsUploadDialogOpen(false)
  }

  return (
    <div className="space-y-6">
      {/* 헤더 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">업무배송</h1>
          <p className="text-muted-foreground">
            공문 양식, 매뉴얼, 체크리스트 등 업무 문서를 관리하세요
          </p>
        </div>

        <Dialog open={isUploadDialogOpen} onOpenChange={setIsUploadDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Upload className="h-4 w-4" />
              문서 업로드
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>문서 업로드</DialogTitle>
              <DialogDescription>
                업무에 필요한 문서를 업로드하세요
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title">문서 제목</Label>
                <Input id="title" placeholder="문서 제목을 입력하세요" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">카테고리</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="카테고리 선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.slice(1).map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">설명</Label>
                <Textarea id="description" placeholder="문서에 대한 설명을 입력하세요" />
              </div>
              <div className="space-y-2">
                <Label>파일</Label>
                <div className="flex items-center justify-center w-full">
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed rounded-lg cursor-pointer hover:bg-muted/50">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground">
                        클릭하여 파일을 선택하세요
                      </p>
                    </div>
                    <input type="file" className="hidden" />
                  </label>
                </div>
              </div>
              <Button className="w-full" onClick={handleUpload}>
                업로드
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* 필터 및 검색 */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="문서 검색..."
            className="pl-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex gap-2">
          <Select value={selectedCategory} onValueChange={setSelectedCategory}>
            <SelectTrigger className="w-[130px]">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat} value={cat}>
                  {cat}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={sortBy} onValueChange={(v) => setSortBy(v as typeof sortBy)}>
            <SelectTrigger className="w-[130px]">
              <SortAsc className="mr-2 h-4 w-4" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recent">최신순</SelectItem>
              <SelectItem value="popular">인기순</SelectItem>
              <SelectItem value="name">이름순</SelectItem>
            </SelectContent>
          </Select>

          <div className="flex border rounded-md">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="icon"
              onClick={() => setViewMode('list')}
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* 결과 수 */}
      <div className="text-sm text-muted-foreground">
        총 {filteredDocuments.length}개의 문서
      </div>

      {/* 문서 목록 - 그리드 뷰 */}
      {viewMode === 'grid' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredDocuments.map((doc, index) => (
            <Card
              key={doc.id}
              className="cursor-pointer transition-all hover:border-primary/50 hover:shadow-md animate-in fade-in slide-in-from-bottom-4 duration-300"
              style={{ animationDelay: `${index * 50}ms` }}
              onClick={() => handleDownload(doc)}
            >
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                    {getFileIcon(doc.file_type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{doc.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {doc.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-4 pt-3 border-t">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {doc.category}
                    </Badge>
                    <span className="text-xs text-muted-foreground">
                      {doc.file_type.toUpperCase()}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <span>{formatFileSize(doc.file_size)}</span>
                    <span className="flex items-center gap-1">
                      <Download className="h-3 w-3" />
                      {doc.download_count}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* 문서 목록 - 리스트 뷰 */}
      {viewMode === 'list' && (
        <Card>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>문서명</TableHead>
                <TableHead>카테고리</TableHead>
                <TableHead>파일</TableHead>
                <TableHead>버전</TableHead>
                <TableHead>다운로드</TableHead>
                <TableHead>등록일</TableHead>
                <TableHead className="text-right">액션</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredDocuments.map((doc) => (
                <TableRow key={doc.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getFileIcon(doc.file_type)}
                      <span className="font-medium">{doc.title}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{doc.category}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className="text-muted-foreground">
                      {doc.file_type.toUpperCase()} · {formatFileSize(doc.file_size)}
                    </span>
                  </TableCell>
                  <TableCell>{doc.version}</TableCell>
                  <TableCell>{doc.download_count}회</TableCell>
                  <TableCell>
                    {format(new Date(doc.created_at), 'yyyy.MM.dd', { locale: ko })}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1"
                      onClick={() => handleDownload(doc)}
                    >
                      <Download className="h-3.5 w-3.5" />
                      다운로드
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}

      {/* 결과 없음 */}
      {filteredDocuments.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="rounded-full bg-muted p-4">
            <FileText className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="mt-4 text-lg font-semibold">문서를 찾을 수 없습니다</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            다른 검색어나 카테고리를 시도해보세요
          </p>
        </div>
      )}
    </div>
  )
}
