import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, List, ListItem,
  ListItemText, ListItemIcon, Chip, Divider, CircularProgress, IconButton,
} from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import CreditScoreIcon from '@mui/icons-material/CreditScore';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import InfoIcon from '@mui/icons-material/Info';
import api from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';

const getIcon = (tipo) => {
  const map = {
    CREDITO: <CreditScoreIcon color="primary" />,
    ALERTA: <WarningAmberIcon color="warning" />,
    INFO: <InfoIcon color="info" />,
  };
  return map[tipo] || <NotificationsIcon color="action" />;
};

const NotificacionesPage = () => {
  const [notifs, setNotifs] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const fetchNotifs = async () => {
    try {
      const res = await api.get('/notificaciones?limit=50');
      setNotifs(res.data.data);
      setTotal(res.data.pagination.total);
    } catch {
      toast.error('No se pudieron cargar las notificaciones.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchNotifs(); }, []);

  const handleMarkRead = async (id) => {
    try {
      await api.put(`/notificaciones/${id}/leer`);
      setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, leida: true } : n));
    } catch {}
  };

  const handleMarkAll = async () => {
    try {
      await api.put('/notificaciones/leer-todas');
      setNotifs((prev) => prev.map((n) => ({ ...n, leida: true })));
      toast.success('Todas las notificaciones marcadas como leídas.');
    } catch {}
  };

  const unread = notifs.filter((n) => !n.leida).length;

  return (
    <Box>
      <PageHeader
        title="Notificaciones"
        subtitle={`${unread} no leída${unread !== 1 ? 's' : ''}`}
        breadcrumbs={[{ label: 'Inicio', path: '/dashboard' }, { label: 'Notificaciones' }]}
        actions={
          unread > 0 && (
            <Button size="small" startIcon={<CheckCircleOutlineIcon />} onClick={handleMarkAll}>
              Marcar todas como leídas
            </Button>
          )
        }
      />

      <Card>
        <CardContent>
          {loading ? (
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <CircularProgress />
            </Box>
          ) : notifs.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 5 }}>
              <NotificationsIcon sx={{ fontSize: 56, color: 'grey.300', mb: 1 }} />
              <Typography color="text.secondary">Sin notificaciones</Typography>
            </Box>
          ) : (
            <List disablePadding>
              {notifs.map((n, idx) => (
                <React.Fragment key={n.id}>
                  <ListItem
                    alignItems="flex-start"
                    sx={{ bgcolor: n.leida ? 'transparent' : 'primary.50', borderRadius: 1, py: 1.5 }}
                    secondaryAction={
                      !n.leida && (
                        <IconButton size="small" onClick={() => handleMarkRead(n.id)}>
                          <CheckCircleOutlineIcon fontSize="small" />
                        </IconButton>
                      )
                    }
                  >
                    <ListItemIcon sx={{ mt: 0.5 }}>{getIcon(n.tipo)}</ListItemIcon>
                    <ListItemText
                      primary={
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" fontWeight={n.leida ? 400 : 700}>{n.titulo}</Typography>
                          {!n.leida && <Chip label="Nueva" size="small" color="primary" sx={{ height: 16, fontSize: '0.6rem' }} />}
                        </Box>
                      }
                      secondary={
                        <Box>
                          <Typography variant="caption" color="text.secondary" display="block">{n.mensaje}</Typography>
                          <Typography variant="caption" color="text.secondary" sx={{ opacity: 0.7 }}>
                            {new Date(n.created_at).toLocaleString('es-PE')}
                          </Typography>
                        </Box>
                      }
                    />
                  </ListItem>
                  {idx < notifs.length - 1 && <Divider variant="inset" />}
                </React.Fragment>
              ))}
            </List>
          )}
        </CardContent>
      </Card>
    </Box>
  );
};

export default NotificacionesPage;
