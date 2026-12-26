import React from 'react';
import { BrowserRouter, HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ToastContainer from './components/ToastContainer';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';

import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import CareerProfilePage from './pages/CareerProfilePage';
import AssessmentsPage from './pages/AssessmentsPage';
import RecommendationsPage from './pages/RecommendationsPage';
import SkillGapPage from './pages/SkillGapPage';
import CoursesPage from './pages/CoursesPage';
import RoadmapPage from './pages/RoadmapPage';
import AiAgentPage from './pages/AiAgentPage';
import AdminPanelPage from './pages/AdminPanelPage';

function PublicLoginGuard() {
  const { isAuthenticated, isAdmin } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
  }
  return <LoginPage />;
}

function DefaultHomeRedirect() {
  const { isAuthenticated, isAdmin } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <Navigate to={isAdmin ? '/admin' : '/dashboard'} replace />;
}

export default function App() {
  const Router = import.meta.env.VITE_DEMO_MODE === 'true' ? HashRouter : BrowserRouter;
  return (
    <ToastProvider>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<PublicLoginGuard />} />

            {/* Student-Only Routes */}
            <Route
              element={
                <ProtectedRoute allowedRole="student">
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/ai-agent" element={<AiAgentPage />} />
              <Route path="/profile" element={<CareerProfilePage />} />
              <Route path="/assessments" element={<AssessmentsPage />} />
              <Route path="/recommendations" element={<RecommendationsPage />} />
              <Route path="/skill-gap" element={<SkillGapPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/roadmap" element={<RoadmapPage />} />
            </Route>

            {/* Admin-Only Routes */}
            <Route
              element={
                <ProtectedRoute allowedRole="admin">
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="/admin" element={<AdminPanelPage section="overview" />} />
              <Route
                path="/admin/students"
                element={<AdminPanelPage section="students" />}
              />
              <Route
                path="/admin/resources"
                element={<AdminPanelPage section="resources" />}
              />
            </Route>

            <Route path="/" element={<DefaultHomeRedirect />} />
            <Route path="*" element={<DefaultHomeRedirect />} />
          </Routes>
          <ToastContainer />
        </Router>
      </AuthProvider>
    </ToastProvider>
  );
}
