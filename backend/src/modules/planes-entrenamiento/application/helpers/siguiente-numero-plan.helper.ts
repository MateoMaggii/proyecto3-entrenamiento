import { PlanEntrenamiento } from '../../domain/entities/plan-entrenamiento.entity';

export class SiguienteNumeroPlanHelper {
  /**
   * Calcula el número de plan secuencial por alumno.
   * Si no tiene planes, devuelve 1.
   */
  static calcular(planesDelAlumno: PlanEntrenamiento[]): number {
    if (planesDelAlumno.length === 0) return 1;
    
    const maxNumero = Math.max(...planesDelAlumno.map(p => p.getNumeroPlan()));
    return maxNumero + 1;
  }
}