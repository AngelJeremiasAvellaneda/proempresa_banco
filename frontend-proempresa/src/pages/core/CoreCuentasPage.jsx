import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, InputAdornment, LinearProgress, Tooltip, IconButton,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import VisibilityIcon from '@mui/icons-material/Visibility';
import FilterListIcon from '@mui/icons-material/FilterList';
import { useNavigate } from 'react-router-dom';
import { cuentasApi } from '../../api/cuentasApi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const ESTADOS = ['ACTIVA', 'INACTIVA', 'BLOQUEADA', 'CERRADA'];

const CoreCuentasPage = () => {
  const navigate = useNavigate();
  const [cuentas, setCuentas] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit] = useState(20);
  const [estado, setEstado] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCuentas = useCallback(async () => {
    setLoading(true);
    try {
      const res = await cuentasApi.getAllCuentas({ page: page + 1, limit, estado: estado || undefined });
      setCuentas(res.data.data);
      setTotal(res.data.pagination?.total || 0);
    } catch { toast.error('No se pudieron cargar las cuentas.'); }
    finally { setLoading(false); }
  }, [page, limit, estado]);

  useEffect(() => { fetchCuentas(); }, [fetchCuentas]);

  return (
    <Box>
      <PageHeader
        title="Cuentas de Ahorro"
        subtitle={`${total} cuentas registradas`}
        breadcrumbs={[{ label: 'Core Bancario' }, { label: 'Cuentas' }]}
      />
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField select label="Estado" value={estado}
              onChange={(e) => { setEstado(e.target.value); setPage(0); }}
              size="small" sx={{ minWidth: 160 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><FilterListIcon fontSize="small" /></InputAdornment> }}>
              <MenuItem value="">Todos</MenuItem>
              {ESTADOS.map((e) => <MenuItem key={e} value={e}>{e}</MenuItem>)}
            </TextField>
          </Box>
          {loading && <LinearProgress sx={{ mb: 1 }} />}
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>N° Cuenta</TableCell>
                  <TableCell>Cliente</TableCell>
                  <TableCell>DNI</TableCell>
                  <TableCell align="right">Saldo</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Apertura</TableCell>
                  <TableCell align="center">Acción</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {cuentas.length === 0 && !loading ? (
                  <TableRow><TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>Sin cuentas</TableCell></TableRow>
                ) : cuentas.map((c) => (
                  <TableRow key={c.id} hover>
                    <TableCell sx={{ fontFamily: 'monospace', fontWeight: 600, fontSize: '0.85rem' }}>{c.numero_cuenta}</TableCell>
                    <TableCell sx={{ fontWeight: 500, fontSize: '0.85rem' }}>{c.clientes?.nombres} {c.clientes?.apellidos}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{c.clientes?.dni}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(c.saldo)}</TableCell>
                    <TableCell><StatusChip status={c.estado} /></TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{c.fecha_apertura ? new Date(c.fecha_apertura).toLocaleDateString('es-PE') : '—'}</TableCell>
                    <TableCell align="center">
                      <Tooltip title="Ver detalle">
                        <IconButton size="small" onClick={() => navigate(`/core/cuentas/${c.id}`)}><VisibilityIcon fontSize="small" /></IconButton>
                      </Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination component="div" count={total} page={page} rowsPerPage={limit}
            rowsPerPageOptions={[20]} onPageChange={(_, p) => setPage(p)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`} />
        </CardContent>
      </Card>
    </Box>
  );
};

export default CoreCuentasPage;
