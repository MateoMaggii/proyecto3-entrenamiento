// Validaciones de peso y repeticiones con yup (CA.1A.6)

import { ValidationError } from "yup";
import type { RegistroSerie } from "../types/sesion.types";
import { serieSchema } from "../validations/serieSchema";

export const normalizarPeso = (peso: string): string =>
  peso.trim().replace(",", ".");

// Mensaje de error del campo, o null si está bien. Vacío no es error: todavía no lo cargó
export const errorDeCampo = (
  campo: "peso" | "repeticiones",
  valor: string
): string | null => {
  if (valor.trim() === "") return null;
  try {
    serieSchema.validateSyncAt(campo, { [campo]: valor });
    return null;
  } catch (err) {
    return err instanceof ValidationError ? err.message : "Valor inválido.";
  }
};

// Una serie está completa cuando peso y repeticiones pasan el esquema
export const esSerieCompleta = (serie: RegistroSerie): boolean =>
  serieSchema.isValidSync({ peso: serie.peso, repeticiones: serie.repeticiones });