import React from 'react';
import { Box } from '@mui/material';

/**
 * SVG logo for Financiera Proempresa
 * Colors: institutional blue #1B4F72, gold #D4A017
 */
const ProempresaLogo = ({ size = 40, light = false }) => {
  const color = light ? '#FFFFFF' : '#1B4F72';
  const accent = '#D4A017';

  return (
    <Box
      component="svg"
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Proempresa Logo"
    >
      {/* Background circle */}
      <circle cx="20" cy="20" r="20" fill={light ? 'rgba(255,255,255,0.15)' : '#EBF5FB'} />
      {/* Building / bank icon */}
      <rect x="8" y="28" width="24" height="3" rx="1" fill={color} />
      <rect x="10" y="20" width="3" height="8" fill={color} />
      <rect x="15.5" y="20" width="3" height="8" fill={color} />
      <rect x="21" y="20" width="3" height="8" fill={color} />
      <rect x="27" y="20" width="3" height="8" fill={color} />
      {/* Roof / triangle */}
      <path d="M6 20L20 10L34 20H6Z" fill={color} />
      {/* Gold accent on roof */}
      <path d="M14 20L20 15.5L26 20H14Z" fill={accent} />
      {/* Star/diamond on top */}
      <circle cx="20" cy="10" r="2" fill={accent} />
    </Box>
  );
};

export default ProempresaLogo;
