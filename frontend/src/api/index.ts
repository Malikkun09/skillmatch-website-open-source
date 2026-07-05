import { apiRequest } from './client'
import type {
  ApiResponse,
  Application,
  CareerRole,
  Company,
  JobPosting,
  LearningRoadmap,
  OnboardingStatus,
  PaginatedJobs,
  PortfolioItem,
  QuizCategory,
  RoleRecommendation,
  Skill,
  SkillGapReport,
  StudentProfile,
  StudentSkill,
  User,
} from '@/types'

// Auth
export const authApi = {
  register: (data: Record<string, unknown>) =>
    apiRequest<ApiResponse<{ user: User; token: string; token_type: string }>>('/auth/register', {
      method: 'POST',
      body: data,
      auth: false,
    }),
  login: (email: string, password: string) =>
    apiRequest<ApiResponse<{ user: User; token: string; token_type: string }>>('/auth/login', {
      method: 'POST',
      body: { email, password },
      auth: false,
    }),
  logout: () => apiRequest<ApiResponse<null>>('/auth/logout', { method: 'POST' }),
  me: () => apiRequest<ApiResponse<User>>('/auth/me'),
}

// Catalog
export const catalogApi = {
  skills: () => apiRequest<ApiResponse<Skill[]>>('/skills', { auth: false }),
  careerRoles: () => apiRequest<ApiResponse<CareerRole[]>>('/career-roles', { auth: false }),
  careerRole: (id: number) => apiRequest<ApiResponse<CareerRole>>(`/career-roles/${id}`, { auth: false }),
  publicProfile: (username: string) =>
    apiRequest<ApiResponse<unknown>>(`/u/${username}`, { auth: false }),
}

// Student
export const studentApi = {
  profile: () => apiRequest<ApiResponse<StudentProfile>>('/student/profile'),
  updateProfile: (data: Partial<StudentProfile>) =>
    apiRequest<ApiResponse<StudentProfile>>('/student/profile', { method: 'PUT', body: data }),
  onboardingStatus: () => apiRequest<ApiResponse<OnboardingStatus>>('/student/onboarding-status'),
  skills: () => apiRequest<ApiResponse<StudentSkill[]>>('/student/skills'),
  selfAssess: (skills: Array<{ skill_id: number; level: number }>) =>
    apiRequest<ApiResponse<StudentSkill[]>>('/student/skills/self-assess', {
      method: 'PUT',
      body: { skills },
    }),
  setCareerTarget: (career_role_id: number, priority: 'primary' | 'secondary') =>
    apiRequest<ApiResponse<unknown>>('/student/career-targets', {
      method: 'POST',
      body: { career_role_id, priority },
    }),
  skillGap: () => apiRequest<ApiResponse<SkillGapReport>>('/student/skill-gap'),
  roleRecommendations: () => apiRequest<ApiResponse<RoleRecommendation[]>>('/student/role-recommendations'),

  portfolio: () => apiRequest<ApiResponse<PortfolioItem[]>>('/student/portfolio'),
  createPortfolio: (data: Partial<PortfolioItem>) =>
    apiRequest<ApiResponse<PortfolioItem>>('/student/portfolio', { method: 'POST', body: data }),
  updatePortfolio: (id: number, data: Partial<PortfolioItem>) =>
    apiRequest<ApiResponse<PortfolioItem>>(`/student/portfolio/${id}`, { method: 'PUT', body: data }),
  deletePortfolio: (id: number) =>
    apiRequest<ApiResponse<null>>(`/student/portfolio/${id}`, { method: 'DELETE' }),

  quizzes: () => apiRequest<ApiResponse<QuizCategory[]>>('/student/quizzes'),
  quiz: (id: number) => apiRequest<ApiResponse<QuizCategory>>(`/student/quizzes/${id}`),
  submitQuiz: (id: number, answers: Record<string, string>, duration_seconds?: number) =>
    apiRequest<ApiResponse<{ score: number; passed: boolean }>>(`/student/quizzes/${id}/submit`, {
      method: 'POST',
      body: { answers, duration_seconds },
    }),

  generateRoadmap: (career_role_id?: number, weeks?: number) =>
    apiRequest<ApiResponse<LearningRoadmap>>('/student/roadmap/generate', {
      method: 'POST',
      body: { career_role_id, weeks },
    }),
  roadmap: () => apiRequest<ApiResponse<LearningRoadmap>>('/student/roadmap'),
  updateRoadmapTask: (week: number, taskIndex: number, completed: boolean) =>
    apiRequest<ApiResponse<LearningRoadmap>>(
      `/student/roadmap/milestones/${week}/tasks/${taskIndex}`,
      { method: 'PUT', body: { completed } },
    ),

  jobs: (page = 1) => apiRequest<ApiResponse<PaginatedJobs>>(`/student/jobs?per_page=15&page=${page}`),
  job: (id: number) => apiRequest<ApiResponse<JobPosting>>(`/student/jobs/${id}`),
  apply: (id: number, cover_letter?: string, selected_portfolio_ids?: number[]) =>
    apiRequest<ApiResponse<Application>>(`/student/jobs/${id}/apply`, {
      method: 'POST',
      body: { cover_letter, selected_portfolio_ids },
    }),

  applications: () => apiRequest<ApiResponse<Application[]>>('/student/applications'),
  application: (id: number) => apiRequest<ApiResponse<Application>>(`/student/applications/${id}`),
}

// Company
export const companyApi = {
  profile: () => apiRequest<ApiResponse<Company>>('/company/profile'),
  updateProfile: (data: Partial<Company>) =>
    apiRequest<ApiResponse<Company>>('/company/profile', { method: 'PUT', body: data }),
  jobs: () => apiRequest<ApiResponse<JobPosting[]>>('/company/jobs'),
  createJob: (data: Record<string, unknown>) =>
    apiRequest<ApiResponse<JobPosting>>('/company/jobs', { method: 'POST', body: data }),
  jobApplications: (jobId: number) =>
    apiRequest<ApiResponse<Application[]>>(`/company/jobs/${jobId}/applications`),
  updateApplicationStatus: (id: number, status: string, note?: string) =>
    apiRequest<ApiResponse<Application>>(`/company/applications/${id}/status`, {
      method: 'PUT',
      body: { status, note },
    }),
}

// School
export const schoolApi = {
  students: (page = 1) =>
    apiRequest<ApiResponse<{ items: unknown[]; meta: unknown }>>(`/school/students?page=${page}`),
  studentReadiness: (id: number) =>
    apiRequest<ApiResponse<unknown>>(`/school/students/${id}/readiness`),
  analytics: () => apiRequest<ApiResponse<unknown>>('/school/analytics'),
}

// Admin
export const adminApi = {
  dashboard: () => apiRequest<ApiResponse<Record<string, number>>>('/admin/dashboard'),
  verifyCompany: (id: number) =>
    apiRequest<ApiResponse<unknown>>(`/admin/companies/${id}/verify`, { method: 'PUT' }),
}
