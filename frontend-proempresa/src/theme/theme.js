import { createTheme } from '@mui/material/styles';

// Proempresa institutional colors
const PROEMPRESA_BLUE = '#1B4F72';
const PROEMPRESA_GOLD = '#D4A017';
const PROEMPRESA_LIGHT_BLUE = '#2E86C1';
const PROEMPRESA_GREEN = '#1E8449';
const PROEMPRESA_RED = '#C0392B';

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: PROEMPRESA_BLUE,
      light: PROEMPRESA_LIGHT_BLUE,
      dark: '#154360',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: PROEMPRESA_GOLD,
      light: '#F0C040',
      dark: '#B7950B',
      contrastText: '#FFFFFF',
    },
    success: {
      main: PROEMPRESA_GREEN,
      light: '#27AE60',
      dark: '#196F3D',
    },
    error: {
      main: PROEMPRESA_RED,
      light: '#E74C3C',
      dark: '#922B21',
    },
    warning: {
      main: '#F39C12',
      light: '#F1C40F',
      dark: '#D68910',
    },
    background: {
      default: '#F5F7FA',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1C2833',
      secondary: '#5D6D7E',
    },
    divider: '#D5D8DC',
  },
  typography: {
    fontFamily: '"Inter", "Roboto", "Helvetica", "Arial", sans-serif',
    h1: { fontWeight: 700, fontSize: '2rem' },
    h2: { fontWeight: 700, fontSize: '1.75rem' },
    h3: { fontWeight: 600, fontSize: '1.5rem' },
    h4: { fontWeight: 600, fontSize: '1.25rem' },
    h5: { fontWeight: 600, fontSize: '1.125rem' },
    h6: { fontWeight: 600, fontSize: '1rem' },
    body1: { fontSize: '0.9375rem' },
    body2: { fontSize: '0.875rem' },
    button: { fontWeight: 600, textTransform: 'none', letterSpacing: '0.025em' },
  },
  shape: {
    borderRadius: 10,
  },
  shadows: [
    'none',
    '0px 2px 4px rgba(0, 0, 0, 0.06)',
    '0px 4px 8px rgba(0, 0, 0, 0.08)',
    '0px 8px 16px rgba(0, 0, 0, 0.10)',
    '0px 12px 24px rgba(0, 0, 0, 0.12)',
    '0px 16px 32px rgba(0, 0, 0, 0.14)',
    ...Array(19).fill('none'),
  ],
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '10px 24px',
          fontWeight: 600,
        },
        containedPrimary: {
          background: `linear-gradient(135deg, ${PROEMPRESA_BLUE} 0%, ${PROEMPRESA_LIGHT_BLUE} 100%)`,
          '&:hover': {
            background: `linear-gradient(135deg, #154360 0%, ${PROEMPRESA_BLUE} 100%)`,
            transform: 'translateY(-1px)',
            boxShadow: '0px 6px 16px rgba(27, 79, 114, 0.35)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          boxShadow: '0px 2px 12px rgba(0, 0, 0, 0.08)',
          '&:hover': {
            boxShadow: '0px 6px 20px rgba(0, 0, 0, 0.12)',
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        size: 'small',
        variant: 'outlined',
      },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: PROEMPRESA_BLUE,
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 600 },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            backgroundColor: '#EBF5FB',
            color: PROEMPRESA_BLUE,
            fontWeight: 700,
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: `linear-gradient(180deg, ${PROEMPRESA_BLUE} 0%, #154360 100%)`,
          color: '#FFFFFF',
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: '#FFFFFF',
          color: PROEMPRESA_BLUE,
          boxShadow: '0px 1px 4px rgba(0,0,0,0.1)',
        },
      },
    },
  },
});

export default theme;
export { PROEMPRESA_BLUE, PROEMPRESA_GOLD, PROEMPRESA_LIGHT_BLUE, PROEMPRESA_GREEN, PROEMPRESA_RED };
