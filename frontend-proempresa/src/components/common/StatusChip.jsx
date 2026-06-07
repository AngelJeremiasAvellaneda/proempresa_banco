import React from 'react';
import { Chip } from '@mui/material';

const STATUS_MAP = {
  // Solicitudes / Créditos
  PENDIENTE:     { label: 'Pendiente',    color: 'warning' },
  EN_REVISION:   { label: 'En Revisión',  color: 'info' },
  APROBADA:      { label: 'Aprobada',     color: 'success' },
  RECHAZADA:     { label: 'Rechazada',    color: 'error' },
  DESEMBOLSADA:  { label: 'Desembolsada', color: 'success' },
  CANCELADA:     { label: 'Cancelada',    color: 'default' },
  ACTIVO:        { label: 'Activo',       color: 'success' },
  CANCELADO:     { label: 'Cancelado',    color: 'default' },
  JUDICIAL:      { label: 'Judicial',     color: 'error' },
  CASTIGADO:     { label: 'Castigado',    color: 'error' },
  // Cuentas
  ACTIVA:        { label: 'Activa',       color: 'success' },
  INACTIVA:      { label: 'Inactiva',     color: 'default' },
  BLOQUEADA:     { label: 'Bloqueada',    color: 'error' },
  CERRADA:       { label: 'Cerrada',      color: 'default' },
  // Cuotas
  PAGADA:        { label: 'Pagada',       color: 'success' },
  VENCIDA:       { label: 'Vencida',      color: 'error' },
  PARCIAL:       { label: 'Parcial',      color: 'warning' },
  // Scoring
  BAJO:          { label: 'Bajo',         color: 'error' },
  MEDIO:         { label: 'Medio',        color: 'warning' },
  ALTO:          { label: 'Alto',         color: 'success' },
  // RDS
  Verde:         { label: 'Verde',        color: 'success' },
  Amarillo:      { label: 'Amarillo',     color: 'warning' },
  Rojo:          { label: 'Rojo',         color: 'error' },
  // Mora Bands
  Normal:        { label: 'Normal',       color: 'success' },
  Preventiva:    { label: 'Preventiva',   color: 'warning' },
  Temprana:      { label: 'Temprana',     color: 'warning' },
  Tardia:        { label: 'Tardía',       color: 'error' },
  Castigo:       { label: 'Castigo',      color: 'error' },
};

const StatusChip = ({ status, size = 'small', variant = 'filled' }) => {
  const config = STATUS_MAP[status] || { label: status, color: 'default' };

  return (
    <Chip
      label={config.label}
      color={config.color}
      size={size}
      variant={variant}
      sx={{ fontWeight: 600, fontSize: size === 'small' ? '0.72rem' : '0.8rem' }}
    />
  );
};

export default StatusChip;
