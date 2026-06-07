import React, { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, TextField, Button,
  Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Slider, InputAdornment, Divider, Alert, CircularProgress, Chip,
} from '@mui/material';
import CalculateIcon from '@mui/icons-material/Calculate';
import { useNavigate } from 'react-router-dom';
import { creditosApi } from '../../api/creditosApi';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';

const formatCurrency = (val) =>
  `S/ ${Number(val || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const SimuladorPage = () => {
  const navigate = useNavigate();
  const [monto, setMonto] = useState(5000);
  const [plazo, setPlazo] = useState(12);
  const [tea, setTea] = useState(32);
  const [resultado, setResultado] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSimular = async () => {
    setLoading(true);
    try {
      const res = await creditosApi.simular({ monto, plazoMeses: plazo, tea: tea / 100 });
      setResultado(res.data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al simular.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box>
      <PageHeader
        title="Simulador de Crédito"
        subtitle="Calcule su cuota mensual antes de solicitar su crédito"
        breadcrumbs={[
          { label: 'Inicio', path: '/dashboard' },
          { label: 'Créditos', path: '/creditos' },
          { label: 'Simulador' },
        ]}
      />

      <Grid container spacing={3}>
        {/* Parameters */}
        <Grid item xs={12} md={5}>
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 3 }}>
                <CalculateIcon sx={{ mr: 1, verticalAlign: 'middle', color: 'primary.main' }} />
                Parámetros del Crédito
              </Typography>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" fontWeight={600}>Monto a solicitar</Typography>
                  <Chip label={formatCurrency(monto)} color="primary" size="small" />
                </Box>
                <Slider
                  value={monto}
                  onChange={(_, v) => setMonto(v)}
                  min={500}
                  max={80000}
                  step={500}
                  marks={[
                    { value: 500, label: 'S/ 500' },
                    { value: 10000, label: 'S/ 10K' },
                    { value: 30000, label: 'S/ 30K' },
                    { value: 80000, label: 'S/ 80K' },
                  ]}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(v) => `S/ ${v.toLocaleString('es-PE')}`}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" fontWeight={600}>Plazo (meses)</Typography>
                  <Chip label={`${plazo} meses`} color="secondary" size="small" />
                </Box>
                <Slider
                  value={plazo}
                  onChange={(_, v) => setPlazo(v)}
                  min={6}
                  max={84}
                  step={6}
                  marks={[
                    { value: 6, label: '6m' },
                    { value: 24, label: '24m' },
                    { value: 48, label: '48m' },
                    { value: 84, label: '84m' },
                  ]}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(v) => `${v} meses`}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography variant="body2" fontWeight={600}>TEA (%)</Typography>
                  <Chip label={`${tea}% anual`} size="small" sx={{ bgcolor: '#1E844918', color: '#1E8449' }} />
                </Box>
                <Slider
                  value={tea}
                  onChange={(_, v) => setTea(v)}
                  min={10}
                  max={60}
                  step={0.5}
                  marks={[
                    { value: 10, label: '10%' },
                    { value: 32, label: '32%' },
                    { value: 60, label: '60%' },
                  ]}
                  valueLabelDisplay="auto"
                  valueLabelFormat={(v) => `${v}%`}
                  color="success"
                />
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSimular}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <CalculateIcon />}
                sx={{ py: 1.5 }}
              >
                {loading ? 'Calculando...' : 'Calcular Cuota'}
              </Button>
            </CardContent>
          </Card>
        </Grid>

        {/* Results */}
        <Grid item xs={12} md={7}>
          {resultado ? (
            <Box>
              <Card sx={{ mb: 2, border: '2px solid', borderColor: 'primary.main' }}>
                <CardContent>
                  <Typography variant="h6" fontWeight={700} color="primary.main" sx={{ mb: 2 }}>
                    Resultado de Simulación
                  </Typography>
                  <Grid container spacing={2}>
                    {[
                      { label: 'Cuota Mensual', value: formatCurrency(resultado.cuota_mensual), color: '#1B4F72', big: true },
                      { label: 'Monto Solicitado', value: formatCurrency(resultado.monto), color: '#2E86C1' },
                      { label: 'Total a Pagar', value: formatCurrency(resultado.total_a_pagar), color: '#7D3C98' },
                      { label: 'Total Interés', value: formatCurrency(resultado.total_interes), color: '#D35400' },
                      { label: 'TEA', value: `${resultado.tea}%`, color: '#1E8449' },
                      { label: 'Plazo', value: `${resultado.plazo_meses} meses`, color: '#117A65' },
                    ].map((item) => (
                      <Grid item xs={6} sm={4} key={item.label}>
                        <Box
                          sx={{
                            p: 1.5,
                            textAlign: 'center',
                            bgcolor: `${item.color}10`,
                            borderRadius: 2,
                            border: item.big ? `2px solid ${item.color}` : 'none',
                          }}
                        >
                          <Typography variant="caption" color="text.secondary" display="block">{item.label}</Typography>
                          <Typography
                            variant={item.big ? 'h5' : 'body1'}
                            fontWeight={700}
                            color={item.color}
                          >
                            {item.value}
                          </Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>

                  <Alert severity="info" sx={{ mt: 2, fontSize: '0.8rem' }}>
                    Simulación calculada con el método francés (cuota fija). La tasa puede variar
                    según el perfil crediticio del solicitante.
                  </Alert>

                  <Button
                    fullWidth
                    variant="contained"
                    sx={{ mt: 2 }}
                    onClick={() => navigate('/creditos/solicitar')}
                  >
                    Solicitar este Crédito
                  </Button>
                </CardContent>
              </Card>

              {/* Preview schedule */}
              {resultado.cronograma_preview && (
                <Card>
                  <CardContent>
                    <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>
                      Primeras Cuotas (Vista Previa)
                    </Typography>
                    <TableContainer>
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>N°</TableCell>
                            <TableCell>Vencimiento</TableCell>
                            <TableCell align="right">Capital</TableCell>
                            <TableCell align="right">Interés</TableCell>
                            <TableCell align="right">Cuota</TableCell>
                            <TableCell align="right">Saldo</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {resultado.cronograma_preview.map((c) => (
                            <TableRow key={c.numero_cuota} hover>
                              <TableCell>{c.numero_cuota}</TableCell>
                              <TableCell>{c.fecha_vencimiento}</TableCell>
                              <TableCell align="right">{formatCurrency(c.capital)}</TableCell>
                              <TableCell align="right">{formatCurrency(c.interes)}</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700, color: 'primary.main' }}>{formatCurrency(c.cuota_total)}</TableCell>
                              <TableCell align="right">{formatCurrency(c.saldo_pendiente)}</TableCell>
                            </TableRow>
                          ))}
                          <TableRow>
                            <TableCell colSpan={6} align="center" sx={{ color: 'text.secondary', fontStyle: 'italic', fontSize: '0.75rem' }}>
                              ... y {resultado.plazo_meses - 3} cuotas más
                            </TableCell>
                          </TableRow>
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </CardContent>
                </Card>
              )}
            </Box>
          ) : (
            <Card sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: 300 }}>
              <Box sx={{ textAlign: 'center', p: 4 }}>
                <CalculateIcon sx={{ fontSize: 64, color: 'grey.300', mb: 2 }} />
                <Typography variant="h6" color="text.secondary" fontWeight={500}>
                  Configure los parámetros y presione
                </Typography>
                <Typography variant="h6" color="primary.main" fontWeight={700}>
                  "Calcular Cuota"
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  para ver el resultado de su simulación
                </Typography>
              </Box>
            </Card>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default SimuladorPage;
