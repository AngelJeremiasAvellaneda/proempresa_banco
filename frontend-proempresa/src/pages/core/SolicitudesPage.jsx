import React, { useEffect, useState } from 'react';
import {
  Box, Card, CardContent, Typography, Button, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, TablePagination,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  LinearProgress, Chip, Tooltip, IconButton,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import VisibilityIcon from '@mui/icons-material/Visibility';
import PaymentIcon from '@mui/icons-material/Payment';
import { creditosApi } from '../../api/creditosApi';
import { toast } from 'react-toastify';
import { useSelector } from 'react-redux';
import { selectUserRoles } from '../../store/slices/authSlice';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import { useNavigate } from 'react-router-dom';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const SolicitudesPage = () => {
  const navigate = useNavigate();
  const roles = useSelector(selectUserRoles);
  const [solicitudes, setSolicitudes] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [dialog, setDialog] = useState({ open: false, tipo: null, id: null });
  const [motivo, setMotivo] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchSolicitudes = async () => {
    setLoading(true);
    try {
      const res = await creditosApi.getAllSolicitudes({ page: page + 1, limit: 20 });
      setSolicitudes(res.data.data);
      setTotal(res.data.pagination.total);
    } catch {
      toast.error('No se pudieron cargar las solicitudes.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSolicitudes(); }, [page]);

  const handleAction = async () => {
    setActionLoading(true);
    try {
      if (dialog.tipo === 'aprobar') {
        await creditosApi.aprobar(dialog.id, { comentarios: motivo });
        toast.success('Solicitud aprobada.');
      } else if (dialog.tipo === 'rechazar') {
        await creditosApi.rechazar(dialog.id, { motivo });
        toast.success('Solicitud rechazada.');
      } else if (dialog.tipo === 'desembolsar') {
        await creditosApi.desembolsar(dialog.id, {});
        toast.success('Crédito desembolsado exitosamente.');
      }
      setDialog({ open: false, tipo: null, id: null });
      setMotivo('');
      fetchSolicitudes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al procesar.');
    } finally {
      setActionLoading(false);
    }
  };

  const canApprove = (sol) => {
    const route = sol.ruta_aprobacion;
    return route && roles.includes(route) || roles.includes('ADMINISTRADOR');
  };

  return (
    <Box>
      <PageHeader
        title="Solicitudes de Crédito"
        subtitle={`${total} solicitudes registradas`}
        breadcrumbs={[{ label: 'Core Bancario' }, { label: 'Solicitudes' }]}
      />

      <Card>
        <CardContent>
          {loading && <LinearProgress sx={{ mb: 2 }} />}
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Fecha</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>Producto</TableCell>
                  <TableCell align="right">Monto</TableCell>
                  <TableCell>Plazo</TableCell>
                  <TableCell>Ruta</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {solicitudes.map((s) => (
                  <TableRow key={s.id} hover>
                    <TableCell sx={{ fontSize: '0.8rem', whiteSpace: 'nowrap' }}>
                      {new Date(s.created_at).toLocaleDateString('es-PE')}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>
                      <Typography variant="caption" display="block" fontWeight={600}>
                        {s.clientes?.nombres} {s.clientes?.apellidos}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">{s.clientes?.dni}</Typography>
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{s.productos?.nombre}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap' }}>
                      {formatCurrency(s.monto_solicitado)}
                    </TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{s.plazo_meses}m</TableCell>
                    <TableCell>
                      <Chip label={s.ruta_aprobacion || '—'} size="small" variant="outlined" sx={{ fontSize: '0.65rem' }} />
                    </TableCell>
                    <TableCell><StatusChip status={s.estado} size="small" /></TableCell>
                    <TableCell align="center">
                      <Tooltip title="Ver detalle">
                        <IconButton size="small" onClick={() => navigate(`/core/solicitudes/${s.id}`)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {(s.estado === 'PENDIENTE' || s.estado === 'EN_REVISION') && canApprove(s) && (
                        <>
                          <Tooltip title="Aprobar">
                            <IconButton size="small" color="success"
                              onClick={() => { setDialog({ open: true, tipo: 'aprobar', id: s.id }); setMotivo(''); }}>
                              <CheckCircleIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Rechazar">
                            <IconButton size="small" color="error"
                              onClick={() => { setDialog({ open: true, tipo: 'rechazar', id: s.id }); setMotivo(''); }}>
                              <CancelIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </>
                      )}
                      {s.estado === 'APROBADA' && canApprove(s) && (
                        <Tooltip title="Desembolsar">
                          <IconButton size="small" color="primary"
                            onClick={() => { setDialog({ open: true, tipo: 'desembolsar', id: s.id }); setMotivo(''); }}>
                            <PaymentIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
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

      {/* Action Dialog */}
      <Dialog open={dialog.open} onClose={() => setDialog({ open: false })} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight={700}>
          {dialog.tipo === 'aprobar' && '✅ Aprobar Solicitud'}
          {dialog.tipo === 'rechazar' && '❌ Rechazar Solicitud'}
          {dialog.tipo === 'desembolsar' && '💰 Desembolsar Crédito'}
        </DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={3}
            label={dialog.tipo === 'rechazar' ? 'Motivo de rechazo (requerido)' : 'Comentarios (opcional)'}
            value={motivo}
            onChange={(e) => setMotivo(e.target.value)}
            required={dialog.tipo === 'rechazar'}
            sx={{ mt: 1 }}
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialog({ open: false })}>Cancelar</Button>
          <Button
            variant="contained"
            color={dialog.tipo === 'rechazar' ? 'error' : 'primary'}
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

export default SolicitudesPage;
