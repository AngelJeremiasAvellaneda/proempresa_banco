import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  LinearProgress, Accordion, AccordionSummary, AccordionDetails,
  CircularProgress,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CreditScoreIcon from '@mui/icons-material/CreditScore';
import { useNavigate } from 'react-router-dom';
import { creditosApi } from '../../api/creditosApi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const CreditosPage = () => {
  const navigate = useNavigate();
  const [creditos, setCreditos] = useState([]);
  const [solicitudes, setSolicitudes] = useState([]);
  const [cronogramas, setCronogramas] = useState({});
  const [loading, setLoading] = useState(true);
  const [loadingCron, setLoadingCron] = useState({});

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const [cRes, sRes] = await Promise.all([
          creditosApi.getMisCreditos(),
          creditosApi.getMisSolicitudes(),
        ]);
        setCreditos(cRes.data.data);
        setSolicitudes(sRes.data.data);
      } catch {
        toast.error('No se pudieron cargar los créditos.');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  const fetchCronograma = async (creditoId) => {
    if (cronogramas[creditoId]) return;
    setLoadingCron((prev) => ({ ...prev, [creditoId]: true }));
    try {
      const res = await creditosApi.getCronograma(creditoId);
      setCronogramas((prev) => ({ ...prev, [creditoId]: res.data.data }));
    } catch {
      toast.error('No se pudo cargar el cronograma.');
    } finally {
      setLoadingCron((prev) => ({ ...prev, [creditoId]: false }));
    }
  };

  if (loading) return (
    <Box>
      <PageHeader title="Mis Créditos" />
      <LinearProgress />
    </Box>
  );

  return (
    <Box>
      <PageHeader
        title="Mis Créditos"
        subtitle="Gestione sus préstamos activos y solicitudes"
        breadcrumbs={[{ label: 'Inicio', path: '/dashboard' }, { label: 'Créditos' }]}
        actions={
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Button variant="outlined" size="small" onClick={() => navigate('/creditos/simulador')}>
              Simulador
            </Button>
            <Button variant="contained" size="small" onClick={() => navigate('/creditos/solicitar')}>
              Solicitar Crédito
            </Button>
          </Box>
        }
      />

      {/* Active credits */}
      {creditos.length === 0 && (
        <Card sx={{ mb: 3 }}>
          <CardContent sx={{ textAlign: 'center', py: 5 }}>
            <CreditScoreIcon sx={{ fontSize: 56, color: 'grey.300', mb: 1 }} />
            <Typography color="text.secondary" gutterBottom>Sin créditos activos</Typography>
            <Button variant="contained" onClick={() => navigate('/creditos/solicitar')}>
              Solicitar Crédito
            </Button>
          </CardContent>
        </Card>
      )}

      {creditos.map((credito) => {
        const avance = credito.monto > 0 ? ((credito.total_pagado / credito.monto) * 100) : 0;
        const crons = cronogramas[credito.id];

        return (
          <Card key={credito.id} sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                <Box>
                  <Typography variant="h6" fontWeight={700}>{credito.productos?.nombre}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    Desembolso: {new Date(credito.fecha_desembolso).toLocaleDateString('es-PE')} ·
                    TEA: {(Number(credito.tea) * 100).toFixed(1)}%
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  <StatusChip status={credito.estado} />
                  <StatusChip status={credito.banda_mora} />
                </Box>
              </Box>

              <Grid container spacing={2} sx={{ mb: 2 }}>
                {[
                  { label: 'Monto Original', value: formatCurrency(credito.monto) },
                  { label: 'Saldo Capital', value: formatCurrency(credito.saldo_capital) },
                  { label: 'Cuota Mensual', value: formatCurrency(credito.cuota_mensual) },
                  { label: 'Plazo', value: `${credito.plazo_meses} meses` },
                ].map((item) => (
                  <Grid item xs={6} sm={3} key={item.label}>
                    <Box sx={{ p: 1.5, bgcolor: 'grey.50', borderRadius: 2 }}>
                      <Typography variant="caption" color="text.secondary" display="block">{item.label}</Typography>
                      <Typography variant="body1" fontWeight={700} color="primary.main">{item.value}</Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>

              <Box sx={{ mb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                  <Typography variant="caption" color="text.secondary">Progreso de pago</Typography>
                  <Typography variant="caption" fontWeight={600}>{avance.toFixed(1)}%</Typography>
                </Box>
                <LinearProgress
                  variant="determinate"
                  value={Math.min(avance, 100)}
                  sx={{ height: 8, borderRadius: 4 }}
                  color={avance >= 80 ? 'success' : 'primary'}
                />
              </Box>

              {/* Cronograma accordion */}
              <Accordion
                onChange={(_, expanded) => { if (expanded) fetchCronograma(credito.id); }}
                sx={{ boxShadow: 'none', border: '1px solid', borderColor: 'divider', borderRadius: '8px !important' }}
              >
                <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                  <Typography variant="body2" fontWeight={600}>Ver Cronograma de Cuotas</Typography>
                </AccordionSummary>
                <AccordionDetails sx={{ p: 0 }}>
                  {loadingCron[credito.id] ? (
                    <Box sx={{ textAlign: 'center', p: 3 }}>
                      <CircularProgress size={24} />
                    </Box>
                  ) : crons && crons[0]?.cuotas ? (
                    <TableContainer sx={{ maxHeight: 320 }}>
                      <Table size="small" stickyHeader>
                        <TableHead>
                          <TableRow>
                            <TableCell>N°</TableCell>
                            <TableCell>Vencimiento</TableCell>
                            <TableCell align="right">Capital</TableCell>
                            <TableCell align="right">Interés</TableCell>
                            <TableCell align="right">Cuota</TableCell>
                            <TableCell align="right">Saldo</TableCell>
                            <TableCell>Estado</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {crons[0].cuotas.map((c) => (
                            <TableRow
                              key={c.id}
                              hover
                              sx={{ bgcolor: c.estado === 'PAGADA' ? '#1E844908' : c.estado === 'VENCIDA' ? '#C0392B08' : 'inherit' }}
                            >
                              <TableCell>{c.numero_cuota}</TableCell>
                              <TableCell sx={{ fontSize: '0.8rem' }}>
                                {new Date(c.fecha_vencimiento).toLocaleDateString('es-PE')}
                              </TableCell>
                              <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{formatCurrency(c.capital)}</TableCell>
                              <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{formatCurrency(c.interes)}</TableCell>
                              <TableCell align="right" sx={{ fontSize: '0.8rem', fontWeight: 700 }}>{formatCurrency(c.cuota_total)}</TableCell>
                              <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{formatCurrency(c.saldo_pendiente)}</TableCell>
                              <TableCell><StatusChip status={c.estado} size="small" /></TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  ) : (
                    <Box sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                      No se encontró el cronograma
                    </Box>
                  )}
                </AccordionDetails>
              </Accordion>
            </CardContent>
          </Card>
        );
      })}

      {/* Solicitudes */}
      {solicitudes.length > 0 && (
        <Card sx={{ mt: 3 }}>
          <CardContent>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Historial de Solicitudes</Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Producto</TableCell>
                    <TableCell align="right">Monto</TableCell>
                    <TableCell>Plazo</TableCell>
                    <TableCell>Estado</TableCell>
                    <TableCell>Ruta</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {solicitudes.map((s) => (
                    <TableRow key={s.id} hover>
                      <TableCell sx={{ fontSize: '0.8rem' }}>
                        {new Date(s.created_at).toLocaleDateString('es-PE')}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem' }}>{s.productos?.nombre}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.8rem' }}>
                        {formatCurrency(s.monto_solicitado)}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem' }}>{s.plazo_meses} meses</TableCell>
                      <TableCell><StatusChip status={s.estado} size="small" /></TableCell>
                      <TableCell>
                        <Chip label={s.ruta_aprobacion || '—'} size="small" variant="outlined" sx={{ fontSize: '0.65rem' }} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </Box>
  );
};

export default CreditosPage;
