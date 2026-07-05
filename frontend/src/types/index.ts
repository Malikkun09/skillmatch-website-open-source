export type UserRole = 'student' | 'mentor' | 'school_admin' | 'company' | 'super_admin'

export interface Role {
  id: number
  name: string
  slug: UserRole
}

export interface StudentProfile {
  id: number
  school_id: number | null
  school?: { id: number; name: string } | null
  jurusan: string | null
  kelas: string | null
  graduation_year: number | null
  city: string | null
  province: string | null
  bio: string | null
  onboarding_step: number
  profile_completeness: number
}

export interface Company {
  id: number
  name: string
  industry: string | null
  size: string | null
  city: string | null
  province: string | null
  logo_url: string | null
  description: string | null
  is_verified: boolean
}

export interface User {
  id: number
  name: string
  email: string
  phone: string | null
  username: string | null
  avatar_url: string | null
  is_active: boolean
  role?: Role
  student_profile?: StudentProfile | null
  company?: Company | null
}

export interface Skill {
  id: number
  name: string
  slug: string
  domain: string
  description: string | null
  is_verifiable: boolean
}

export interface StudentSkill {
  id: number
  skill?: Skill
  quiz_score: number
  project_score: number
  experience_score: number
  self_score: number
  final_score: number
  level: number
  evidence_count: number
  verified_at: string | null
}

export interface CareerRole {
  id: number
  name: string
  slug: string
  description: string | null
  category: string
  entry_level: boolean
  avg_salary_range: string | null
  related_jurusan: string[] | null
  skill_requirements?: Array<{
    skill_id: number
    skill: string | null
    required_level: number
    weight: number
    is_critical: boolean
  }>
}

export interface MatchData {
  match_percentage: number
  breakdown: {
    skills: Array<{
      skill_id: number
      skill: string
      required: number
      user_score: number
      status: 'met' | 'partial' | 'gap'
      is_critical: boolean
    }>
    bonuses: Array<{ type: string; points: number; label: string }>
    penalties: Array<{ type: string; points: number; label: string }>
    base_match: number
  }
  recommendation: string
  can_apply: boolean
  is_recommended: boolean
}

export interface JobPosting {
  id: number
  title: string
  type: string
  description: string
  requirements_text: string | null
  city: string | null
  province: string | null
  salary_min: number | null
  salary_max: number | null
  is_remote: boolean
  deadline: string | null
  status: string
  company?: Company
  skill_requirements?: Array<{
    skill_id: number
    skill: string | null
    min_level: number
    weight: number
    is_critical: boolean
  }>
  match?: MatchData
  created_at?: string
}

export interface PortfolioItem {
  id: number
  type: 'project' | 'certificate' | 'experience'
  title: string
  description: string | null
  tech_stack: string[] | null
  external_url: string | null
  file_url: string | null
  start_date: string | null
  end_date: string | null
  is_featured: boolean
  sort_order: number
  skills_tagged: number[] | null
  evidence_score: number
}

export interface QuizCategory {
  id: number
  name: string
  slug: string
  description: string | null
  time_limit_minutes: number
  passing_score: number
  question_count?: number
  questions?: Array<{
    id: number
    question: string
    options: string[]
    difficulty: number
  }>
}

export interface LearningRoadmap {
  id: number
  status: string
  generated_by: string
  milestones: Array<{
    week: number
    title: string
    tasks: Array<{ title: string; completed?: boolean }>
    expected_evidence: string
    resources: Array<{ title: string; url: string; type: string }>
  }>
  career_role?: { id: number; name: string }
  created_at: string
}

export interface Application {
  id: number
  match_score: number
  match_explanation: MatchData | null
  cover_letter: string | null
  selected_portfolio_ids: number[] | null
  status: string
  applied_at: string
  job?: JobPosting
  student?: { id: number; name: string; jurusan: string | null; city: string | null }
  status_logs?: Array<{ status: string; note: string | null; created_at: string }>
}

export interface SkillGapReport {
  career_role: { id: number; name: string; slug: string }
  readiness_percentage: number
  summary: { met: number; partial: number; gap: number; total: number }
  gap_skills: Array<{
    skill_id: number
    skill: string
    required_score: number
    user_score: number
    gap: number
    is_critical: boolean
    status: string
  }>
  priority_skills: Array<{ skill: string; gap: number; is_critical: boolean }>
}

export interface OnboardingStatus {
  onboarding_step: number
  profile_completeness: number
  has_career_target: boolean
  has_skills: boolean
  has_portfolio: boolean
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export interface PaginatedJobs {
  items: JobPosting[]
  meta: { current_page: number; last_page: number; per_page: number; total: number }
}

export interface RoleRecommendation {
  role: CareerRole
  match: MatchData
}
