import { Injectable, Inject } from '@nestjs/common';
import { SesionConsultaPort, HistorialPesoItem } from '../../../../application/ports/sesion-consulta.port';
import { EJERCICIO_CONSULTA_PORT, type EjercicioConsultaPort } from '../../../../application/ports/ejercicio-consulta.port';
import { ObtenerHistorialPesosUseCase } from '../../../../../sesiones-entrenamiento/application/use-cases/obtener-historial-pesos/obtener-historial-pesos.use-case';
import { ObtenerHistorialPesosQuery } from '../../../../../sesiones-entrenamiento/application/use-cases/obtener-historial-pesos/obtener-historial-pesos.query';
import { ContarSesionesPorRutinaUseCase } from '../../../../../sesiones-entrenamiento/application/use-cases/contar-sesiones-por-rutina/contar-sesiones-por-rutina.use-case';
import { ContarSesionesPorRutinaQuery } from '../../../../../sesiones-entrenamiento/application/use-cases/contar-sesiones-por-rutina/contar-sesiones-por-rutina.query';

@Injectable()
export class SesionConsultaAdapter implements SesionConsultaPort {
  constructor(
    private readonly obtenerHistorialUseCase: ObtenerHistorialPesosUseCase,
    private readonly contarSesionesUseCase: ContarSesionesPorRutinaUseCase,
    @Inject(EJERCICIO_CONSULTA_PORT)
    private readonly ejercicioConsulta: EjercicioConsultaPort,
  ) {}

  async obtenerHistorialPesos(alumnoId: number, planId?: number): Promise<HistorialPesoItem[]> {
    // 1. Traemos el historial crudo de sesiones
    const historial = await this.obtenerHistorialUseCase.execute(new ObtenerHistorialPesosQuery(alumnoId, planId));
    
    if (historial.length === 0) return [];

    // 2. Juntamos los IDs de ejercicios y pedimos los datos reales (nombre, grupos)
    const ids = [...new Set(historial.map(h => h.ejercicioId))];
    const ejercicios = await this.ejercicioConsulta.obtenerPorIds(ids);
    const ejerciciosMap = new Map(ejercicios.map(e => [e.id, e]));

    // 3. Enriquesecemos el historial
    return historial.map(h => {
      const ej = ejerciciosMap.get(h.ejercicioId);
      return {
        ...h,
        nombreEjercicio: ej ? 'Ejercicio' : 'Desconocido', // ⚠️ Acá necesitarías que EjercicioConsultaPort devuelva el nombre
        gruposMusculares: ej ? ej.gruposMusculares : [],
      };
    });
  }

  async contarSesionesFinalizadasPorRutina(alumnoId: number, planId: number): Promise<Record<number, number>> {
    return this.contarSesionesUseCase.execute(new ContarSesionesPorRutinaQuery(alumnoId, planId));
  }
}