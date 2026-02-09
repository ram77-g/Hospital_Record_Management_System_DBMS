import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Layouts
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// General Pages
import LoginPage from './pages/Login';
import RegisterPage from './pages/Register';
import ProfilePage from './pages/Profile';
import NotFoundPage from './pages/NotFound';
import Home from './pages/Home';

// Patient Pages
import PatientDashboard from './pages/patient/Dashboard';
import PatientHistory from './pages/patient/History';
import PatientBilling from './pages/patient/Billing';
import BookAppointment from './pages/patient/BookAppointment';

// Doctor Pages
import DoctorDashboard from './pages/doctor/Dashboard';
import PatientSearch from './pages/doctor/PatientSearch';
import PatientFile from './pages/doctor/PatientFile';

// Admin Pages
import AdminDashboard from './pages/admin/Dashboard';
import ManageDoctors from './pages/admin/ManageDoctors';
import ManageDepartments from './pages/admin/ManageDepartments';
import ManagePatients from './pages/admin/ManagePatients';
import ScheduleAppointment from './pages/admin/ScheduleAppointment';
import ViewAppointments from './pages/admin/ViewAppointments';
import ManageBilling from './pages/admin/ManageBilling';
import AuditLog from './pages/admin/AuditLog';
import ManageAppointments from './pages/admin/ManageAppointments';

function App() {
  const { user } = useAuth();

  const getDashboard = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'patient':
        return '/patient/dashboard';
      case 'doctor':
        return '/doctor/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/login';
    }
  };

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={user ? <Navigate to={getDashboard()} /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to={getDashboard()} /> : <RegisterPage />} />

      {/* Protected Routes with Layout */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/dashboard" element={<ProtectedRoute><Navigate to={getDashboard()} /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

        {/* Patient Routes */}
        <Route path="/patient/dashboard" element={<ProtectedRoute roles={['patient']}><PatientDashboard /></ProtectedRoute>} />
        <Route path="/patient/history" element={<ProtectedRoute roles={['patient']}><PatientHistory /></ProtectedRoute>} />
        <Route path="/patient/billing" element={<ProtectedRoute roles={['patient']}><PatientBilling /></ProtectedRoute>} />
        <Route path="/patient/book-appointment" element={<ProtectedRoute roles={['patient']}><BookAppointment /></ProtectedRoute>} />

        {/* Doctor Routes */}
        <Route path="/doctor/dashboard" element={<ProtectedRoute roles={['doctor']}><DoctorDashboard /></ProtectedRoute>} />
        <Route path="/doctor/patient-search" element={<ProtectedRoute roles={['doctor']}><PatientSearch /></ProtectedRoute>} />
        <Route path="/doctor/patient/:patientId/history" element={<ProtectedRoute roles={['doctor']}><PatientFile /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path="/admin/dashboard" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/doctors" element={<ProtectedRoute roles={['admin']}><ManageDoctors /></ProtectedRoute>} />
        <Route path="/admin/departments" element={<ProtectedRoute roles={['admin']}><ManageDepartments /></ProtectedRoute>} />
        <Route path="/admin/patients" element={<ProtectedRoute roles={['admin']}><ManagePatients /></ProtectedRoute>} />
        <Route path="/admin/schedule" element={<ProtectedRoute roles={['admin']}><ScheduleAppointment /></ProtectedRoute>} />
        <Route path="/admin/appointments" element={<ProtectedRoute roles={['admin']}><ViewAppointments /></ProtectedRoute>} />
        <Route path="/admin/billing" element={<ProtectedRoute roles={['admin']}><ManageBilling /></ProtectedRoute>} />
        <Route path="/admin/audit-log" element={<ProtectedRoute roles={['admin']}><AuditLog /></ProtectedRoute>} />
        <Route path="/admin/appointments/manage" element={<ProtectedRoute roles={['admin']}><ManageAppointments /></ProtectedRoute>} />

        {/* Not Found Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}

export default App;
