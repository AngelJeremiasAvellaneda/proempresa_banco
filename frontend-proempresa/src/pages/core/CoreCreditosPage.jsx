import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, MenuItem, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, InputAdornment, LinearProgress, Tooltip, IconButton,
} from '@mui/material';
import FilterListIcon from '@mui/icons-material/FilterList';
import VisibilityIcon from '@mui/icons-material/Visibility';
import { useNavigate } from 'react-router-dom';
import { creditosApi } from '../../api/creditosApi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import StatusChip from '../../components/common/StatusChip';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2 })}`;

const ESTADOS_CREDITO = ['ACTIVO', 'CANCELADO', 'JUDICIAL', 'CASTIGADO'];
const BANDAS_MORA = ['Normal', 'Preventiva', 'Temprana', 'Tardia', 'Judicial', 'Castigo'];

const CoreCreditosPage = () => {
  const navigate = useNavigate();
  const [creditos, setCreditos] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit] = useState(20);
  const [estado, setEstado] = useState('');
  const [bandaMora, setBandaMora] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchCreditos = useCallback(async () => {
    setLoading(true);
    try {
      const res = await creditosApi.getAllCreditos({ page: page + 1, limit, estado: estado || undefined, banda_mora: bandaMora || undefined });
      setCreditos(res.data.data);
      setTotal(res.data.pagination?.total || 0);
    } catch { toast.error('No se pudieron cargar los créditos.'); }
    finally { setLoading(false); }
  }, [page, limit, estado, bandaMora]);

  useEffect(() => { fetchCreditos(); }, [fetchCreditos]);

  return (
    <Box>
      <PageHeader
        title="Cartera de Créditos"
        subtitle={`${total} créditos registrados`}
        breadcrumbs={[{ label: 'Core Bancario' }, { label: 'Créditos' }]}
      />
      <Card>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
            <TextField select label="Estado" value={estado} onChange={(e) => { setEstado(e.target.value); setPage(0); }}
              size="small" sx={{ minWidth: 160 }}
              InputProps={{ startAdornment: <InputAdornment position="start"><FilterListIcon fontSize="small" /></InputAdornment> }}>
              <MenuItem value="">Todos</MenuItem>
              {ESTADOS_CREDITO.map((e) => <MenuItem key={e} value={e}>{e}</MenuItem>)}
            </TextField>
            <TextField select label="Banda de Mora" value={bandaMora} onChange={(e) => { setBandaMora(e.target.value); setPage(0); }}
              size="small" sx={{ minWidth: 180 }}>
              <MenuItem value="">Todas las bandas</MenuItem>
              {BANDAS_MORA.map((b) => <MenuItem key={b} value={b}>{b}</MenuItem>)}
            </TextField>
          </Box>
          {loading && <LinearProgress sx={{ mb: 1 }} />}
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Cliente</TableCell>
                  <TableCell>DNI</TableCell>
                  <TableCell>Producto</TableCell>
                  <TableCell align="right">Monto</TableCell>
                  <TableCell align="right">Saldo Capital</TableCell>
                  <TableCell align="right">TEA</TableCell>
                  <TableCell align="right">Cuota</TableCell>
                  <TableCell>Estado</TableCell>
                  <TableCell>Mora</TableCell>
                  <TableCell align="center">Acción</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {creditos.length === 0 && !loading ? (
                  <TableRow><TableCell colSpan={10} align="center" sx={{ py: 4, color: 'text.secondary' }}>Sin créditos</TableCell></TableRow>
                ) : creditos.map((cr) => (
                  <TableRow key={cr.id} hover>
                    <TableCell sx={{ fontSize: '0.8rem', fontWeight: 500 }}>{cr.clientes?.nombres} {cr.clientes?.apellidos}</TableCell>
                    <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.8rem' }}>{cr.clientes?.dni}</TableCell>
                    <TableCell sx={{ fontSize: '0.8rem' }}>{cr.productos?.nombre}</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.85rem' }}>{formatCurrency(cr.monto)}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{formatCurrency(cr.saldo_capital)}</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{(Number(cr.tea) * 100).toFixed(1)}%</TableCell>
                    <TableCell align="right" sx={{ fontSize: '0.8rem' }}>{formatCurrency(cr.cuota_mensual)}</TableCell>
                    <TableCell><StatusChip status={cr.estado} /></TableCell>
                    <TableCell><StatusChip status={cr.banda_mora} /></TableCell>
                    <TableCell align="center">
                      <Tooltip title="Ver detalle">
                        <IconButton size="small" onClick={() => navigate(`/core/creditos/${cr.id}`)}>
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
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

export default CoreCreditosPage;
