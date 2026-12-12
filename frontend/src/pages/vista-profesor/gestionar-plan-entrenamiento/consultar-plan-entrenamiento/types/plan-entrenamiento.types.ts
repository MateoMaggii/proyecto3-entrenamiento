// Coincide con PlanEntrenamientoListItemResponse del Backend
export interface PlanListado {
  id: number;
  alumnoId: number;
  alumnoNombre: string; // El backend ya nos lo manda concatenado (Nombre Apellido)
  nombrePlan: string;
  fechaInicio: string;
  fechaFin: string;
  estado: 'ACTIVO' | 'INACTIVO';
  cantidadRutinas: number;
}

// Coincide con ItemRutinaResponse
export interface ItemRutinaDetalle {
  id: number;
  ejercicioId: number;
  nombreEjercicio: string;
  tipo: string;
  series: number | null;
  repeticiones: number | null;
  pesoAnterior: number | null;
}

// Coincide con RutinaResponse
export interface RutinaDetalle {
  id: number;
  numero: number;
  items: ItemRutinaDetalle[];
}

export interface PlanDetalle {
  id: number;
  alumnoId: number;
  nombre: string;
  numeroPlan: number;
  fechaInicio: string;
  fechaFin: string;
  semanaActual: number;
  microPausa: { minutos: number; segundos: number };
  macroPausa: { minutos: number; segundos: number };
  estado: string;
  rutinas: RutinaDetalle[];
}

// Coincide con PlanEntrenamientoResponse del Backend
/*export interface PlanDetalle {
  id: number;
  alumnoId: number;
  numeroPlan: number;
  nombre: string;
  objetivoId: number;
  fechaInicio: string;
  fechaFin: string;
  estado: string;
  semanaActual: number;
  microPausa: string; // Ya viene formateado: "1' 30""
  macroPausa: string; // "3' 0""
  cantidadRutinas: number;*/
  // Nota: Si el backend aún no envía el array de rutinas con sus ejercicios,
  // esto se agregará al PlanEntrenamientoResponse más adelante.
//}