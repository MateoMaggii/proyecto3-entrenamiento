import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import VistaAlumno from "./pages/vista-alumno/VistaAlumno";
import VistaProfesor from "./pages/vista-profesor/VistaProfesor";
import "./App.css";
import { ExerciseProvider } from "./context/ExerciseContext";
import { PlanProvider } from "./context/PlanContext";
import { AlumnoProvider } from "./context/AlumnoContext";
import { EvolucionProvider } from "./context/EvolucionContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./pages/vista-general/components/ProtectedRoute/ProtectedRoute";
import InicioSesion from "./pages/vista-general/InicioSesion/InicioSesion";
import { LoadingSpinner } from "./components/LoadingSpinner/LoadingSpinner";

// Reinicia los datos cuando cambia el usuario
function ProveedoresDeDatos({ children }: { children: ReactNode }) {
  const { usuario } = useAuth();

  return (
    <ExerciseProvider key={usuario?.id ?? "anonimo"}>
      <PlanProvider>
        <EvolucionProvider>
          <AlumnoProvider>{children}</AlumnoProvider>
        </EvolucionProvider>
      </PlanProvider>
    </ExerciseProvider>
  );
}

// "/" decide a dónde ir según sesión y rol
function RedirigirSegunRol() {
  const { usuario, cargando } = useAuth();

  if (cargando) return <LoadingSpinner mensaje="Cargando..." tamano={32} />;
  if (!usuario) return <Navigate to="/login" replace />;

  return (
    <Navigate to={usuario.rol === "PROFESOR" ? "/profesor" : "/alumno"} replace />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Raíz: redirige según sesión y rol */}
        <Route path="/" element={<RedirigirSegunRol />} />

        {/* Pública */}
        <Route path="/login" element={<InicioSesion />} />


        {/* Profesor */}
        <Route
          path="/profesor/*"
          element={
            <ProtectedRoute rolRequerido="PROFESOR">
              <ProveedoresDeDatos>
                <VistaProfesor />
              </ProveedoresDeDatos>
            </ProtectedRoute>
          }
        />

        {/* Alumno */}
        <Route
          path="/alumno/*"
          element={
            <ProtectedRoute rolRequerido="ALUMNO">
              <ProveedoresDeDatos>
                <VistaAlumno />
              </ProveedoresDeDatos>
            </ProtectedRoute>
          }
        />

        {/* Cualquier otra URL */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}