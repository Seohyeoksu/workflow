import { create } from 'zustand'
import type { SchoolType, WorkCategory } from '@/types/database.types'

interface FilterState {
  selectedMonth: number
  selectedSchoolTypes: SchoolType[]
  selectedCategories: WorkCategory[]
  searchQuery: string
  setMonth: (month: number) => void
  setSchoolTypes: (types: SchoolType[]) => void
  setCategories: (categories: WorkCategory[]) => void
  setSearchQuery: (query: string) => void
  resetFilters: () => void
}

const currentMonth = new Date().getMonth() + 1

export const useFilterStore = create<FilterState>((set) => ({
  selectedMonth: currentMonth,
  selectedSchoolTypes: [],
  selectedCategories: [],
  searchQuery: '',
  setMonth: (selectedMonth) => set({ selectedMonth }),
  setSchoolTypes: (selectedSchoolTypes) => set({ selectedSchoolTypes }),
  setCategories: (selectedCategories) => set({ selectedCategories }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  resetFilters: () => set({
    selectedMonth: currentMonth,
    selectedSchoolTypes: [],
    selectedCategories: [],
    searchQuery: '',
  }),
}))
