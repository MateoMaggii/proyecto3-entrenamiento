import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import FormularioInicioSesion from "../components/formulario-iniciosesion/FormularioInicioSesion";

const rutaInicioPorRol = (rol: string) =>
  rol === "PROFESOR" ? "/profesor" : "/alumno";

export default function InicioSesion() {
  const navigate = useNavigate();
  const { usuario, cargando: cargandoSesion, login } = useAuth();

  const [cargando, setCargando] = useState(false);
  const [errorBackend, setErrorBackend] = useState<string | undefined>();

  // Ya hay sesión: no tiene sentido mostrar el login
  if (!cargandoSesion && usuario) {
    return <Navigate to={rutaInicioPorRol(usuario.rol)} replace />;
  }

  const handleInicioSesion = async (correo: string, contrasenia: string) => {
    setErrorBackend(undefined);
    setCargando(true);

    try {
      const usuario = await login(correo, contrasenia);
      navigate(rutaInicioPorRol(usuario.rol), { replace: true });
    } catch (err: any) {
      setErrorBackend(err.message || "Credenciales incorrectas. Intentá de nuevo.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <main
      style={{
        width: "100vw",
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "32px 20px",
        boxSizing: "border-box",
      }}
    >
      <FormularioInicioSesion
        onSubmit={handleInicioSesion}
        cargando={cargando}
        error={errorBackend}
      />
    </main>
  );
}