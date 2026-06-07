import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Button, Divider,
  LinearProgress, Alert, Chip, Dialog, DialogTitle, DialogContent,
  DialogActions, TextField, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import PaymentIcon from '@mui/icons-material/Payment';
import { useNavigate, useParams } from 'react-router-dom';
import { creditosApi } from '../../api/creditosApi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import { useSelector } from 'react-redux';
import { selectUserRoles } from '../../store/slices/authSlice';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const InfoRow = ({ label, value, valueColor }) => (
  <Box
    sx={{
      display: 'flex',
      justifyContent: 'space-between',
      py: 0.75,
      borderBottom: '1px solid',
      borderColor: 'divider',
    }}
  >
    <Typography variant="body2" color="text.secondary">{label}</Typography>
    <Typography variant="body2" fontWeight={600} color={valueColor || 'text.primary'}>
      {value ?? '—'}
    </Typography>
  </Box>
);

const SCORING_COLORS = {
  ALTO: 'success.main',
  MEDIO: 'warning.main',
  BAJO: 'error.main',
};

const SolicitudDetallePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const roles = useSelector(selectUserRoles);

  const [solicitud, setSolicitud] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState({ open: false, tipo: null });
  const [motivo, setMotivo] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchSolicitud = useCallback(async () => {
    setLoading(true);
    try {
      const res = await creditosApi.getSolicitudById(id);
      setSolicitud(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo cargar la solicitud.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchSolicitud(); }, [fetchSolicitud]);

  const canAct = () => {
    if (!solicitud) return false;
    if (roles.includes('ADMINISTRADOR')) return true;
    return solicitud.ruta_aprobacion && roles.includes(solicitud.ruta_aprobacion);
  };

  const handleAction = async () => {
    setActionLoading(true);
    try {
      if (dialog.tipo === 'aprobar') {
        await creditosApi.aprobar(id, { comentarios: motivo });
        toast.success('Solicitud aprobada exitosamente.');
      } else if (dialog.tipo === 'rechazar') {
        await creditosApi.rechazar(id, { motivo });
        toast.success('Solicitud rechazada.');
      } else if (dialog.tipo === 'desembolsar') {
        await creditosApi.desembolsar(id, {});
        toast.success('Crédito desembolsado exitosamente.');
      }
      setDialog({ open: false, tipo: null });
      setMotivo('');
      fetchSolicitud();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al procesar la acción.');
    } finally {
      setActionLoading(false);
    }
  };

  const openDialog = (tipo) => {
    setMotivo('');
    setDialog({ open: true, tipo });
  };

  if (loading) {
    return (
      <Box>
        <PageHeader
          title="Detalle de Solicitud"
          breadcrumbs={[
            { label: 'Core Bancario' },
            { label: 'Solicitudes', path: '/core/solicitudes' },
            { label: 'Detalle' },
          ]}
        />
        <LinearProgress />
      </Box>
    );
  }

  if (!solicitud) {
    return (
      <Box>
        <PageHeader title="Detalle de Solicitud" />
        <Alert severity="error">No se encontró la solicitud solicitada.</Alert>
      </Box>
    );
  }

  // La evaluación puede venir como evaluaciones_credito[0] o evaluacion_crediticia
  const evaluacion =
    (solicitud.evaluaciones_credito && solicitud.evaluaciones_credito[0]) ||
    solicitud.evaluacion_crediticia ||
    null;

  const isPending = ['PENDIENTE', 'EN_REVISION'].includes(solicitud.estado);
  const isAprobada = solicitud.estado === 'APROBADA';

  return (
    <Box>
      <PageHeader
        title={`Solicitud #${String(solicitud.id).slice(0, 8)}...`}
        subtitle={`${solicitud.clientes?.nombres} ${solicitud.clientes?.apellidos} · ${solicitud.productos?.nombre}`}
        breadcrumbs={[
          { label: 'Core Bancario' },
          { label: 'Solicitudes', path: '/core/solicitudes' },
          { label: 'Detalle' },
        ]}
        actions={
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              size="small"
              onClick={() => navigate('/core/solicitudes')}
            >
              Volver
            </Button>
            {isPending && canAct() && (
              <>
                <Button
                  variant="contained"
                  color="success"
                  startIcon={<CheckCircleIcon />}
                  size="small"
                  onClick={() => openDialog('aprobar')}
                >
                  Aprobar
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<CancelIcon />}
                  size="small"
                  onClick={() => openDialog('rechazar')}
                >
                  Rechazar
                </Button>
              </>
            )}
            {isAprobada && canAct() && (
              <Button
                variant="contained"
                color="primary"
                startIcon={<PaymentIcon />}
                size="small"
                onClick={() => openDialog('desembolsar')}
              >
                Desembolsar
              </Button>
            )}
          </Box>
        }
      />

      <Grid container spacing={2.5}>
        {/* Datos de la Solicitud */}
        <Grid item xs={12} md={5}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6" fontWeight={700}>Datos de la Solicitud</Typography>
                <StatusChip status={solicitud.estado} />
              </Box>
              <InfoRow
                label="Fecha de solicitud"
                value={new Date(solicitud.created_at).toLocaleDateString('es-PE', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              />
              <InfoRow label="Producto" value={solicitud.productos?.nombre} />
              <InfoRow label="Monto solicitado" value={formatCurrency(solicitud.monto_solicitado)} />
              <InfoRow label="Plazo (meses)" value={`${solicitud.plazo_meses} meses`} />
              <InfoRow label="Ruta de aprobación" value={solicitud.ruta_aprobacion} />
              {solicitud.motivo_rechazo && (
                <InfoRow label="Motivo rechazo" value={solicitud.motivo_rechazo} />
              )}
              {solicitud.comentarios_aprobacion && (
                <InfoRow label="Comentarios aprobación" value={solicitud.comentarios_aprobacion} />
              )}
            </CardContent>
          </Card>

          {/* Info del Cliente */}
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Cliente</Typography>
              <InfoRow
                label="Nombre"
                value={`${solicitud.clientes?.nombres} ${solicitud.clientes?.apellidos}`}
              />
              <InfoRow label="DNI" value={solicitud.clientes?.dni} />
              <InfoRow label="Correo" value={solicitud.clientes?.email} />
              <InfoRow label="Segmento" value={solicitud.clientes?.segmento} />
              <InfoRow label="Ingreso mensual" value={formatCurrency(solicitud.clientes?.ingreso_mensual)} />
            </CardContent>
          </Card>
        </Grid>

        {/* Evaluación Crediticia */}
        <Grid item xs={12} md={7}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Evaluación Crediticia</Typography>
              {!evaluacion ? (
                <Alert severity="info">Aún no se ha realizado la evaluación crediticia.</Alert>
              ) : (
                <>
                  <Grid container spacing={2} sx={{ mb: 2 }}>
                    {/* Scoring */}
                    <Grid item xs={12} sm={6}>
                      <Box
                        sx={{
                          textAlign: 'center',
                          p: 2,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary" display="block">
                          Scoring
                        </Typography>
                        <Typography
                          variant="h3"
                          fontWeight={800}
                          color={SCORING_COLORS[evaluacion.scoring_nivel] || 'text.primary'}
                        >
                          {evaluacion.scoring_puntos ?? '—'}
                        </Typography>
                        {evaluacion.scoring_nivel && (
                          <StatusChip status={evaluacion.scoring_nivel} />
                        )}
                      </Box>
                    </Grid>
                    {/* RDS */}
                    <Grid item xs={12} sm={6}>
                      <Box
                        sx={{
                          textAlign: 'center',
                          p: 2,
                          border: '1px solid',
                          borderColor: 'divider',
                          borderRadius: 2,
                        }}
                      >
                        <Typography variant="caption" color="text.secondary" display="block">
                          RDS (Nivel de Riesgo)
                        </Typography>
                        <Typography variant="h4" fontWeight={800} sx={{ mt: 1 }}>
                          {evaluacion.rds_nivel ?? '—'}
                        </Typography>
                        {evaluacion.rds_nivel && <StatusChip status={evaluacion.rds_nivel} />}
                      </Box>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 1.5 }} />

                  <InfoRow label="Capacidad de pago" value={formatCurrency(evaluacion.capacidad_pago)} />
                  <InfoRow
                    label="Ratio endeudamiento"
                    value={
                      evaluacion.ratio_endeudamiento
                        ? `${Number(evaluacion.ratio_endeudamiento).toFixed(2)}%`
                        : null
                    }
                  />
                  <InfoRow label="Deuda total mensual" value={formatCurrency(evaluacion.deuda_total_mensual)} />
                  <InfoRow label="Cuota estimada" value={formatCurrency(evaluacion.cuota_estimada)} />
                  <InfoRow
                    label="Evaluado por"
                    value={evaluacion.evaluado_por_usuario?.nombre || evaluacion.evaluado_por}
                  />
                  <InfoRow
                    label="Fecha evaluación"
                    value={
                      evaluacion.created_at
                        ? new Date(evaluacion.created_at).toLocaleString('es-PE')
                        : null
                    }
                  />

                  {evaluacion.observaciones && (
                    <Box sx={{ mt: 1.5, p: 1.5, bgcolor: 'action.hover', borderRadius: 1 }}>
                      <Typography variant="caption" color="text.secondary" display="block" fontWeight={600}>
                        Observaciones:
                      </Typography>
                      <Typography variant="body2">{evaluacion.observaciones}</Typography>
                    </Box>
                  )}
                </>
              )}
            </CardContent>
          </Card>

          {/* Cronograma Preview */}
          {solicitud.cronograma && solicitud.cronograma.length > 0 && (
            <Card>
              <CardContent>
                <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                  Cronograma de Pagos (primeras cuotas)
                </Typography>
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>#</TableCell>
                        <TableCell>Fecha Venc.</TableCell>
                        <TableCell align="right">Capital</TableCell>
                        <TableCell align="right">Interés</TableCell>
                        <TableCell align="right">Cuota Total</TableCell>
                        <TableCell>Estado</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {solicitud.cronograma.slice(0, 6).map((cuota) => (
                        <TableRow key={cuota.numero_cuota}>
                          <TableCell sx={{ fontWeight: 700 }}>{cuota.numero_cuota}</TableCell>
                          <TableCell sx={{ fontSize: '0.8rem' }}>
                            {new Date(cuota.fecha_vencimiento).toLocaleDateString('es-PE')}
                          </TableCell>
                          <TableCell align="right" sx={{ fontSize: '0.8rem' }}>
                            {formatCurrency(cuota.capital)}
                          </TableCell>
                          <TableCell align="right" sx={{ fontSize: '0.8rem' }}>
                            {formatCurrency(cuota.interes)}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                            {formatCurrency(cuota.cuota_total)}
                          </TableCell>
                          <TableCell><StatusChip status={cuota.estado} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
                {solicitud.cronograma.length > 6 && (
                  <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                    + {solicitud.cronograma.length - 6} cuotas adicionales
                  </Typography>
                )}
              </CardContent>
            </Card>
          )}
        </Grid>
      </Grid>

      {/* Diálogo de Acción */}
      <Dialog
        open={dialog.open}
        onClose={() => setDialog({ open: false })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle fontWeight={700}>
          {dialog.tipo === 'aprobar' && '✅ Aprobar Solicitud'}
          {dialog.tipo === 'rechazar' && '❌ Rechazar Solicitud'}
          {dialog.tipo === 'desembolsar' && '💰 Desembolsar Crédito'}
        </DialogTitle>
        <DialogContent>
          {dialog.tipo === 'desembolsar' ? (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Se procederá a desembolsar el crédito aprobado de{' '}
              <strong>{formatCurrency(solicitud?.monto_solicitado)}</strong> a la cuenta del cliente.
              Esta acción no se puede deshacer.
            </Typography>
          ) : (
            <TextField
              fullWidth
              multiline
              rows={3}
              label={
                dialog.tipo === 'rechazar'
                  ? 'Motivo de rechazo (requerido)'
                  : 'Comentarios (opcional)'
              }
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              required={dialog.tipo === 'rechazar'}
              sx={{ mt: 1 }}
            />
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialog({ open: false })}>Cancelar</Button>
          <Button
            variant="contained"
            color={
              dialog.tipo === 'rechazar'
                ? 'error'
                : dialog.tipo === 'aprobar'
                ? 'success'
                : 'primary'
            }
            disabled={actionLoading || (dialog.tipo === 'rechazar' && !motivo.trim())}
            onClick={handleAction}
          >
            {actionLoading ? 'Procesando...' : 'Confirmar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SolicitudDetallePage;
