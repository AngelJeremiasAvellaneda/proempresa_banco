import React, { useEffect, useState, useCallback } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  TablePagination, InputAdornment, LinearProgress, Chip,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import FilterListOffIcon from '@mui/icons-material/FilterListOff';
import api from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';

const RESULTADO_COLOR = {
  EXITO: 'success',
  ERROR: 'error',
  ADVERTENCIA: 'warning',
};

const AuditoriaPage = () => {
  const [logs, setLogs] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [limit] = useState(25);
  const [loading, setLoading] = useState(true);

  // Filtros
  const [usuario, setUsuario] = useState('');
  const [desde, setDesde] = useState('');
  const [hasta, setHasta] = useState('');

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/auditoria', {
        params: {
          page: page + 1,
          limit,
          usuario_id: usuario || undefined,
          desde: desde || undefined,
          hasta: hasta || undefined,
        },
      });
      setLogs(res.data.data);
      setTotal(res.data.pagination?.total || 0);
    } catch {
      toast.error('No se pudo cargar el log de auditoría.');
    } finally {
      setLoading(false);
    }
  }, [page, limit, usuario, desde, hasta]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const handleSearch = () => {
    setPage(0);
    fetchLogs();
  };

  const handleClearFilters = () => {
    setUsuario('');
    setDesde('');
    setHasta('');
    setPage(0);
  };

  return (
    <Box>
      <PageHeader
        title="Auditoría del Sistema"
        subtitle={`${total} registros de auditoría`}
        breadcrumbs={[{ label: 'Administración' }, { label: 'Auditoría' }]}
      />

      <Card>
        <CardContent>
          {/* Filtros */}
          <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            <TextField
              label="Usuario ID"
              placeholder="UUID o nombre de usuario"
              value={usuario}
              onChange={(e) => setUsuario(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              size="small"
              sx={{ minWidth: 220 }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              label="Desde"
              type="date"
              value={desde}
              onChange={(e) => setDesde(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              label="Hasta"
              type="date"
              value={hasta}
              onChange={(e) => setHasta(e.target.value)}
              size="small"
              InputLabelProps={{ shrink: true }}
            />
            <Button variant="contained" onClick={handleSearch} size="small">
              Filtrar
            </Button>
            <Button
              variant="outlined"
              onClick={handleClearFilters}
              size="small"
              startIcon={<FilterListOffIcon />}
            >
              Limpiar
            </Button>
          </Box>

          {loading && <LinearProgress sx={{ mb: 1 }} />}

          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Fecha / Hora</TableCell>
                  <TableCell>Usuario</TableCell>
                  <TableCell>Acción</TableCell>
                  <TableCell>Entidad</TableCell>
                  <TableCell>Entidad ID</TableCell>
                  <TableCell>Resultado</TableCell>
                  <TableCell>IP</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {logs.length === 0 && !loading ? (
                  <TableRow>
                    <TableCell colSpan={7} align="center" sx={{ py: 4, color: 'text.secondary' }}>
                      No se encontraron registros de auditoría
                    </TableCell>
                  </TableRow>
                ) : (
                  logs.map((log, idx) => (
                    <TableRow key={log.id || idx} hover>
                      <TableCell sx={{ fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                        {log.fecha
                          ? new Date(log.fecha).toLocaleString('es-PE')
                          : new Date(log.created_at).toLocaleString('es-PE')}
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem' }}>
                        <Typography variant="caption" display="block" fontWeight={600}>
                          {log.usuario?.nombre || log.usuario?.email || '—'}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ fontFamily: 'monospace', fontSize: '0.7rem' }}
                        >
                          {log.usuario_id ? `${log.usuario_id.slice(0, 12)}...` : '—'}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={log.accion}
                          size="small"
                          variant="outlined"
                          sx={{ fontSize: '0.68rem', fontWeight: 600 }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontSize: '0.8rem', fontWeight: 500 }}>
                        {log.entidad || '—'}
                      </TableCell>
                      <TableCell
                        sx={{ fontFamily: 'monospace', fontSize: '0.75rem', color: 'text.secondary' }}
                      >
                        {log.entidad_id
                          ? `${String(log.entidad_id).slice(0, 8)}...`
                          : '—'}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={log.resultado || 'EXITO'}
                          size="small"
                          color={RESULTADO_COLOR[log.resultado] || 'default'}
                          sx={{ fontSize: '0.68rem', fontWeight: 700 }}
                        />
                      </TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: '0.78rem' }}>
                        {log.ip || '—'}
                      </TableCell>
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
            rowsPerPageOptions={[25]}
            onPageChange={(_, p) => setPage(p)}
            labelDisplayedRows={({ from, to, count }) => `${from}–${to} de ${count}`}
          />
        </CardContent>
      </Card>
    </Box>
  );
};

export default AuditoriaPage;
