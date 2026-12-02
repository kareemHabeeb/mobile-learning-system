import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import LandingPage from './pages/public/LandingPage';
import AboutPage from './pages/public/AboutPage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';

import StudentDashboard from './pages/student/StudentDashboard';
import MyCourses from './pages/student/MyCourses';
import CourseDetails from './pages/student/CourseDetails';
import LectureMaterials from './pages/student/LectureMaterials';
import PdfReaderPage from './pages/student/PdfReaderPage';
import QuizInstructions from './pages/student/QuizInstructions';
import QuizInterface from './pages/student/QuizInterface';
import QuizResults from './pages/student/QuizResults';
import LearningProgress from './pages/student/LearningProgress';
import StudentProfile from './pages/student/StudentProfile';

import AdminDashboard from './pages/admin/AdminDashboard';
import StudentManagement from './pages/admin/StudentManagement';
import CourseManagement from './pages/admin/CourseManagement';
import CourseFormPage from './pages/admin/CourseFormPage';
import MaterialManagement from './pages/admin/MaterialManagement';
import UploadMaterialPage from './pages/admin/UploadMaterialPage';
import QuizManagement from './pages/admin/QuizManagement';
import QuizFormPage from './pages/admin/QuizFormPage';
import QuestionManagement from './pages/admin/QuestionManagement';
import StudentResultsPage from './pages/admin/StudentResultsPage';

const App = () => {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
            </Route>

            {/* Student Routes */}
            <Route
              path="/student"
              element={
                <ProtectedRoute allowedRoles={['student']}>
                  <DashboardLayout role="student" />
                </ProtectedRoute>
              }
            >
              <Route index element={<StudentDashboard />} />
              <Route path="courses" element={<MyCourses />} />
              <Route path="courses/:id" element={<CourseDetails />} />
              <Route path="materials" element={<LectureMaterials />} />
              <Route path="materials/:id/read" element={<PdfReaderPage />} />
              <Route path="quizzes/:id/instructions" element={<QuizInstructions />} />
              <Route path="quizzes/:id/take" element={<QuizInterface />} />
              <Route path="results/:id" element={<QuizResults />} />
              <Route path="progress" element={<LearningProgress />} />
              <Route path="profile" element={<StudentProfile />} />
            </Route>

            {/* Admin Routes */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <DashboardLayout role="admin" />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboard />} />
              <Route path="students" element={<StudentManagement />} />
              <Route path="courses" element={<CourseManagement />} />
              <Route path="courses/new" element={<CourseFormPage />} />
              <Route path="courses/:id/edit" element={<CourseFormPage />} />
              <Route path="materials" element={<MaterialManagement />} />
              <Route path="materials/upload" element={<UploadMaterialPage />} />
              <Route path="quizzes" element={<QuizManagement />} />
              <Route path="quizzes/new" element={<QuizFormPage />} />
              <Route path="quizzes/:id/edit" element={<QuizFormPage />} />
              <Route path="quizzes/:id/questions" element={<QuestionManagement />} />
              <Route path="results" element={<StudentResultsPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
};

export default App;
