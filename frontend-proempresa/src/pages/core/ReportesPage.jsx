import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Tab, Tabs, TextField,
  Button, LinearProgress, Alert, Divider,
} from '@mui/material';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from 'chart.js';
import { reportesApi } from '../../api/reportesApi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import CreditScoreIcon from '@mui/icons-material/CreditScore';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
);

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const formatCurrencyShort = (val) => {
  const n = Number(val || 0);
  if (n >= 1_000_000) return `S/ ${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `S/ ${(n / 1_000).toFixed(0)}K`;
  return formatCurrency(n);
};

const BANDA_COLORS = {
  Normal: '#4CAF50',
  Preventiva: '#FF9800',
  Temprana: '#FF5722',
  Tardia: '#F44336',
  Judicial: '#9C27B0',
  Castigo: '#212121',
};

const TabPanel = ({ children, value, index }) =>
  value === index ? <Box sx={{ pt: 2 }}>{children}</Box> : null;

// ─── Tab 0: Dashboard KPIs ────────────────────────────────────────────────────
const DashboardTab = ({ data, loading }) => {
  const kpis = data?.kpis;
  const solicitudes = data?.solicitudes || [];

  const solicitudesChart =
    solicitudes.length > 0
      ? {
          labels: solicitudes.map((s) => s.estado),
          datasets: [
            {
              data: solicitudes.map((s) => s._count?.id || s.cantidad || 0),
              backgroundColor: [
                '#1B4F72', '#1E8449', '#D4A017', '#C0392B',
                '#7D3C98', '#2E86C1', '#117A65',
              ],
            },
          ],
        }
      : null;

  return (
    <Box>
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Clientes Activos"
            value={kpis?.clientesActivos || 0}
            subtitle={`de ${kpis?.totalClientes || 0} total`}
            icon={<TrendingUpIcon />}
            color="#1B4F72"
            loading={loading && !data}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Créditos Vigentes"
            value={kpis?.totalCreditos || 0}
            subtitle="Cartera activa"
            icon={<CreditScoreIcon />}
            color="#1E8449"
            loading={loading && !data}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Desembolsos del Mes"
            value={formatCurrencyShort(kpis?.desembolsosMes?._sum?.monto || 0)}
            subtitle={`${kpis?.desembolsosMes?._count?.id || 0} créditos`}
            icon={<AccountBalanceWalletIcon />}
            color="#D4A017"
            loading={loading && !data}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Solicitudes Pendientes"
            value={
              solicitudes.find((s) => s.estado === 'PENDIENTE')?._count?.id || 0
            }
            subtitle="Requieren atención"
            icon={<WarningAmberIcon />}
            color="#D35400"
            loading={loading && !data}
          />
        </Grid>
      </Grid>

      {solicitudesChart && (
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Solicitudes por Estado
            </Typography>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} md={5}>
                <Doughnut
                  data={solicitudesChart}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { boxWidth: 14, font: { size: 12 } },
                      },
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} md={7}>
                {solicitudes.map((s) => (
                  <Box
                    key={s.estado}
                    sx={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      py: 0.75,
                      borderBottom: '1px solid',
                      borderColor: 'divider',
                    }}
                  >
                    <Typography variant="body2">{s.estado}</Typography>
                    <Typography variant="body2" fontWeight={700}>
                      {s._count?.id || s.cantidad || 0}
                    </Typography>
                  </Box>
                ))}
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      )}

      {!solicitudesChart && !loading && (
        <Alert severity="info">No hay datos de solicitudes disponibles.</Alert>
      )}
    </Box>
  );
};

// ─── Tab 1: Mora ──────────────────────────────────────────────────────────────
const MoraTab = ({ data, loading }) => {
  if (!data && !loading) return <Alert severity="info">No hay datos de mora disponibles.</Alert>;
  if (!data) return null;

  const bandaChart =
    data.bandas?.length > 0
      ? {
          labels: data.bandas.map((b) => b.banda),
          datasets: [
            {
              label: 'Saldo en Mora (S/)',
              data: data.bandas.map((b) => Number(b.monto || 0)),
              backgroundColor: data.bandas.map((b) => BANDA_COLORS[b.banda] || '#999'),
              borderRadius: 6,
              yAxisID: 'y',
            },
            {
              label: 'Cantidad de Créditos',
              data: data.bandas.map((b) => b.cantidad || 0),
              type: 'line',
              borderColor: '#1B4F72',
              backgroundColor: '#1B4F7230',
              yAxisID: 'y1',
              tension: 0.3,
            },
          ],
        }
      : null;

  return (
    <Box>
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cartera Total"
            value={formatCurrencyShort(data.cartera_total)}
            subtitle="Saldo capital activo"
            icon={<TrendingUpIcon />}
            color="#117A65"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cartera en Mora"
            value={formatCurrencyShort(data.mora_total)}
            subtitle={`${data.creditos_mora || 0} créditos morosos`}
            icon={<WarningAmberIcon />}
            color="#C0392B"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Tasa de Mora"
            value={`${data.tasa_mora || 0}%`}
            subtitle="Meta: < 10%"
            icon={<WarningAmberIcon />}
            color={Number(data.tasa_mora) > 10 ? '#C0392B' : '#1E8449'}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Total Créditos"
            value={data.creditos_total || 0}
            subtitle="En cartera"
            icon={<CreditScoreIcon />}
            color="#1B4F72"
          />
        </Grid>
      </Grid>

      {bandaChart ? (
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Mora por Banda
            </Typography>
            <Bar
              data={bandaChart}
              options={{
                responsive: true,
                interaction: { mode: 'index', intersect: false },
                plugins: {
                  legend: { position: 'top' },
                  tooltip: {
                    callbacks: {
                      label: (ctx) =>
                        ctx.datasetIndex === 0
                          ? `S/ ${Number(ctx.raw).toLocaleString('es-PE')}`
                          : `${ctx.raw} créditos`,
                    },
                  },
                },
                scales: {
                  y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    ticks: { callback: (v) => formatCurrencyShort(v) },
                  },
                  y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    grid: { drawOnChartArea: false },
                    ticks: { callback: (v) => `${v} cred.` },
                  },
                },
              }}
              height={90}
            />
          </CardContent>
        </Card>
      ) : (
        <Alert severity="info">No hay datos por banda disponibles.</Alert>
      )}
    </Box>
  );
};

// ─── Tab 2: Desembolsos ───────────────────────────────────────────────────────
const DesembolsosTab = ({
  data, loading, desde, hasta, setDesde, setHasta, onFetch,
}) => {
  const serie = data?.serie || [];

  const lineChart =
    serie.length > 0
      ? {
          labels: serie.map((s) => s.fecha || s.mes),
          datasets: [
            {
              label: 'Monto Desembolsado (S/)',
              data: serie.map((s) => Number(s.monto || 0)),
              borderColor: '#1B4F72',
              backgroundColor: '#1B4F7220',
              fill: true,
              tension: 0.4,
            },
          ],
        }
      : null;

  return (
    <Box>
      {/* Filtro por rango de fechas */}
      <Card sx={{ mb: 2 }}>
        <CardContent>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
            Rango de Fechas
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-end', flexWrap: 'wrap' }}>
            <TextField
              label="Desde"
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Hasta"
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
            <Button variant="contained" onClick={onFetch} size="small">
              Actualizar
            </Button>
          </Box>
        </CardContent>
      </Card>

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Total Desembolsado"
            value={formatCurrencyShort(data?.totales?.monto || 0)}
            subtitle={`${data?.totales?.cantidad || 0} créditos`}
            icon={<AccountBalanceWalletIcon />}
            color="#1B4F72"
            loading={loading && !data}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Monto Promedio"
            value={formatCurrencyShort(data?.totales?.promedio || 0)}
            subtitle="Por desembolso"
            icon={<TrendingUpIcon />}
            color="#1E8449"
            loading={loading && !data}
          />
        </Grid>
      </Grid>

      {lineChart ? (
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Evolución de Desembolsos
            </Typography>
            <Line
              data={lineChart}
              options={{
                responsive: true,
                plugins: {
                  legend: { display: false },
                  tooltip: {
                    callbacks: {
                      label: (ctx) =>
                        `S/ ${Number(ctx.raw).toLocaleString('es-PE')}`,
                    },
                  },
                },
                scales: {
                  y: {
                    ticks: { callback: (v) => formatCurrencyShort(v) },
                  },
                },
              }}
              height={80}
            />
          </CardContent>
        </Card>
      ) : (
        !loading && (
          <Alert severity="info">
            No hay datos de desembolsos para el rango seleccionado.
          </Alert>
        )
      )}
    </Box>
  );
};

// ─── Tab 3: Cartera ───────────────────────────────────────────────────────────
const CarteraTab = ({ data, loading }) => {
  const porProducto = data?.por_producto || [];
  const porSegmento = data?.por_segmento || [];

  const productoChart =
    porProducto.length > 0
      ? {
          labels: porProducto.map((p) => p.producto || p.nombre),
          datasets: [
            {
              label: 'Saldo Capital (S/)',
              data: porProducto.map((p) => Number(p.saldo || p.monto || 0)),
              backgroundColor: [
                '#1B4F72', '#2E86C1', '#117A65',
                '#D4A017', '#C0392B', '#7D3C98',
              ],
              borderRadius: 6,
            },
          ],
        }
      : null;

  const segmentoChart =
    porSegmento.length > 0
      ? {
          labels: porSegmento.map((s) => s.segmento),
          datasets: [
            {
              data: porSegmento.map((s) => Number(s.saldo || s.monto || 0)),
              backgroundColor: ['#1B4F72', '#1E8449', '#D4A017'],
            },
          ],
        }
      : null;

  return (
    <Box>
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cartera Total"
            value={formatCurrencyShort(data?.totales?.saldo_capital || 0)}
            subtitle={`${data?.totales?.cantidad || 0} créditos activos`}
            icon={<TrendingUpIcon />}
            color="#117A65"
            loading={loading && !data}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Monto Promedio"
            value={formatCurrencyShort(data?.totales?.promedio || 0)}
            subtitle="Saldo por crédito"
            icon={<CreditScoreIcon />}
            color="#1B4F72"
            loading={loading && !data}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2.5}>
        {productoChart && (
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  Cartera por Producto
                </Typography>
                <Bar
                  data={productoChart}
                  options={{
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: {
                      y: { ticks: { callback: (v) => formatCurrencyShort(v) } },
                    },
                  }}
                  height={100}
                />
              </CardContent>
            </Card>
          </Grid>
        )}
        {segmentoChart && (
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  Cartera por Segmento
                </Typography>
                <Doughnut
                  data={segmentoChart}
                  options={{
                    responsive: true,
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { boxWidth: 14, font: { size: 12 } },
                      },
                      tooltip: {
                        callbacks: {
                          label: (ctx) =>
                            `${ctx.label}: S/ ${Number(ctx.raw).toLocaleString('es-PE')}`,
                        },
                      },
                    },
                  }}
                />
              </CardContent>
            </Card>
          </Grid>
        )}
        {!productoChart && !segmentoChart && !loading && (
          <Grid item xs={12}>
            <Alert severity="info">No hay datos de cartera disponibles.</Alert>
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

// ─── Página Principal ─────────────────────────────────────────────────────────
const ReportesPage = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [loading, setLoading] = useState(false);

  const [dashboardData, setDashboardData] = useState(null);
  const [moraData, setMoraData] = useState(null);
  const [desembolsosData, setDesembolsosData] = useState(null);
  const [carteraData, setCarteraData] = useState(null);

  // Rango de fechas para desembolsos (por defecto: mes actual)
  const today = new Date();
  const firstOfMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    .toISOString()
    .slice(0, 10);
  const [desde, setDesde] = useState(firstOfMonth);
  const [hasta, setHasta] = useState(today.toISOString().slice(0, 10));

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportesApi.getDashboard();
      setDashboardData(res.data.data);
    } catch {
      toast.error('Error al cargar el dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMora = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportesApi.getMora();
      setMoraData(res.data.data);
    } catch {
      toast.error('Error al cargar reporte de mora.');
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchDesembolsos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportesApi.getDesembolsos({ desde, hasta });
      setDesembolsosData(res.data.data);
    } catch {
      toast.error('Error al cargar reporte de desembolsos.');
    } finally {
      setLoading(false);
    }
  }, [desde, hasta]);

  const fetchCartera = useCallback(async () => {
    setLoading(true);
    try {
      const res = await reportesApi.getCartera();
      setCarteraData(res.data.data);
    } catch {
      toast.error('Error al cargar reporte de cartera.');
    } finally {
      setLoading(false);
    }
  }, []);

  // Carga diferida: solo carga los datos cuando se visita la pestaña por primera vez
  useEffect(() => {
    if (activeTab === 0 && !dashboardData) fetchDashboard();
    if (activeTab === 1 && !moraData) fetchMora();
    if (activeTab === 2 && !desembolsosData) fetchDesembolsos();
    if (activeTab === 3 && !carteraData) fetchCartera();
  }, [activeTab]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <Box>
      <PageHeader
        title="Reportes Ejecutivos"
        subtitle="Indicadores de gestión y análisis de cartera"
        breadcrumbs={[{ label: 'Core Bancario' }, { label: 'Reportes' }]}
      />

      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={(_, v) => setActiveTab(v)}
            variant="scrollable"
            scrollButtons="auto"
          >
            <Tab label="Dashboard KPIs" />
            <Tab label="Mora" />
            <Tab label="Desembolsos" />
            <Tab label="Cartera" />
          </Tabs>
        </Box>

        <CardContent>
          {loading && <LinearProgress sx={{ mb: 2 }} />}

          <TabPanel value={activeTab} index={0}>
            <DashboardTab data={dashboardData} loading={loading} />
          </TabPanel>

          <TabPanel value={activeTab} index={1}>
            <MoraTab data={moraData} loading={loading} />
          </TabPanel>

          <TabPanel value={activeTab} index={2}>
            <DesembolsosTab
              data={desembolsosData}
              loading={loading}
              desde={desde}
              hasta={hasta}
              setDesde={setDesde}
              setHasta={setHasta}
              onFetch={fetchDesembolsos}
            />
          </TabPanel>

          <TabPanel value={activeTab} index={3}>
            <CarteraTab data={carteraData} loading={loading} />
          </TabPanel>
        </CardContent>
      </Card>
    </Box>
  );
};

export default ReportesPage;
