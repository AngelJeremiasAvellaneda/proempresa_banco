import React, { useEffect, useState } from 'react';
import {
  Grid, Box, Typography, Card, CardContent, Alert, AlertTitle,
  List, ListItem, ListItemText, ListItemIcon, Divider, Button,
  Skeleton, Chip,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CreditScoreIcon from '@mui/icons-material/CreditScore';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningIcon from '@mui/icons-material/Warning';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectUser } from '../../store/slices/authSlice';
import { reportesApi } from '../../api/reportesApi';
import KpiCard from '../../components/common/KpiCard';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import { toast } from 'react-toastify';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const MovimientoIcon = ({ tipo }) => {
  if (tipo === 'DEPOSITO' || tipo === 'DESEMBOLSO') return <ArrowDownwardIcon sx={{ color: 'success.main' }} />;
  if (tipo === 'RETIRO') return <ArrowUpwardIcon sx={{ color: 'error.main' }} />;
  return <SwapHorizIcon sx={{ color: 'info.main' }} />;
};

const DashboardPage = () => {
  const navigate = useNavigate();
  const user = useSelector(selectUser);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await reportesApi.getDashboardCliente();
        setData(res.data.data);
      } catch (err) {
        toast.error('No se pudo cargar el dashboard.');
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Buenos días';
    if (h < 18) return 'Buenas tardes';
    return 'Buenas noches';
  };

  return (
    <Box>
      <PageHeader
        title={`${greeting()}, ${user?.nombre_completo?.split(' ')[0] || 'Cliente'}`}
        subtitle="Resumen de sus productos financieros en Proempresa"
        breadcrumbs={[{ label: 'Inicio' }, { label: 'Dashboard' }]}
        actions={
          <Button
            variant="outlined"
            size="small"
            onClick={() => navigate('/creditos/solicitar')}
            startIcon={<CreditScoreIcon />}
          >
            Solicitar Crédito
          </Button>
        }
      />

      {/* Alerts */}
      {!loading && data?.alertas?.length > 0 && (
        <Box sx={{ mb: 3 }}>
          {data.alertas.map((alert, idx) => (
            <Alert
              key={idx}
              severity="warning"
              icon={<WarningIcon />}
              sx={{ mb: 1, borderRadius: 2 }}
              action={
                <Button size="small" onClick={() => navigate('/creditos')}>Ver</Button>
              }
            >
              <AlertTitle sx={{ fontWeight: 700, fontSize: '0.85rem' }}>Cuota próxima a vencer</AlertTitle>
              {alert.mensaje}
            </Alert>
          ))}
        </Box>
      )}

      {/* KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Saldo Total"
            value={formatCurrency(data?.saldo_total)}
            subtitle="Todas sus cuentas activas"
            icon={<AccountBalanceIcon />}
            color="#1B4F72"
            loading={loading}
            onClick={() => navigate('/cuentas')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Saldo Disponible"
            value={formatCurrency(data?.saldo_disponible)}
            subtitle="Disponible para operaciones"
            icon={<TrendingUpIcon />}
            color="#1E8449"
            loading={loading}
            onClick={() => navigate('/cuentas')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cuentas Activas"
            value={data?.numero_cuentas || 0}
            subtitle="Productos de ahorro"
            icon={<AccountBalanceIcon />}
            color="#2E86C1"
            loading={loading}
            onClick={() => navigate('/cuentas')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Créditos Activos"
            value={data?.creditos_activos?.length || 0}
            subtitle="Préstamos vigentes"
            icon={<CreditScoreIcon />}
            color="#D4A017"
            loading={loading}
            onClick={() => navigate('/creditos')}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        {/* Last movements */}
        <Grid item xs={12} md={7}>
          <Card sx={{ height: '100%' }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Últimos Movimientos</Typography>
                <Button size="small" onClick={() => navigate('/cuentas')}>Ver todos</Button>
              </Box>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <Box key={i} sx={{ display: 'flex', gap: 2, mb: 1.5 }}>
                    <Skeleton variant="circular" width={40} height={40} />
                    <Box sx={{ flex: 1 }}>
                      <Skeleton variant="text" width="60%" />
                      <Skeleton variant="text" width="40%" />
                    </Box>
                  </Box>
                ))
              ) : data?.ultimos_movimientos?.length > 0 ? (
                <List disablePadding>
                  {data.ultimos_movimientos.map((mov, idx) => (
                    <React.Fragment key={mov.id}>
                      <ListItem disablePadding sx={{ py: 1 }}>
                        <ListItemIcon sx={{ minWidth: 40 }}>
                          <MovimientoIcon tipo={mov.tipo} />
                        </ListItemIcon>
                        <ListItemText
                          primary={mov.descripcion || mov.tipo}
                          secondary={`${mov.cuentas?.numero_cuenta} · ${new Date(mov.created_at).toLocaleDateString('es-PE')}`}
                          primaryTypographyProps={{ variant: 'body2', fontWeight: 500 }}
                          secondaryTypographyProps={{ variant: 'caption' }}
                        />
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color={Number(mov.monto) >= 0 ? 'success.main' : 'error.main'}
                        >
                          {Number(mov.monto) >= 0 ? '+' : ''}{formatCurrency(mov.monto)}
                        </Typography>
                      </ListItem>
                      {idx < data.ultimos_movimientos.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <Typography color="text.secondary" variant="body2">Sin movimientos recientes</Typography>
                  <Button variant="contained" size="small" sx={{ mt: 1 }} onClick={() => navigate('/transferencias')}>
                    Realizar operación
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        {/* Active credits */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Mis Créditos</Typography>
                <Button size="small" onClick={() => navigate('/creditos')}>Ver todos</Button>
              </Box>
              {loading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} variant="rounded" height={70} sx={{ mb: 1 }} />
                ))
              ) : data?.creditos_activos?.length > 0 ? (
                data.creditos_activos.map((cred) => (
                  <Card
                    key={cred.id}
                    variant="outlined"
                    sx={{ mb: 1.5, cursor: 'pointer', '&:hover': { borderColor: 'primary.main' } }}
                    onClick={() => navigate('/creditos')}
                  >
                    <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            Crédito {cred.productos?.nombre}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Saldo: {formatCurrency(cred.saldo_capital)}
                          </Typography>
                        </Box>
                        <StatusChip status={cred.estado} />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 0.5 }}>
                        <Typography variant="caption" color="text.secondary">
                          Cuota: {formatCurrency(cred.cuota_mensual)}/mes
                        </Typography>
                        <Chip
                          label={cred.banda_mora}
                          size="small"
                          color={cred.banda_mora === 'Normal' ? 'success' : 'error'}
                          sx={{ height: 18, fontSize: '0.65rem' }}
                        />
                      </Box>
                    </CardContent>
                  </Card>
                ))
              ) : (
                <Box sx={{ textAlign: 'center', py: 3 }}>
                  <Typography color="text.secondary" variant="body2" sx={{ mb: 1 }}>
                    Sin créditos activos
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    onClick={() => navigate('/creditos/solicitar')}
                  >
                    Solicitar Crédito
                  </Button>
                </Box>
              )}
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Acciones Rápidas</Typography>
              <Grid container spacing={1}>
                {[
                  { label: 'Depositar', icon: '💰', path: '/cuentas', color: '#1E8449' },
                  { label: 'Transferir', icon: '↔️', path: '/transferencias', color: '#2E86C1' },
                  { label: 'Pagar', icon: '📋', path: '/transferencias', color: '#D4A017' },
                  { label: 'Simular', icon: '📊', path: '/creditos/simulador', color: '#7D3C98' },
                ].map((action) => (
                  <Grid item xs={6} key={action.label}>
                    <Button
                      fullWidth
                      variant="outlined"
                      onClick={() => navigate(action.path)}
                      sx={{
                        py: 1.5,
                        borderColor: `${action.color}40`,
                        color: action.color,
                        '&:hover': { borderColor: action.color, bgcolor: `${action.color}08` },
                        flexDirection: 'column',
                        gap: 0.3,
                        fontSize: '0.75rem',
                      }}
                    >
                      <span style={{ fontSize: '1.2rem' }}>{action.icon}</span>
                      {action.label}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default DashboardPage;
