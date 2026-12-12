import { useMemo, useState } from "react";

import type { AlumnoResumen } from "../pages/vista-profesor/gestionar-alumno/components-comunes/types";
import { usePlanes } from "../context/PlanContext";
import type { Plan } from "../types/plan";
import type { PlanFormState, Pausa, PlanFormErrores, RutinasPlan } from "../types/planForm";
import { armarPayloadPlan } from "../utils/armarPayloadPlan";
import { obtenerMensajeError } from "../utils/obtenerMensajeError";
// import type { AlumnoResumen } from ... (el que ya tenés)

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
};

export function useCrearPlanForm() {
  const { crearPlan } = usePlanes();
  const [form, setForm] = useState<PlanFormState>(ESTADO_INICIAL);
  const [alumno, setAlumno] = useState<AlumnoResumen | null>(null);
  const [mostrarErrores, setMostrarErrores] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [errorNegocio, setErrorNegocio] = useState<string | null>(null);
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

  const errores = useMemo<PlanFormErrores>(() => {
    const e: PlanFormErrores = {};
    if (!form.alumnoId) e.alumno = "Seleccioná un alumno.";
    if (!form.nombre.trim()) e.nombre = "Ingresá un nombre para el plan.";
    if (!form.fechaInicio) e.fechaInicio = "Elegí la fecha de inicio.";
    if (form.microPausa.minutos * 60 + form.microPausa.segundos <= 0) e.microPausa = "Ingresá una pausa mayor a 0.";
    if (form.macroPausa.minutos * 60 + form.macroPausa.segundos <= 0) e.macroPausa = "Ingresá una pausa mayor a 0.";
    return e;
  }, [form]);

  const esValido = Object.keys(errores).length === 0;

  // Las reglas de negocio (3 rutinas, mínimos de core y fuerza, alumno sin plan activo)
  // las valida el backend y su mensaje se muestra en BusinessRuleAlert
  const guardar = async (rutinas: RutinasPlan) => {
    setMostrarErrores(true);
    if (!esValido) return;
    try {
      setGuardando(true);
      setErrorNegocio(null);
      setPlanCreado(await crearPlan(armarPayloadPlan(form, rutinas)));
    } catch (err) {
      setErrorNegocio(obtenerMensajeError(err));
    } finally {
      setGuardando(false);
    }
  };

  return {
    form, fechaFin, alumno, guardando, planCreado, errorNegocio,
    errores: mostrarErrores ? errores : {},
    seleccionarAlumno, cambiarNombre, cambiarFechaInicio,
    cambiarMicroPausa, cambiarMacroPausa, guardar,
    cerrarError: () => setErrorNegocio(null),
  };
}