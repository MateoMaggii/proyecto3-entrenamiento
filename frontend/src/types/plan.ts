export const EstadoPlan = {
  ACTIVO: 'ACTIVO',
  INACTIVO: 'INACTIVO',
} as const;
export type EstadoPlan = typeof EstadoPlan[keyof typeof EstadoPlan];

export interface ItemRutina {
  id: number;
  ejercicioId: number;
  nombreEjercicio: string;
  tipo: string;
  series: number | null;
  repeticiones: number | null;
  pesoInicial: number | null;
  pesoAnterior: number | null;
  observacion: string | null;
}

export interface Rutina {
  id: number;
  numero: number;
  items: ItemRutina[];
}

export interface PausaPlan {
  minutos: number;
  segundos: number;
}

export interface ProgresionSemana {
  semana: number;
  series: number;
  repeticiones: number;
  rir: number;
}

export interface Plan {
  id: number;
  alumnoId: number;
  alumnoNombre: string;
  nombre: string;
  numeroPlan: number;
  semanaActual: number;
  estado: string;
  fechaInicio: string;
  fechaFin: string;
  microPausa: PausaPlan;
  macroPausa: PausaPlan;
  rutinas: Rutina[];
  progresionSemanal: ProgresionSemana[];
  calentamiento: string;
  cardio: string;
  estiramiento: string;
}