import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar, Toolbar, IconButton, Typography, Avatar, Menu, MenuItem,
  Divider, Badge, Box, Chip, Tooltip, useTheme,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import NotificationsIcon from '@mui/icons-material/Notifications';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import LogoutIcon from '@mui/icons-material/Logout';
import SettingsIcon from '@mui/icons-material/Settings';
import SecurityIcon from '@mui/icons-material/Security';
import { logout, selectUser } from '../../store/slices/authSlice';
import ProempresaLogo from '../common/ProempresaLogo';

const Navbar = ({ onMenuClick, isCore = false }) => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const theme = useTheme();
  const [anchorEl, setAnchorEl] = useState(null);

  const handleMenu = (e) => setAnchorEl(e.currentTarget);
  const handleClose = () => setAnchorEl(null);

  const handleLogout = async () => {
    handleClose();
    await dispatch(logout());
    navigate('/login');
  };

  const initials = user?.nombre_completo
    ?.split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase() || 'U';

  const primaryRole = user?.roles?.[0] || 'CLIENTE';

  const roleColors = {
    CLIENTE: '#1B4F72',
    ASESOR: '#1E8449',
    ADMINISTRADOR: '#7D3C98',
    JEFE_REGIONAL: '#D35400',
    RIESGOS: '#C0392B',
    COMITE: '#1A5276',
    GERENCIA: '#117A65',
    COBRANZA: '#7B241C',
  };

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        zIndex: (t) => t.zIndex.drawer + 1,
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Toolbar sx={{ gap: 1 }}>
        <IconButton
          edge="start"
          onClick={onMenuClick}
          sx={{ display: { md: 'none' }, color: 'primary.main' }}
        >
          <MenuIcon />
        </IconButton>

        {/* Logo / title */}
        <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1.5 }}>
          <ProempresaLogo size={32} />
          <Box>
            <Typography variant="subtitle2" fontWeight={700} color="primary.main" lineHeight={1.2}>
              Financiera Proempresa
            </Typography>
            <Typography variant="caption" color="text.secondary" lineHeight={1}>
              {isCore ? 'Core Bancario' : 'Home Banking'}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ flexGrow: 1 }} />

        {/* Notifications */}
        {!isCore && (
          <Tooltip title="Notificaciones">
            <IconButton onClick={() => navigate('/notificaciones')} sx={{ color: 'primary.main' }}>
              <Badge badgeContent={3} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>
          </Tooltip>
        )}

        {/* Role badge */}
        <Chip
          icon={isCore ? <SecurityIcon sx={{ fontSize: 14 }} /> : null}
          label={primaryRole}
          size="small"
          sx={{
            bgcolor: `${roleColors[primaryRole]}18`,
            color: roleColors[primaryRole],
            fontWeight: 700,
            fontSize: '0.7rem',
            display: { xs: 'none', sm: 'flex' },
          }}
        />

        {/* User menu */}
        <Tooltip title={user?.nombre_completo || 'Usuario'}>
          <IconButton onClick={handleMenu} sx={{ p: 0.5 }}>
            <Avatar
              sx={{
                width: 36,
                height: 36,
                bgcolor: roleColors[primaryRole] || theme.palette.primary.main,
                fontSize: '0.85rem',
                fontWeight: 700,
              }}
            >
              {initials}
            </Avatar>
          </IconButton>
        </Tooltip>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleClose}
          PaperProps={{
            elevation: 3,
            sx: { mt: 1.5, minWidth: 200, borderRadius: 2 },
          }}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" fontWeight={700}>{user?.nombre_completo}</Typography>
            <Typography variant="caption" color="text.secondary">{user?.email}</Typography>
          </Box>
          <Divider />
          {!isCore && (
            <MenuItem onClick={() => { handleClose(); navigate('/perfil'); }}>
              <AccountCircleIcon sx={{ mr: 1.5, fontSize: 20 }} /> Mi Perfil
            </MenuItem>
          )}
          {user?.roles?.some((r) => ['ASESOR','ADMINISTRADOR','JEFE_REGIONAL','RIESGOS','COMITE','GERENCIA','COBRANZA'].includes(r)) && (
            <MenuItem onClick={() => { handleClose(); navigate(isCore ? '/dashboard' : '/core/dashboard'); }}>
              <SettingsIcon sx={{ mr: 1.5, fontSize: 20 }} />
              {isCore ? 'Home Banking' : 'Core Bancario'}
            </MenuItem>
          )}
          <Divider />
          <MenuItem onClick={handleLogout} sx={{ color: 'error.main' }}>
            <LogoutIcon sx={{ mr: 1.5, fontSize: 20 }} /> Cerrar Sesion
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;
