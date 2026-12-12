// Esquema de validación de cada serie que carga el alumno (CA.1A.6)
import * as yup from "yup";

// Pasa lo que escribe el alumno ("22,5", " 12 ") a número. Vacío = todavía no lo cargó
const aNumero = (_valor: unknown, original: unknown) => {
  if (typeof original !== "string") return original;
  const limpio = original.trim().replace(",", ".");
  return limpio === "" ? undefined : Number(limpio);
};

export const serieSchema = yup.object({
  peso: yup
    .number()
    .transform(aNumero)
    .typeError("Ingresá un número.")
    .required("El peso es obligatorio.")
    .min(0, "El peso no puede ser negativo."),

  repeticiones: yup
    .number()
    .transform(aNumero)
    .typeError("Ingresá un número.")
    .required("Las repeticiones son obligatorias.")
    .integer("Las repeticiones tienen que ser un número entero.")
    .min(1, "Ingresá al menos 1 repetición."),
});