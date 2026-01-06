// 개발용 목업 데이터
import type { SchoolType, WorkCategory } from '@/types/database.types'

export interface WorkPackage {
  id: string
  title: string
  description: string
  month: number
  school_types: SchoolType[]
  category: WorkCategory
  deadline_info: string
  is_recurring: boolean
  priority: number
  created_at: string
  updated_at: string
}

export interface ChecklistItem {
  id: string
  package_id: string
  title: string
  description: string | null
  order: number
  is_required: boolean
}

export interface Document {
  id: string
  package_id: string | null
  title: string
  description: string | null
  file_url: string
  file_type: string
  file_size: number
  category: string
  version: string
  download_count: number
  created_at: string
}

export interface Expert {
  id: string
  name: string
  email: string
  phone: string | null
  expertise: string[]
  school_type: SchoolType
  experience_years: number
  bio: string | null
  avatar_url: string | null
  rating: number
  review_count: number
  is_available: boolean
}

// 업무 패키지 목업 데이터
export const mockWorkPackages: WorkPackage[] = [
  {
    id: '1',
    title: '학급편성 및 담임배정',
    description: '신학기 학급편성과 담임교사 배정을 위한 업무 패키지입니다. 학생 수 파악, 학급 수 결정, 담임 배정 기준 수립 등의 절차가 포함됩니다.',
    month: 3,
    school_types: ['elementary', 'middle', 'high'],
    category: 'academic',
    deadline_info: '3월 1일까지 완료',
    is_recurring: true,
    priority: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '2',
    title: '교육과정 편성 및 운영',
    description: '학교 교육과정 편성 및 시간표 작성을 위한 업무입니다. 교과별 시수 배정, 창의적 체험활동 계획 등이 포함됩니다.',
    month: 3,
    school_types: ['elementary', 'middle', 'high', 'special'],
    category: 'academic',
    deadline_info: '3월 5일까지 완료',
    is_recurring: true,
    priority: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '3',
    title: '학교생활기록부 점검',
    description: '학교생활기록부 기재 현황 점검 및 정정 업무입니다. 전학년도 기록 확인 및 오류 수정이 포함됩니다.',
    month: 3,
    school_types: ['elementary', 'middle', 'high'],
    category: 'academic',
    deadline_info: '3월 10일까지 완료',
    is_recurring: true,
    priority: 2,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '4',
    title: '신학기 교원 인사발령',
    description: '신학기 교원 인사발령 및 업무분장 수립 업무입니다.',
    month: 3,
    school_types: ['elementary', 'middle', 'high', 'special'],
    category: 'hr',
    deadline_info: '3월 1일까지 완료',
    is_recurring: true,
    priority: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '5',
    title: '현장체험학습 계획',
    description: '5월 현장체험학습(수학여행, 수련활동) 계획 수립 및 안전계획서 작성 업무입니다.',
    month: 5,
    school_types: ['elementary', 'middle', 'high'],
    category: 'guidance',
    deadline_info: '4월 30일까지 계획 수립',
    is_recurring: true,
    priority: 2,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '6',
    title: '1학기 성적처리',
    description: '1학기 중간/기말고사 성적 처리 및 학교생활기록부 기재 업무입니다.',
    month: 7,
    school_types: ['middle', 'high'],
    category: 'academic',
    deadline_info: '7월 15일까지 완료',
    is_recurring: true,
    priority: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '7',
    title: '2학기 생활기록부 마감',
    description: '2학기 학교생활기록부 최종 마감 및 점검 업무입니다. 졸업예정자 기록 마감 포함.',
    month: 12,
    school_types: ['elementary', 'middle', 'high'],
    category: 'academic',
    deadline_info: '12월 31일까지 완료',
    is_recurring: true,
    priority: 1,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '8',
    title: '학교폭력 예방교육',
    description: '학기별 학교폭력 예방교육 실시 및 결과 보고 업무입니다.',
    month: 4,
    school_types: ['elementary', 'middle', 'high', 'special'],
    category: 'guidance',
    deadline_info: '4월 중 실시',
    is_recurring: true,
    priority: 2,
    created_at: '2024-01-01T00:00:00Z',
    updated_at: '2024-01-01T00:00:00Z',
  },
]

// 체크리스트 목업 데이터
export const mockChecklistItems: Record<string, ChecklistItem[]> = {
  '1': [
    { id: '1-1', package_id: '1', title: '전년도 학생 수 현황 파악', description: null, order: 1, is_required: true },
    { id: '1-2', package_id: '1', title: '신입생 배정 학생 수 확인', description: null, order: 2, is_required: true },
    { id: '1-3', package_id: '1', title: '학급 수 결정 (교육청 협의)', description: null, order: 3, is_required: true },
    { id: '1-4', package_id: '1', title: '담임 배정 기준 수립', description: null, order: 4, is_required: true },
    { id: '1-5', package_id: '1', title: '담임 배정 회의 진행', description: null, order: 5, is_required: true },
    { id: '1-6', package_id: '1', title: '학급편성 결과 공고', description: null, order: 6, is_required: true },
  ],
  '2': [
    { id: '2-1', package_id: '2', title: '교육과정 편성 위원회 구성', description: null, order: 1, is_required: true },
    { id: '2-2', package_id: '2', title: '교과별 시수 배정', description: null, order: 2, is_required: true },
    { id: '2-3', package_id: '2', title: '창의적 체험활동 계획 수립', description: null, order: 3, is_required: true },
    { id: '2-4', package_id: '2', title: '시간표 작성', description: null, order: 4, is_required: true },
    { id: '2-5', package_id: '2', title: '교육과정 운영 계획서 작성', description: null, order: 5, is_required: true },
  ],
  '5': [
    { id: '5-1', package_id: '5', title: '현장체험학습 장소 선정', description: null, order: 1, is_required: true },
    { id: '5-2', package_id: '5', title: '여행사 선정 및 계약', description: null, order: 2, is_required: true },
    { id: '5-3', package_id: '5', title: '안전계획서 작성', description: null, order: 3, is_required: true },
    { id: '5-4', package_id: '5', title: '학부모 동의서 수합', description: null, order: 4, is_required: true },
    { id: '5-5', package_id: '5', title: '인솔교사 배정', description: null, order: 5, is_required: true },
    { id: '5-6', package_id: '5', title: '비상연락망 구축', description: null, order: 6, is_required: true },
  ],
}

// 문서 목업 데이터
export const mockDocuments: Document[] = [
  {
    id: '1',
    package_id: '1',
    title: '학급편성 기준안 양식',
    description: '학급편성 시 활용할 수 있는 기준안 양식입니다.',
    file_url: '/documents/class-formation.hwp',
    file_type: 'hwp',
    file_size: 245000,
    category: '교무학적',
    version: '2024.1',
    download_count: 156,
    created_at: '2024-01-15T00:00:00Z',
  },
  {
    id: '2',
    package_id: '1',
    title: '담임배정 회의록 양식',
    description: '담임교사 배정 회의록 작성 양식입니다.',
    file_url: '/documents/homeroom-meeting.hwp',
    file_type: 'hwp',
    file_size: 128000,
    category: '교무학적',
    version: '2024.1',
    download_count: 89,
    created_at: '2024-01-15T00:00:00Z',
  },
  {
    id: '3',
    package_id: '2',
    title: '교육과정 편성표 양식',
    description: '학교 교육과정 편성표 작성 양식입니다.',
    file_url: '/documents/curriculum.xlsx',
    file_type: 'xlsx',
    file_size: 356000,
    category: '교무학적',
    version: '2024.1',
    download_count: 234,
    created_at: '2024-01-20T00:00:00Z',
  },
  {
    id: '4',
    package_id: '5',
    title: '현장체험학습 안전계획서',
    description: '현장체험학습 시 필수 안전계획서 양식입니다.',
    file_url: '/documents/field-trip-safety.hwp',
    file_type: 'hwp',
    file_size: 445000,
    category: '생활지도',
    version: '2024.1',
    download_count: 312,
    created_at: '2024-02-01T00:00:00Z',
  },
  {
    id: '5',
    package_id: '5',
    title: '학부모 동의서 양식',
    description: '현장체험학습 학부모 동의서 양식입니다.',
    file_url: '/documents/parent-consent.hwp',
    file_type: 'hwp',
    file_size: 98000,
    category: '생활지도',
    version: '2024.1',
    download_count: 278,
    created_at: '2024-02-01T00:00:00Z',
  },
  {
    id: '6',
    package_id: '8',
    title: '학교폭력 예방교육 자료',
    description: '학교폭력 예방교육에 활용할 수 있는 PPT 자료입니다.',
    file_url: '/documents/bullying-prevention.pptx',
    file_type: 'pptx',
    file_size: 2450000,
    category: '생활지도',
    version: '2024.1',
    download_count: 567,
    created_at: '2024-02-15T00:00:00Z',
  },
  {
    id: '7',
    package_id: null,
    title: '공문 작성 가이드',
    description: '교육청 공문 작성 시 참고할 수 있는 가이드입니다.',
    file_url: '/documents/official-document-guide.pdf',
    file_type: 'pdf',
    file_size: 1230000,
    category: '일반',
    version: '2024.1',
    download_count: 892,
    created_at: '2024-01-01T00:00:00Z',
  },
  {
    id: '8',
    package_id: null,
    title: '나이스 업무 매뉴얼',
    description: 'NEIS 시스템 사용 매뉴얼입니다.',
    file_url: '/documents/neis-manual.pdf',
    file_type: 'pdf',
    file_size: 5670000,
    category: '일반',
    version: '2024.2',
    download_count: 1234,
    created_at: '2024-01-10T00:00:00Z',
  },
]

// 전문가 목업 데이터
export const mockExperts: Expert[] = [
  {
    id: '1',
    name: '김교육',
    email: 'kim.edu@example.com',
    phone: '010-1234-5678',
    expertise: ['학급경영', '교육과정', '생활기록부'],
    school_type: 'high',
    experience_years: 25,
    bio: '25년 경력의 고등학교 교사입니다. 학급경영과 교육과정 편성에 전문성을 가지고 있습니다.',
    avatar_url: null,
    rating: 4.8,
    review_count: 56,
    is_available: true,
  },
  {
    id: '2',
    name: '이행정',
    email: 'lee.admin@example.com',
    phone: '010-2345-6789',
    expertise: ['인사업무', '예산관리', '시설관리'],
    school_type: 'middle',
    experience_years: 18,
    bio: '학교 행정실장으로 18년간 근무했습니다. 인사 및 예산 관련 업무에 풍부한 경험이 있습니다.',
    avatar_url: null,
    rating: 4.9,
    review_count: 42,
    is_available: true,
  },
  {
    id: '3',
    name: '박상담',
    email: 'park.counsel@example.com',
    phone: '010-3456-7890',
    expertise: ['학교폭력', '학생상담', '위기개입'],
    school_type: 'middle',
    experience_years: 15,
    bio: '전문상담교사로 학교폭력 예방 및 대응, 위기학생 상담에 전문성을 갖추고 있습니다.',
    avatar_url: null,
    rating: 4.7,
    review_count: 78,
    is_available: true,
  },
  {
    id: '4',
    name: '최연구',
    email: 'choi.research@example.com',
    phone: '010-4567-8901',
    expertise: ['수업혁신', '교육연구', 'AI교육'],
    school_type: 'elementary',
    experience_years: 12,
    bio: '교육연구사 경력이 있으며, 수업혁신과 AI활용 교육에 관심이 많습니다.',
    avatar_url: null,
    rating: 4.6,
    review_count: 34,
    is_available: true,
  },
  {
    id: '5',
    name: '정특수',
    email: 'jung.special@example.com',
    phone: '010-5678-9012',
    expertise: ['특수교육', '통합교육', 'IEP작성'],
    school_type: 'special',
    experience_years: 20,
    bio: '특수학교에서 20년간 근무한 특수교육 전문가입니다.',
    avatar_url: null,
    rating: 4.9,
    review_count: 45,
    is_available: false,
  },
  {
    id: '6',
    name: '강안전',
    email: 'kang.safety@example.com',
    phone: '010-6789-0123',
    expertise: ['학교안전', '재난대응', '현장체험학습'],
    school_type: 'high',
    experience_years: 22,
    bio: '학교안전 담당교사로 현장체험학습 안전관리에 전문성이 있습니다.',
    avatar_url: null,
    rating: 4.5,
    review_count: 28,
    is_available: true,
  },
]

// 카테고리 라벨
export const categoryLabels: Record<WorkCategory, string> = {
  academic: '교무학적',
  hr: '인사',
  research: '연구',
  guidance: '생활지도',
}

// 학교급 라벨
export const schoolTypeLabels: Record<SchoolType, string> = {
  elementary: '초등학교',
  middle: '중학교',
  high: '고등학교',
  special: '특수학교',
}

// 월 라벨
export const monthLabels = [
  '1월', '2월', '3월', '4월', '5월', '6월',
  '7월', '8월', '9월', '10월', '11월', '12월',
]
