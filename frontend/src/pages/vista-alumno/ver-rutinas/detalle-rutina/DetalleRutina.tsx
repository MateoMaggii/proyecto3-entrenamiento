import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { usePlanes } from "../../../../context/PlanContext";
import { useAuth } from "../../../../context/AuthContext";
import { IconoPesa } from "../../../../components/Icons";
import { Button } from "../../../../components/Button/Button";
import BotonVolver from "../components-comunes/BotonVolver";
import EncabezadoPantalla from "../components-comunes/EncabezadoPantalla";
import MensajeEstado from "../components-comunes/MensajeEstado";
import PausasRecomendadas from "./components/PausasRecomendadas";
import ProgresionSemanal from "./components/ProgresionSemanal";
import SeccionCalentamiento from "./components/SeccionCalentamiento";
import SeccionEjercicios from "./components/SeccionEjercicios";
import SeccionCardio from "./components/SeccionCardio";
import SeccionEstiramiento from "./components/SeccionEstiramiento";
import "./DetalleRutina.css";
import { RUTAS_ALUMNO } from "../../constants/rutas";

const formatearPausa = (p: { minutos: number; segundos: number }) =>
  p.segundos === 0 ? `${p.minutos}'` : `${p.minutos}' ${p.segundos}''`;

export default function DetalleRutina() {
  const navigate = useNavigate();
  const { id, rutinaId } = useParams<{ id: string; rutinaId: string }>();
  const { usuario } = useAuth();
  const { planActivo, cargando, error, cargarPlanActivo } = usePlanes();

  useEffect(() => {
    if (usuario && !planActivo) cargarPlanActivo(usuario.id);
  }, []);

  const volver = () => navigate(RUTAS_ALUMNO.rutinas(id!));
const iniciarEntrenamiento = () =>
  navigate(RUTAS_ALUMNO.sesion(id!, rutinaId!));

  if (cargando)
    return <MensajeEstado tipo="cargando" mensaje="Cargando rutina..." />;
  if (error)
    return (
      <MensajeEstado
        tipo="error"
        mensaje="No se pudo cargar la rutina."
        onAccion={() => usuario && cargarPlanActivo(usuario.id)}
        textoAccion="Reintentar"
      />
    );

  const plan = planActivo && String(planActivo.id) === id ? planActivo : null;
  const rutina = plan?.rutinas.find((r) => r.id === Number(rutinaId));

  if (!plan || !rutina)
    return (
      <MensajeEstado
        tipo="error"
        mensaje="Rutina no encontrada."
        onAccion={volver}
        textoAccion="Volver"
      />
    );

  const core = rutina.items.filter((i) => i.tipo === "CORE");
  const fuerza = rutina.items.filter((i) => i.tipo === "FUERZA");

  const calentamiento = plan.calentamiento?.trim() ?? "";
  const cardio = plan.cardio?.trim() ?? "";
  const estiramiento = plan.estiramiento?.trim() ?? "";

  const pausas = {
    microPausa: formatearPausa(plan.microPausa),
    macroPausa: formatearPausa(plan.macroPausa),
  };

  return (
    <main className="detalle-rutina">
      <div className="detalle-rutina__container">
        <BotonVolver onClick={volver} />

        <EncabezadoPantalla
          titulo={`RUTINA N° ${rutina.numero}`}
          subtitulo="Previsualizá los ejercicios, observaciones del profesor, pausas y progresiones semanales antes de iniciar tu sesión de entrenamiento."
          icono={<IconoPesa size={28} />}
          badge={`${rutina.items.length} EJERCICIOS EN TOTAL`}
        />

        <PausasRecomendadas pausas={pausas} />
        <ProgresionSemanal progresiones={plan.progresionSemanal} />
        {calentamiento && <SeccionCalentamiento indicaciones={calentamiento} />}
        <SeccionEjercicios titulo="Core" ejercicios={core} />
        <SeccionEjercicios titulo="Fuerza" ejercicios={fuerza} />
        {cardio && <SeccionCardio cardio={cardio} />}
        {estiramiento && <SeccionEstiramiento descripcion={estiramiento} />}

        <div className="detalle-rutina__acciones">
          <Button
            variante="primario"
            onClick={iniciarEntrenamiento}
            icono={<IconoPesa size={20} />}
            className="detalle-rutina__boton-iniciar"
          >
            Iniciar entrenamiento
          </Button>
        </div>
      </div>
    </main>
  );
}