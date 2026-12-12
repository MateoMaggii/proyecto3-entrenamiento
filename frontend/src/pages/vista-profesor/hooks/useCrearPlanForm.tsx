import { useState, useMemo } from "react";
import { usePlanes } from "../../../context/PlanContext";
import { useReglaDeNegocio } from "../../../hooks/useReglaDeNegocio";

import type { Plan } from "../../../types/plan";
import type { PlanFormState, Pausa, PlanFormErrores, RutinasPlan } from "../../../types/planForm";
import { armarPayloadPlan } from "../../../utils/armarPayloadPlan";
import { obtenerMensajeError } from "../../../utils/obtenerMensajeError";
import type { AlumnoResumen } from "../gestionar-alumno/components-comunes/types";
import { validarForm, validarRutinas } from "../gestionar-plan-entrenamiento/crear-plan-entrenamiento/validations/planSchema";

const DIAS_PLAN = 28; // el backend calcula el período real; esto es solo referencial

const sumarDias = (iso: string, dias: number) => {
  const f = new Date(`${iso}T00:00:00`);
  f.setDate(f.getDate() + dias);
  const mm = String(f.getMonth() + 1).padStart(2, "0");
  const dd = String(f.getDate()).padStart(2, "0");
  return `${f.getFullYear()}-${mm}-${dd}`;
};

const ESTADO_INICIAL: PlanFormState = {
  alumnoId: null,
  nombre: "",
  fechaInicio: "",
  microPausa: { minutos: 1, segundos: 30 },
  macroPausa: { minutos: 3, segundos: 0 },
  incluyeCardio:false,
  incluyeEstiramiento:false,
};

export function useCrearPlanForm() {
  const { crearPlan } = usePlanes();
  const { regla, manejar, limpiar } = useReglaDeNegocio();

  const [form, setForm] = useState<PlanFormState>(ESTADO_INICIAL);
  const [alumno, setAlumno] = useState<AlumnoResumen | null>(null);
  const [mostrarErrores, setMostrarErrores] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorGeneral, setErrorGeneral] = useState<string | null>(null);
  const [planCreado, setPlanCreado] = useState<Plan | null>(null);

  const fechaFin = form.fechaInicio ? sumarDias(form.fechaInicio, DIAS_PLAN) : "";

  const seleccionarAlumno = (a: AlumnoResumen | null) => {
    setAlumno(a);
    setForm((p) => ({ ...p, alumnoId: a ? a.id : null }));
  };

  const cambiarNombre = (nombre: string) => setForm((p) => ({ ...p, nombre }));
  const cambiarFechaInicio = (iso: string) => setForm((p) => ({ ...p, fechaInicio: iso }));
  const cambiarMicroPausa = (v: Pausa) => setForm((p) => ({ ...p, microPausa: v }));
  const cambiarMacroPausa = (v: Pausa) => setForm((p) => ({ ...p, macroPausa: v }));

    const cambiarIncluyeCardio = (v: boolean) => setForm((p) => ({ ...p, incluyeCardio: v }));
  const cambiarIncluyeEstiramiento = (v: boolean) =>
    setForm((p) => ({ ...p, incluyeEstiramiento: v }));

  // Validación del formulario con yup (ver schemas/planSchema.ts)
  const errores = useMemo<PlanFormErrores>(() => validarForm(form), [form]);
  const esValido = Object.keys(errores).length === 0;

  // Mensaje único que consume AlertasCrearPlan: regla de dominio o error general
  const errorNegocio: string | null = regla
    ? obtenerMensajeError(regla)
    : errorGeneral;

  // Las reglas de negocio finas (mínimos de core y fuerza, alumno sin plan activo)
  // las valida el backend.
  const guardar = async (rutinas: RutinasPlan) => {
    setMostrarErrores(true);
    if (!esValido) return;

    const errorRutinas = validarRutinas(rutinas);
    if (errorRutinas) {
      limpiar();
      setErrorGeneral(errorRutinas);
      return;
    }

    try {
      setGuardando(true);
      setErrorGeneral(null);
      limpiar();
      setPlanCreado(await crearPlan(armarPayloadPlan(form, rutinas)));
    } catch (err) {
      if (manejar(err)) return; // regla de dominio -> se muestra vía `regla`
      setErrorGeneral(obtenerMensajeError(err)); // validación u otro error
    } finally {
      setGuardando(false);
    }
  };

  const cerrarError = () => {
    limpiar();
    setErrorGeneral(null);
  };

  return {
    form, fechaFin, alumno, guardando, planCreado, errorNegocio,
    errores: mostrarErrores ? errores : {},
    seleccionarAlumno, cambiarNombre, cambiarFechaInicio,
    cambiarMicroPausa, cambiarMacroPausa, guardar, cerrarError, cambiarIncluyeCardio, cambiarIncluyeEstiramiento,
  };
}