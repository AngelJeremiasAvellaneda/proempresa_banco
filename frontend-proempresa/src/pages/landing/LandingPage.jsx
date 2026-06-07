import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box, Container, Typography, Button, Grid, Card, CardContent,
  AppBar, Toolbar, IconButton, Drawer, List, ListItem, ListItemText,
  Chip, Avatar, Accordion, AccordionSummary, AccordionDetails,
  TextField, InputAdornment, Slider, Divider, useScrollTrigger,
  Fade, Tabs, Tab, Paper,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import AccountBalanceIcon from '@mui/icons-material/AccountBalance';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import PhoneIcon from '@mui/icons-material/Phone';
import EmailIcon from '@mui/icons-material/Email';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import CalculateIcon from '@mui/icons-material/Calculate';
import PeopleIcon from '@mui/icons-material/People';
import StarIcon from '@mui/icons-material/Star';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ProempresaLogo from '../../components/common/ProempresaLogo';

// ── Colores institucionales ──────────────────────────────────────────
const PE_GREEN    = '#4CAF50';   // verde Proempresa
const PE_DKGREEN  = '#2E7D32';   // verde oscuro
const PE_YELLOW   = '#FDD835';   // amarillo Proempresa
const PE_DARK     = '#1A1A2E';   // fondo oscuro
const PE_GRAY     = '#F5F7FA';   // fondo claro

// ── Navbar ───────────────────────────────────────────────────────────
const Navbar = () => {
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const trigger = useScrollTrigger({ disableHysteresis: true, threshold: 50 });

  const navLinks = [
    { label: 'Inicio', href: '#inicio' },
    { label: 'Productos', href: '#productos' },
    { label: 'Simulador', href: '#simulador' },
    { label: 'Nosotros', href: '#nosotros' },
    { label: 'Agencias', href: '#agencias' },
    { label: 'Contacto', href: '#contacto' },
  ];

  const scrollTo = (id) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
    setMobileOpen(false);
  };

  return (
    <>
      <AppBar
        position="fixed"
        elevation={trigger ? 4 : 0}
        sx={{
          bgcolor: trigger ? 'white' : 'transparent',
          backdropFilter: trigger ? 'blur(12px)' : 'none',
          transition: 'all 0.3s ease',
          borderBottom: trigger ? '1px solid #e0e0e0' : 'none',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar sx={{ py: 1, gap: 2 }}>
            {/* Logo */}
            <Box
              sx={{ display: 'flex', alignItems: 'center', gap: 1.5, cursor: 'pointer', flexGrow: { xs: 1, md: 0 } }}
              onClick={() => scrollTo('#inicio')}
            >
              <ProempresaLogo size={36} />
              <Box>
                <Typography variant="subtitle1" fontWeight={800} sx={{ color: PE_DKGREEN, lineHeight: 1.1, fontSize: '1rem' }}>
                  financiera
                </Typography>
                <Typography variant="subtitle1" fontWeight={900} sx={{ color: PE_GREEN, lineHeight: 1.1, fontSize: '1.1rem', letterSpacing: '-0.5px' }}>
                  ProEmpresa
                </Typography>
              </Box>
            </Box>

            {/* Desktop links */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flexGrow: 1, justifyContent: 'center' }}>
              {navLinks.map((l) => (
                <Button
                  key={l.label}
                  onClick={() => scrollTo(l.href)}
                  sx={{
                    color: trigger ? '#333' : 'white',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    px: 1.5,
                    '&:hover': { color: PE_GREEN, bgcolor: 'transparent' },
                    transition: 'color 0.2s',
                  }}
                >
                  {l.label}
                </Button>
              ))}
            </Box>

            {/* CTA Buttons */}
            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 1 }}>
              <Button
                variant="outlined"
                onClick={() => navigate('/login')}
                sx={{
                  borderColor: trigger ? PE_GREEN : 'white',
                  color: trigger ? PE_GREEN : 'white',
                  fontWeight: 700,
                  '&:hover': { borderColor: PE_GREEN, bgcolor: `${PE_GREEN}15` },
                }}
              >
                Iniciar Sesión
              </Button>
              <Button
                variant="contained"
                onClick={() => scrollTo('#simulador')}
                sx={{
                  bgcolor: PE_GREEN,
                  fontWeight: 700,
                  '&:hover': { bgcolor: PE_DKGREEN },
                  boxShadow: '0 4px 14px rgba(76,175,80,0.4)',
                }}
              >
                Simula tu crédito
              </Button>
            </Box>

            {/* Mobile menu */}
            <IconButton
              sx={{ display: { md: 'none' }, color: trigger ? '#333' : 'white' }}
              onClick={() => setMobileOpen(true)}
            >
              <MenuIcon />
            </IconButton>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Mobile Drawer */}
      <Drawer anchor="right" open={mobileOpen} onClose={() => setMobileOpen(false)}>
        <Box sx={{ width: 280, pt: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', px: 2, mb: 2 }}>
            <Typography variant="h6" fontWeight={700} color={PE_GREEN}>ProEmpresa</Typography>
            <IconButton onClick={() => setMobileOpen(false)}><CloseIcon /></IconButton>
          </Box>
          <Divider />
          <List>
            {navLinks.map((l) => (
              <ListItem key={l.label} button onClick={() => scrollTo(l.href)}>
                <ListItemText primary={l.label} primaryTypographyProps={{ fontWeight: 600 }} />
              </ListItem>
            ))}
          </List>
          <Divider />
          <Box sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button fullWidth variant="outlined" color="success" onClick={() => navigate('/login')}>Iniciar Sesión</Button>
            <Button fullWidth variant="contained" sx={{ bgcolor: PE_GREEN }} onClick={() => { navigate('/login'); setMobileOpen(false); }}>
              Simula tu crédito
            </Button>
          </Box>
        </Box>
      </Drawer>
    </>
  );
};

// ── Hero Section ──────────────────────────────────────────────────────
const HeroSection = () => {
  const navigate = useNavigate();

  return (
    <Box
      id="inicio"
      sx={{
        minHeight: '100vh',
        background: `linear-gradient(135deg, ${PE_DKGREEN} 0%, #1B5E20 40%, #2E7D32 70%, #388E3C 100%)`,
        display: 'flex',
        alignItems: 'center',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Decorative circles */}
      {[
        { size: 500, top: -100, right: -100, opacity: 0.06 },
        { size: 300, top: '30%', right: '5%', opacity: 0.08 },
        { size: 200, bottom: '10%', left: '10%', opacity: 0.06 },
      ].map((c, i) => (
        <Box
          key={i}
          sx={{
            position: 'absolute',
            width: c.size,
            height: c.size,
            borderRadius: '50%',
            bgcolor: 'white',
            opacity: c.opacity,
            top: c.top,
            right: c.right,
            bottom: c.bottom,
            left: c.left,
            pointerEvents: 'none',
          }}
        />
      ))}

      {/* Yellow accent bar */}
      <Box sx={{ position: 'absolute', top: 0, left: 0, width: 6, height: '100%', bgcolor: PE_YELLOW }} />

      <Container maxWidth="xl" sx={{ pt: 12, pb: 8 }}>
        <Grid container spacing={6} alignItems="center">
          <Grid item xs={12} md={6}>
            <Chip
              label="✅ +25 años impulsando microempresas en el Perú"
              sx={{ bgcolor: `${PE_YELLOW}30`, color: PE_YELLOW, fontWeight: 700, mb: 3, fontSize: '0.8rem' }}
            />
            <Typography
              variant="h2"
              fontWeight={900}
              color="white"
              sx={{ fontSize: { xs: '2.2rem', md: '3.2rem' }, lineHeight: 1.15, mb: 2 }}
            >
              Impulsamos el{' '}
              <Box component="span" sx={{ color: PE_YELLOW }}>crecimiento</Box>
              {' '}de tu negocio
            </Typography>
            <Typography variant="h6" sx={{ color: 'rgba(255,255,255,0.85)', fontWeight: 300, mb: 4, maxWidth: 480, lineHeight: 1.7 }}>
              Créditos rápidos, seguros de ahorro y servicios financieros diseñados para microempresarios
              y pequeños empresarios del Perú.
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<ArrowForwardIcon />}
                onClick={() => navigate('/login')}
                sx={{
                  bgcolor: PE_YELLOW,
                  color: PE_DARK,
                  fontWeight: 800,
                  px: 4,
                  py: 1.8,
                  fontSize: '1rem',
                  '&:hover': { bgcolor: '#F9A825', transform: 'translateY(-2px)' },
                  boxShadow: '0 6px 20px rgba(253,216,53,0.5)',
                  transition: 'all 0.2s',
                }}
              >
                Solicitar crédito
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => document.querySelector('#simulador')?.scrollIntoView({ behavior: 'smooth' })}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  fontWeight: 700,
                  px: 4,
                  py: 1.8,
                  '&:hover': { borderColor: PE_YELLOW, color: PE_YELLOW, bgcolor: 'transparent' },
                }}
              >
                Simular cuota
              </Button>
            </Box>

            {/* Stats */}
            <Grid container spacing={3} sx={{ mt: 5 }}>
              {[
                { value: '+500K', label: 'Clientes atendidos' },
                { value: '+60', label: 'Agencias a nivel nacional' },
                { value: '25+', label: 'Años de experiencia' },
                { value: '98%', label: 'Satisfacción del cliente' },
              ].map((s) => (
                <Grid item xs={6} sm={3} key={s.label}>
                  <Box sx={{ textAlign: 'center' }}>
                    <Typography variant="h4" fontWeight={900} color={PE_YELLOW}>{s.value}</Typography>
                    <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.75rem' }}>
                      {s.label}
                    </Typography>
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Grid>

          {/* Hero card */}
          <Grid item xs={12} md={6} sx={{ display: { xs: 'none', md: 'flex' }, justifyContent: 'center' }}>
            <Card
              sx={{
                maxWidth: 400,
                width: '100%',
                borderRadius: 4,
                boxShadow: '0 24px 64px rgba(0,0,0,0.3)',
                overflow: 'visible',
                position: 'relative',
              }}
            >
              <Box sx={{ bgcolor: PE_DKGREEN, p: 3, borderRadius: '16px 16px 0 0' }}>
                <Typography variant="subtitle2" sx={{ color: 'rgba(255,255,255,0.7)', mb: 0.5 }}>
                  Tu crédito disponible
                </Typography>
                <Typography variant="h3" fontWeight={900} color="white">S/ 15,000</Typography>
                <Typography variant="caption" sx={{ color: PE_YELLOW }}>✅ Pre-aprobado en 24 horas</Typography>
              </Box>
              <CardContent sx={{ p: 3 }}>
                {[
                  { label: 'Cuota mensual', value: 'S/ 487.50' },
                  { label: 'Plazo', value: '36 meses' },
                  { label: 'TEA', value: '28% anual' },
                  { label: 'Sin garantías', value: 'Microempresa' },
                ].map((item) => (
                  <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: '1px solid #f0f0f0' }}>
                    <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                    <Typography variant="body2" fontWeight={700}>{item.value}</Typography>
                  </Box>
                ))}
                <Button
                  fullWidth
                  variant="contained"
                  sx={{ mt: 2.5, bgcolor: PE_GREEN, fontWeight: 700, py: 1.5, '&:hover': { bgcolor: PE_DKGREEN } }}
                  onClick={() => navigate('/login')}
                >
                  Solicitar ahora
                </Button>
              </CardContent>

              {/* Floating badge */}
              <Box
                sx={{
                  position: 'absolute',
                  top: -16,
                  right: -16,
                  bgcolor: PE_YELLOW,
                  borderRadius: '50%',
                  width: 72,
                  height: 72,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 16px rgba(253,216,53,0.5)',
                }}
              >
                <Typography variant="caption" fontWeight={900} color={PE_DARK} lineHeight={1}>RÁPIDO</Typography>
                <Typography variant="caption" fontWeight={900} color={PE_DARK} lineHeight={1}>Y FÁCIL</Typography>
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Container>

      {/* Wave bottom */}
      <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0 }}>
        <svg viewBox="0 0 1440 60" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M0,40 C360,80 1080,0 1440,40 L1440,60 L0,60 Z" fill={PE_GRAY} />
        </svg>
      </Box>
    </Box>
  );
};

// ── Productos Section ─────────────────────────────────────────────────
const ProductosSection = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);

  const negocios = [
    {
      icon: '🏪',
      title: 'Crédito Microempresa',
      desc: 'Para negocios con ventas mensuales hasta S/ 30,000. Sin garantías hipotecarias.',
      monto: 'Hasta S/ 30,000',
      plazo: '6 a 48 meses',
      tasa: 'Desde 28% TEA',
      color: PE_GREEN,
      features: ['Sin garantía hipotecaria', 'Aprobación en 24h', 'Desembolso inmediato'],
    },
    {
      icon: '🏭',
      title: 'Crédito Pequeña Empresa',
      desc: 'Financia el crecimiento de tu pequeña empresa con montos mayores.',
      monto: 'Hasta S/ 80,000',
      plazo: '12 a 60 meses',
      tasa: 'Desde 24% TEA',
      color: '#1976D2',
      features: ['Montos flexibles', 'Plazo extendido', 'Asesoría personalizada'],
    },
    {
      icon: '🏢',
      title: 'Crédito Mediana Empresa',
      desc: 'Soluciones de financiamiento para medianas empresas en crecimiento.',
      monto: 'Hasta S/ 300,000',
      plazo: '12 a 84 meses',
      tasa: 'Desde 22% TEA',
      color: '#7B1FA2',
      features: ['Alto monto', 'Largo plazo', 'Tasas preferenciales'],
    },
  ];

  const personas = [
    {
      icon: '👤',
      title: 'Crédito Personal',
      desc: 'Para tus necesidades personales: educación, viaje, salud o lo que necesites.',
      monto: 'Hasta S/ 20,000',
      plazo: '3 a 36 meses',
      tasa: 'Desde 32% TEA',
      color: '#E64A19',
      features: ['Libre disponibilidad', 'Sin aval', 'Online 100%'],
    },
    {
      icon: '🏦',
      title: 'Cuenta de Ahorros',
      desc: 'Ahorra con tranquilidad y haz crecer tu dinero con nuestras cuentas.',
      monto: 'Sin monto mínimo',
      plazo: 'Sin plazo fijo',
      tasa: 'Hasta 4.5% TEA',
      color: '#00796B',
      features: ['Sin comisiones', 'Libre disponibilidad', 'Home Banking incluido'],
    },
    {
      icon: '📅',
      title: 'Depósito a Plazo Fijo',
      desc: 'Invierte tu dinero y obtén la mejor tasa del mercado.',
      monto: 'Desde S/ 1,000',
      plazo: '3 a 24 meses',
      tasa: 'Hasta 6% TEA',
      color: '#F57F17',
      features: ['Alta rentabilidad', 'Capital garantizado', 'Renovación automática'],
    },
  ];

  const items = tabValue === 0 ? negocios : personas;

  return (
    <Box id="productos" sx={{ bgcolor: PE_GRAY, py: { xs: 8, md: 12 } }}>
      <Container maxWidth="xl">
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Chip label="Nuestros Productos" sx={{ bgcolor: `${PE_GREEN}20`, color: PE_DKGREEN, fontWeight: 700, mb: 2 }} />
          <Typography variant="h3" fontWeight={800} color={PE_DARK} gutterBottom>
            Soluciones para cada necesidad
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 500, mx: 'auto' }}>
            Productos financieros diseñados para microempresarios, pequeños empresarios y personas naturales del Perú.
          </Typography>
        </Box>

        {/* Tabs Negocios / Personas */}
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 5 }}>
          <Paper elevation={0} sx={{ borderRadius: 10, p: 0.5, bgcolor: 'white', border: '1px solid #e0e0e0' }}>
            <Tabs
              value={tabValue}
              onChange={(_, v) => setTabValue(v)}
              TabIndicatorProps={{ style: { display: 'none' } }}
            >
              {['🏪 Negocios', '👤 Personas'].map((label, i) => (
                <Tab
                  key={label}
                  label={label}
                  sx={{
                    borderRadius: 8,
                    fontWeight: 700,
                    minWidth: 140,
                    bgcolor: tabValue === i ? PE_GREEN : 'transparent',
                    color: tabValue === i ? 'white !important' : 'text.secondary',
                    transition: 'all 0.2s',
                  }}
                />
              ))}
            </Tabs>
          </Paper>
        </Box>

        <Grid container spacing={3}>
          {items.map((prod) => (
            <Grid item xs={12} md={4} key={prod.title}>
              <Card
                sx={{
                  height: '100%',
                  borderRadius: 3,
                  boxShadow: '0 4px 24px rgba(0,0,0,0.08)',
                  border: `2px solid transparent`,
                  transition: 'all 0.25s ease',
                  '&:hover': {
                    transform: 'translateY(-6px)',
                    border: `2px solid ${prod.color}`,
                    boxShadow: `0 12px 32px ${prod.color}30`,
                  },
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box sx={{ fontSize: '2.5rem', mb: 1.5 }}>{prod.icon}</Box>
                  <Typography variant="h6" fontWeight={800} color={PE_DARK} gutterBottom>
                    {prod.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5, lineHeight: 1.7 }}>
                    {prod.desc}
                  </Typography>

                  <Grid container spacing={1} sx={{ mb: 2.5 }}>
                    {[
                      { label: 'Monto', value: prod.monto },
                      { label: 'Plazo', value: prod.plazo },
                      { label: 'Tasa', value: prod.tasa },
                    ].map((d) => (
                      <Grid item xs={12} key={d.label}>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.5, borderBottom: '1px dashed #e0e0e0' }}>
                          <Typography variant="caption" color="text.secondary">{d.label}</Typography>
                          <Typography variant="caption" fontWeight={700} color={prod.color}>{d.value}</Typography>
                        </Box>
                      </Grid>
                    ))}
                  </Grid>

                  {prod.features.map((f) => (
                    <Box key={f} sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                      <CheckCircleIcon sx={{ color: prod.color, fontSize: 16 }} />
                      <Typography variant="caption" fontWeight={600}>{f}</Typography>
                    </Box>
                  ))}

                  <Button
                    fullWidth
                    variant="contained"
                    sx={{ mt: 2.5, bgcolor: prod.color, fontWeight: 700, py: 1.2, '&:hover': { filter: 'brightness(0.9)' } }}
                    onClick={() => navigate('/login')}
                  >
                    Solicitar
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

// ── Simulador Section ─────────────────────────────────────────────────
const SimuladorSection = () => {
  const navigate = useNavigate();
  const [monto, setMonto] = useState(10000);
  const [plazo, setPlazo] = useState(24);
  const [tea] = useState(0.28);

  const calcCuota = () => {
    const tm = tea / 12;
    return Math.round((monto * (tm * Math.pow(1 + tm, plazo))) / (Math.pow(1 + tm, plazo) - 1) * 100) / 100;
  };

  const cuota = calcCuota();
  const totalPagar = Math.round(cuota * plazo * 100) / 100;
  const totalInteres = Math.round((totalPagar - monto) * 100) / 100;

  return (
    <Box
      id="simulador"
      sx={{
        py: { xs: 8, md: 12 },
        background: `linear-gradient(135deg, ${PE_DARK} 0%, #162032 100%)`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <Box sx={{ position: 'absolute', top: '10%', right: '-5%', width: 400, height: 400, borderRadius: '50%', bgcolor: `${PE_GREEN}08`, pointerEvents: 'none' }} />

      <Container maxWidth="xl">
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Chip icon={<CalculateIcon sx={{ fontSize: 16 }} />} label="Simulador de Crédito"
            sx={{ bgcolor: `${PE_GREEN}25`, color: PE_YELLOW, fontWeight: 700, mb: 2 }} />
          <Typography variant="h3" fontWeight={800} color="white" gutterBottom>
            Calcula tu cuota en segundos
          </Typography>
          <Typography variant="body1" sx={{ color: 'rgba(255,255,255,0.7)', maxWidth: 500, mx: 'auto' }}>
            Sin compromisos. Conoce exactamente cuánto pagarás antes de solicitar tu crédito.
          </Typography>
        </Box>

        <Grid container spacing={4} justifyContent="center">
          <Grid item xs={12} md={6}>
            <Card sx={{ bgcolor: 'rgba(255,255,255,0.05)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 3, p: 4 }}>
              {/* Monto */}
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography color="rgba(255,255,255,0.8)" fontWeight={600}>Monto a solicitar</Typography>
                  <Chip label={`S/ ${monto.toLocaleString('es-PE')}`} sx={{ bgcolor: PE_GREEN, color: 'white', fontWeight: 700 }} />
                </Box>
                <Slider
                  value={monto}
                  onChange={(_, v) => setMonto(v)}
                  min={500} max={80000} step={500}
                  sx={{ color: PE_GREEN, '& .MuiSlider-thumb': { boxShadow: `0 0 0 8px ${PE_GREEN}30` } }}
                />
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography variant="caption" color="rgba(255,255,255,0.5)">S/ 500</Typography>
                  <Typography variant="caption" color="rgba(255,255,255,0.5)">S/ 80,000</Typography>
                </Box>
              </Box>

              {/* Plazo */}
              <Box sx={{ mb: 4 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Typography color="rgba(255,255,255,0.8)" fontWeight={600}>Plazo en meses</Typography>
                  <Chip label={`${plazo} meses`} sx={{ bgcolor: PE_YELLOW, color: PE_DARK, fontWeight: 700 }} />
                </Box>
                <Slider
                  value={plazo}
                  onChange={(_, v) => setPlazo(v)}
                  min={6} max={84} step={6}
                  marks={[{ value: 6, label: '6m' }, { value: 36, label: '36m' }, { value: 84, label: '84m' }]}
                  sx={{
                    color: PE_YELLOW,
                    '& .MuiSlider-markLabel': { color: 'rgba(255,255,255,0.5)', fontSize: '0.7rem' },
                  }}
                />
              </Box>

              <Box sx={{ p: 2, bgcolor: 'rgba(255,255,255,0.05)', borderRadius: 2, mb: 3 }}>
                <Typography variant="caption" color="rgba(255,255,255,0.5)">TEA referencial</Typography>
                <Typography color="white" fontWeight={700}>28% anual (método francés)</Typography>
              </Box>
            </Card>
          </Grid>

          {/* Resultado */}
          <Grid item xs={12} md={5}>
            <Card sx={{ bgcolor: 'white', borderRadius: 3, overflow: 'hidden', height: '100%' }}>
              <Box sx={{ bgcolor: PE_DKGREEN, p: 3, textAlign: 'center' }}>
                <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.8)', mb: 0.5 }}>Tu cuota mensual estimada</Typography>
                <Typography variant="h2" fontWeight={900} color="white">
                  S/ {cuota.toLocaleString('es-PE', { minimumFractionDigits: 2 })}
                </Typography>
                <Chip label="Método Francés (cuota fija)" size="small" sx={{ bgcolor: `${PE_YELLOW}30`, color: PE_YELLOW, mt: 1 }} />
              </Box>

              <CardContent sx={{ p: 3 }}>
                {[
                  { label: 'Monto solicitado', value: `S/ ${monto.toLocaleString('es-PE')}`, color: PE_DARK },
                  { label: 'Total a pagar', value: `S/ ${totalPagar.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`, color: PE_DKGREEN },
                  { label: 'Total intereses', value: `S/ ${totalInteres.toLocaleString('es-PE', { minimumFractionDigits: 2 })}`, color: '#E64A19' },
                  { label: 'Plazo', value: `${plazo} meses`, color: PE_DARK },
                  { label: 'TEA', value: '28% anual', color: PE_DARK },
                ].map((item) => (
                  <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', py: 1.2, borderBottom: '1px solid #f0f0f0' }}>
                    <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                    <Typography variant="body2" fontWeight={700} color={item.color}>{item.value}</Typography>
                  </Box>
                ))}

                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  endIcon={<ArrowForwardIcon />}
                  onClick={() => navigate('/login')}
                  sx={{ mt: 3, bgcolor: PE_GREEN, fontWeight: 700, py: 1.5, '&:hover': { bgcolor: PE_DKGREEN } }}
                >
                  Solicitar este crédito
                </Button>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mt: 1.5 }}>
                  * Simulación referencial. La tasa final depende del perfil crediticio.
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};

// ── Por qué elegirnos ──────────────────────────────────────────────────
const BeneficiosSection = () => (
  <Box sx={{ bgcolor: 'white', py: { xs: 8, md: 12 } }}>
    <Container maxWidth="xl">
      <Box sx={{ textAlign: 'center', mb: 7 }}>
        <Chip label="¿Por qué elegirnos?" sx={{ bgcolor: `${PE_GREEN}20`, color: PE_DKGREEN, fontWeight: 700, mb: 2 }} />
        <Typography variant="h3" fontWeight={800} color={PE_DARK}>
          La mejor opción para tu negocio
        </Typography>
      </Box>
      <Grid container spacing={4}>
        {[
          { icon: <SpeedIcon sx={{ fontSize: 32 }} />, title: 'Aprobación en 24 horas', desc: 'Proceso ágil y digital. Sube tus documentos desde el celular y recibe respuesta el mismo día.', color: PE_GREEN },
          { icon: <SecurityIcon sx={{ fontSize: 32 }} />, title: 'Sin garantías hipotecarias', desc: 'Para créditos microempresa no necesitas hipotecar tu casa. Tu negocio es tu garantía.', color: '#1976D2' },
          { icon: <PeopleIcon sx={{ fontSize: 32 }} />, title: 'Asesor personalizado', desc: '+500 asesores en todo el Perú listos para visitarte y acompañarte en el proceso.', color: '#7B1FA2' },
          { icon: <AccountBalanceIcon sx={{ fontSize: 32 }} />, title: 'Home Banking 24/7', desc: 'Gestiona tus cuentas, realiza transferencias y consulta movimientos desde cualquier dispositivo.', color: '#E64A19' },
          { icon: <TrendingUpIcon sx={{ fontSize: 32 }} />, title: 'Montos flexibles', desc: 'Desde S/ 500 hasta S/ 300,000 según tu capacidad de pago y necesidad de tu negocio.', color: '#F57F17' },
          { icon: <StarIcon sx={{ fontSize: 32 }} />, title: '25 años de experiencia', desc: 'Desde 1992 acompañando a microempresarios peruanos a alcanzar sus metas.', color: '#00796B' },
        ].map((b) => (
          <Grid item xs={12} sm={6} md={4} key={b.title}>
            <Box
              sx={{
                p: 3.5,
                borderRadius: 3,
                border: '1px solid #f0f0f0',
                height: '100%',
                transition: 'all 0.2s',
                '&:hover': { borderColor: b.color, transform: 'translateY(-4px)', boxShadow: `0 8px 24px ${b.color}20` },
              }}
            >
              <Avatar sx={{ bgcolor: `${b.color}15`, color: b.color, width: 56, height: 56, mb: 2 }}>{b.icon}</Avatar>
              <Typography variant="h6" fontWeight={700} color={PE_DARK} gutterBottom>{b.title}</Typography>
              <Typography variant="body2" color="text.secondary" lineHeight={1.7}>{b.desc}</Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Container>
  </Box>
);

// ── Nosotros ───────────────────────────────────────────────────────────
const NosotrosSection = () => (
  <Box id="nosotros" sx={{ bgcolor: PE_GRAY, py: { xs: 8, md: 12 } }}>
    <Container maxWidth="xl">
      <Grid container spacing={6} alignItems="center">
        <Grid item xs={12} md={6}>
          <Chip label="Sobre nosotros" sx={{ bgcolor: `${PE_GREEN}20`, color: PE_DKGREEN, fontWeight: 700, mb: 2 }} />
          <Typography variant="h3" fontWeight={800} color={PE_DARK} gutterBottom>
            Más de 25 años impulsando microempresas en el Perú
          </Typography>
          <Typography variant="body1" color="text.secondary" lineHeight={1.8} sx={{ mb: 3 }}>
            Financiera ProEmpresa nació en 1992 con una misión clara: democratizar el acceso al
            crédito para los microempresarios peruanos que habían sido excluidos del sistema
            financiero tradicional.
          </Typography>
          <Typography variant="body1" color="text.secondary" lineHeight={1.8} sx={{ mb: 4 }}>
            Hoy somos una institución financiera supervisada por la SBS, con presencia en más de
            60 agencias a nivel nacional, sirviendo a más de 500,000 clientes en todo el Perú.
          </Typography>
          <Grid container spacing={2}>
            {[
              { value: '1992', label: 'Año de fundación' },
              { value: '+60', label: 'Agencias' },
              { value: 'SBS', label: 'Supervisado por' },
              { value: 'AAA', label: 'Calificación' },
            ].map((s) => (
              <Grid item xs={6} key={s.label}>
                <Box sx={{ p: 2, bgcolor: 'white', borderRadius: 2, textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                  <Typography variant="h5" fontWeight={900} color={PE_GREEN}>{s.value}</Typography>
                  <Typography variant="caption" color="text.secondary">{s.label}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Grid>
        <Grid item xs={12} md={6}>
          {[
            { title: 'Misión', desc: 'Contribuir al desarrollo económico de los microempresarios y pequeños empresarios del Perú, brindándoles acceso a servicios financieros de calidad.' },
            { title: 'Visión', desc: 'Ser la institución financiera líder en el segmento microempresa del Perú, reconocida por su innovación, eficiencia y compromiso social.' },
            { title: 'Valores', desc: 'Integridad, compromiso con el cliente, innovación constante, responsabilidad social y trabajo en equipo.' },
          ].map((item) => (
            <Accordion key={item.title} elevation={0} sx={{ bgcolor: 'white', mb: 1.5, borderRadius: '12px !important', border: '1px solid #e0e0e0', '&:before': { display: 'none' } }}>
              <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: PE_GREEN }} />}>
                <Typography fontWeight={700} color={PE_DARK}>{item.title}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography variant="body2" color="text.secondary" lineHeight={1.8}>{item.desc}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Grid>
      </Grid>
    </Container>
  </Box>
);

// ── Agencias ───────────────────────────────────────────────────────────
const AgenciasSection = () => (
  <Box id="agencias" sx={{ bgcolor: 'white', py: { xs: 8, md: 12 } }}>
    <Container maxWidth="xl">
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Chip label="Red de Agencias" sx={{ bgcolor: `${PE_GREEN}20`, color: PE_DKGREEN, fontWeight: 700, mb: 2 }} />
        <Typography variant="h3" fontWeight={800} color={PE_DARK} gutterBottom>
          Presencia en todo el Perú
        </Typography>
        <Typography variant="body1" color="text.secondary">
          +60 agencias y puntos de atención a nivel nacional
        </Typography>
      </Box>
      <Grid container spacing={3}>
        {[
          { region: 'Lima Metropolitana', agencias: 22, ciudades: 'Lima, Callao, Cono Norte, Cono Sur' },
          { region: 'Norte del País', agencias: 15, ciudades: 'Trujillo, Chiclayo, Piura, Tumbes, Chimbote' },
          { region: 'Sur del País', agencias: 10, ciudades: 'Arequipa, Cusco, Puno, Tacna, Ica' },
          { region: 'Centro y Oriente', agencias: 13, ciudades: 'Huancayo, Ayacucho, Junín, Iquitos, Ucayali' },
        ].map((r) => (
          <Grid item xs={12} sm={6} md={3} key={r.region}>
            <Card
              sx={{
                p: 3, textAlign: 'center', borderRadius: 3, border: '2px solid transparent',
                transition: 'all 0.2s',
                '&:hover': { borderColor: PE_GREEN, transform: 'translateY(-4px)' },
              }}
            >
              <LocationOnIcon sx={{ color: PE_GREEN, fontSize: 40, mb: 1 }} />
              <Typography variant="h4" fontWeight={900} color={PE_GREEN}>{r.agencias}</Typography>
              <Typography variant="subtitle2" fontWeight={700} color={PE_DARK} gutterBottom>{r.region}</Typography>
              <Typography variant="caption" color="text.secondary">{r.ciudades}</Typography>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Container>
  </Box>
);

// ── FAQ ────────────────────────────────────────────────────────────────
const FaqSection = () => (
  <Box sx={{ bgcolor: PE_GRAY, py: { xs: 8, md: 10 } }}>
    <Container maxWidth="md">
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Chip label="Preguntas frecuentes" sx={{ bgcolor: `${PE_GREEN}20`, color: PE_DKGREEN, fontWeight: 700, mb: 2 }} />
        <Typography variant="h3" fontWeight={800} color={PE_DARK}>¿Tienes dudas?</Typography>
      </Box>
      {[
        { q: '¿Qué documentos necesito para solicitar un crédito?', a: 'DNI vigente, recibo de servicios, documentos de tu negocio (RUC opcional para microempresa) y los últimos 3 meses de movimientos de tu negocio.' },
        { q: '¿Cuánto tiempo tarda la aprobación?', a: 'Para créditos microempresa hasta S/ 10,000 la aprobación es en 24 horas. Para montos mayores, entre 2 a 5 días hábiles según la evaluación crediticia.' },
        { q: '¿Necesito garantía hipotecaria?', a: 'No para créditos microempresa hasta S/ 30,000. Para montos mayores podría requerirse garantía según la evaluación de riesgos.' },
        { q: '¿Puedo pagar anticipadamente?', a: 'Sí, puedes realizar pagos anticipados parciales o totales. Los intereses se calculan sobre el saldo pendiente, por lo que pagarás menos.' },
        { q: '¿Tienen Home Banking?', a: 'Sí, nuestra plataforma digital te permite consultar saldos, realizar transferencias, pagar cuotas y descargar estados de cuenta las 24 horas.' },
        { q: '¿Estoy protegido si tengo algún problema?', a: 'Sí, estamos supervisados por la SBS (Superintendencia de Banca, Seguros y AFP) del Perú. Todos tus depósitos están protegidos por el Fondo de Seguro de Depósitos.' },
      ].map((faq) => (
        <Accordion key={faq.q} elevation={0} sx={{ bgcolor: 'white', mb: 1.5, borderRadius: '12px !important', border: '1px solid #e0e0e0', '&:before': { display: 'none' } }}>
          <AccordionSummary expandIcon={<ExpandMoreIcon sx={{ color: PE_GREEN }} />}>
            <Typography fontWeight={600} color={PE_DARK}>{faq.q}</Typography>
          </AccordionSummary>
          <AccordionDetails>
            <Typography variant="body2" color="text.secondary" lineHeight={1.8}>{faq.a}</Typography>
          </AccordionDetails>
        </Accordion>
      ))}
    </Container>
  </Box>
);

// ── Contacto ────────────────────────────────────────────────────────────
const ContactoSection = () => (
  <Box id="contacto" sx={{ bgcolor: 'white', py: { xs: 8, md: 12 } }}>
    <Container maxWidth="xl">
      <Grid container spacing={6} alignItems="center">
        <Grid item xs={12} md={5}>
          <Chip label="Contáctanos" sx={{ bgcolor: `${PE_GREEN}20`, color: PE_DKGREEN, fontWeight: 700, mb: 2 }} />
          <Typography variant="h3" fontWeight={800} color={PE_DARK} gutterBottom>
            Estamos aquí para ayudarte
          </Typography>
          <Typography variant="body1" color="text.secondary" lineHeight={1.8} sx={{ mb: 4 }}>
            Un asesor especializado te contactará en menos de 2 horas hábiles para orientarte
            sobre el mejor producto para tu negocio.
          </Typography>
          {[
            { icon: <PhoneIcon sx={{ color: PE_GREEN }} />, title: 'Central telefónica', value: '(01) 611-9000' },
            { icon: <WhatsAppIcon sx={{ color: '#25D366' }} />, title: 'WhatsApp', value: '+51 999 123 456' },
            { icon: <EmailIcon sx={{ color: PE_GREEN }} />, title: 'Correo electrónico', value: 'atencion@proempresa.com.pe' },
            { icon: <LocationOnIcon sx={{ color: PE_GREEN }} />, title: 'Sede principal', value: 'Av. Paseo de la República 3505, San Isidro, Lima' },
          ].map((c) => (
            <Box key={c.title} sx={{ display: 'flex', gap: 2, mb: 2.5 }}>
              <Avatar sx={{ bgcolor: '#f5f5f5', width: 44, height: 44 }}>{c.icon}</Avatar>
              <Box>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>{c.title}</Typography>
                <Typography variant="body2" fontWeight={700} color={PE_DARK}>{c.value}</Typography>
              </Box>
            </Box>
          ))}
        </Grid>
        <Grid item xs={12} md={7}>
          <Card sx={{ borderRadius: 3, boxShadow: '0 8px 32px rgba(0,0,0,0.1)', p: 4 }}>
            <Typography variant="h5" fontWeight={700} color={PE_DARK} gutterBottom>
              Solicita que te llamemos
            </Typography>
            <Grid container spacing={2}>
              {[
                { label: 'Nombre completo', type: 'text', xs: 12, sm: 6 },
                { label: 'Teléfono', type: 'tel', xs: 12, sm: 6 },
                { label: 'Correo electrónico', type: 'email', xs: 12 },
                { label: '¿Cuánto necesitas? (S/)', type: 'number', xs: 12, sm: 6 },
                { label: 'Ciudad', type: 'text', xs: 12, sm: 6 },
              ].map((field) => (
                <Grid item xs={field.xs} sm={field.sm} key={field.label}>
                  <TextField fullWidth label={field.label} type={field.type} size="small" />
                </Grid>
              ))}
              <Grid item xs={12}>
                <TextField fullWidth label="Cuéntanos sobre tu negocio" multiline rows={3} size="small" />
              </Grid>
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="contained"
                  size="large"
                  sx={{ bgcolor: PE_GREEN, fontWeight: 700, py: 1.8, '&:hover': { bgcolor: PE_DKGREEN } }}
                >
                  Enviar solicitud — Te llamamos gratis
                </Button>
              </Grid>
            </Grid>
          </Card>
        </Grid>
      </Grid>
    </Container>
  </Box>
);

// ── Footer ─────────────────────────────────────────────────────────────
const Footer = () => {
  const navigate = useNavigate();
  return (
    <Box sx={{ bgcolor: PE_DARK, color: 'white', pt: 8, pb: 4 }}>
      <Container maxWidth="xl">
        <Grid container spacing={4} sx={{ mb: 6 }}>
          <Grid item xs={12} md={4}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2 }}>
              <ProempresaLogo size={36} light />
              <Box>
                <Typography variant="subtitle1" fontWeight={800} sx={{ color: PE_GREEN, lineHeight: 1.2 }}>
                  financiera ProEmpresa
                </Typography>
              </Box>
            </Box>
            <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.8, maxWidth: 300 }}>
              Institución financiera supervisada por la SBS. Impulsando el crecimiento de los
              microempresarios del Perú desde 1992.
            </Typography>
            <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
              <Chip label="SBS Supervisado" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', fontSize: '0.65rem' }} />
              <Chip label="FSD Protegido" size="small" sx={{ bgcolor: 'rgba(255,255,255,0.1)', color: 'rgba(255,255,255,0.7)', fontSize: '0.65rem' }} />
            </Box>
          </Grid>
          {[
            {
              title: 'Productos',
              links: ['Crédito Microempresa', 'Crédito Pequeña Empresa', 'Crédito Personal', 'Cuenta de Ahorros', 'Depósito a Plazo'],
            },
            {
              title: 'Servicios',
              links: ['Home Banking', 'Pago de Cuotas', 'Transferencias', 'Estado de Cuenta', 'Seguros'],
            },
            {
              title: 'Empresa',
              links: ['Sobre nosotros', 'Agencias', 'Trabaja con nosotros', 'Responsabilidad Social', 'Noticias'],
            },
          ].map((col) => (
            <Grid item xs={6} md={2} key={col.title}>
              <Typography variant="subtitle2" fontWeight={700} color={PE_YELLOW} gutterBottom sx={{ mb: 2 }}>
                {col.title}
              </Typography>
              {col.links.map((link) => (
                <Typography
                  key={link}
                  variant="body2"
                  sx={{ color: 'rgba(255,255,255,0.6)', mb: 1, cursor: 'pointer', '&:hover': { color: PE_GREEN }, transition: 'color 0.2s' }}
                >
                  {link}
                </Typography>
              ))}
            </Grid>
          ))}
        </Grid>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.1)', mb: 3 }} />

        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.4)' }}>
            © 2024 Financiera ProEmpresa S.A. — Supervisada por la SBS. Todos los derechos reservados.
          </Typography>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              size="small"
              onClick={() => navigate('/login')}
              sx={{ borderColor: 'rgba(255,255,255,0.3)', color: 'rgba(255,255,255,0.7)', '&:hover': { borderColor: PE_GREEN, color: PE_GREEN } }}
            >
              Iniciar Sesión
            </Button>
            <Button
              variant="contained"
              size="small"
              onClick={() => navigate('/register')}
              sx={{ bgcolor: PE_GREEN, '&:hover': { bgcolor: PE_DKGREEN } }}
            >
              Registrarse
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

// ── WhatsApp Float Button ──────────────────────────────────────────────
const WhatsAppButton = () => (
  <Box
    component="a"
    href="https://wa.me/51999123456"
    target="_blank"
    rel="noopener noreferrer"
    sx={{
      position: 'fixed',
      bottom: 24,
      right: 24,
      width: 56,
      height: 56,
      bgcolor: '#25D366',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 20px rgba(37,211,102,0.5)',
      zIndex: 9999,
      transition: 'transform 0.2s',
      '&:hover': { transform: 'scale(1.1)' },
    }}
  >
    <WhatsAppIcon sx={{ color: 'white', fontSize: 28 }} />
  </Box>
);

// ── MAIN LANDING PAGE ─────────────────────────────────────────────────
const LandingPage = () => (
  <Box sx={{ fontFamily: '"Inter", sans-serif' }}>
    <Navbar />
    <HeroSection />
    <ProductosSection />
    <SimuladorSection />
    <BeneficiosSection />
    <NosotrosSection />
    <AgenciasSection />
    <FaqSection />
    <ContactoSection />
    <Footer />
    <WhatsAppButton />
  </Box>
);

export default LandingPage;
