import React, { useState } from 'react';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useForm, Controller } from 'react-hook-form';
import {
  Box, Card, CardContent, TextField, Button, Typography,
  Alert, Grid, CircularProgress, Link, InputAdornment, IconButton,
  Stepper, Step, StepLabel,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { authApi } from '../../api/authApi';
import { toast } from 'react-toastify';
import ProempresaLogo from '../../components/common/ProempresaLogo';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const {
    control, handleSubmit, watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      nombre_completo: '',
      dni: '',
      email: '',
      telefono: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (data) => {
    setLoading(true);
    setError(null);
    try {
      await authApi.register({
        nombre_completo: data.nombre_completo,
        dni: data.dni,
        email: data.email,
        telefono: data.telefono,
        password: data.password,
      });
      toast.success('¡Cuenta creada exitosamente! Inicie sesión para continuar.');
      navigate('/login');
    } catch (err) {
      setError(err.response?.data?.message || 'Error al crear la cuenta.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1B4F72 0%, #154360 100%)',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 520, borderRadius: 3, boxShadow: '0px 24px 64px rgba(0,0,0,0.3)' }}>
        <CardContent sx={{ p: { xs: 3, sm: 4 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <ProempresaLogo size={36} />
            <Box>
              <Typography variant="subtitle1" fontWeight={700} color="primary.main">Financiera Proempresa</Typography>
              <Typography variant="caption" color="text.secondary">Crear cuenta</Typography>
            </Box>
          </Box>

          <Typography variant="h5" fontWeight={700} color="primary.main" gutterBottom>
            Registro de Cliente
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
            Complete sus datos para acceder a Home Banking
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError(null)}>{error}</Alert>}

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Controller
                  name="nombre_completo"
                  control={control}
                  rules={{ required: 'El nombre completo es requerido', minLength: { value: 3, message: 'Mínimo 3 caracteres' } }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Nombre Completo"
                      error={!!errors.nombre_completo}
                      helperText={errors.nombre_completo?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="dni"
                  control={control}
                  rules={{
                    required: 'DNI requerido',
                    pattern: { value: /^\d{8}$/, message: 'DNI debe tener exactamente 8 dígitos' },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="DNI"
                      placeholder="12345678"
                      inputProps={{ maxLength: 8 }}
                      error={!!errors.dni}
                      helperText={errors.dni?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Controller
                  name="telefono"
                  control={control}
                  render={({ field }) => (
                    <TextField {...field} fullWidth label="Teléfono (opcional)" placeholder="987654321" />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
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
                      error={!!errors.email}
                      helperText={errors.email?.message}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="password"
                  control={control}
                  rules={{
                    required: 'La contraseña es requerida',
                    minLength: { value: 8, message: 'Mínimo 8 caracteres' },
                    pattern: {
                      value: /^(?=.*[A-Z])(?=.*\d)/,
                      message: 'Debe incluir al menos una mayúscula y un número',
                    },
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Contraseña"
                      type={showPassword ? 'text' : 'password'}
                      error={!!errors.password}
                      helperText={errors.password?.message || 'Mínimo 8 caracteres, una mayúscula y un número'}
                      InputProps={{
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
              </Grid>

              <Grid item xs={12}>
                <Controller
                  name="confirmPassword"
                  control={control}
                  rules={{
                    required: 'Confirme su contraseña',
                    validate: (v) => v === watch('password') || 'Las contraseñas no coinciden',
                  }}
                  render={({ field }) => (
                    <TextField
                      {...field}
                      fullWidth
                      label="Confirmar Contraseña"
                      type={showPassword ? 'text' : 'password'}
                      error={!!errors.confirmPassword}
                      helperText={errors.confirmPassword?.message}
                    />
                  )}
                />
              </Grid>
            </Grid>

            <Button
              type="submit"
              fullWidth
              variant="contained"
              size="large"
              disabled={loading}
              sx={{ mt: 3, py: 1.5 }}
            >
              {loading ? <CircularProgress size={22} color="inherit" /> : 'Crear Cuenta'}
            </Button>

            <Box sx={{ textAlign: 'center', mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                ¿Ya tiene cuenta?{' '}
                <Link component={RouterLink} to="/login" fontWeight={600} underline="hover">
                  Ingresar
                </Link>
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default RegisterPage;
