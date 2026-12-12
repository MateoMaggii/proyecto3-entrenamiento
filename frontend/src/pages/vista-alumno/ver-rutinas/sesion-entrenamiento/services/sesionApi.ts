const API_BASE_URL =
  (import.meta.env.VITE_API_URL as string) || "http://localhost:3000";

export interface SerieDto {
  numeroSerie: number;
  peso: number | string;
  repeticiones: number | string;
}

export interface RegistroEjercicioAvanceDto {
  ejercicioId: number;
  series: SerieDto[];
}

export interface SesionBackendResponse {
  id: number;
  alumnoId: number;
  planId: number;
  rutinaId: number;
  rutinaNumero: number;
  semana: number;
  estado: string;
  fechaInicio: string;
  fechaFin: string | null;
  bloqueCalentamientoCompletado: boolean;
  bloqueCardioCompletado: boolean | null;
  bloqueEstiramientoCompletado: boolean | null;
  ejercicios: Array<{
    id: number;
    ejercicioId: number;
    nombre: string;
    tipo: string;
    orden: number;
    seriesPlanificadas: number;
    repeticionesPlanificadas: number;
    rirPlanificado: number;
    pesoAnterior: number | null;
    repeticionesAnteriores: number | null;
    completado: boolean;
    series: Array<{
      numeroSerie: number;
      peso: number;
      repeticiones: number;
    }>;
  }>;
}

export interface PesoPrevioBackendResponse {
  ejercicioId: number;
  peso: number | null;
  repeticiones: number | null;
}

/**
 * Iniciar una sesión de entrenamiento (HU 1A)
 * POST /sesiones-entrenamiento
 */
export async function iniciarSesion(
  alumnoId: number,
  rutinaId: number
): Promise<SesionBackendResponse> {
  const response = await fetch(`${API_BASE_URL}/sesiones-entrenamiento`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ alumnoId, rutinaId }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message || `Error al iniciar sesión: status ${response.status}`
    );
  }

  const sesion = await obtenerSesionEnCurso(alumnoId);
  if (!sesion) throw new Error("No se pudo recuperar la sesión recién iniciada");
  return sesion;
}

/**
 * Consultar si el alumno ya tiene una sesión en curso (HU 1A)
 * GET /sesiones-entrenamiento/alumno/:alumnoId/en-curso
 */
export async function obtenerSesionEnCurso(
  alumnoId: number
): Promise<SesionBackendResponse | null> {
  const response = await fetch(
    `${API_BASE_URL}/sesiones-entrenamiento/alumno/${alumnoId}/en-curso`
  );

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message ||
        `Error al consultar sesión en curso: status ${response.status}`
    );
  }

  // El backend responde sin contenido cuando no hay sesión en curso
  const contenido = await response.text();
  return contenido ? (JSON.parse(contenido) as SesionBackendResponse) : null;
}

/**
 * Consultar el peso previo registrado para un ejercicio por el alumno (HU 1A)
 * GET /sesiones-entrenamiento/peso-previo/:alumnoId/:ejercicioId
 */
export async function obtenerPesoPrevio(
  alumnoId: number,
  ejercicioId: number
): Promise<PesoPrevioBackendResponse | null> {
  const response = await fetch(
    `${API_BASE_URL}/sesiones-entrenamiento/peso-previo/${alumnoId}/${ejercicioId}`
  );

  if (!response.ok) {
    return null;
  }

  return response.json();
}

// Estado de los bloques que se manda junto con cada guardado (HU 4A)
export interface BloquesAvance {
  calentamiento: boolean;
  cardio?: boolean;
  estiramiento?: boolean;
}

/**
 * Registrar avance continuo de series, pesos y repeticiones (HU 1A)
 * PATCH /sesiones-entrenamiento/:id/avance
 */
export async function registrarAvanceSesion(
  sesionId: number,
  registros: RegistroEjercicioAvanceDto[],
  bloques: BloquesAvance
): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/sesiones-entrenamiento/${sesionId}/avance`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ registros, bloques }),
    }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message ||
        `Error al registrar avance: status ${response.status}`
    );
  }

}

/**
 * Finalizar la sesión de entrenamiento con validación de obligatorios (HU 2A)
 * PATCH /sesiones-entrenamiento/:id/finalizar
 */
export async function finalizarSesion(sesionId: number): Promise<void> {
  const response = await fetch(
    `${API_BASE_URL}/sesiones-entrenamiento/${sesionId}/finalizar`,
    { method: "PATCH" }
  );

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.message ||
        `Error al finalizar sesión: status ${response.status}`
    );
  }
}

export interface PlanActivoBackendResponse {
  id: number;
  semanaActual: number;
  microPausa: { minutos: number; segundos: number };
  macroPausa: { minutos: number; segundos: number };
  progresionSemanal: Array<{
    semana: number;
    series: number;
    repeticiones: number;
    rir: number;
  }>;
  calentamiento: string;
  cardio: string | null;
  estiramiento: string | null;
  rutinas: Array<{
    id: number;
    numero: number;
    items: Array<{
      ejercicioId: number;
      nombreEjercicio: string;
      tipo: string;
      observacion: string | null;
    }>;
  }>;
}

/**
 * Plan activo del alumno, para mostrar la rutina que se está entrenando (HU 1A)
 * GET /planes-entrenamiento/alumno/:alumnoId/activo
 */
export async function obtenerPlanActivo(
  alumnoId: number
): Promise<PlanActivoBackendResponse> {
  const response = await fetch(
    `${API_BASE_URL}/planes-entrenamiento/alumno/${alumnoId}/activo`
  );

  if (!response.ok) {
    throw new Error(`Error al obtener el plan activo: status ${response.status}`);
  }

  return response.json();
}