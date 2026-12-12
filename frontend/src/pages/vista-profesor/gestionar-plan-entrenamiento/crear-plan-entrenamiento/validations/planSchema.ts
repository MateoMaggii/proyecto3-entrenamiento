import * as yup from "yup";
import type { RutinasPlan, PlanFormErrores, PlanFormState } from "../../../../../types/planForm";


const pausaSchema = yup
  .object({
    minutos: yup
      .number()
      .typeError("Ingresá minutos válidos.")
      .integer("Los minutos deben ser enteros.")
      .min(0, "Los minutos no pueden ser negativos.")
      .max(59, "Máximo 59 minutos.")
      .required(),
    segundos: yup
      .number()
      .typeError("Ingresá segundos válidos.")
      .integer("Los segundos deben ser enteros.")
      .min(0, "Los segundos no pueden ser negativos.")
      .max(59, "Máximo 59 segundos.")
      .required(),
  })
  .test(
    "pausa-mayor-a-cero",
    "Ingresá una pausa mayor a 0.",
    (p) => !!p && p.minutos * 60 + p.segundos > 0,
  );

export const planFormSchema = yup.object({
  alumnoId: yup
    .number()
    .typeError("Seleccioná un alumno.") // cubre el caso null
    .required("Seleccioná un alumno."),

  nombre: yup
    .string()
    .trim()
    .required("Ingresá un nombre para el plan.")
    .max(80, "El nombre no puede superar los 80 caracteres."),

  fechaInicio: yup
    .string()
    .required("Elegí la fecha de inicio.")
    .matches(/^\d{4}-\d{2}-\d{2}$/, "La fecha de inicio no es válida."),

  microPausa: pausaSchema,
  macroPausa: pausaSchema,
});

// Las 3 rutinas necesitan al menos un ejercicio
export const rutinasSchema = yup
  .mixed<RutinasPlan>()
  .test("rutinas-no-vacias", function (rutinas) {
    const vacias = ([1, 2, 3] as const).filter((n) => !rutinas?.[n]?.length);
    return (
      vacias.length === 0 ||
      this.createError({
        message: `Agregá al menos un ejercicio en la Rutina N° ${vacias.join(", ")}.`,
      })
    );
  });

// ---- Helpers ----

const CAMPO_A_ERROR: Record<string, keyof PlanFormErrores> = {
  alumnoId: "alumno",
  nombre: "nombre",
  fechaInicio: "fechaInicio",
  microPausa: "microPausa",
  macroPausa: "macroPausa",
};

export function validarForm(form: PlanFormState): PlanFormErrores {
  try {
    planFormSchema.validateSync(form, { abortEarly: false });
    return {};
  } catch (err) {
    if (!(err instanceof yup.ValidationError)) throw err;
    const errores: PlanFormErrores = {};
    const lista = err.inner.length ? err.inner : [err];
    for (const e of lista) {
      // "microPausa.segundos" -> "microPausa"
      const campo = CAMPO_A_ERROR[(e.path ?? "").split(".")[0]];
      if (campo && !errores[campo]) errores[campo] = e.message;
    }
    return errores;
  }
}

export function validarRutinas(rutinas: RutinasPlan): string | null {
  try {
    rutinasSchema.validateSync(rutinas);
    return null;
  } catch (err) {
    if (err instanceof yup.ValidationError) return err.message;
    throw err;
  }
}