import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, Grid, Chip, Button, Divider,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  LinearProgress, Alert, IconButton, Tooltip, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import BlockIcon from '@mui/icons-material/Block';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import CreditScoreIcon from '@mui/icons-material/CreditScore';
import PersonIcon from '@mui/icons-material/Person';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';
import { useSelector } from 'react-redux';
import { selectUserRoles } from '../../store/slices/authSlice';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const InfoRow = ({ label, value }) => (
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
    <Typography variant="body2" fontWeight={600}>{value || '—'}</Typography>
  </Box>
);

const ClienteDetallePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const roles = useSelector(selectUserRoles);
  const isAdmin = roles.includes('ADMINISTRADOR');

  const [cliente, setCliente] = useState(null);
  const [cuentas, setCuentas] = useState([]);
  const [creditos, setCreditos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [blockDialog, setBlockDialog] = useState(false);
  const [blockMotivo, setBlockMotivo] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchCliente = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get(`/clientes/${id}`);
      const data = res.data.data;
      setCliente(data);
      setCuentas(data.cuentas || []);
      setCreditos(data.creditos || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'No se pudo cargar el cliente.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchCliente(); }, [fetchCliente]);

  const handleToggleBloqueo = async () => {
    setActionLoading(true);
    try {
      if (cliente.bloqueado) {
        await api.put(`/clientes/${id}/desbloquear`);
        toast.success('Cliente desbloqueado exitosamente.');
      } else {
        await api.put(`/clientes/${id}/bloquear`, { motivo: blockMotivo });
        toast.success('Cliente bloqueado exitosamente.');
      }
      setBlockDialog(false);
      setBlockMotivo('');
      fetchCliente();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cambiar el estado del cliente.');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <Box>
        <PageHeader
          title="Detalle de Cliente"
          breadcrumbs={[
            { label: 'Core Bancario' },
            { label: 'Clientes', path: '/core/clientes' },
            { label: 'Detalle' },
          ]}
        />
        <LinearProgress />
      </Box>
    );
  }

  if (!cliente) {
    return (
      <Box>
        <PageHeader title="Detalle de Cliente" />
        <Alert severity="error">No se encontró el cliente solicitado.</Alert>
      </Box>
    );
  }

  return (
    <Box>
      <PageHeader
        title={`${cliente.nombres} ${cliente.apellidos}`}
        subtitle={`DNI: ${cliente.dni} · ${cliente.email}`}
        breadcrumbs={[
          { label: 'Core Bancario' },
          { label: 'Clientes', path: '/core/clientes' },
          { label: `${cliente.nombres} ${cliente.apellidos}` },
        ]}
        actions={
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              size="small"
              onClick={() => navigate('/core/clientes')}
            >
              Volver
            </Button>
            {isAdmin && (
              <Button
                variant="contained"
                color={cliente.bloqueado ? 'success' : 'error'}
                startIcon={cliente.bloqueado ? <LockOpenIcon /> : <BlockIcon />}
                size="small"
                onClick={() => {
                  if (cliente.bloqueado) {
                    handleToggleBloqueo();
                  } else {
                    setBlockDialog(true);
                  }
                }}
              >
                {cliente.bloqueado ? 'Desbloquear' : 'Bloquear'}
              </Button>
            )}
          </Box>
        }
      />

      {cliente.bloqueado && (
        <Alert severity="error" sx={{ mb: 2 }}>
          <strong>Cliente bloqueado</strong>
          {cliente.motivo_bloqueo ? ` — Motivo: ${cliente.motivo_bloqueo}` : ''}
        </Alert>
      )}

      <Grid container spacing={2.5}>
        {/* Información Personal */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <PersonIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>Información Personal</Typography>
              </Box>
              <InfoRow label="DNI" value={cliente.dni} />
              <InfoRow label="Nombres" value={cliente.nombres} />
              <InfoRow label="Apellidos" value={cliente.apellidos} />
              <InfoRow label="Correo electrónico" value={cliente.email} />
              <InfoRow label="Teléfono" value={cliente.telefono} />
              <InfoRow label="Dirección" value={cliente.direccion} />
              <InfoRow
                label="Fecha de nacimiento"
                value={
                  cliente.fecha_nacimiento
                    ? new Date(cliente.fecha_nacimiento).toLocaleDateString('es-PE')
                    : null
                }
              />
              <InfoRow label="Segmento" value={cliente.segmento} />
              <InfoRow label="Ingreso mensual" value={formatCurrency(cliente.ingreso_mensual)} />
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  py: 0.75,
                  mt: 0.5,
                }}
              >
                <Typography variant="body2" color="text.secondary">Estado</Typography>
                <StatusChip
                  status={
                    cliente.bloqueado
                      ? 'BLOQUEADA'
                      : cliente.activo
                      ? 'ACTIVA'
                      : 'INACTIVA'
                  }
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Cuentas y Créditos */}
        <Grid item xs={12} md={7}>
          {/* Cuentas */}
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <AccountBalanceIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>
                  Cuentas ({cuentas.length})
                </Typography>
              </Box>
              {cuentas.length === 0 ? (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
                  Sin cuentas registradas
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>N° Cuenta</TableCell>
                        <TableCell>Tipo</TableCell>
                        <TableCell align="right">Saldo</TableCell>
                        <TableCell>Estado</TableCell>
                        <TableCell>Apertura</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {cuentas.map((c) => (
                        <TableRow key={c.id} hover>
                          <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem', fontWeight: 600 }}>
                            {c.numero_cuenta}
                          </TableCell>
                          <TableCell sx={{ fontSize: '0.8rem' }}>{c.tipo_cuenta}</TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                            {formatCurrency(c.saldo)}
                          </TableCell>
                          <TableCell><StatusChip status={c.estado} /></TableCell>
                          <TableCell sx={{ fontSize: '0.8rem' }}>
                            {new Date(c.fecha_apertura).toLocaleDateString('es-PE')}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>

          {/* Créditos */}
          <Card>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                <CreditScoreIcon color="primary" />
                <Typography variant="h6" fontWeight={700}>
                  Créditos ({creditos.length})
                </Typography>
              </Box>
              {creditos.length === 0 ? (
                <Typography variant="body2" color="text.secondary" align="center" sx={{ py: 2 }}>
                  Sin créditos registrados
                </Typography>
              ) : (
                <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Producto</TableCell>
                        <TableCell align="right">Monto</TableCell>
                        <TableCell align="right">Saldo Capital</TableCell>
                        <TableCell>Estado</TableCell>
                        <TableCell>Mora</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {creditos.map((cr) => (
                        <TableRow
                          key={cr.id}
                          hover
                          sx={{ cursor: 'pointer' }}
                          onClick={() => navigate(`/core/creditos/${cr.id}`)}
                        >
                          <TableCell sx={{ fontSize: '0.8rem' }}>
                            {cr.productos?.nombre || cr.producto_id}
                          </TableCell>
                          <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>
                            {formatCurrency(cr.monto)}
                          </TableCell>
                          <TableCell align="right" sx={{ fontSize: '0.8rem' }}>
                            {formatCurrency(cr.saldo_capital)}
                          </TableCell>
                          <TableCell><StatusChip status={cr.estado} /></TableCell>
                          <TableCell>
                            {cr.banda_mora ? (
                              <StatusChip status={cr.banda_mora} />
                            ) : (
                              <Typography variant="caption" color="text.secondary">—</Typography>
                            )}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Diálogo de Bloqueo */}
      <Dialog
        open={blockDialog}
        onClose={() => setBlockDialog(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle fontWeight={700}>🔒 Bloquear Cliente</DialogTitle>
        <DialogContent>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Bloquear a <strong>{cliente.nombres} {cliente.apellidos}</strong> impedirá el
            acceso a sus cuentas y operaciones bancarias.
          </Typography>
          <TextField
            fullWidth
            label="Motivo del bloqueo (requerido)"
            value={blockMotivo}
            onChange={(e) => setBlockMotivo(e.target.value)}
            multiline
            rows={3}
            required
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setBlockDialog(false)}>Cancelar</Button>
          <Button
            variant="contained"
            color="error"
            disabled={actionLoading || !blockMotivo.trim()}
            onClick={handleToggleBloqueo}
          >
            {actionLoading ? 'Procesando...' : 'Confirmar Bloqueo'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ClienteDetallePage;
