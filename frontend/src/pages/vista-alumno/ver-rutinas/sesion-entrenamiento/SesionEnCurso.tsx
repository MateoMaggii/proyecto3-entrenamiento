import { useCallback, useMemo, useState } from "react";
import BotonVolver from "../components-comunes/BotonVolver";
import EncabezadoPantalla from "../components-comunes/EncabezadoPantalla";
import { PlayIcon } from "../../../../components/Icons";
import { esSerieCompleta } from "./utils/validacionSerie";
import CarruselSesion from "./components/CarruselSesion";
import BarraProgresoSesion from "./components/BarraProgresoSesion";
import AccionesSesion from "./components/AccionesSesion";
import { useResumenSesion } from "./hooks/useResumenSesion";
import { useAutoguardado, construirRegistrosAvance } from "./hooks/useAutoguardado";
import type { DatosSesion } from "./hooks/useCargaSesion";
import {
  registrarAvanceSesion,
  finalizarSesion,
} from "./services/sesionApi";
import SeccionEjerciciosSesion from "./components/SeccionEjerciciosSesion";
import ModalSesionFinalizada from "./components/ModalSesionFinalizada";
import ModalConfirmarFinalizacion from "./components/ModalConfirmarFinalizacion";
import ProgresionSesion from "./components/ProgresionSesion";
import PestanasSesion, { type SeccionSesionTab } from "./components/PestanasSesion";
import SeccionCalentamientoSesion from "./components/SeccionCalentamientoSesion";
import SeccionCardioSesion from "./components/SeccionCardioSesion";
import SeccionEstiramientoSesion from "./components/SeccionEstiramientoSesion";
import "./SesionEntrenamiento.css";
import { BusinessRuleAlert } from "../../../../components/BusinessRuleAlert/businessRuleAlert";

interface SesionEnCursoProps {
  datos: DatosSesion;
  onIrADetalle: () => void;
  onIrARutinas: () => void;
}

// La sesión ya cargada: el alumno registra series, marca bloques y finaliza
export default function SesionEnCurso({
  datos,
  onIrADetalle,
  onIrARutinas,
}: SesionEnCursoProps) {
  const { rutina, sesionId } = datos;

  // Arrancan con lo que trajo la carga (solo se usa al montar el componente)
  const [registros, setRegistros] = useState(datos.registrosIniciales);
  // Bloques marcados sin registrar pesos ni repeticiones (HU 4A)
  const [calentamientoCompletado, setCalentamientoCompletado] = useState(datos.calentamientoCompletado);
  const [cardioCompletado, setCardioCompletado] = useState(datos.cardioCompletado);
  const [estiramientoCompletado, setEstiramientoCompletado] = useState(datos.estiramientoCompletado);
  // Los bloques se guardan junto con las series, por la misma cola del autoguardado
  const bloques = useMemo(
    () => ({
      calentamiento: calentamientoCompletado,
      // Cardio y estiramiento solo se mandan si la rutina los tiene: si no, el back los rechaza
      ...(datos.tieneCardio ? { cardio: cardioCompletado } : {}),
      ...(datos.tieneEstiramiento ? { estiramiento: estiramientoCompletado } : {}),
    }),
    [calentamientoCompletado, cardioCompletado, estiramientoCompletado, datos.tieneCardio, datos.tieneEstiramiento]
  );
  const [sesionFinalizada, setSesionFinalizada] = useState(false);
  const [finalizando, setFinalizando] = useState(false);
  const [confirmandoFinalizar, setConfirmandoFinalizar] = useState(false);
  const [errorFinalizar, setErrorFinalizar] = useState<string | null>(null);
  const [tabActiva, setTabActiva] = useState<SeccionSesionTab>("calentamiento");

  const {
    ejerciciosCore,
    ejerciciosFuerza,
    itemsCalentamiento,
    coreCompletados,
    fuerzaCompletados,
    pendientes,
    todosCompletados,
    totalObligatorios,
    completadosObligatorios,
  } = useResumenSesion(rutina, registros, datos.ultimaSesionMap, calentamientoCompletado);

  const {
    estadoGuardado,
    setEstadoGuardado,
    guardarAvance,
    cancelarAutoguardado,
    esperarGuardado,
  } = useAutoguardado(sesionId, registros, bloques, sesionFinalizada);

  const handleToggleCalentamiento = () => setCalentamientoCompletado((actual) => !actual);
  const handleToggleCardio = () => setCardioCompletado((actual) => !actual);
  const handleToggleEstiramiento = () => setEstiramientoCompletado((actual) => !actual);

  const handleCambiarSerie = useCallback(
    (
      ejercicioId: number,
      numeroSerie: number,
      campo: "peso" | "repeticiones",
      valor: string
    ) => {
      setRegistros((prev) => {
        const actual = prev[ejercicioId];
        if (!actual) return prev;
        const series = actual.series.map((serie) =>
          serie.numeroSerie === numeroSerie ? { ...serie, [campo]: valor } : serie
        );
        return {
          ...prev,
          [ejercicioId]: {
            ...actual,
            series,
            completado: series.every(esSerieCompleta),
          },
        };
      });
    },
    []
  );

  const handleGuardarAvance = async () => {
    cancelarAutoguardado();
    await guardarAvance(registros, bloques);
    setEstadoGuardado((actual) => (actual === "error" ? actual : "guardado"));
  };

  const handleFinalizar = async () => {
    if (!todosCompletados || finalizando) return;
    setConfirmandoFinalizar(false);
    setFinalizando(true);
    cancelarAutoguardado();

    try {
      await esperarGuardado();
      await registrarAvanceSesion(sesionId, construirRegistrosAvance(registros), bloques);
      await finalizarSesion(sesionId);
      setSesionFinalizada(true);
        } catch (err) {
      setErrorFinalizar(
        err instanceof Error
          ? err.message
          : "No se pudo finalizar la sesión. Verificá que todos los ejercicios obligatorios estén completos."
      );
    } finally {
      setFinalizando(false);
    }
  };

  // Antes de salir se guarda lo que haya quedado sin enviar
  const handleVolverADetalle = async () => {
    cancelarAutoguardado();
    await guardarAvance(registros, bloques);
    onIrADetalle();
  };

  const mostrarCardio = datos.tieneCardio && rutina.cardio.trim() !== "";
  const mostrarEstiramiento = datos.tieneEstiramiento && rutina.estiramiento.descripcion.trim() !== "";
  return (
    <main className="detalle-rutina">
      <div className="detalle-rutina__container">
        <BotonVolver
          onClick={handleVolverADetalle}
          ariaLabel="Volver al detalle de la rutina"
        />

        <EncabezadoPantalla
          titulo="SESIÓN DE ENTRENAMIENTO"
          subtitulo={`Rutina N° ${rutina.numero} — Completá el calentamiento y registrá los pesos y repeticiones de core y fuerza.`}
          icono={<PlayIcon className="detalle-rutina__icono-pantalla" aria-hidden="true" />}
          badge={`${ejerciciosCore.length + ejerciciosFuerza.length} ejercicios de fuerza/core`}
        />

        <div className="detalle-rutina__contenido">
          {/* Progresión semanal fija (RIR) arriba */}
            <ProgresionSesion
              progresiones={rutina.progresionSemanal}
              semanaActual={datos.semana}
            />

          <CarruselSesion
            tabActiva={tabActiva}
            onCambiarTab={setTabActiva}
            pestanas={
              <PestanasSesion
                tabActiva={tabActiva}
                onCambiarTab={setTabActiva}
                calentamientoCompletado={calentamientoCompletado}
                coreCompletados={coreCompletados}
                coreTotal={ejerciciosCore.length}
                fuerzaCompletados={fuerzaCompletados}
                fuerzaTotal={ejerciciosFuerza.length}
                cardioCompletado={cardioCompletado}
                estiramientoCompletado={estiramientoCompletado}
                mostrarCardio={mostrarCardio}
                mostrarEstiramiento={mostrarEstiramiento}
              />
            }
            slides={[
              {
                id: "calentamiento",
                textoSiguiente: "Ir a Core",
                contenido: (
                  <SeccionCalentamientoSesion
                    items={itemsCalentamiento}
                    completado={calentamientoCompletado}
                    onToggleCompletado={handleToggleCalentamiento}
                  />
                ),
              },
              {
                id: "core",
                textoSiguiente: "Ir a Fuerza",
                contenido: (
                  <SeccionEjerciciosSesion
                    titulo="Core"
                    ejercicios={ejerciciosCore}
                    onCambiarSerie={handleCambiarSerie}
                  />
                ),
              },
              {
                id: "fuerza",
                textoSiguiente: mostrarCardio
                  ? "Ir a Cardio"
                  : mostrarEstiramiento
                    ? "Ir a Estiramiento"
                    : undefined,
                contenido: (
                  <SeccionEjerciciosSesion
                    titulo="Fuerza"
                    ejercicios={ejerciciosFuerza}
                    onCambiarSerie={handleCambiarSerie}
                  />
                ),
              },
              ...(mostrarCardio
                ? [{
                    id: "cardio" as const,
                    textoSiguiente: mostrarEstiramiento ? "Ir a Estiramiento" : undefined,
                    contenido: (
                      <SeccionCardioSesion
                        cardio={rutina.cardio}
                        completado={cardioCompletado}
                        onToggleCompletado={handleToggleCardio}
                      />
                    ),
                  }]
                : []),
              ...(mostrarEstiramiento
                ? [{
                    id: "estiramiento" as const,
                    contenido: (
                      <SeccionEstiramientoSesion
                        descripcion={rutina.estiramiento.descripcion}
                        completado={estiramientoCompletado}
                        onToggleCompletado={handleToggleEstiramiento}
                      />
                    ),
                  }]
                : []),
            ]}
          />

          <BarraProgresoSesion
            completados={completadosObligatorios}
            total={totalObligatorios}
          />

          <AccionesSesion
            pendientes={pendientes}
            opcionales={[
              ...(mostrarCardio ? ["Cardio"] : []),
              ...(mostrarEstiramiento ? ["Estiramiento"] : []),
            ]}
            finalizando={finalizando}
            estadoGuardado={estadoGuardado}
            onFinalizar={() => setConfirmandoFinalizar(true)}
            onGuardar={handleGuardarAvance}
            onCancelar={handleVolverADetalle}
          />
        </div>
      </div>

      <ModalConfirmarFinalizacion
        abierto={confirmandoFinalizar}
        onConfirmar={handleFinalizar}
        onCancelar={() => setConfirmandoFinalizar(false)}
      />

      <ModalSesionFinalizada
        abierto={sesionFinalizada}
        rutinaNumero={rutina.numero}
        onVolver={onIrARutinas}
      />
      
      {errorFinalizar && (
        <BusinessRuleAlert
          modal
          titulo="No se pudo finalizar la sesión"
          mensaje={errorFinalizar}
          onCerrar={() => setErrorFinalizar(null)}
        />
      )}
    </main>
  );
}