import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Drawer, Box, List, ListItem, ListItemButton, ListItemIcon,
  ListItemText, Typography, Divider, Tooltip,
} from '@mui/material';

// Home Banking icons
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import CreditScoreIcon from '@mui/icons-material/CreditScore';
import PersonIcon from '@mui/icons-material/Person';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CalculateIcon from '@mui/icons-material/Calculate';

// Core Bancario icons
import PeopleIcon from '@mui/icons-material/People';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import AssignmentIcon from '@mui/icons-material/Assignment';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BarChartIcon from '@mui/icons-material/BarChart';
import HistoryIcon from '@mui/icons-material/History';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';

import ProempresaLogo from '../common/ProempresaLogo';
import { selectUser, selectUserRoles } from '../../store/slices/authSlice';

// ---- HOME BANKING MENU ----
const HOME_MENU = [
  { label: 'Dashboard', path: '/dashboard', icon: <DashboardIcon /> },
  { label: 'Mis Cuentas', path: '/cuentas', icon: <AccountBalanceIcon /> },
  { label: 'Transferencias', path: '/transferencias', icon: <SwapHorizIcon /> },
  { label: 'Mis Créditos', path: '/creditos', icon: <CreditScoreIcon /> },
  { label: 'Simulador', path: '/creditos/simulador', icon: <CalculateIcon /> },
  { label: 'Notificaciones', path: '/notificaciones', icon: <NotificationsIcon /> },
  { label: 'Mi Perfil', path: '/perfil', icon: <PersonIcon /> },
];

// ---- CORE BANCARIO MENU ----
const CORE_MENU = [
  { label: 'Dashboard', path: '/core/dashboard', icon: <DashboardIcon />, roles: null },
  { label: 'Clientes', path: '/core/clientes', icon: <PeopleIcon />, roles: ['ASESOR','ADMINISTRADOR','JEFE_REGIONAL','RIESGOS','COMITE','GERENCIA','COBRANZA'] },
  { label: 'Cuentas', path: '/core/cuentas', icon: <AccountBalanceIcon />, roles: ['ASESOR','ADMINISTRADOR','JEFE_REGIONAL','GERENCIA'] },
  { label: 'Solicitudes', path: '/core/solicitudes', icon: <AssignmentIcon />, roles: ['ASESOR','ADMINISTRADOR','JEFE_REGIONAL','RIESGOS','COMITE','GERENCIA'] },
  { label: 'Créditos', path: '/core/creditos', icon: <CreditScoreIcon />, roles: ['ASESOR','ADMINISTRADOR','JEFE_REGIONAL','RIESGOS','COMITE','GERENCIA','COBRANZA'] },
  { label: 'Recuperaciones', path: '/core/recuperaciones', icon: <WarningAmberIcon />, roles: ['COBRANZA','ADMINISTRADOR','GERENCIA','JEFE_REGIONAL','RIESGOS'] },
  { label: 'Reportes', path: '/core/reportes', icon: <BarChartIcon />, roles: ['GERENCIA','ADMINISTRADOR','JEFE_REGIONAL','RIESGOS'] },
  { label: 'Auditoría', path: '/core/auditoria', icon: <HistoryIcon />, roles: ['ADMINISTRADOR','GERENCIA'] },
  { label: 'Usuarios', path: '/core/usuarios', icon: <AdminPanelSettingsIcon />, roles: ['ADMINISTRADOR'] },
];

const Sidebar = ({ drawerWidth, mobileOpen, onClose, variant = 'home' }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector(selectUser);
  const roles = useSelector(selectUserRoles);

  const menuItems = variant === 'core'
    ? CORE_MENU.filter((item) => !item.roles || item.roles.some((r) => roles.includes(r)))
    : HOME_MENU;

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Logo Header */}
      <Box
        sx={{
          px: 2.5,
          py: 2.5,
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          borderBottom: '1px solid rgba(255,255,255,0.15)',
        }}
      >
        <ProempresaLogo size={38} light />
        <Box>
          <Typography variant="subtitle1" fontWeight={700} color="white" lineHeight={1.2}>
            Proempresa
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.65)', fontSize: '0.7rem' }}>
            {variant === 'core' ? 'Core Bancario' : 'Home Banking'}
          </Typography>
        </Box>
      </Box>

      {/* User info */}
      <Box sx={{ px: 2.5, py: 1.5, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: 1, fontSize: '0.65rem' }}>
          Bienvenido
        </Typography>
        <Typography variant="body2" fontWeight={600} color="white" noWrap>
          {user?.nombre_completo}
        </Typography>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.7rem' }}>
          {roles.join(' · ')}
        </Typography>
      </Box>

      {/* Navigation */}
      <List sx={{ flexGrow: 1, px: 1, py: 1 }}>
        {menuItems.map((item) => {
          const isActive = location.pathname === item.path ||
            (item.path !== '/dashboard' && item.path !== '/core/dashboard' && location.pathname.startsWith(item.path));

          return (
            <ListItem key={item.path} disablePadding sx={{ mb: 0.3 }}>
              <ListItemButton
                onClick={() => { navigate(item.path); onClose(); }}
                sx={{
                  borderRadius: 2,
                  px: 2,
                  py: 1,
                  bgcolor: isActive ? 'rgba(255,255,255,0.18)' : 'transparent',
                  borderLeft: isActive ? '3px solid rgba(255,255,255,0.9)' : '3px solid transparent',
                  '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' },
                  transition: 'all 0.15s ease',
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isActive ? 'white' : 'rgba(255,255,255,0.65)',
                    minWidth: 36,
                    '& .MuiSvgIcon-root': { fontSize: 20 },
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.label}
                  primaryTypographyProps={{
                    fontSize: '0.875rem',
                    fontWeight: isActive ? 700 : 400,
                    color: isActive ? 'white' : 'rgba(255,255,255,0.75)',
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      {/* Footer */}
      <Box sx={{ px: 2.5, py: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.65rem' }}>
          © 2024 Financiera Proempresa Perú
        </Typography>
        <br />
        <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.6rem' }}>
          v1.0.0 · Todos los derechos reservados
        </Typography>
      </Box>
    </Box>
  );

  return (
    <>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onClose}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
        }}
      >
        {drawer}
      </Drawer>
      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
        }}
        open
      >
        {drawer}
      </Drawer>
    </>
  );
};

export default Sidebar;
