import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const CuentaDetallePage = () => {
  const navigate = useNavigate();
  useEffect(() => { navigate('/cuentas', { replace: true }); }, [navigate]);
  return null;
};

export default CuentaDetallePage;
