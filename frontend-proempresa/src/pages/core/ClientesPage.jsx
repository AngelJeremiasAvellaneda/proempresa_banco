import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, InputAdornment, Chip, IconButton, Tooltip, LinearProgress,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import VisibilityIcon from '@mui/icons-material/Visibility';
import BlockIcon from '@mui/icons-material/Block';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import { useSelector } from 'react-redux';
import { selectUserRoles } from '../../store/slices/authSlice';

const ClientesPage = () => {
  const navigate = useNavigate();
  const roles = useSelector(selectUserRoles);
  const isAdmin = roles.includes('ADMINISTRADOR');

  const [clientes, setClientes] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit] = useState(20);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchClientes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/clientes', { params: { q: q || undefined, page: page + 1, limit } });
      setClientes(res.data.data);
      setTotal(res.data.pagination.total);
    } catch {
      toast.error('No se pudieron cargar los clientes.');
    } finally {
      setLoading(false);
    }
  }, [q, page, limit]);

  useEffect(() => { fetchClientes(); }, [fetchClientes]);

  const handleSearch = (e) => {
    if (e.key === 'Enter' || e.type === 'click') {
      setPage(0);
      fetchClientes();
    }
  };

  return (
    <Box>
      <PageHeader
        title="Gestión de Clientes"
        subtitle={`${total} clientes registrados`}
        breadcrumbs={[{ label: 'Core Bancario' }, { label: 'Clientes' }]}
        actions={
          isAdmin && (
            <Button variant="contained" startIcon={<PersonAddIcon />} size="small"
              onClick={() => navigate('/core/clientes/nuevo')}>
              Nuevo Cliente
            </Button>
          )
        }
      />

      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField
              placeholder="Buscar por DNI, nombre o correo..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={handleSearch}
              size="small"
              sx={{ flexGrow: 1, maxWidth: 400 }}
              InputProps={{
                startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment>,
              }}
            />
            <Button variant="outlined" onClick={handleSearch} size="small">Buscar</Button>
          </Box>

          {loading && <LinearProgress sx={{ mb: 1 }} />}

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>DNI</TableCell>
                  <TableCell>Nombre Completo</TableCell>
                  <TableCell>Correo</TableCell>
                  <TableCell>Teléfono</TableCell>
                  <TableCell align="right">Ingreso Mensual</TableCell>
                  <TableCell>Segmento</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {clientes.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell colSpan={8} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No se encontraron clientes
                    </TableCell>
                  </TableRow>
                ) : clientes.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600 }}>{c.dni}</TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{c.nombres} {c.apellidos}</TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{c.email}</TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{c.telefono || '—'}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>
                      S/ {Number(c.ingreso_mensual).toLocaleString('es-PE')}
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={c.segmento}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.65rem' }}
                        color={c.segmento === 'MICRO' ? 'default' : c.segmento === 'PYME' ? 'primary' : 'success'}
                      />
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={c.bloqueado ? 'Bloqueado' : c.activo ? 'Activo' : 'Inactivo'}
                        size="small"
                        color={c.bloqueado ? 'error' : c.activo ? 'success' : 'default'}
                        sx={{ fontSize: '0.65rem', fontWeight: 600 }}
                      />
                    </TableCell>
                    <TableCell align="center">
                      <Tooltip title="Ver detalle">
                        <IconButton size="small" onClick={() => navigate(`/core/clientes/${c.id}`)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                      {isAdmin && (
                        <Tooltip title={c.bloqueado ? 'Desbloquear' : 'Bloquear'}>
                          <IconButton
                            size="small"
                            color={c.bloqueado ? 'success' : 'error'}
                            onClick={async () => {
                              try {
                                await api.put(`/clientes/${c.id}/${c.bloqueado ? 'desbloquear' : 'bloquear'}`,
                                  c.bloqueado ? undefined : { motivo: 'Bloqueado por administrador' });
                                toast.success(`Cliente ${c.bloqueado ? 'desbloqueado' : 'bloqueado'}.`);
                                fetchClientes();
                              } catch (err) {
                                toast.error(err.response?.data?.message || 'Error.');
                              }
                            }}
                          >
                            <BlockIcon fontSize="small" />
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
    </Box>
  );
};

export default ClientesPage;
