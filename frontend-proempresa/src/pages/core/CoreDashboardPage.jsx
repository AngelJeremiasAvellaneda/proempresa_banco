import React, { useEffect, useState } from 'react';
import { Box, Grid, Typography, Card, CardContent, CircularProgress, LinearProgress } from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import PeopleIcon from '@mui/icons-material/People';
import CreditScoreIcon from '@mui/icons-material/CreditScore';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  Title, Tooltip, Legend, ArcElement,
} from 'chart.js';
import { reportesApi } from '../../api/reportesApi';
import { recuperacionesApi } from '../../api/recuperacionesApi';
import KpiCard from '../../components/common/KpiCard';
import PageHeader from '../../components/common/PageHeader';
import { toast } from 'react-toastify';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend, ArcElement);

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { maximumFractionDigits: 0 })}`;

const BANDA_COLORS = {
  Preventiva: '#FF9800', Temprana: '#FF5722', Tardia: '#F44336',
  Judicial: '#9C27B0', Castigo: '#212121',
};

const CoreDashboardPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [mora, setMora] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      try {
        const [dRes, mRes] = await Promise.all([
          reportesApi.getDashboard(),
          recuperacionesApi.getKpisMora(),
        ]);
        setDashboard(dRes.data.data);
        setMora(mRes.data.data);
      } catch {
        toast.error('No se pudo cargar el dashboard ejecutivo.');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const kpis = dashboard?.kpis;
  const moraData = mora;

  const bandaChartData = moraData?.bandas ? {
    labels: moraData.bandas.map((b) => b.banda),
    datasets: [{
      label: 'Saldo en Mora (S/)',
      data: moraData.bandas.map((b) => b.monto),
      backgroundColor: moraData.bandas.map((b) => BANDA_COLORS[b.banda] || '#1B4F72'),
      borderRadius: 6,
    }],
  } : null;

  const solicitudesData = dashboard?.solicitudes ? {
    labels: dashboard.solicitudes.map((s) => s.estado),
    datasets: [{
      data: dashboard.solicitudes.map((s) => s._count.id),
      backgroundColor: ['#1B4F72', '#1E8449', '#D4A017', '#C0392B', '#7D3C98', '#2E86C1'],
    }],
  } : null;

  if (loading) {
    return (
      <Box>
        <PageHeader title="Dashboard Ejecutivo" />
        <LinearProgress />
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Dashboard Ejecutivo"
        subtitle={`Indicadores clave del sistema — ${new Date().toLocaleDateString('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}`}
      />

      {/* KPIs Row 1 */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Clientes Activos"
            value={kpis?.clientesActivos || 0}
            subtitle={`de ${kpis?.totalClientes || 0} total`}
            icon={<PeopleIcon />}
            color="#1B4F72"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cuentas Activas"
            value={kpis?.totalCuentas || 0}
            subtitle="Cuentas de ahorro activas"
            icon={<AccountBalanceIcon />}
            color="#2E86C1"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Créditos Vigentes"
            value={kpis?.totalCreditos || 0}
            subtitle="Cartera activa"
            icon={<CreditScoreIcon />}
            color="#1E8449"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Desembolsos del Mes"
            value={formatCurrency(kpis?.desembolsosMes?._sum?.monto || 0)}
            subtitle={`${kpis?.desembolsosMes?._count?.id || 0} créditos`}
            icon={<AccountBalanceWalletIcon />}
            color="#D4A017"
          />
        </Grid>
      </Grid>

      {/* KPIs Row 2 - Mora */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cartera Total"
            value={formatCurrency(moraData?.cartera_total || 0)}
            subtitle="Saldo capital total activo"
            icon={<TrendingUpIcon />}
            color="#117A65"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cartera en Mora"
            value={formatCurrency(moraData?.mora_total || 0)}
            subtitle={`${moraData?.creditos_total || 0} créditos totales`}
            icon={<WarningAmberIcon />}
            color="#C0392B"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Tasa de Mora"
            value={`${moraData?.tasa_mora || 0}%`}
            subtitle="Meta: < 10%"
            icon={<WarningAmberIcon />}
            color={moraData?.tasa_mora > 10 ? '#C0392B' : '#1E8449'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Solicitudes Pendientes"
            value={dashboard?.solicitudes?.find((s) => s.estado === 'PENDIENTE')?._count?.id || 0}
            subtitle="Requieren atención"
            icon={<CreditScoreIcon />}
            color="#D35400"
          />
        </Grid>
      </Grid>

      {/* Charts */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Distribución de Mora por Banda</Typography>
              {bandaChartData ? (
                <Bar
                  data={bandaChartData}
                  options={{
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: {
                        ticks: {
                          callback: (v) => `S/ ${(v / 1000).toFixed(0)}K`,
                        },
                      },
                    },
                  }}
                  height={80}
                />
              ) : (
                <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>Sin datos de mora</Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Solicitudes por Estado</Typography>
              {solicitudesData ? (
                <Doughnut
                  data={solicitudesData}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } },
                    },
                  }}
                />
              ) : (
                <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>Sin datos</Box>
              )}
            </CardContent>
          </Card>

          {/* Mora bands summary */}
          <Card sx={{ mt: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1.5 }}>Bandas de Mora</Typography>
              {moraData?.bandas?.map((b) => (
                <Box key={b.banda} sx={{ mb: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.3 }}>
                    <Typography variant="caption" fontWeight={600}>{b.banda}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {b.cantidad} créditos · {b.porcentaje}%
                    </Typography>
                  </Box>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(b.porcentaje, 100)}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      bgcolor: `${BANDA_COLORS[b.banda]}20`,
                      '& .MuiLinearProgress-bar': { bgcolor: BANDA_COLORS[b.banda] },
                    }}
                  />
                </Box>
              ))}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default CoreDashboardPage;
