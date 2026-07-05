import { DashboardLayout } from '@/layouts/DashboardLayout'
import { AuthLayout, PublicLayout } from '@/layouts/PublicLayout'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import LoginPage from '@/pages/auth/LoginPage'
import RegisterPage from '@/pages/auth/RegisterPage'
import CompanyApplicationsPage from '@/pages/company/CompanyApplicationsPage'
import CompanyDashboard from '@/pages/company/CompanyDashboard'
import CompanyJobsPage from '@/pages/company/CompanyJobsPage'
import DashboardRedirect from '@/pages/DashboardRedirect'
import LandingPage from '@/pages/public/LandingPage'
import SchoolDashboard from '@/pages/school/SchoolDashboard'
import SchoolStudentsPage from '@/pages/school/SchoolStudentsPage'
import StudentApplicationsPage from '@/pages/student/StudentApplicationsPage'
import StudentCareerPage from '@/pages/student/StudentCareerPage'
import StudentDashboard from '@/pages/student/StudentDashboard'
import StudentJobDetailPage from '@/pages/student/StudentJobDetailPage'
import StudentJobsPage from '@/pages/student/StudentJobsPage'
import StudentPortfolioPage from '@/pages/student/StudentPortfolioPage'
import StudentProfilePage from '@/pages/student/StudentProfilePage'
import StudentRoadmapPage from '@/pages/student/StudentRoadmapPage'
import StudentSkillsPage from '@/pages/student/StudentSkillsPage'
import StudentQuizzesPage, { StudentQuizTakePage } from '@/pages/student/StudentQuizzesPage'
import { GuestRoute, ProtectedRoute } from '@/router/Guards'
import { createBrowserRouter, Navigate } from 'react-router-dom'

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [{ path: '/', element: <LandingPage /> }],
  },
  {
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      { path: '/dashboard', element: <DashboardRedirect /> },
      {
        element: <DashboardLayout />,
        children: [
          // Student
          {
            element: <ProtectedRoute roles={['student']} />,
            children: [
              { path: '/student', element: <StudentDashboard /> },
              { path: '/student/profile', element: <StudentProfilePage /> },
              { path: '/student/career', element: <StudentCareerPage /> },
              { path: '/student/skills', element: <StudentSkillsPage /> },
              { path: '/student/quizzes', element: <StudentQuizzesPage /> },
              { path: '/student/quizzes/:id', element: <StudentQuizTakePage /> },
              { path: '/student/portfolio', element: <StudentPortfolioPage /> },
              { path: '/student/roadmap', element: <StudentRoadmapPage /> },
              { path: '/student/jobs', element: <StudentJobsPage /> },
              { path: '/student/jobs/:id', element: <StudentJobDetailPage /> },
              { path: '/student/applications', element: <StudentApplicationsPage /> },
            ],
          },
          // Company
          {
            element: <ProtectedRoute roles={['company']} />,
            children: [
              { path: '/company', element: <CompanyDashboard /> },
              { path: '/company/jobs', element: <CompanyJobsPage /> },
              { path: '/company/jobs/:id/applications', element: <CompanyApplicationsPage /> },
            ],
          },
          // School Admin
          {
            element: <ProtectedRoute roles={['school_admin']} />,
            children: [
              { path: '/school', element: <SchoolDashboard /> },
              { path: '/school/students', element: <SchoolStudentsPage /> },
            ],
          },
          // Super Admin
          {
            element: <ProtectedRoute roles={['super_admin']} />,
            children: [{ path: '/admin', element: <AdminDashboard /> }],
          },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])
