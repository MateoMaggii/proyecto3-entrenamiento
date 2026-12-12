import { ApiError } from "../api/ApiError";

// "rutinas.0.La rutina debe tener al menos un ítem.." -> "Rutina N° 1: La rutina debe tener al menos un ítem."
const formatear = (msg: string) =>
  msg
    .replace(/rutinas\.(\d+)\./g, (_, i) => `Rutina N° ${Number(i) + 1}: `)
    .replace(/\.\.\s*/g, ". ")
    .trim();

export function obtenerMensajeError(err: unknown): string {
  if (err instanceof ApiError) return formatear(err.message);
  if (err instanceof TypeError) return "Problemas de conexión con el servidor."; // fetch caído / CORS
  if (err instanceof Error && err.message) return formatear(err.message);
  return "Ocurrió un error inesperado.";
}