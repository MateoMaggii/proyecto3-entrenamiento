import { useBuscarAlumnos } from "../../hooks/useBuscarAlumnos";
import { useCrearPlanForm } from "../../hooks/useCrearPlanForm";
import { useRutinasPlan } from "../../hooks/useRutinasPlan";
import { useLibreriaEjercicios } from "../../hooks/useLibreriaEjercicios";
import AlertasCrearPlan from "./components/AlertasCrearPlan";
import BotoneraPlan from "./components/BotoneraPlan";
import { ColumnasRutinasPanel } from "./components/ColumnasRutinasPanel";
import EncabezadoPlan from "./components/EncabezadoPlan";
import FechasPlanCard from "./components/FechasPlanCard";
import { LibreriaEjerciciosPanel } from "./components/LibreriaEjerciosPanel";
import NombrePlanCard from "./components/NombrePlanCard";
import PausasPlanCard from "./components/PausasPlan";
import ProgresionSemanalCard from "./components/ProgresionSemanalCard";
import SeleccionAlumnoCard from "./components/SeleccionAlumnoCard";
import "./crear-plan.css";
import "./plan-config.css";
import BloquesPlanCard from "./components/BloquesPlanCard";

interface Props {
  onFinalizar: () => void; // volver al dashboard
}

export function CrearPlanEntrenamientoPage({ onFinalizar }: Props) {
  const plan = useCrearPlanForm();
  const buscador = useBuscarAlumnos();
  const rutinas = useRutinasPlan();
  const libreria = useLibreriaEjercicios();

  return (
    <div className="crear-plan-container">
      <EncabezadoPlan />

      <section className="plan-config">
        <SeleccionAlumnoCard
          alumno={plan.alumno}
          texto={buscador.texto}
          resultados={buscador.resultados}
          buscando={buscador.buscando}
          error={plan.errores.alumno}
          onBuscar={buscador.setTexto}
          onSeleccionar={(a) => { plan.seleccionarAlumno(a); buscador.limpiar(); }}
          onCambiar={() => plan.seleccionarAlumno(null)}
        />
        <NombrePlanCard
          nombre={plan.form.nombre}
          error={plan.errores.nombre}
          onCambiar={plan.cambiarNombre}
        />
        <FechasPlanCard
          fechaInicio={plan.form.fechaInicio}
          fechaFin={plan.fechaFin}
          errorInicio={plan.errores.fechaInicio}
          onCambiarInicio={plan.cambiarFechaInicio}
        />
        <PausasPlanCard
          microPausa={plan.form.microPausa}
          macroPausa={plan.form.macroPausa}
          errorMicro={plan.errores.microPausa}
          errorMacro={plan.errores.macroPausa}
          onCambiarMicro={plan.cambiarMicroPausa}
          onCambiarMacro={plan.cambiarMacroPausa}
        />
      </section>

      <section className="plan-config plan-config--abajo">
          <BloquesPlanCard
        incluyeCardio={plan.form.incluyeCardio}
        incluyeEstiramiento={plan.form.incluyeEstiramiento}
        onCambiarCardio={plan.cambiarIncluyeCardio}
        onCambiarEstiramiento={plan.cambiarIncluyeEstiramiento}
      />
      </section>

      <main className="plan-body">
        <LibreriaEjerciciosPanel
          ejercicios={libreria.ejercicios}
          busqueda={libreria.busqueda}
          tipoActivo={libreria.tipoActivo}
          onBuscar={libreria.setBusqueda}
          onCambiarTipo={libreria.setTipoActivo}
        />
        <ColumnasRutinasPanel
          rutinas={rutinas.rutinas}
          onAgregar={rutinas.agregar}
          onQuitar={rutinas.quitar}
          onCambiarPeso={rutinas.cambiarPeso}
        />
      </main>

      <section className="plan-config plan-config--abajo">
        <ProgresionSemanalCard />
      
      </section>

      <BotoneraPlan
        guardando={plan.guardando}
        onCancelar={onFinalizar}
        onGuardar={() => plan.guardar(rutinas.rutinas)}
      />

      <AlertasCrearPlan
        errorNegocio={plan.errorNegocio}
        planCreado={plan.planCreado}
        nombreAlumno={plan.alumno ? `${plan.alumno.nombre} ${plan.alumno.apellido}` : undefined}
        onCerrarError={plan.cerrarError}
        onCerrarExito={onFinalizar}
      />
    </div>
  );
}