export interface RegistroPeso {
  fecha: string; // ISO
  peso: number;
}

export interface EvolucionEjercicio {
  ejercicioId: number;
  nombreEjercicio: string;
  tipo: string;
  pesoAnterior: number | null;
  pesoReciente: number | null;
  variacionPeso: number | null;
  variacionPorcentual: number | null;
  recordPersonalPR: number;
  fechaPR: string | null;
  historial: RegistroPeso[];
}
export interface PorcentajeRutina {
  rutinaId: number;
  porcentaje: number;
}

export interface ResumenPlan {
  sesionesFinalizadas: number;
  porcentajePorRutina: PorcentajeRutina[];
}

export interface GrupoPorcentaje {
  grupo: string;
  porcentaje: number;
}

export interface GruposTrabajados {
  porcentaje: number;
  trabajados: string[];
  contempladosEnPlan: string[];
  distribucion: GrupoPorcentaje[];
}

// El backend no manda la unidad
export const UNIDAD_PESO = 'kg';