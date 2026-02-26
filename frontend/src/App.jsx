import { Routes, Route } from 'react-router-dom';
import { Suspense, lazy, useEffect } from 'react';
import useAuthStore from './store/authStore';
import AddExpenseModal from './components/modals/AddExpenseModal'; // Import for manual route

// Layouts
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout';

// Components
import Loader from './components/common/Loader';
import ProtectedRoute from './components/auth/ProtectedRoute';
import RoleRoute from './components/auth/RoleRoute';

// Public Pages
const Home = lazy(() => import('./pages/public/Home'));
const BlogList = lazy(() => import('./pages/public/BlogList'));
const NotFound = lazy(() => import('./pages/public/NotFound'));
const Countries = lazy(() => import('./pages/public/Countries'));
const Universities = lazy(() => import('./pages/public/Universities'));
// Auth Pages
const Login = lazy(() => import('./pages/auth/Login'));
const Register = lazy(() => import('./pages/auth/Register'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));

// Student Pages
const StudentDashboard = lazy(() => import('./pages/student/Dashboard'));
const Expenses = lazy(() => import('./pages/student/Expenses'));
const ExpenseAnalytics = lazy(() => import('./pages/student/ExpenseAnalytics'));
const Messages = lazy(() => import('./pages/student/Messages'));
const Profile = lazy(() => import('./pages/student/Profile'));
const SavedItems = lazy(() => import('./pages/student/SavedItems'));

// Admin Pages
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminStudents = lazy(() => import('./pages/admin/Students'));
const AdminBlogs = lazy(() => import('./pages/admin/ManageBlogs'));

// Super Admin Pages
const SuperAdminDashboard = lazy(() => import('./pages/superadmin/Dashboard'));
const ManageAdmins = lazy(() => import('./pages/superadmin/ManageAdmins'));
const ManageUsers = lazy(() => import('./pages/superadmin/ManageUsers'));
const ManageCountries = lazy(() => import('./pages/superadmin/ManageCountries'));
const SystemLogs = lazy(() => import('./pages/superadmin/SystemLogs'));
const Settings = lazy(() => import('./pages/student/Settings')); // Reusing settings

function App() {
  const { getMe } = useAuthStore();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      getMe();
    }
  }, [getMe]);

  return (
    <Suspense fallback={<Loader fullScreen text="Loading..." />}>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/blogs" element={<BlogList />} />
          <Route path="/countries" element={<Countries />} />
          <Route path="/universities" element={<Universities />} />
          <Route path="/help" element={<div style={{padding:'100px', textAlign:'center'}}><h1>Help Center</h1><p>Coming Soon</p></div>} />
        </Route>

        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
        </Route>

        {/* Student Dashboard Routes */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardLayout type="student" />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentDashboard />} />
          <Route path="expenses" element={<Expenses />} />
          <Route path="analytics" element={<ExpenseAnalytics />} />
          <Route path="messages" element={<Messages />} />
          <Route path="profile" element={<Profile />} />
          <Route path="saved" element={<SavedItems />} />
          <Route path="settings" element={<Settings />} />
           {/* Hack for "Add Expense" URL requirement: Redirect to expenses with modal trigger query param if needed, or just render Expenses */}
          <Route path="expenses/add" element={<Expenses openAddModal={true} />} /> 
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <RoleRoute allowedRoles={['admin', 'superadmin']}>
              <DashboardLayout type="admin" />
            </RoleRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="blogs" element={<AdminBlogs />} />
        </Route>

        {/* Super Admin Routes */}
        <Route path="/superadmin" element={<RoleRoute allowedRoles={['superadmin']}><DashboardLayout type="superadmin" /></RoleRoute>}>
          <Route index element={<SuperAdminDashboard />} />
          <Route path="users" element={<ManageUsers />} />
          <Route path="admins" element={<ManageAdmins />} />
          <Route path="countries" element={<ManageCountries />} />
          <Route path="logs" element={<SystemLogs />} />
          <Route path="settings" element={<Settings />} />
          <Route path="analytics" element={<ExpenseAnalytics />} /> {/* Reuse analytics */}
        </Route>
        {/* 404 Route */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}

export default App;