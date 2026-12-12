export type NumeroRutina = 1 | 2 | 3;

export interface EjercicioPlan {
  id: number;
  nombre: string;
  tipo: string;
  pesoInicial?: number | null; // kg recomendados (opcional)
  // ...agregá acá cualquier otro campo que ya use tu librería
  // de ejercicios (grupo muscular, descripción, etc.)
  imagen?: string;
}

export type RutinasPlan = Record<NumeroRutina, EjercicioPlan[]>;

export interface Pausa {
  minutos: number;
  segundos: number;
}

export interface PlanFormState {
  alumnoId: number | null;
  nombre: string;
  fechaInicio: string; // yyyy-mm-dd
  microPausa: Pausa;
  macroPausa: Pausa;
  incluyeCardio: boolean;
  incluyeEstiramiento: boolean;
}

export type PlanFormErrores = Partial<
  Record<"alumno" | "nombre" | "fechaInicio" | "microPausa" | "macroPausa", string>
>;

// Cuerpo del POST /planes-entrenamiento (espejo de CrearPlanEntrenamientoDto)
export interface CrearItemRutinaPayload {
  ejercicioId: number;
  tipo: string;
  pesoInicialRecomendado: number | null;
  observacion: string | null;
}

export interface CrearPlanPayload {
  alumnoId: number;
  nombre: string;
  fechaInicio: string;
  microPausa: Pausa;
  macroPausa: Pausa;
  rutinas: { items: CrearItemRutinaPayload[] }[];
  incluyeCardio: boolean;
  incluyeEstiramiento: boolean;
}