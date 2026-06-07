import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, InputAdornment, LinearProgress, Chip, Tooltip,
  IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  Select, MenuItem, FormControl, InputLabel, OutlinedInput, Alert,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import ManageAccountsIcon from '@mui/icons-material/ManageAccounts';
import api from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import { useSelector } from 'react-redux';
import { selectUserRoles } from '../../store/slices/authSlice';

const ROLE_COLOR = {
  ADMINISTRADOR: 'error',
  GERENTE: 'secondary',
  JEFE_CREDITOS: 'primary',
  ANALISTA: 'info',
  ASESOR: 'success',
  CAJERO: 'warning',
  CLIENTE: 'default',
};

const UsuariosPage = () => {
  const myRoles = useSelector(selectUserRoles);
  const isAdmin = myRoles.includes('ADMINISTRADOR');

  const [usuarios, setUsuarios] = useState([]);
  const [availableRoles, setAvailableRoles] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit] = useState(20);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  // Diálogo de roles
  const [dialog, setDialog] = useState({ open: false, usuario: null });
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsuarios = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/usuarios', {
        params: { page: page + 1, limit, q: q || undefined },
      });
      setUsuarios(res.data.data);
      setTotal(res.data.pagination?.total || 0);
    } catch {
      toast.error('No se pudieron cargar los usuarios.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, q]);

  const fetchRoles = useCallback(async () => {
    try {
      const res = await api.get('/admin/roles');
      // El backend puede devolver array de strings o array de objetos { nombre }
      const roles = res.data.data || [];
      setAvailableRoles(
        roles.map((r) => (typeof r === 'string' ? r : r.nombre || r.name || r))
      );
    } catch {
      // Si falla, usar lista estática como fallback
      setAvailableRoles([
        'ADMINISTRADOR', 'GERENTE', 'JEFE_CREDITOS',
        'ANALISTA', 'ASESOR', 'CAJERO', 'CLIENTE',
      ]);
    }
  }, []);

  useEffect(() => {
    fetchUsuarios();
  }, [fetchUsuarios]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const handleSearch = () => {
    setPage(0);
    fetchUsuarios();
  };

  const openRoleDialog = (usuario) => {
    setDialog({ open: true, usuario });
    setSelectedRoles(usuario.roles || []);
  };

  const handleSaveRoles = async () => {
    if (!dialog.usuario) return;
    setActionLoading(true);
    try {
      // Asignar cada rol seleccionado individualmente
      for (const rol of selectedRoles) {
        await api.put(`/admin/usuarios/${dialog.usuario.id}/roles/asignar`, { rol });
      }
      toast.success(
        `Roles actualizados para ${dialog.usuario.nombre || dialog.usuario.email}.`
      );
      setDialog({ open: false, usuario: null });
      fetchUsuarios();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al actualizar roles.');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Gestión de Usuarios"
        subtitle={`${total} usuarios registrados`}
        breadcrumbs={[{ label: 'Administración' }, { label: 'Usuarios' }]}
      />

      <Card>
        <CardContent>
          {/* Búsqueda */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
            <TextField
              placeholder="Buscar por nombre, email o DNI..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              size="small"
              sx={{ flexGrow: 1, maxWidth: 400 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <Button variant="outlined" onClick={handleSearch} size="small">
              Buscar
            </Button>
          </Box>

          {loading && <LinearProgress sx={{ mb: 1 }} />}

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Nombre</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>DNI</TableCell>
                  <TableCell>Roles</TableCell>
                  <TableCell align="center">Estado</TableCell>
                  <TableCell>Creado</TableCell>
                  {isAdmin && <TableCell align="center">Acciones</TableCell>}
                </TableRow>
              </TableHead>
              <TableBody>
                {usuarios.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={isAdmin ? 7 : 6}
                      align="center"
                      sx={{ py: 4, color: 'text.secondary' }}
                    >
                      No se encontraron usuarios
                    </TableCell>
                  </TableRow>
                ) : (
                  usuarios.map((u) => (
                    <TableRow key={u.id} hover>
                      <TableCell sx={{ fontSize: '0.85rem', fontWeight: 500 }}>
                        {u.nombre ||
                          `${u.nombres || ''} ${u.apellidos || ''}`.trim() ||
                          '—'}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem' }}>{u.email}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>
                        {u.dni || '—'}
                      </TableCell>
                      <TableCell>
                        <Box sx={{ display: 'flex', gap: 0.5, flexWrap: 'wrap' }}>
                          {(u.roles || []).length === 0 ? (
                            <Typography variant="caption" color="text.secondary">
                              Sin roles
                            </Typography>
                          ) : (
                            (u.roles || []).map((r) => (
                              <Chip
                                key={r}
                                label={r}
                                size="small"
                                color={ROLE_COLOR[r] || 'default'}
                                sx={{ fontSize: '0.65rem', fontWeight: 700 }}
                              />
                            ))
                          )}
                        </Box>
                      </TableCell>
                      <TableCell align="center">
                        <Chip
                          label={u.activo !== false ? 'Activo' : 'Inactivo'}
                          size="small"
                          color={u.activo !== false ? 'success' : 'default'}
                          sx={{ fontSize: '0.68rem', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {u.created_at
                          ? new Date(u.created_at).toLocaleDateString('es-PE')
                          : '—'}
                      </TableCell>
                      {isAdmin && (
                        <TableCell align="center">
                          <Tooltip title="Gestionar roles">
                            <IconButton
                              size="small"
                              color="primary"
                              onClick={() => openRoleDialog(u)}
                            >
                              <ManageAccountsIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </TableCell>
                      )}
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>

          <TablePagination
            component="div"
            count={total}
            page={page}
            rowsPerPage={limit}
            rowsPerPageOptions={[20]}
            onPageChange={(_, p) => setPage(p)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </CardContent>
      </Card>

      {/* Diálogo de Asignación de Roles */}
      <Dialog
        open={dialog.open}
        onClose={() => setDialog({ open: false, usuario: null })}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle fontWeight={700}>
          👤 Gestionar Roles — {dialog.usuario?.nombre || dialog.usuario?.email}
        </DialogTitle>
        <DialogContent>
          <Alert severity="info" sx={{ mb: 2 }}>
            Selecciona los roles a asignar. Cada rol se asigna individualmente al usuario.
          </Alert>
          <FormControl fullWidth>
            <InputLabel>Roles asignados</InputLabel>
            <Select
              multiple
              value={selectedRoles}
              onChange={(e) =>
                setSelectedRoles(
                  typeof e.target.value === 'string'
                    ? e.target.value.split(',')
                    : e.target.value
                )
              }
              input={<OutlinedInput label="Roles asignados" />}
              renderValue={(selected) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selected.map((r) => (
                    <Chip
                      key={r}
                      label={r}
                      size="small"
                      color={ROLE_COLOR[r] || 'default'}
                      sx={{ fontWeight: 700 }}
                    />
                  ))}
                </Box>
              )}
            >
              {availableRoles.map((role) => (
                <MenuItem key={role} value={role}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip
                      label={role}
                      size="small"
                      color={ROLE_COLOR[role] || 'default'}
                      sx={{ fontSize: '0.68rem', fontWeight: 700 }}
                    />
                  </Box>
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDialog({ open: false, usuario: null })}>Cancelar</Button>
          <Button
            variant="contained"
            disabled={actionLoading || selectedRoles.length === 0}
            onClick={handleSaveRoles}
          >
            {actionLoading ? 'Guardando...' : 'Guardar Roles'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UsuariosPage;
