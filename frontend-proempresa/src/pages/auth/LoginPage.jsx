import React, { useEffect } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  InputAdornment, IconButton, Alert, Divider, Link, CircularProgress,
} from '@mui/material';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { login, selectIsAuthenticated, selectAuthLoading, selectAuthError, clearError } from '../../store/slices/authSlice';
import ProempresaLogo from '../../components/common/ProempresaLogo';

const LoginPage = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const loading = useSelector(selectAuthLoading);
  const error = useSelector(selectAuthError);
  const userRoles = useSelector((s) => s.auth.user?.roles || []);

  const [showPassword, setShowPassword] = React.useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({ defaultValues: { email: '', password: '' } });

  useEffect(() => {
    if (isAuthenticated) {
      const isStaff = userRoles.some((r) =>
        ['ASESOR','ADMINISTRADOR','JEFE_REGIONAL','RIESGOS','COMITE','GERENCIA','COBRANZA'].includes(r)
      );
      navigate(isStaff ? '/core/dashboard' : '/dashboard', { replace: true });
    }
  }, [isAuthenticated, userRoles, navigate]);

  useEffect(() => {
    return () => dispatch(clearError());
  }, [dispatch]);

  const onSubmit = (data) => {
    dispatch(login(data));
  };

  const DEMO_ACCOUNTS = [
    { label: 'Cliente', email: 'pedro.garcia@gmail.com' },
    { label: 'Asesor', email: 'asesor@proempresa.com.pe' },
    { label: 'Admin', email: 'admin@proempresa.com.pe' },
    { label: 'Jefe Regional', email: 'jefe@proempresa.com.pe' },
    { label: 'Riesgos', email: 'riesgos@proempresa.com.pe' },
    { label: 'Comité', email: 'comite@proempresa.com.pe' },
    { label: 'Gerencia', email: 'gerencia@proempresa.com.pe' },
    { label: 'Cobranza', email: 'cobranza@proempresa.com.pe' },
  ];

  const fillDemo = (email) => {
    setValue('email', email, { shouldValidate: true, shouldDirty: true, shouldTouch: true });
    setValue('password', 'Proempresa2024!', { shouldValidate: true, shouldDirty: true, shouldTouch: true });
  };

  const loginDemo = (email) => {
    dispatch(login({ email, password: 'Proempresa2024!' }));
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        background: 'linear-gradient(135deg, #1B4F72 0%, #154360 50%, #0E2F44 100%)',
      }}
    >
      {/* Left panel - branding */}
      <Box
        sx={{
          display: { xs: 'none', lg: 'flex' },
          flex: 1,
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          p: 6,
          color: 'white',
        }}
      >
        <ProempresaLogo size={100} light />
        <Typography variant="h3" fontWeight={700} sx={{ mt: 3, mb: 1, textAlign: 'center' }}>
          Financiera Proempresa
        </Typography>
        <Typography variant="h6" sx={{ opacity: 0.8, textAlign: 'center', maxWidth: 380, fontWeight: 300 }}>
          Impulsando el crecimiento de las microempresas del Perú
        </Typography>
        <Box sx={{ mt: 6, display: 'flex', gap: 4 }}>
          {['+ 25 años', '+ 500 mil', '+ 60 agencias'].map((stat, i) => (
            <Box key={i} sx={{ textAlign: 'center' }}>
              <Typography variant="h5" fontWeight={700}>{stat.split(' ')[0]}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                {stat.split(' ').slice(1).join(' ')} {['de experiencia', 'clientes', 'a nivel nacional'][i]}
              </Typography>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Right panel - form */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flex: { xs: 1, lg: 0.6 },
          p: { xs: 2, sm: 4 },
          bgcolor: { xs: 'transparent', lg: 'rgba(255,255,255,0.05)' },
        }}
      >
        <Card
          sx={{
            width: '100%',
            maxWidth: 440,
            borderRadius: 3,
            boxShadow: '0px 24px 64px rgba(0,0,0,0.3)',
          }}
        >
          <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
            {/* Mobile logo */}
            <Box sx={{ display: { xs: 'flex', lg: 'none' }, alignItems: 'center', gap: 1.5, mb: 3 }}>
              <ProempresaLogo size={36} />
              <Box>
                <Typography variant="subtitle1" fontWeight={700} color="primary.main">Financiera Proempresa</Typography>
                <Typography variant="caption" color="text.secondary">Portal de Clientes</Typography>
              </Box>
            </Box>

            <Typography variant="h5" fontWeight={700} color="primary.main" gutterBottom>
              Iniciar Sesión
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Ingrese sus credenciales para acceder a su cuenta
            </Typography>

            {error && (
              <Alert severity="error" sx={{ mb: 2 }} onClose={() => dispatch(clearError())}>
                {error}
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
              <Controller
                name="email"
                control={control}
                rules={{
                  required: 'El correo es requerido',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Correo inválido' },
                }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Correo Electrónico"
                    type="email"
                    autoComplete="email"
                    error={!!errors.email}
                    helperText={errors.email?.message}
                    sx={{ mb: 2 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon color="action" fontSize="small" />
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              <Controller
                name="password"
                control={control}
                rules={{ required: 'La contraseña es requerida' }}
                render={({ field }) => (
                  <TextField
                    {...field}
                    fullWidth
                    label="Contraseña"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    error={!!errors.password}
                    helperText={errors.password?.message}
                    sx={{ mb: 1 }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockIcon color="action" fontSize="small" />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setShowPassword((p) => !p)}>
                            {showPassword ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                )}
              />

              <Box sx={{ textAlign: 'right', mb: 2.5 }}>
                <Link component={RouterLink} to="/recuperar-password" variant="caption" underline="hover">
                  ¿Olvidó su contraseña?
                </Link>
              </Box>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{ py: 1.5 }}
              >
                {loading ? <CircularProgress size={22} color="inherit" /> : 'Ingresar'}
              </Button>

              <Divider sx={{ my: 2.5 }}>
                <Typography variant="caption" color="text.secondary">¿No tiene cuenta?</Typography>
              </Divider>

              <Button
                component={RouterLink}
                to="/register"
                fullWidth
                variant="outlined"
                size="large"
              >
                Registrarse
              </Button>
            </Box>

            {/* Demo accounts */}
            <Box sx={{ mt: 3, p: 2, bgcolor: 'grey.50', borderRadius: 2 }}>
              <Typography variant="caption" color="text.secondary" fontWeight={600} display="block" sx={{ mb: 1 }}>
                🔐 Click para autocompletar (password: Proempresa2024!)
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                {DEMO_ACCOUNTS.map((acc) => (
                  <Button
                    key={acc.label}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.65rem', py: 0.3, px: 1 }}
                    onClick={() => fillDemo(acc.email)}
                  >
                    {acc.label}
                  </Button>
                ))}
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
};

export default LoginPage;
