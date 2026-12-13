import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAuth } from "../../../../context/AuthContext";
import { LoadingSpinner } from "../../../../components/LoadingSpinner/LoadingSpinner";

interface ProtectedRouteProps {
  children: ReactNode;
  rolRequerido?: "PROFESOR" | "ALUMNO";
}

export const ProtectedRoute = ({ children, rolRequerido }: ProtectedRouteProps) => {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return <LoadingSpinner mensaje="Cargando..." tamano={32} />;
  }

  // Sin sesión: al login
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  // Con sesión pero rol equivocado: a su propia pantalla de inicio
    if (rolRequerido && usuario.rol !== rolRequerido) {
    return <Navigate to={usuario.rol === "PROFESOR" ? "/profesor" : "/alumno"} replace />;
  }

  return <>{children}</>;
};