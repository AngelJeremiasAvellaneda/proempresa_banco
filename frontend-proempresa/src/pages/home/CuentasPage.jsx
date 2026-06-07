import React, { useEffect, useState } from 'react';
import {
  Grid, Card, CardContent, Box, Typography, Button, Chip,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Paper, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, InputAdornment, TablePagination, CircularProgress,
} from '@mui/material';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import DownloadIcon from '@mui/icons-material/Download';
import AddIcon from '@mui/icons-material/Add';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import { useNavigate } from 'react-router-dom';
import { cuentasApi } from '../../api/cuentasApi';
import { toast } from 'react-toastify';
import { useForm, Controller } from 'react-hook-form';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const OperacionDialog = ({ open, onClose, cuenta, tipo, onSuccess }) => {
  const { control, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: { monto: '', descripcion: '' } });
  const [loading, setLoading] = useState(false);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      if (tipo === 'depositar') {
        await cuentasApi.depositar(cuenta.id, { monto: parseFloat(data.monto), descripcion: data.descripcion });
        toast.success('Depósito realizado exitosamente.');
      } else {
        await cuentasApi.retirar(cuenta.id, { monto: parseFloat(data.monto), descripcion: data.descripcion });
        toast.success('Retiro realizado exitosamente.');
      }
      reset();
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al procesar la operación.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle fontWeight={700}>
        {tipo === 'depositar' ? '💰 Realizar Depósito' : '💸 Realizar Retiro'}
      </DialogTitle>
      <DialogContent>
        {cuenta && (
          <Box sx={{ mb: 2, p: 1.5, bgcolor: 'grey.50', borderRadius: 2 }}>
            <Typography variant="caption" color="text.secondary">Cuenta</Typography>
            <Typography variant="body2" fontWeight={600}>{cuenta.numero_cuenta}</Typography>
            <Typography variant="caption" color={tipo === 'retirar' ? 'error.main' : 'text.secondary'}>
              Saldo disponible: {formatCurrency(cuenta.saldo_disponible)}
            </Typography>
          </Box>
        )}
        <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
          <Controller
            name="monto"
            control={control}
            rules={{
              required: 'El monto es requerido',
              min: { value: 0.01, message: 'Monto debe ser mayor a 0' },
              max: tipo === 'retirar' ? { value: Number(cuenta?.saldo_disponible || 0), message: 'Saldo insuficiente' } : undefined,
            }}
            render={({ field }) => (
              <TextField
                {...field}
                fullWidth
                label="Monto"
                type="number"
                inputProps={{ min: 0.01, step: 0.01 }}
                error={!!errors.monto}
                helperText={errors.monto?.message}
                InputProps={{
                  startAdornment: <InputAdornment position="start">S/</InputAdornment>,
                }}
                sx={{ mb: 2 }}
              />
            )}
          />
          <Controller
            name="descripcion"
            control={control}
            render={({ field }) => (
              <TextField {...field} fullWidth label="Descripción (opcional)" multiline rows={2} />
            )}
          />
        </Box>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose}>Cancelar</Button>
        <Button
          variant="contained"
          onClick={handleSubmit(onSubmit)}
          disabled={loading}
          color={tipo === 'retirar' ? 'error' : 'primary'}
        >
          {loading ? <CircularProgress size={18} color="inherit" /> : tipo === 'depositar' ? 'Depositar' : 'Retirar'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const CuentasPage = () => {
  const navigate = useNavigate();
  const [cuentas, setCuentas] = useState([]);
  const [selectedCuenta, setSelectedCuenta] = useState(null);
  const [movimientos, setMovimientos] = useState([]);
  const [movTotal, setMovTotal] = useState(0);
  const [movPage, setMovPage] = useState(0);
  const [movLimit] = useState(10);
  const [loading, setLoading] = useState(true);
  const [loadingMov, setLoadingMov] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogTipo, setDialogTipo] = useState('depositar');

  const fetchCuentas = async () => {
    try {
      const res = await cuentasApi.getMisCuentas();
      setCuentas(res.data.data);
      if (res.data.data.length > 0 && !selectedCuenta) {
        setSelectedCuenta(res.data.data[0]);
      }
    } catch (err) {
      toast.error('No se pudieron cargar las cuentas.');
    } finally {
      setLoading(false);
    }
  };

  const fetchMovimientos = async (cuentaId, page) => {
    if (!cuentaId) return;
    setLoadingMov(true);
    try {
      const res = await cuentasApi.getMovimientos(cuentaId, { page: page + 1, limit: movLimit });
      setMovimientos(res.data.data);
      setMovTotal(res.data.pagination.total);
    } catch (err) {
      toast.error('No se pudieron cargar los movimientos.');
    } finally {
      setLoadingMov(false);
    }
  };

  useEffect(() => { fetchCuentas(); }, []);
  useEffect(() => {
    if (selectedCuenta) fetchMovimientos(selectedCuenta.id, movPage);
  }, [selectedCuenta, movPage]);

  const handleDescargarPDF = async () => {
    if (!selectedCuenta) return;
    const desde = new Date(); desde.setMonth(desde.getMonth() - 1);
    try {
      const res = await cuentasApi.getEstadoCuenta(
        selectedCuenta.id,
        desde.toISOString().split('T')[0],
        new Date().toISOString().split('T')[0]
      );
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `estado-cuenta-${selectedCuenta.numero_cuenta}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('No se pudo generar el PDF.');
    }
  };

  return (
    <Box>
      <PageHeader
        title="Mis Cuentas"
        subtitle="Gestione sus cuentas de ahorro y movimientos"
        breadcrumbs={[{ label: 'Inicio', path: '/dashboard' }, { label: 'Cuentas' }]}
        actions={
          <Button
            variant="outlined"
            size="small"
            startIcon={<DownloadIcon />}
            onClick={handleDescargarPDF}
            disabled={!selectedCuenta}
          >
            Estado de Cuenta
          </Button>
        }
      />

      {/* Account cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {loading ? (
          [1, 2].map((i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Card sx={{ height: 150 }}>
                <CardContent>
                  <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}>
                    {[100, 60, 40, 80].map((w, j) => <Box key={j} sx={{ height: 14, bgcolor: 'grey.200', borderRadius: 1, width: `${w}%` }} />)}
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))
        ) : cuentas.length === 0 ? (
          <Grid item xs={12}>
            <Card sx={{ textAlign: 'center', py: 5 }}>
              <AccountBalanceIcon sx={{ fontSize: 48, color: 'grey.300', mb: 1 }} />
              <Typography color="text.secondary">Sin cuentas activas</Typography>
            </Card>
          </Grid>
        ) : (
          cuentas.map((cuenta) => (
            <Grid item xs={12} sm={6} md={4} key={cuenta.id}>
              <Card
                onClick={() => setSelectedCuenta(cuenta)}
                sx={{
                  cursor: 'pointer',
                  border: selectedCuenta?.id === cuenta.id ? '2px solid' : '2px solid transparent',
                  borderColor: selectedCuenta?.id === cuenta.id ? 'primary.main' : 'transparent',
                  background: selectedCuenta?.id === cuenta.id
                    ? 'linear-gradient(135deg, #1B4F72 0%, #2E86C1 100%)'
                    : 'white',
                  transition: 'all 0.2s',
                }}
              >
                <CardContent>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <AccountBalanceIcon sx={{ color: selectedCuenta?.id === cuenta.id ? 'white' : 'primary.main' }} />
                    <StatusChip status={cuenta.estado} size="small" />
                  </Box>
                  <Typography variant="caption" sx={{ color: selectedCuenta?.id === cuenta.id ? 'rgba(255,255,255,0.7)' : 'text.secondary' }}>
                    {cuenta.tipo} · {cuenta.moneda}
                  </Typography>
                  <Typography variant="h5" fontWeight={700} sx={{ color: selectedCuenta?.id === cuenta.id ? 'white' : 'primary.main', my: 0.5 }}>
                    {formatCurrency(cuenta.saldo)}
                  </Typography>
                  <Typography variant="caption" sx={{ color: selectedCuenta?.id === cuenta.id ? 'rgba(255,255,255,0.6)' : 'text.secondary', fontFamily: 'monospace' }}>
                    N° {cuenta.numero_cuenta}
                  </Typography>
                  <Box sx={{ mt: 1.5, display: 'flex', gap: 1 }}>
                    <Button
                      size="small"
                      variant={selectedCuenta?.id === cuenta.id ? 'outlined' : 'contained'}
                      startIcon={<ArrowDownwardIcon />}
                      onClick={(e) => { e.stopPropagation(); setSelectedCuenta(cuenta); setDialogTipo('depositar'); setDialogOpen(true); }}
                      sx={{
                        fontSize: '0.7rem',
                        color: selectedCuenta?.id === cuenta.id ? 'white' : undefined,
                        borderColor: selectedCuenta?.id === cuenta.id ? 'rgba(255,255,255,0.5)' : undefined,
                      }}
                    >
                      Depositar
                    </Button>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<ArrowUpwardIcon />}
                      onClick={(e) => { e.stopPropagation(); setSelectedCuenta(cuenta); setDialogTipo('retirar'); setDialogOpen(true); }}
                      sx={{
                        fontSize: '0.7rem',
                        color: selectedCuenta?.id === cuenta.id ? 'white' : undefined,
                        borderColor: selectedCuenta?.id === cuenta.id ? 'rgba(255,255,255,0.5)' : undefined,
                      }}
                    >
                      Retirar
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))
        )}
      </Grid>

      {/* Movements table */}
      {selectedCuenta && (
        <Card>
          <CardContent>
            <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
              Movimientos — Cuenta {selectedCuenta.numero_cuenta}
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Fecha</TableCell>
                    <TableCell>Tipo</TableCell>
                    <TableCell>Descripción</TableCell>
                    <TableCell align="right">Monto</TableCell>
                    <TableCell align="right">Saldo</TableCell>
                    <TableCell>Canal</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {loadingMov ? (
                    Array.from({ length: 5 }).map((_, i) => (
                      <TableRow key={i}>
                        {[1,2,3,4,5,6].map((j) => (
                          <TableCell key={j}><Box sx={{ height: 14, bgcolor: 'grey.100', borderRadius: 1 }} /></TableCell>
                        ))}
                      </TableRow>
                    ))
                  ) : movimientos.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'text.secondary' }}>
                        Sin movimientos registrados
                      </TableCell>
                    </TableRow>
                  ) : movimientos.map((m) => (
                    <TableRow key={m.id} hover>
                      <TableCell sx={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                        {new Date(m.created_at).toLocaleDateString('es-PE')}
                      </TableCell>
                      <TableCell>
                        <Chip label={m.tipo} size="small" variant="outlined" sx={{ fontSize: '0.65rem' }} />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem', maxWidth: 200 }}>{m.descripcion || '—'}</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700, color: Number(m.monto) >= 0 ? 'success.main' : 'error.main', whiteSpace: 'nowrap' }}>
                        {Number(m.monto) >= 0 ? '+' : ''}{formatCurrency(m.monto)}
                      </TableCell>
                      <TableCell align="right" sx={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                        {formatCurrency(m.saldo_posterior)}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.75rem', color: 'text.secondary' }}>{m.canal}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
            <TablePagination
              component="div"
              count={movTotal}
              page={movPage}
              rowsPerPage={movLimit}
              rowsPerPageOptions={[10]}
              onPageChange={(_, p) => setMovPage(p)}
              labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
            />
          </CardContent>
        </Card>
      )}

      <OperacionDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        cuenta={selectedCuenta}
        tipo={dialogTipo}
        onSuccess={fetchCuentas}
      />
    </Box>
  );
};

export default CuentasPage;
