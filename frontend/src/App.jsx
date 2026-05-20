import { Navigate, Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import RoleRoute from './components/RoleRoute';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import DoctorsList from './pages/DoctorsList';
import DoctorNew from './pages/DoctorNew';
import DoctorDetail from './pages/DoctorDetail';
import DoctorEdit from './pages/DoctorEdit';
import PatientsList from './pages/PatientsList';
import PatientNew from './pages/PatientNew';
import PatientDetail from './pages/PatientDetail';
import PatientEdit from './pages/PatientEdit';
import DiseasesList from './pages/DiseasesList';
import DiseaseNew from './pages/DiseaseNew';
import DiseaseEdit from './pages/DiseaseEdit';
import MedicalRecordsList from './pages/MedicalRecordsList';
import MedicalRecordNew from './pages/MedicalRecordNew';
import UsersList from './pages/UsersList';

function AppLayout({ children }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/*"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route
                  path="/doctors"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <DoctorsList />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/doctors/new"
                  element={
                    <RoleRoute allowedRoles={['admin']}>
                      <DoctorNew />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/doctors/:id"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <DoctorDetail />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/doctors/:id/edit"
                  element={
                    <RoleRoute allowedRoles={['admin']}>
                      <DoctorEdit />
                    </RoleRoute>
                  }
                />
                <Route path="/patients" element={<PatientsList />} />
                <Route
                  path="/patients/new"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <PatientNew />
                    </RoleRoute>
                  }
                />
                <Route path="/patients/:id" element={<PatientDetail />} />
                <Route
                  path="/patients/:id/edit"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <PatientEdit />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/diseases"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <DiseasesList />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/diseases/new"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <DiseaseNew />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/diseases/:id/edit"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <DiseaseEdit />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/medical-records"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <MedicalRecordsList />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/medical-records/new"
                  element={
                    <RoleRoute allowedRoles={['admin', 'clinician']}>
                      <MedicalRecordNew />
                    </RoleRoute>
                  }
                />
                <Route
                  path="/users"
                  element={
                    <RoleRoute allowedRoles={['admin']}>
                      <UsersList />
                    </RoleRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        }
      />
    </Routes>
  );
}
