import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import BotonVolver from "../components-comunes/BotonVolver";
import EncabezadoPantalla from "../components-comunes/EncabezadoPantalla";
import { LoadingSpinner } from "../../../../components/LoadingSpinner/LoadingSpinner";
import { ErrorMessage } from "../../../../components/ErrorMessage/ErrorMessage";
import { EmptyState } from "../../../../components/EmptyState/EmptyState";
import { Button } from "../../../../components/Button/Button";
import { Select, type OpcionSelect } from "../../../../components/Select/Select";
import type { SesionHistorial } from "./types/historial.types";
import {
  obtenerHistorialPlan,
  obtenerPlanesConHistorial,
  type PlanConHistorial,
} from "./services/historialApi";
import HistorialSesionCard from "./components/HistorialSesionCard";
import "./HistorialSesiones.css";
import { useAlumnoId } from "../../../../hooks/useAlumnoId";

const IconoHistorial = () => (
  <svg
    className="detalle-rutina__icono-pantalla"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
    <path d="M3.05 11a9 9 0 0 1 .5-2m0 0A9 9 0 0 1 12 3" />
  </svg>
);



export default function HistorialSesiones() {
  const navigate = useNavigate();
  const { id } = useParams<{ id?: string }>();
  const planId = id ? Number(id) : undefined;
  const alumnoId = useAlumnoId();

  const [sesiones, setSesiones] = useState<SesionHistorial[]>([]);
  const [totalSesiones, setTotalSesiones] = useState<number>(0);
  const [totalEjerciciosCompletados, setTotalEjerciciosCompletados] = useState<number>(0);
  const [cargando, setCargando] = useState<boolean>(true);
  const [error, setError] = useState<boolean>(false);
  const [planes, setPlanes] = useState<PlanConHistorial[]>([]);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    const cargarHistorial = async () => {
      setCargando(true);
      setError(false);

      const planesConHistorial = await obtenerPlanesConHistorial(alumnoId);
      setPlanes(planesConHistorial);

      const planConsultado = planId ?? planesConHistorial[0]?.planId;
      if (!planConsultado) {
        setSesiones([]);
        setTotalSesiones(0);
        setTotalEjerciciosCompletados(0);
        return;
      }

      const data = await obtenerHistorialPlan(alumnoId, planConsultado);
      setSesiones(data.sesiones);
      setTotalSesiones(data.totalSesiones);
      setTotalEjerciciosCompletados(data.totalEjerciciosCompletados);
    };

    cargarHistorial()
      .catch(() => setError(true))
      .finally(() => setCargando(false));
  }, [planId, intento, alumnoId]);

  const handleVolver = () => {
    if (planId) {
      navigate(`/planes/${planId}/rutinas`);
    } else {
      navigate("/");
    }
  };

  const opcionesPlanes: OpcionSelect[] = planes.map((plan) => ({
    valor: plan.planId,
    etiqueta: plan.etiqueta,
  }));

  if (planId && !planes.some((plan) => plan.planId === planId)) {
    opcionesPlanes.unshift({ valor: planId, etiqueta: "Plan actual (sin sesiones)" });
  }

  return (
    <main className="historial">
      <div className="historial__container">
        <BotonVolver onClick={handleVolver} ariaLabel="Volver" />

        <EncabezadoPantalla
          titulo="HISTORIAL DE SESIONES"
          subtitulo="Consultá las sesiones de entrenamiento completadas, pesos utilizados y repeticiones registradas."
          icono={<IconoHistorial />}
          badge={`${sesiones.length} ${sesiones.length === 1 ? "sesión registrada" : "sesiones registradas"}`}
        />

        {cargando && <LoadingSpinner mensaje="Cargando historial de sesiones..." />}

        {error && !cargando && (
          <ErrorMessage
            titulo="No se pudo cargar el historial"
            mensaje="Revisá tu conexión e intentá de nuevo."
            onReintentar={() => setIntento((n) => n + 1)}
          />
        )}

        {!cargando && !error && (
          <div className="historial__contenido">
            {planes.length > 0 && (
              <Select
                label="Plan de entrenamiento"
                placeholder="Seleccioná un plan"
                opciones={opcionesPlanes}
                value={planId ?? planes[0].planId}
                onChange={(e) => {
                  if (e.target.value) navigate(`/planes/${e.target.value}/historial`);
                }}
              />
            )}

            {/* Resumen numérico */}
            <section className="historial__resumen-grid" aria-label="Métricas del historial">
              <div className="historial__resumen-card">
                <span className="historial__resumen-numero">{totalSesiones}</span>
                <span className="historial__resumen-label">Sesiones totales</span>
              </div>
              <div className="historial__resumen-card">
                <span className="historial__resumen-numero">{totalEjerciciosCompletados}</span>
                <span className="historial__resumen-label">Ejercicios realizados</span>
              </div>
            </section>

            {/* Listado de sesiones */}
            {sesiones.length === 0 ? (
              <EmptyState
                titulo="Aún no hay sesiones"
                descripcion="Iniciá tu primera sesión de entrenamiento para comenzar a registrar tus pesos y repeticiones."
                accion={
                  <Button
                    onClick={() =>
                      navigate(planId ? `/planes/${planId}/rutinas` : "/")
                    }
                  >
                    Ir a rutinas
                  </Button>
                }
              />
            ) : (
              <div className="historial__lista">
                {sesiones.map((sesion, index) => (
                  <HistorialSesionCard
                    key={sesion.id}
                    sesion={sesion}
                    inicialmenteAbierto={index === 0}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
