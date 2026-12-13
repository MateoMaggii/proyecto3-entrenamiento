// ConsultarRutinas.tsx
import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BotonVolver from "../components-comunes/BotonVolver";
import EncabezadoPantalla from "../components-comunes/EncabezadoPantalla";
import MensajeEstado from "../components-comunes/MensajeEstado";
import ListaRutinas from "./components/ListaRutinas";
import SinPlanActivo from "./components/SinPlanActivo";

import "./ConsultarRutinas.css";
import { usePlanes } from "../../../../context/PlanContext";
import { useAuth } from "../../../../context/AuthContext";
import { RUTAS_ALUMNO } from "../../constants/rutas";



const IconoRutinas = () => (
  <svg
    className="ver-rutinas__icono-pantalla"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
    <path d="M9 12h6" />
    <path d="M9 16h6" />
    <circle cx="12" cy="8" r="0.5" fill="currentColor" />
  </svg>
);

export default function ConsultarRutinas() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { usuario } = useAuth();
  const { planActivo, cargando, error, cargarPlanActivo } = usePlanes();

  // Si se entra directo por URL o se recarga, el contexto está vacío
  useEffect(() => {
    if (usuario && !planActivo) cargarPlanActivo(usuario.id);
  }, [usuario]);

  // El plan cargado tiene que ser el mismo que pide la URL
  const planValido = planActivo && String(planActivo.id) === id ? planActivo : null;

const irAlInicio = () => navigate(RUTAS_ALUMNO.inicio);

const seleccionarRutina = (rutinaId: number) => {
  navigate(RUTAS_ALUMNO.detalleRutina(planValido!.id, rutinaId));
};

  return (
    <main className="ver-rutinas">
      <div className="ver-rutinas__container">
        <BotonVolver onClick={irAlInicio} />

        <EncabezadoPantalla
          titulo="RUTINAS ASIGNADAS"
          subtitulo="Previsualizá y seleccioná una de las rutinas de tu plan de entrenamiento activo para conocer sus ejercicios antes de iniciar la sesión."
          icono={<IconoRutinas />}
          badge={planValido ? `PLAN N° ${planValido.numeroPlan} ACTIVO` : undefined}
        />

        {cargando && (
          <MensajeEstado
            tipo="cargando"
            mensaje="Cargando rutinas asignadas..."
          />
        )}

        {error && !cargando && (
          <MensajeEstado
            tipo="error"
            mensaje="Ocurrió un error al consultar las rutinas del plan activo. Por favor, intentá nuevamente más tarde."
            onAccion={() => usuario && cargarPlanActivo(usuario.id)}
            textoAccion="Reintentar"
          />
        )}

        {!cargando && !error && !planValido && (
          <SinPlanActivo onVolver={irAlInicio} />
        )}

        {!cargando && !error && planValido && (
          <ListaRutinas
            rutinas={planValido.rutinas}
            onSeleccionarRutina={seleccionarRutina}
          />
        )}
      </div>
    </main>
  );
}