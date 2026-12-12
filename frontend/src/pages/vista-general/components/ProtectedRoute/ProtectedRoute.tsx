import { Navigate } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useAuth } from '../../../../context/AuthContext';
import { LoadingSpinner } from '../../../../components/LoadingSpinner/LoadingSpinner';

interface ProtectedRouteProps {
  children: ReactNode;
  rolRequerido?: 'PROFESOR' | 'ALUMNO';
}

export const ProtectedRoute = ({ children, rolRequerido }: ProtectedRouteProps) => {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return <LoadingSpinner  mensaje="Cargando..." tamano={32}  ></LoadingSpinner>; 
  }

  // Si no hay usuario logueado, lo dirige al Login
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  // Si hay usuario, pero no tiene el rol correcto
  if (rolRequerido && usuario.rol !== rolRequerido) {
    return <Navigate to="/login" replace />; // O a una pantalla de "No autorizado"
  }

  // 4. Si pasa todo, lo dejamos entrar
  return <>{children}</>;
};