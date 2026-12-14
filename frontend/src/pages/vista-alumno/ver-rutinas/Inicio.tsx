import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./Inicio.css";
import { ArrowRightIcon, IconoPesa, HistoryIcon } from "../../../components/Icons";
import { EmptyState } from "../../../components/EmptyState/EmptyState";
import { ErrorMessage } from "../../../components/ErrorMessage/ErrorMessage";
import { LoadingSpinner } from "../../../components/LoadingSpinner/LoadingSpinner";
import { usePlanes } from "../../../context/PlanContext";
import { useAuth } from "../../../context/AuthContext";
import { RUTAS_ALUMNO } from "../constants/rutas";

interface InicioProps {
  nombre?: string;
}

const formatearFecha = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("es-AR", { timeZone: "UTC" }) : "-";



export default function InicioAlumno({ nombre = "Mateo" }: InicioProps) {
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const { planActivo, cargando, error, cargarPlanActivo } = usePlanes();

  useEffect(() => {
    if (usuario) cargarPlanActivo(usuario.id);
  }, [usuario]);

  if (cargando) return <LoadingSpinner mensaje="Cargando plan activo..." />;

  if (error)
    return (
      <ErrorMessage
        mensaje={error}
        onReintentar={() => usuario && cargarPlanActivo(usuario.id)}
      />
    );

  if (!planActivo) return <EmptyState titulo="No tenés un plan activo" />;

  return (
    <main className="inicio">
      <div className="inicio__container">
        <header>
          <div className="inicio__encabezado">
            <IconoPesa size={28} />
            <h1 className="inicio__titulo">¡Bienvenido {usuario?.nombre}!</h1>
          </div>
          <p className="inicio__subtitulo">
            Encontrá tu plan de entrenamiento activo y seguí tus rutinas.
          </p>
        </header>

        <section className="inicio__card">
          <div className="inicio__plan-header">
            <h2 className="inicio__plan-titulo">
              PLAN N° {planActivo.numeroPlan}
            </h2>
            <span className="inicio__badge">Activo</span>
          </div>

          <div className="inicio__fila">
            <span className="inicio__etiqueta">Fecha de inicio</span>
            <span className="inicio__valor">
              {formatearFecha(planActivo.fechaInicio)}
            </span>
          </div>

          <div className="inicio__fila">
            <span className="inicio__etiqueta">Fecha de fin</span>
            <span className="inicio__valor">
              {formatearFecha(planActivo.fechaFin)}
            </span>
          </div> 

          <button
              type="button"
              className="inicio__boton"
              onClick={() => navigate(RUTAS_ALUMNO.rutinas(planActivo.id))}
            >
              Ver rutinas
              <ArrowRightIcon size={20} />
            </button>


            <button
              type="button"
              className="inicio__boton inicio__boton--historial"
              onClick={() => navigate(RUTAS_ALUMNO.historialPlan(planActivo.id))}
            >
              Ver historial
              <HistoryIcon size={20} />
            </button>
        </section>
      </div>
    </main>
  );
}