export interface ProgresionSemanal {
  semana: number;
  series: number;
  repeticiones: number;
  rir: number;
}

export interface ItemRutinaParaSesion {
  ejercicioId: number;
  nombreEjercicio: string;
  tipo: string; // TipoEjercicio
  pesoAnterior: number | null;
  observacion: string | null;
  // 👇 SE ELIMINARON SERIES Y REPETICIONES
}

export interface RutinaParaSesion {
  id: number;
  numero: number;
  items: ItemRutinaParaSesion[];
}

export interface PlanParaSesion {
  id: number;
  alumnoId: number;
  estado: string;
  semanaActual: number;
  rutinas: RutinaParaSesion[];
  progresion: ProgresionSemanal[]; // 👈 AGREGAMOS LA TABLITA PARA QUE SESIONES LA CONOZCA
  cardio: string | null;
  estiramiento: string | null;
}

export interface PlanConsultaPort {
  obtenerPlanActivo(alumnoId: number): Promise<PlanParaSesion | null>;
}

export const PLAN_CONSULTA_PORT = Symbol('PLAN_CONSULTA_PORT');