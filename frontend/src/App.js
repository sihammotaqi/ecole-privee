import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { SubjectsProvider } from './contexts/SubjectsContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/layout/Layout';
import AuthLayout from './components/layout/AuthLayout';
import './theme.css';
// Auth pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';
import ResetPassword from './pages/auth/ResetPassword';

// Dashboard pages
import AdminDashboard from './pages/dashboard/AdminDashboard';
import DirectorDashboard from './pages/dashboard/DirectorDashboard';
import TeacherDashboard from './pages/dashboard/TeacherDashboard';
import StudentDashboard from './pages/dashboard/StudentDashboard';
import ParentDashboard from './pages/dashboard/ParentDashboard';
import AccountantDashboard from './pages/dashboard/AccountantDashboard';

// Student management
import StudentsList from './pages/students/StudentsList';
import StudentDetails from './pages/students/StudentDetails';
import CreateStudent from './pages/students/CreateStudent';
import EditStudent from './pages/students/EditStudent';

// Teacher management
import TeachersList from './pages/teachers/TeachersList';
import TeacherDetails from './pages/teachers/TeacherDetails';
import CreateTeacher from './pages/teachers/CreateTeacher';
import EditTeacher from './pages/teachers/EditTeacher';

// Class management
import ClassesList from './pages/classes/ClassesList';
import ClassDetails from './pages/classes/ClassDetails';
import CreateClass from './pages/classes/CreateClass';
import EditClass from './pages/classes/EditClass';
import SubjectsList from './pages/subjects/SubjectsList';

// Grades and evaluations
import GradesList from './pages/grades/GradesList';
import CreateEvaluation from './pages/evaluations/CreateEvaluation';
import EvaluationDetails from './pages/evaluations/EvaluationDetails';

// Schedule
import Schedule from './pages/schedule/Schedule';
import ClassSchedule from './pages/schedule/ClassSchedule';
import TeacherSchedule from './pages/schedule/TeacherSchedule';

// Finance
import PaymentsList from './pages/finance/PaymentsList';
import InvoicesList from './pages/finance/InvoicesList';
import CreateInvoice from './pages/finance/CreateInvoice';
import InvoiceDetails from './pages/finance/InvoiceDetails';

// Transport
import TransportDashboard from './pages/transport/TransportDashboard';
import BusesList from './pages/transport/BusesList';
import RoutesList from './pages/transport/RoutesList';
import BusTracking from './pages/transport/BusTracking';

// Messages
import Messages from './pages/messages/Messages';
import MessageDetails from './pages/messages/MessageDetails';

// Reports
import Reports from './pages/reports/Reports';
import StudentReports from './pages/reports/StudentReports';
import FinancialReports from './pages/reports/FinancialReports';

// Settings
import Profile from './pages/settings/Profile';
import Settings from './pages/settings/Settings';

// 404 page
import NotFound from './pages/errors/NotFound';

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <SubjectsProvider>
          <Router>
            <div className="App">
              <Toaster
                position="top-right"
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: '#363636',
                    color: '#fff',
                  },
                  success: {
                    duration: 3000,
                    iconTheme: {
                      primary: '#4ade80',
                      secondary: '#fff',
                    },
                  },
                  error: {
                    duration: 5000,
                    iconTheme: {
                      primary: '#ef4444',
                      secondary: '#fff',
                    },
                  },
                }}
              />

              <Routes>
                {/* Public routes */}
                <Route path="/auth" element={<AuthLayout />}>
                  <Route path="login" element={<Login />} />
                  <Route path="register" element={<Register />} />
                  <Route path="forgot-password" element={<ForgotPassword />} />
                  <Route path="reset-password" element={<ResetPassword />} />
                </Route>

                {/* Protected routes */}
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <Layout />
                    </ProtectedRoute>
                  }
                >
                  {/* Default redirect based on role */}
                  <Route index element={<Navigate to="/dashboard" replace />} />

                  {/* Dashboard routes */}
                  <Route path="dashboard" element={<RoleBasedDashboard />} />

                  {/* Student management */}
                  <Route
                    path="students"
                    element={
                      <ProtectedRoute permission="students.view">
                        <StudentsList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="students/create"
                    element={
                      <ProtectedRoute permission="students.create">
                        <CreateStudent />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="students/:id"
                    element={
                      <ProtectedRoute permission="students.view">
                        <StudentDetails />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="students/:id/edit"
                    element={
                      <ProtectedRoute permission="students.edit">
                        <EditStudent />
                      </ProtectedRoute>
                    }
                  />

                  {/* Teacher management */}
                  <Route
                    path="teachers"
                    element={
                      <ProtectedRoute permission="teachers.view">
                        <TeachersList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="teachers/create"
                    element={
                      <ProtectedRoute permission="teachers.create">
                        <CreateTeacher />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="teachers/:id"
                    element={
                      <ProtectedRoute permission="teachers.view">
                        <TeacherDetails />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="teachers/:id/edit"
                    element={
                      <ProtectedRoute permission="teachers.edit">
                        <EditTeacher />
                      </ProtectedRoute>
                    }
                  />

                  {/* Class management */}
                  <Route
                    path="classes"
                    element={
                      <ProtectedRoute permission="classes.view">
                        <ClassesList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="classes/create"
                    element={
                      <ProtectedRoute permission="classes.create">
                        <CreateClass />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="classes/:id"
                    element={
                      <ProtectedRoute permission="classes.view">
                        <ClassDetails />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="classes/:id/edit"
                    element={
                      <ProtectedRoute permission="classes.edit">
                        <EditClass />
                      </ProtectedRoute>
                    }
                  />

                  {/* Subject management */}
                  <Route
                    path="subjects"
                    element={
                      <ProtectedRoute permission="subjects.view">
                        <SubjectsList />
                      </ProtectedRoute>
                    }
                  />

                  {/* Grades and evaluations */}
                  <Route
                    path="grades"
                    element={
                      <ProtectedRoute permission="grades.view">
                        <GradesList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="evaluations/create"
                    element={
                      <ProtectedRoute permission="evaluations.create">
                        <CreateEvaluation />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="evaluations/:id"
                    element={
                      <ProtectedRoute permission="evaluations.view">
                        <EvaluationDetails />
                      </ProtectedRoute>
                    }
                  />

                  {/* Schedule */}
                  <Route
                    path="schedule"
                    element={
                      <ProtectedRoute permission="schedules.view">
                        <Schedule />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="schedule/class/:id"
                    element={
                      <ProtectedRoute permission="schedules.view">
                        <ClassSchedule />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="schedule/teacher/:id"
                    element={
                      <ProtectedRoute permission="schedules.view">
                        <TeacherSchedule />
                      </ProtectedRoute>
                    }
                  />

                  {/* Finance */}
                  <Route
                    path="payments"
                    element={
                      <ProtectedRoute permission="payments.view">
                        <PaymentsList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="invoices"
                    element={
                      <ProtectedRoute permission="invoices.view">
                        <InvoicesList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="invoices/create"
                    element={
                      <ProtectedRoute permission="invoices.create">
                        <CreateInvoice />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="invoices/:id"
                    element={
                      <ProtectedRoute permission="invoices.view">
                        <InvoiceDetails />
                      </ProtectedRoute>
                    }
                  />

                  {/* Transport */}
                  <Route
                    path="transport"
                    element={
                      <ProtectedRoute permission="transport.view">
                        <TransportDashboard />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="transport/buses"
                    element={
                      <ProtectedRoute permission="transport.view">
                        <BusesList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="transport/routes"
                    element={
                      <ProtectedRoute permission="transport.view">
                        <RoutesList />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="transport/bus/:id/tracking"
                    element={
                      <ProtectedRoute permission="transport.view">
                        <BusTracking />
                      </ProtectedRoute>
                    }
                  />

                  {/* Messages */}
                  <Route path="messages" element={<Messages />} />
                  <Route path="messages/:id" element={<MessageDetails />} />

                  {/* Reports */}
                  <Route
                    path="reports"
                    element={
                      <ProtectedRoute permission="reports.view">
                        <Reports />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="reports/students"
                    element={
                      <ProtectedRoute permission="reports.view">
                        <StudentReports />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="reports/financial"
                    element={
                      <ProtectedRoute permission="reports.view">
                        <FinancialReports />
                      </ProtectedRoute>
                    }
                  />

                  {/* Settings */}
                  <Route path="profile" element={<Profile />} />
                  <Route path="settings" element={<Settings />} />
                </Route>

                {/* 404 page */}
                <Route path="*" element={<NotFound />} />
              </Routes>
            </div>
          </Router>
          </SubjectsProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

// Component to render dashboard based on user role
function RoleBasedDashboard() {
  const { user } = useAuth();

  if (!user) return <Navigate to="/auth/login" replace />;

  switch (user.role.name) {
    case 'admin':
      return <AdminDashboard />;
    case 'director':
      return <DirectorDashboard />;
    case 'teacher':
      return <TeacherDashboard />;
    case 'student':
      return <StudentDashboard />;
    case 'parent':
      return <ParentDashboard />;
    case 'accountant':
      return <AccountantDashboard />;
    default:
      return <Navigate to="/auth/login" replace />;
  }
}

export default App;