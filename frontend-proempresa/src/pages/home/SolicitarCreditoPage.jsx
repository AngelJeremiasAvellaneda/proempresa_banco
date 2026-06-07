import React, { useState, useEffect } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button, Grid,
  MenuItem, Stepper, Step, StepLabel, Alert, CircularProgress,
  Divider, InputAdornment, Chip,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { useNavigate } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import { creditosApi } from '../../api/creditosApi';
import api from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const steps = ['Datos del Crédito', 'Información Financiera', 'Confirmación'];

const SolicitarCreditoPage = () => {
  const navigate = useNavigate();
  const [activeStep, setActiveStep] = useState(0);
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [simulacion, setSimulacion] = useState(null);

  const { control, handleSubmit, watch, formState: { errors } } = useForm({
    defaultValues: {
      productoId: '',
      montoSolicitado: '',
      plazoMeses: 12,
      proposito: '',
      ingresoMensual: '',
      empleador: '',
      antiguedadLaboral: 0,
    },
  });

  const montoWatch = watch('montoSolicitado');
  const plazoWatch = watch('plazoMeses');
  const productoWatch = watch('productoId');

  useEffect(() => {
    api.get('/admin/productos').then((res) => {
      setProductos(res.data.data.filter((p) => p.tipo === 'CREDITO'));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const fetchSim = async () => {
      const prod = productos.find((p) => p.id === parseInt(productoWatch));
      if (montoWatch > 0 && plazoWatch > 0 && prod) {
        try {
          const res = await creditosApi.simular({
            monto: parseFloat(montoWatch),
            plazoMeses: parseInt(plazoWatch),
            tea: parseFloat(prod.tasa_interes_tea),
          });
          setSimulacion(res.data.data);
        } catch {}
      }
    };
    if (activeStep === 0 && montoWatch && plazoWatch && productoWatch) {
      fetchSim();
    }
  }, [montoWatch, plazoWatch, productoWatch, activeStep, productos]);

  const getApprovalRoute = (monto) => {
    if (monto <= 10000) return { role: 'ASESOR', label: 'Asesor de Negocios' };
    if (monto <= 30000) return { role: 'JEFE_REGIONAL', label: 'Jefe Regional' };
    if (monto <= 80000) return { role: 'RIESGOS', label: 'Área de Riesgos' };
    return { role: 'COMITE', label: 'Comité de Créditos' };
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const res = await creditosApi.solicitar(data);
      setResultado(res.data.data);
      setActiveStep(3); // success step
      toast.success('Solicitud enviada exitosamente.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al enviar la solicitud.');
    } finally {
      setLoading(false);
    }
  };

  if (activeStep === 3 && resultado) {
    const route = getApprovalRoute(Number(resultado.solicitud?.monto_solicitado || 0));
    return (
      <Box>
        <PageHeader title="Solicitud Enviada" />
        <Card sx={{ maxWidth: 600, mx: 'auto', textAlign: 'center' }}>
          <CardContent sx={{ py: 5, px: 4 }}>
            <CheckCircleIcon sx={{ fontSize: 80, color: 'success.main', mb: 2 }} />
            <Typography variant="h5" fontWeight={700} color="success.main" gutterBottom>
              ¡Solicitud Enviada!
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>
              Su solicitud ha sido registrada exitosamente y está siendo evaluada.
            </Typography>
            <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2, mb: 3 }}>
              <Grid container spacing={1.5}>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Monto</Typography>
                  <Typography fontWeight={700}>{formatCurrency(resultado.solicitud?.monto_solicitado)}</Typography>
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Scoring</Typography>
                  <StatusChip status={resultado.scoring?.classification} />
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">RDS</Typography>
                  <StatusChip status={resultado.rds?.classification} />
                </Grid>
                <Grid item xs={6}>
                  <Typography variant="caption" color="text.secondary">Aprobador</Typography>
                  <Typography variant="body2" fontWeight={600}>{route.label}</Typography>
                </Grid>
              </Grid>
            </Box>
            {resultado.scoring?.classification === 'BAJO' ? (
              <Alert severity="error">
                Su solicitud fue rechazada automáticamente por scoring insuficiente.
                Puntaje: {resultado.scoring?.score}/100
              </Alert>
            ) : (
              <Alert severity="info">
                Su solicitud será revisada por el {route.label}. Le notificaremos el resultado.
              </Alert>
            )}
            <Box sx={{ display: 'flex', gap: 2, mt: 3, justifyContent: 'center' }}>
              <Button variant="outlined" onClick={() => navigate('/creditos')}>Ver mis créditos</Button>
              <Button variant="contained" onClick={() => navigate('/dashboard')}>Ir al Dashboard</Button>
            </Box>
          </CardContent>
        </Card>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title="Solicitar Crédito"
        subtitle="Complete el formulario para solicitar su crédito"
        breadcrumbs={[
          { label: 'Inicio', path: '/dashboard' },
          { label: 'Créditos', path: '/creditos' },
          { label: 'Solicitar' },
        ]}
      />

      <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}><StepLabel>{label}</StepLabel></Step>
        ))}
      </Stepper>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
                {/* Step 1 */}
                {activeStep === 0 && (
                  <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>Datos del Crédito</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <Controller
                          name="productoId"
                          control={control}
                          rules={{ required: 'Seleccione un producto' }}
                          render={({ field }) => (
                            <TextField
                              {...field}
                              select fullWidth label="Tipo de Crédito"
                              error={!!errors.productoId}
                              helperText={errors.productoId?.message}
                            >
                              {productos.map((p) => (
                                <MenuItem key={p.id} value={p.id}>
                                  {p.nombre} — TEA {(Number(p.tasa_interes_tea) * 100).toFixed(1)}%
                                </MenuItem>
                              ))}
                            </TextField>
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="montoSolicitado"
                          control={control}
                          rules={{ required: 'Monto requerido', min: { value: 500, message: 'Mínimo S/ 500' } }}
                          render={({ field }) => (
                            <TextField
                              {...field} fullWidth label="Monto Solicitado"
                              type="number" inputProps={{ min: 500, step: 100 }}
                              error={!!errors.montoSolicitado}
                              helperText={errors.montoSolicitado?.message}
                              InputProps={{ startAdornment: <InputAdornment position="start">S/</InputAdornment> }}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="plazoMeses"
                          control={control}
                          rules={{ required: 'Plazo requerido', min: { value: 3, message: 'Mínimo 3 meses' } }}
                          render={({ field }) => (
                            <TextField
                              {...field} select fullWidth label="Plazo"
                              error={!!errors.plazoMeses} helperText={errors.plazoMeses?.message}
                            >
                              {[3,6,12,18,24,36,48,60,84].map((m) => (
                                <MenuItem key={m} value={m}>{m} meses</MenuItem>
                              ))}
                            </TextField>
                          )}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Controller
                          name="proposito"
                          control={control}
                          rules={{ required: 'Describa el propósito del crédito' }}
                          render={({ field }) => (
                            <TextField
                              {...field} fullWidth label="Propósito del Crédito" multiline rows={2}
                              placeholder="Ej: Capital de trabajo, compra de activos, mejora de local..."
                              error={!!errors.proposito} helperText={errors.proposito?.message}
                            />
                          )}
                        />
                      </Grid>
                    </Grid>
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                      <Button variant="contained" onClick={() => setActiveStep(1)} disabled={!montoWatch || !productoWatch}>
                        Siguiente
                      </Button>
                    </Box>
                  </Box>
                )}

                {/* Step 2 */}
                {activeStep === 1 && (
                  <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>Información Financiera</Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="ingresoMensual"
                          control={control}
                          rules={{ required: 'Ingreso mensual requerido', min: { value: 1, message: 'Debe ser mayor a 0' } }}
                          render={({ field }) => (
                            <TextField
                              {...field} fullWidth label="Ingreso Mensual Neto" type="number"
                              inputProps={{ min: 1, step: 100 }}
                              error={!!errors.ingresoMensual} helperText={errors.ingresoMensual?.message}
                              InputProps={{ startAdornment: <InputAdornment position="start">S/</InputAdornment> }}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <Controller
                          name="antiguedadLaboral"
                          control={control}
                          rules={{ required: 'Antigüedad requerida', min: { value: 0, message: 'No puede ser negativo' } }}
                          render={({ field }) => (
                            <TextField
                              {...field} fullWidth label="Antigüedad Laboral (meses)" type="number"
                              inputProps={{ min: 0 }}
                              error={!!errors.antiguedadLaboral} helperText={errors.antiguedadLaboral?.message}
                            />
                          )}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Controller
                          name="empleador"
                          control={control}
                          render={({ field }) => (
                            <TextField {...field} fullWidth label="Nombre del Empleador / Negocio" />
                          )}
                        />
                      </Grid>
                    </Grid>
                    <Alert severity="info" sx={{ mt: 2, fontSize: '0.8rem' }}>
                      Sus datos serán utilizados para evaluar su capacidad de pago y determinar el monto aprobado.
                    </Alert>
                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between' }}>
                      <Button onClick={() => setActiveStep(0)}>Atrás</Button>
                      <Button variant="contained" onClick={() => setActiveStep(2)}>
                        Revisar y Enviar
                      </Button>
                    </Box>
                  </Box>
                )}

                {/* Step 3 */}
                {activeStep === 2 && (
                  <Box>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>Confirmar Solicitud</Typography>
                    <Alert severity="warning" sx={{ mb: 2, fontSize: '0.8rem' }}>
                      Al enviar esta solicitud, autoriza a Financiera Proempresa a evaluar su perfil crediticio.
                    </Alert>
                    <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 2, mb: 2 }}>
                      <Grid container spacing={1.5}>
                        {[
                          { label: 'Monto', value: formatCurrency(montoWatch) },
                          { label: 'Plazo', value: `${plazoWatch} meses` },
                          { label: 'Propósito', value: watch('proposito') },
                          { label: 'Ingreso Mensual', value: formatCurrency(watch('ingresoMensual')) },
                        ].map((item) => (
                          <Grid item xs={6} key={item.label}>
                            <Typography variant="caption" color="text.secondary">{item.label}</Typography>
                            <Typography variant="body2" fontWeight={600}>{item.value}</Typography>
                          </Grid>
                        ))}
                      </Grid>
                      {montoWatch && (
                        <Box sx={{ mt: 1 }}>
                          <Typography variant="caption" color="text.secondary">Nivel de aprobación requerido</Typography>
                          <Typography variant="body2" fontWeight={700} color="primary.main">
                            {getApprovalRoute(parseFloat(montoWatch)).label}
                          </Typography>
                        </Box>
                      )}
                    </Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                      <Button onClick={() => setActiveStep(1)}>Atrás</Button>
                      <Button
                        variant="contained"
                        onClick={handleSubmit(onSubmit)}
                        disabled={loading}
                        size="large"
                      >
                        {loading ? <CircularProgress size={20} color="inherit" /> : 'Enviar Solicitud'}
                      </Button>
                    </Box>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Simulation sidebar */}
        <Grid item xs={12} md={4}>
          <Card sx={{ position: 'sticky', top: 80 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Vista Previa</Typography>
              {simulacion ? (
                <Box>
                  <Box sx={{ textAlign: 'center', p: 2, bgcolor: 'primary.main', borderRadius: 2, mb: 2 }}>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>Cuota Estimada</Typography>
                    <Typography variant="h4" fontWeight={700} color="white">
                      {formatCurrency(simulacion.cuota_mensual)}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.6)' }}>por mes</Typography>
                  </Box>
                  {[
                    { label: 'Total a pagar', value: formatCurrency(simulacion.total_a_pagar) },
                    { label: 'Total interés', value: formatCurrency(simulacion.total_interes) },
                    { label: 'TEA', value: `${simulacion.tea}%` },
                  ].map((item) => (
                    <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 0.7, borderBottom: '1px solid', borderColor: 'divider' }}>
                      <Typography variant="caption" color="text.secondary">{item.label}</Typography>
                      <Typography variant="caption" fontWeight={700}>{item.value}</Typography>
                    </Box>
                  ))}
                </Box>
              ) : (
                <Box sx={{ textAlign: 'center', py: 3, color: 'text.secondary' }}>
                  <Typography variant="body2">Complete los datos para ver la simulación</Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default SolicitarCreditoPage;
