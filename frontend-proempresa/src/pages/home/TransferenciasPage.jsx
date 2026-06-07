import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button, Grid,
  InputAdornment, Alert, CircularProgress, Tabs, Tab, Divider,
} from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import { useForm, Controller } from 'react-hook-form';
import { cuentasApi } from '../../api/cuentasApi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const TransferenciasPage = () => {
  const [cuentas, setCuentas] = useState([]);
  const [tab, setTab] = useState(0);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { cuentaOrigenId: '', cuentaDestinoRef: '', monto: '', descripcion: '' },
  });

  useEffect(() => {
    cuentasApi.getMisCuentas().then((r) => setCuentas(r.data.data)).catch(() => {});
  }, []);

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await cuentasApi.transferir(data.cuentaOrigenId, {
        cuentaDestinoRef: data.cuentaDestinoRef,
        monto: parseFloat(data.monto),
        descripcion: data.descripcion,
        tipo: tab === 0 ? 'PROPIA' : 'TERCERO',
      });
      toast.success('Transferencia realizada exitosamente.');
      setSuccess(true);
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al realizar la transferencia.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Transferencias"
        subtitle="Transfiera fondos entre sus cuentas o a terceros"
        breadcrumbs={[{ label: 'Inicio', path: '/dashboard' }, { label: 'Transferencias' }]}
      />

      <Grid container spacing={3} justifyContent="center">
        <Grid item xs={12} md={7}>
          <Card>
            <CardContent>
              <Tabs value={tab} onChange={(_, v) => { setTab(v); setSuccess(false); }} sx={{ mb: 3 }}>
                <Tab label="Entre mis cuentas" />
                <Tab label="A terceros" />
                <Tab label="Pago de servicios" />
              </Tabs>

              {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(false)}>
                  Transferencia realizada exitosamente.
                </Alert>
              )}

              <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Controller
                      name="cuentaOrigenId"
                      control={control}
                      rules={{ required: 'Seleccione cuenta origen' }}
                      render={({ field }) => (
                        <TextField
                          {...field} select fullWidth label="Cuenta Origen"
                          error={!!errors.cuentaOrigenId} helperText={errors.cuentaOrigenId?.message}
                        >
                          {cuentas.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.numero_cuenta} — {formatCurrency(c.saldo_disponible)} disponible
                            </option>
                          ))}
                          {cuentas.map((c) => (
                            <option key={c.id} value={c.id}>{c.numero_cuenta} — {formatCurrency(c.saldo_disponible)}</option>
                          ))}
                        </TextField>
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name="cuentaDestinoRef"
                      control={control}
                      rules={{
                        required: 'Ingrese número de cuenta destino',
                        minLength: { value: 10, message: 'Número de cuenta inválido' },
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field} fullWidth
                          label={tab === 0 ? 'Número de Cuenta Destino (propia)' : 'Número de Cuenta Destino'}
                          placeholder="XXXXXXXXXXXXX (13 dígitos)"
                          inputProps={{ maxLength: 13 }}
                          error={!!errors.cuentaDestinoRef}
                          helperText={errors.cuentaDestinoRef?.message}
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="monto"
                      control={control}
                      rules={{ required: 'Monto requerido', min: { value: 0.01, message: 'Monto debe ser mayor a 0' } }}
                      render={({ field }) => (
                        <TextField
                          {...field} fullWidth label="Monto" type="number"
                          inputProps={{ min: 0.01, step: 0.01 }}
                          error={!!errors.monto} helperText={errors.monto?.message}
                          InputProps={{ startAdornment: <InputAdornment position="start">S/</InputAdornment> }}
                        />
                      )}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <Controller
                      name="descripcion"
                      control={control}
                      render={({ field }) => (
                        <TextField {...field} fullWidth label="Descripción (opcional)" multiline rows={2} />
                      )}
                    />
                  </Grid>
                </Grid>

                <Button
                  type="submit"
                  fullWidth
                  variant="contained"
                  size="large"
                  disabled={loading}
                  startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SwapHorizIcon />}
                  sx={{ mt: 3, py: 1.5 }}
                >
                  {loading ? 'Procesando...' : 'Realizar Transferencia'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TransferenciasPage;
