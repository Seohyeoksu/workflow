export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type SchoolType = 'elementary' | 'middle' | 'high' | 'special'
export type UserRole = 'teacher' | 'admin_staff' | 'administrator'
export type WorkCategory = 'academic' | 'hr' | 'research' | 'guidance'
export type ConsultationStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled'

export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          name: string
          role: UserRole
          school_type: SchoolType
          school_name: string
          avatar_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          email: string
          name: string
          role?: UserRole
          school_type: SchoolType
          school_name: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          name?: string
          role?: UserRole
          school_type?: SchoolType
          school_name?: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      work_packages: {
        Row: {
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
        Insert: {
          id?: string
          title: string
          description: string
          month: number
          school_types: SchoolType[]
          category: WorkCategory
          deadline_info: string
          is_recurring?: boolean
          priority?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          title?: string
          description?: string
          month?: number
          school_types?: SchoolType[]
          category?: WorkCategory
          deadline_info?: string
          is_recurring?: boolean
          priority?: number
          created_at?: string
          updated_at?: string
        }
      }
      checklist_items: {
        Row: {
          id: string
          package_id: string
          title: string
          description: string | null
          order: number
          is_required: boolean
          created_at: string
        }
        Insert: {
          id?: string
          package_id: string
          title: string
          description?: string | null
          order: number
          is_required?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          package_id?: string
          title?: string
          description?: string | null
          order?: number
          is_required?: boolean
          created_at?: string
        }
      }
      documents: {
        Row: {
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
          updated_at: string
        }
        Insert: {
          id?: string
          package_id?: string | null
          title: string
          description?: string | null
          file_url: string
          file_type: string
          file_size: number
          category: string
          version?: string
          download_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          package_id?: string | null
          title?: string
          description?: string | null
          file_url?: string
          file_type?: string
          file_size?: number
          category?: string
          version?: string
          download_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      experts: {
        Row: {
          id: string
          user_id: string | null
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
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id?: string | null
          name: string
          email: string
          phone?: string | null
          expertise: string[]
          school_type: SchoolType
          experience_years: number
          bio?: string | null
          avatar_url?: string | null
          rating?: number
          review_count?: number
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string | null
          name?: string
          email?: string
          phone?: string | null
          expertise?: string[]
          school_type?: SchoolType
          experience_years?: number
          bio?: string | null
          avatar_url?: string | null
          rating?: number
          review_count?: number
          is_available?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      package_expert_mapping: {
        Row: {
          id: string
          package_id: string
          expert_id: string
          created_at: string
        }
        Insert: {
          id?: string
          package_id: string
          expert_id: string
          created_at?: string
        }
        Update: {
          id?: string
          package_id?: string
          expert_id?: string
          created_at?: string
        }
      }
      user_progress: {
        Row: {
          id: string
          user_id: string
          package_id: string
          checklist_item_id: string
          is_completed: boolean
          completed_at: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          package_id: string
          checklist_item_id: string
          is_completed?: boolean
          completed_at?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          package_id?: string
          checklist_item_id?: string
          is_completed?: boolean
          completed_at?: string | null
          created_at?: string
        }
      }
      consultation_requests: {
        Row: {
          id: string
          user_id: string
          expert_id: string
          package_id: string | null
          title: string
          question: string
          response: string | null
          status: ConsultationStatus
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          expert_id: string
          package_id?: string | null
          title: string
          question: string
          response?: string | null
          status?: ConsultationStatus
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          expert_id?: string
          package_id?: string | null
          title?: string
          question?: string
          response?: string | null
          status?: ConsultationStatus
          created_at?: string
          updated_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      school_type: SchoolType
      user_role: UserRole
      work_category: WorkCategory
      consultation_status: ConsultationStatus
    }
  }
}
