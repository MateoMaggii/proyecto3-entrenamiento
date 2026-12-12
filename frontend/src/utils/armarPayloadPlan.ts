import type { CrearPlanPayload, PlanFormState, RutinasPlan } from "../types/planForm";


export const armarPayloadPlan = (form: PlanFormState, rutinas: RutinasPlan): CrearPlanPayload => ({
  alumnoId: form.alumnoId!,
  nombre: form.nombre.trim(),
  fechaInicio: form.fechaInicio,
  microPausa: form.microPausa,
  macroPausa: form.macroPausa,
  rutinas: ([1, 2, 3] as const).map((n) => ({
    items: rutinas[n].map((e:any) => ({
      ejercicioId: e.id,
      tipo: e.tipo,
      pesoInicialRecomendado: e.pesoInicial ?? null,
      observacion: null,
    })),
  })),
  incluyeCardio: form.incluyeCardio,
  incluyeEstiramiento: form.incluyeEstiramiento,
});