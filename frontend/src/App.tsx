import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { useAuth } from './hooks/use-auth';
import { ThemeProvider } from './contexts/ThemeContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { RoleRoute } from './routes/RoleRoute';
import { AppShell } from './components/layout/AppShell';
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';
import { RecruiterDashboard } from './pages/recruiter/RecruiterDashboard';
import { CreateJobPage } from './pages/recruiter/CreateJobPage';
import { AnalyticsPage } from './pages/recruiter/AnalyticsPage';
import { CandidateDashboard } from './pages/candidate/CandidateDashboard';
import { UploadResumePage } from './pages/candidate/UploadResumePage';
import { ApplyJobPage } from './pages/candidate/ApplyJobPage';
import { ResumeAnalysisDashboard } from './pages/candidate/ResumeAnalysisDashboard';

// Helper component to redirect root `/` dynamically based on user role
const RootRedirect: React.FC = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  return user.role === 'RECRUITER' 
    ? <Navigate to="/recruiter" replace /> 
    : <Navigate to="/candidate" replace />;
};

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Protected Dashboard Layout Routes */}
        <Route path="/" element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
          {/* Root redirect */}
          <Route index element={<RootRedirect />} />

          {/* Recruiter Routes */}
          <Route 
            path="recruiter" 
            element={
              <RoleRoute allowedRole="RECRUITER">
                <RecruiterDashboard />
              </RoleRoute>
            } 
          />
          <Route 
            path="recruiter/jobs/create" 
            element={
              <RoleRoute allowedRole="RECRUITER">
                <CreateJobPage />
              </RoleRoute>
            } 
          />
          <Route 
            path="recruiter/analytics" 
            element={
              <RoleRoute allowedRole="RECRUITER">
                <AnalyticsPage />
              </RoleRoute>
            } 
          />

          {/* Candidate Routes */}
          <Route 
            path="candidate" 
            element={
              <RoleRoute allowedRole="CANDIDATE">
                <CandidateDashboard />
              </RoleRoute>
            } 
          />
          <Route 
            path="candidate/resume/upload" 
            element={
              <RoleRoute allowedRole="CANDIDATE">
                <UploadResumePage />
              </RoleRoute>
            } 
          />
          <Route 
            path="candidate/resume/analysis" 
            element={
              <RoleRoute allowedRole="CANDIDATE">
                <ResumeAnalysisDashboard />
              </RoleRoute>
            } 
          />
          <Route 
            path="candidate/jobs" 
            element={
              <RoleRoute allowedRole="CANDIDATE">
                <ApplyJobPage />
              </RoleRoute>
            } 
          />

          {/* Fallback settings page redirect */}
          <Route path="settings" element={<div className="text-foreground p-4">Settings screen placeholder</div>} />
        </Route>

        {/* Global Fallback Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </ThemeProvider>
  );
}
