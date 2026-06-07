import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { loadUserFromStorage, selectIsAuthenticated, selectUserRoles } from '../store/slices/authSlice';
import { CircularProgress, Box } from '@mui/material';

// Landing
import LandingPage from '../pages/landing/LandingPage';

// Layouts
import MainLayout from '../components/layout/MainLayout';
import CoreLayout from '../components/layout/CoreLayout';

// Auth Pages
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';

// Home Banking Pages
import DashboardPage from '../pages/home/DashboardPage';
import CuentasPage from '../pages/home/CuentasPage';
import CuentaDetallePage from '../pages/home/CuentaDetallePage';
import TransferenciasPage from '../pages/home/TransferenciasPage';
import CreditosPage from '../pages/home/CreditosPage';
import SolicitarCreditoPage from '../pages/home/SolicitarCreditoPage';
import SimuladorPage from '../pages/home/SimuladorPage';
import PerfilPage from '../pages/home/PerfilPage';
import NotificacionesPage from '../pages/home/NotificacionesPage';

// Core Bancario Pages
import CoreDashboardPage from '../pages/core/CoreDashboardPage';
import ClientesPage from '../pages/core/ClientesPage';
import ClienteDetallePage from '../pages/core/ClienteDetallePage';
import CoreCuentasPage from '../pages/core/CoreCuentasPage';
import SolicitudesPage from '../pages/core/SolicitudesPage';
import SolicitudDetallePage from '../pages/core/SolicitudDetallePage';
import CoreCreditosPage from '../pages/core/CoreCreditosPage';
import RecuperacionesPage from '../pages/core/RecuperacionesPage';
import ReportesPage from '../pages/core/ReportesPage';
import AuditoriaPage from '../pages/core/AuditoriaPage';
import UsuariosPage from '../pages/core/UsuariosPage';

// Protected Route
const ProtectedRoute = ({ children, allowedRoles }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const roles = useSelector(selectUserRoles);

  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.some((r) => roles.includes(r))) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

// Staff Route (all non-client roles)
const STAFF_ROLES = ['ASESOR', 'ADMINISTRADOR', 'JEFE_REGIONAL', 'RIESGOS', 'COMITE', 'GERENCIA', 'COBRANZA'];

const AppRouter = () => {
  const dispatch = useDispatch();
  const initialized = useSelector((s) => s.auth.initialized);

  useEffect(() => {
    dispatch(loadUserFromStorage());
  }, [dispatch]);

  if (!initialized) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress size={48} />
      </Box>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* Home Banking - CLIENT */}
        <Route
          path="/"
          element={
            <ProtectedRoute allowedRoles={['CLIENTE']}>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="cuentas" element={<CuentasPage />} />
          <Route path="cuentas/:id" element={<CuentaDetallePage />} />
          <Route path="transferencias" element={<TransferenciasPage />} />
          <Route path="creditos" element={<CreditosPage />} />
          <Route path="creditos/solicitar" element={<SolicitarCreditoPage />} />
          <Route path="creditos/simulador" element={<SimuladorPage />} />
          <Route path="perfil" element={<PerfilPage />} />
          <Route path="notificaciones" element={<NotificacionesPage />} />
        </Route>

        {/* Core Bancario - STAFF */}
        <Route
          path="/core"
          element={
            <ProtectedRoute allowedRoles={STAFF_ROLES}>
              <CoreLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CoreDashboardPage />} />
          <Route path="clientes" element={<ClientesPage />} />
          <Route path="clientes/:id" element={<ClienteDetallePage />} />
          <Route path="cuentas" element={<CoreCuentasPage />} />
          <Route path="solicitudes" element={<SolicitudesPage />} />
          <Route path="solicitudes/:id" element={<SolicitudDetallePage />} />
          <Route path="creditos" element={<CoreCreditosPage />} />
          <Route path="recuperaciones" element={<RecuperacionesPage />} />
          <Route path="reportes" element={<ReportesPage />} />
          <Route path="auditoria" element={<AuditoriaPage />} />
          <Route path="usuarios" element={<UsuariosPage />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default AppRouter;
