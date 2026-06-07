import React, { useEffect, useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, TablePagination, LinearProgress,
  Chip, Button, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Select, InputLabel, FormControl,
} from '@mui/material';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { recuperacionesApi } from '../../api/recuperacionesApi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import KpiCard from '../../components/common/KpiCard';
import { useSelector } from 'react-redux';
import { selectUserRoles } from '../../store/slices/authSlice';

const BANDA_COLORS = {
  Preventiva: 'warning', Temprana: 'warning', Tardia: 'error',
  Judicial: 'error', Castigo: 'error',
};

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const RecuperacionesPage = () => {
  const roles = useSelector(selectUserRoles);
  const canManage = roles.includes('COBRANZA') || roles.includes('ADMINISTRADOR');
  const [kpis, setKpis] = useState(null);
  const [cartera, setCartera] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [banda, setBanda] = useState('');
  const [loading, setLoading] = useState(true);
  const [gestionDialog, setGestionDialog] = useState({ open: false, creditoId: null });
  const [gestion, setGestion] = useState({ tipoGestion: 'LLAMADA', resultado: '', observaciones: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [kRes, cRes] = await Promise.all([
        recuperacionesApi.getKpisMora(),
        recuperacionesApi.getCarteraMora({ banda: banda || undefined, page: page + 1, limit: 20 }),
      ]);
      setKpis(kRes.data.data);
      setCartera(cRes.data.data);
      setTotal(cRes.data.pagination.total);
    } catch {
      toast.error('No se pudo cargar la información de recuperaciones.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [banda, page]);

  const handleRegistrarGestion = async () => {
    try {
      await recuperacionesApi.registrarGestion(gestionDialog.creditoId, gestion);
      toast.success('Gestión registrada exitosamente.');
      setGestionDialog({ open: false, creditoId: null });
      setGestion({ tipoGestion: 'LLAMADA', resultado: '', observaciones: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al registrar gestión.');
    }
  };

  return (
    <Box>
      <PageHeader
        title="Recuperaciones y Cobranza"
        subtitle="Gestión de cartera en mora por bandas"
        breadcrumbs={[{ label: 'Core Bancario' }, { label: 'Recuperaciones' }]}
      />

      {/* KPIs */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cartera Total"
            value={formatCurrency(kpis?.cartera_total)}
            icon={<WarningAmberIcon />}
            color="#1B4F72"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Cartera en Mora"
            value={formatCurrency(kpis?.mora_total)}
            subtitle={`${kpis?.creditos_total || 0} créditos en mora`}
            icon={<WarningAmberIcon />}
            color="#C0392B"
            loading={loading}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Tasa de Mora"
            value={`${kpis?.tasa_mora || 0}%`}
            subtitle="Del total de cartera"
            icon={<WarningAmberIcon />}
            color={kpis?.tasa_mora > 13 ? '#C0392B' : '#D4A017'}
            loading={loading}
          />
        </Grid>
        {kpis?.bandas?.slice(0, 1).map((b) => (
          <Grid item xs={12} sm={6} md={3} key={b.banda}>
            <KpiCard
              title={`Preventiva (1-30 días)`}
              value={b.cantidad}
              subtitle={formatCurrency(b.monto)}
              icon={<WarningAmberIcon />}
              color="#FF9800"
              loading={loading}
            />
          </Grid>
        ))}
      </Grid>

      {/* Banda distribution */}
      {kpis?.bandas && (
        <Grid container spacing={2} sx={{ mb: 3 }}>
          {kpis.bandas.map((b) => (
            <Grid item key={b.banda}>
              <Chip
                label={`${b.banda}: ${b.cantidad} (${b.porcentaje}%)`}
                color={BANDA_COLORS[b.banda] || 'default'}
                variant={banda === b.banda ? 'filled' : 'outlined'}
                onClick={() => setBanda(banda === b.banda ? '' : b.banda)}
                sx={{ fontWeight: 600, cursor: 'pointer' }}
              />
            </Grid>
          ))}
          {banda && (
            <Grid item>
              <Chip label="Limpiar filtro" onClick={() => setBanda('')} variant="outlined" />
            </Grid>
          )}
        </Grid>
      )}

      {/* Cartera table */}
      <Card>
        <CardContent>
          <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
            Cartera en Mora {banda && `— Banda ${banda}`}
          </Typography>
          {loading && <LinearProgress sx={{ mb: 1 }} />}
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Cliente</TableCell>
                  <TableCell>DNI</TableCell>
                  <TableCell>Teléfono</TableCell>
                  <TableCell align="right">Saldo Capital</TableCell>
                  <TableCell align="right">Días Mora</TableCell>
                  <TableCell>Banda</TableCell>
                  <TableCell>Estado</TableCell>
                  {canManage && <TableCell align="center">Gestión</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {cartera.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No hay créditos en mora {banda && `con banda ${banda}`}
                    </TableCell>
                  </TableRow>
                ) : cartera.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell sx={{ fontWeight: 500, fontSize: '0.8rem' }}>
                      {c.clientes?.nombres} {c.clientes?.apellidos}
                    </TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{c.clientes?.dni}</TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{c.clientes?.telefono || '—'}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, color: 'error.main', fontSize: '0.85rem' }}>
                      {formatCurrency(c.saldo_capital)}
                    </TableCell>
                    <TableCell align="right">
                      <Chip
                        label={`${c.dias_mora}d`}
                        size="small"
                        color={c.dias_mora > 120 ? 'error' : c.dias_mora > 60 ? 'warning' : 'default'}
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip label={c.banda_mora} size="small" color={BANDA_COLORS[c.banda_mora] || 'default'} sx={{ fontWeight: 600 }} />
                    </TableCell>
                    <TableCell>
                      <Chip label={c.estado} size="small" color={c.estado === 'ACTIVO' ? 'default' : 'error'} />
                    </TableCell>
                    {canManage && (
                      <TableCell align="center">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => setGestionDialog({ open: true, creditoId: c.id })}
                          sx={{ fontSize: '0.7rem' }}
                        >
                          Registrar
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div" count={total} page={page} rowsPerPage={20}
            rowsPerPageOptions={[20]} onPageChange={(_, p) => setPage(p)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </CardContent>
      </Card>

      {/* Gestión Dialog */}
      <Dialog open={gestionDialog.open} onClose={() => setGestionDialog({ open: false })} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>📋 Registrar Gestión de Cobranza</DialogTitle>
        <DialogContent>
          <Box sx={{ mt: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControl fullWidth size="small">
              <InputLabel>Tipo de Gestión</InputLabel>
              <Select
                value={gestion.tipoGestion}
                label="Tipo de Gestión"
                onChange={(e) => setGestion((p) => ({ ...p, tipoGestion: e.target.value }))}
              >
                {['LLAMADA', 'CORREO', 'VISITA', 'COMPROMISO_PAGO'].map((t) => (
                  <MenuItem key={t} value={t}>{t.replace('_', ' ')}</MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              fullWidth size="small" label="Resultado"
              value={gestion.resultado}
              onChange={(e) => setGestion((p) => ({ ...p, resultado: e.target.value }))}
            />
            <TextField
              fullWidth multiline rows={3} size="small" label="Observaciones"
              value={gestion.observaciones}
              onChange={(e) => setGestion((p) => ({ ...p, observaciones: e.target.value }))}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setGestionDialog({ open: false })}>Cancelar</Button>
          <Button variant="contained" onClick={handleRegistrarGestion}>Registrar</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default RecuperacionesPage;
