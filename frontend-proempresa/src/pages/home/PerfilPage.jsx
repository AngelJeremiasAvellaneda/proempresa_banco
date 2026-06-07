import React, { useState } from 'react';
import {
  Box, Card, CardContent, Typography, TextField, Button, Grid,
  Avatar, Divider, Alert, CircularProgress, InputAdornment, IconButton,
} from '@mui/material';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { useSelector, useDispatch } from 'react-redux';
import { useForm, Controller } from 'react-hook-form';
import { authApi } from '../../api/authApi';
import { selectUser } from '../../store/slices/authSlice';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';

const PerfilPage = () => {
  const user = useSelector(selectUser);
  const [loading, setLoading] = useState(false);
  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const { control, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });

  const onSubmitPassword = async (data) => {
    setLoading(true);
    try {
      await authApi.changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword });
      toast.success('Contraseña actualizada. Vuelva a iniciar sesión.');
      reset();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Error al cambiar la contraseña.');
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.nombre_completo?.split(' ').slice(0, 2).map((n) => n[0]).join('').toUpperCase() || 'U';

  return (
    <Box>
      <PageHeader
        title="Mi Perfil"
        subtitle="Gestione su información personal y seguridad"
        breadcrumbs={[{ label: 'Inicio', path: '/dashboard' }, { label: 'Perfil' }]}
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={4}>
          <Card sx={{ textAlign: 'center', py: 3 }}>
            <CardContent>
              <Avatar
                sx={{
                  width: 80, height: 80,
                  bgcolor: 'primary.main',
                  fontSize: '2rem', fontWeight: 700,
                  mx: 'auto', mb: 2,
                }}
              >
                {initials}
              </Avatar>
              <Typography variant="h6" fontWeight={700}>{user?.nombre_completo}</Typography>
              <Typography variant="body2" color="text.secondary">{user?.email}</Typography>
              <Typography variant="caption" color="text.secondary">
                Roles: {user?.roles?.join(', ')}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={8}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>Información de Cuenta</Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Nombre Completo" value={user?.nombre_completo || ''} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="Correo Electrónico" value={user?.email || ''} disabled />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField fullWidth label="DNI" value={user?.dni || ''} disabled />
                </Grid>
              </Grid>
            </CardContent>
          </Card>

          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 2 }}>🔐 Cambiar Contraseña</Typography>
              <Box component="form" onSubmit={handleSubmit(onSubmitPassword)} noValidate>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <Controller
                      name="currentPassword"
                      control={control}
                      rules={{ required: 'Contraseña actual requerida' }}
                      render={({ field }) => (
                        <TextField
                          {...field} fullWidth label="Contraseña Actual"
                          type={showOld ? 'text' : 'password'}
                          error={!!errors.currentPassword}
                          helperText={errors.currentPassword?.message}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton size="small" onClick={() => setShowOld((p) => !p)}>
                                  {showOld ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="newPassword"
                      control={control}
                      rules={{
                        required: 'Nueva contraseña requerida',
                        minLength: { value: 8, message: 'Mínimo 8 caracteres' },
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field} fullWidth label="Nueva Contraseña"
                          type={showNew ? 'text' : 'password'}
                          error={!!errors.newPassword} helperText={errors.newPassword?.message}
                          InputProps={{
                            endAdornment: (
                              <InputAdornment position="end">
                                <IconButton size="small" onClick={() => setShowNew((p) => !p)}>
                                  {showNew ? <VisibilityOffIcon fontSize="small" /> : <VisibilityIcon fontSize="small" />}
                                </IconButton>
                              </InputAdornment>
                            ),
                          }}
                        />
                      )}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Controller
                      name="confirmPassword"
                      control={control}
                      rules={{
                        required: 'Confirme la contraseña',
                        validate: (v) => v === watch('newPassword') || 'Las contraseñas no coinciden',
                      }}
                      render={({ field }) => (
                        <TextField
                          {...field} fullWidth label="Confirmar Contraseña"
                          type="password"
                          error={!!errors.confirmPassword} helperText={errors.confirmPassword?.message}
                        />
                      )}
                    />
                  </Grid>
                </Grid>
                <Button
                  type="submit" variant="contained" disabled={loading}
                  startIcon={loading ? <CircularProgress size={16} color="inherit" /> : null}
                  sx={{ mt: 2 }}
                >
                  Actualizar Contraseña
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default PerfilPage;
