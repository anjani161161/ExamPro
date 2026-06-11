import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, AuthContext } from '../context/AuthContext.jsx';
import ProtectedRoute from '../components/auth/ProtectedRoute.jsx';

import Login from '../pages/Login.jsx';
import Register from '../pages/Register.jsx';

import StudentLayout from '../pages/student/StudentLayout.jsx';
import StudentDashboard from '../pages/student/StudentDashboard.jsx';

import AdminLayout from '../pages/admin/AdminLayout.jsx';
import DashboardAdmin from '../pages/admin/DashboardAdmin.jsx';
import EmptyAdmin from '../pages/admin/EmptyAdmin.jsx';

import AvailableExams from '../pages/student/AvailableExams.jsx';
import MyResults from '../pages/student/MyResults.jsx';
import Leaderboard from '../pages/student/Leaderboard.jsx';
import Profile from '../pages/student/Profile.jsx';

import TeacherLayout from '../pages/teacher/TeacherLayout.jsx';
import TeacherDashboard from '../pages/teacher/TeacherDashboard.jsx';
import CreateExam from '../pages/teacher/CreateExam.jsx';
import ManageExams from '../pages/teacher/ManageExams.jsx';
import QuestionBank from '../pages/teacher/QuestionBank.jsx';
import StudentResults from '../pages/teacher/StudentResults.jsx';
import PublishResults from '../pages/teacher/PublishResults.jsx';
import Attendance from '../pages/teacher/Attendance.jsx';
import TeacherProfile from '../pages/teacher/Profile.jsx';

function Home() {
  return <Navigate to="/dashboard" replace />;
}

function RoleRedirect() {
  const { user } = React.useContext(AuthContext);
  if (!user) return <Navigate to="/login" replace />;

  const role = user?.role;
  const targetByRole = {
    admin: '/admin',
    teacher: '/teacher',
    student: '/dashboard'
  };

  return <Navigate to={targetByRole[role] || '/dashboard'} replace />;
}


export default function Router() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/role" element={<RoleRedirect />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentDashboard />} />
          <Route path="exams" element={<AvailableExams />} />
          <Route path="results" element={<MyResults />} />
          <Route path="leaderboard" element={<Leaderboard />} />
          <Route path="profile" element={<Profile />} />
        </Route>

        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<DashboardAdmin />} />
          <Route path="users" element={<EmptyAdmin title="User Management" />} />
          <Route path="students" element={<EmptyAdmin title="Student Management" />} />
          <Route path="teachers" element={<EmptyAdmin title="Teacher Management" />} />
          <Route path="exams" element={<EmptyAdmin title="Exam Management" />} />
        </Route>

        <Route
          path="/teacher"
          element={
            <ProtectedRoute allowedRoles={["teacher"]}>
              <TeacherLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<TeacherDashboard />} />
          <Route path="create-exam" element={<CreateExam />} />
          <Route path="manage-exams" element={<ManageExams />} />
          <Route path="question-bank" element={<QuestionBank />} />
          <Route path="student-results" element={<StudentResults />} />
          <Route path="publish-results" element={<PublishResults />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="profile" element={<TeacherProfile />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}



