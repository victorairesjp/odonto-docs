import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from '@/app/AppLayout';
import { ProtectedRoute } from './ProtectedRoute';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { SignupPage } from '@/pages/auth/SignupPage';
import { PatientsListPage } from '@/pages/patients/PatientsListPage';
import { PatientCreatePage } from '@/pages/patients/PatientCreatePage';
import { PatientEditPage } from '@/pages/patients/PatientEditPage';
import { TemplatesListPage } from '@/pages/templates/TemplatesListPage';
import { TemplateCreatePage } from '@/pages/templates/TemplateCreatePage';
import { TemplateEditPage } from '@/pages/templates/TemplateEditPage';

export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/signup', element: <SignupPage /> },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <AppLayout />
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <HomePage /> },
      { path: 'pacientes', element: <PatientsListPage /> },
      { path: 'pacientes/novo', element: <PatientCreatePage /> },
      { path: 'pacientes/:id', element: <PatientEditPage /> },
      { path: 'templates', element: <TemplatesListPage /> },
      { path: 'templates/novo', element: <TemplateCreatePage /> },
      { path: 'templates/:id', element: <TemplateEditPage /> },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
]);
