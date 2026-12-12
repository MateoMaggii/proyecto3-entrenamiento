import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SesionFinder } from '../../../../application/finders/sesion.finder';
import { RecordPesoResponse } from '../../../../application/responses/record-peso.response';
import { SesionOrmEntity } from './orm-entities/sesion-entrenamiento.orm-entity';
import { SesionResponse } from '../../../../application/responses/sesion-entrenamiento.response';
import { HistorialPesoResponse } from 'src/modules/sesiones-entrenamiento/application/responses/sesion-historial-peso.response';
import { HistorialSesionesPlanResponse } from '../../../../application/responses/historial-sesiones-plan.response';
import { mapearSesionAHistorial } from '../../../../application/helpers/mapear-sesion-historial.helper';
import { SesionPersistenceMapper } from './mappers/sesion.persistence-mapper';
import { PesoPrevioResponse } from '../../../../application/responses/peso-previo.response';

@Injectable()
export class SesionTypeOrmFinder implements SesionFinder {
  constructor(
    @InjectRepository(SesionOrmEntity)
    private readonly ormRepo: Repository<SesionOrmEntity>,
  ) {}

  async buscarPorId(id: number): Promise<SesionResponse | null> {
    const orm = await this.ormRepo.findOne({ 
      where: { id }, 
      relations: { ejercicios: { series: true } } 
    });
    return orm ? this.mapearResponse(orm) : null;
  }

  async buscarEnCursoPorAlumno(alumnoId: number): Promise<SesionResponse | null> {
    const orm = await this.ormRepo.findOne({ 
      where: { alumnoId, estado: 'EN_CURSO' }, 
      relations: { ejercicios: { series: true } } 
    });
    return orm ? this.mapearResponse(orm) : null;
  }

  async buscarHistorialPorPlan(planId: number): Promise<SesionResponse[]> {
    const orms = await this.ormRepo.find({ 
      where: { planId, estado: 'FINALIZADA' }, 
      relations: { ejercicios: { series: true } },
      order: { fechaFin: 'DESC' }
    });
    return orms.map(o => this.mapearResponse(o));
  }

  async buscarHistorialDeAlumnoPorPlan(alumnoId: number, planId: number): Promise<HistorialSesionesPlanResponse> {
    const orms = await this.ormRepo.find({
      where: { alumnoId, planId, estado: 'FINALIZADA' },
      relations: { ejercicios: { series: true } },
      order: {
        fechaFin: 'DESC',
        ejercicios: { orden: 'ASC', series: { numeroSerie: 'ASC' } },
      },
    });

    const sesiones = orms.map((orm) => mapearSesionAHistorial(SesionPersistenceMapper.toDomain(orm)));
    const totalEjerciciosCompletados = sesiones.reduce(
      (total, sesion) => total + sesion.totalEjerciciosCompletados,
      0,
    );

    return new HistorialSesionesPlanResponse(String(planId), sesiones.length, totalEjerciciosCompletados, sesiones);
  }

  async buscarUltimoPeso(alumnoId: number, ejercicioId: number): Promise<number | null> {
    const raw = await this.ormRepo.createQueryBuilder('sesion')
      .innerJoin('sesion.ejercicios', 'ejercicio')
      .innerJoin('ejercicio.series', 'serie')
      .select('serie.peso', 'peso')
      .where('sesion.alumnoId = :alumnoId', { alumnoId })
      .andWhere('ejercicio.ejercicioId = :ejercicioId', { ejercicioId })
      .andWhere('sesion.estado = :estado', { estado: 'FINALIZADA' })
      .orderBy('sesion.fechaFin', 'DESC')
      .addOrderBy('serie.numeroSerie', 'DESC')
      .limit(1)
      .getRawOne();

    return raw ? Number(raw.peso) : null;
  }

  async buscarUltimoRegistroEjercicio(alumnoId: number, ejercicioId: number): Promise<PesoPrevioResponse> {
    const raw = await this.ormRepo.createQueryBuilder('sesion')
      .innerJoin('sesion.ejercicios', 'ejercicio')
      .innerJoin('ejercicio.series', 'serie')
      .select('serie.peso', 'peso')
      .addSelect('serie.repeticiones', 'repeticiones')
      .where('sesion.alumnoId = :alumnoId', { alumnoId })
      .andWhere('ejercicio.ejercicioId = :ejercicioId', { ejercicioId })
      .andWhere('sesion.estado = :estado', { estado: 'FINALIZADA' })
      .orderBy('sesion.fechaFin', 'DESC')
      .addOrderBy('serie.numeroSerie', 'DESC')
      .limit(1)
      .getRawOne();

    return {
      ejercicioId: String(ejercicioId),
      peso: raw ? Number(raw.peso) : null,
      repeticiones: raw ? Number(raw.repeticiones) : null,
    };
  }

  async buscarRecordsPeso(alumnoId: number): Promise<RecordPesoResponse[]> {
    const rawResults = await this.ormRepo.createQueryBuilder('sesion')
      .innerJoin('sesion.ejercicios', 'ejercicio')
      .innerJoin('ejercicio.series', 'serie')
      .select('ejercicio.ejercicioId', 'ejercicioId')
      .addSelect('MAX(serie.peso)', 'pesoMaximo')
      .addSelect('MAX(sesion.fechaFin)', 'fecha')
      .addSelect('sesion.planId', 'planId')
      .where('sesion.alumnoId = :alumnoId', { alumnoId })
      .andWhere('sesion.estado = :estado', { estado: 'FINALIZADA' })
      .groupBy('ejercicio.ejercicioId')
      .addGroupBy('sesion.planId')
      .getRawMany();

    return rawResults.map(raw => new RecordPesoResponse(
      Number(raw.ejercicioId),
      Number(raw.pesoMaximo),
      new Date(raw.fecha),
      Number(raw.planId),
      1 // ⚠️ Si querés el numeroPlan, habría que hacer un JOIN a la tabla de planes.
    ));
  }

  private mapearResponse(orm: SesionOrmEntity): SesionResponse {
    return new SesionResponse(
      orm.id,
      orm.alumnoId,
      orm.planId,
      orm.rutinaId,
      orm.rutinaNumero,
      orm.semana,
      orm.estado,
      orm.fechaInicio,
      orm.fechaFin,
      orm.ejercicios.map(e => ({
        id: e.id,
        ejercicioId: e.ejercicioId,
        nombre: e.nombre,
        tipo: e.tipo,
        orden: e.orden,
        seriesPlanificadas: e.seriesPlanificadas,
        pesoAnterior: e.pesoAnterior,
        completado: e.completado,
        series: e.series.map(s => ({
          numeroSerie: s.numeroSerie,
          peso: s.peso,
          repeticiones: s.repeticiones,
        })),
      })),
      orm.bloqueCalentamientoCompletado,
      orm.bloqueCardioCompletado,
      orm.bloqueEstiramientoCompletado,
    );
  }

   async obtenerHistorialPesos(alumnoId: number, planId?: number): Promise<HistorialPesoResponse[]> {
    // 1. Armamos la query con QueryBuilder
    const query = this.ormRepo.createQueryBuilder('sesion')
      .innerJoin('sesion.ejercicios', 'ejercicio')
      .innerJoin('ejercicio.series', 'serie')
      .select('ejercicio.ejercicioId', 'ejercicioId')
      .addSelect('MAX(serie.peso)', 'peso')
      .addSelect('MAX(sesion.fechaFin)', 'fecha')
      .addSelect('sesion.planId', 'planId')
      .addSelect('sesion.rutinaId', 'rutinaId')
      .where('sesion.alumnoId = :alumnoId', { alumnoId })
      .andWhere('sesion.estado = :estado', { estado: 'FINALIZADA' });


    // Si nos pasan un planId, filtramos por ese plan
    if (planId) {
      query.andWhere('sesion.planId = :planId', { planId });
    }

    // 2. Agrupamos para que el MAX() funcione
    query.groupBy('ejercicio.ejercicioId')
         .addGroupBy('sesion.planId')
         .addGroupBy('sesion.rutinaId');

    // 3. Ejecutamos y obtenemos los resultados crudos
    const rawResults = await query.getRawMany();

    return rawResults.map(raw => new HistorialPesoResponse(
      Number(raw.ejercicioId),
      Number(raw.peso),
      new Date(raw.fecha),
      Number(raw.planId),
      Number(raw.rutinaId),
    ));
  }

  async contarSesionesPorRutina(alumnoId: number, planId: number): Promise<Record<number, number>> {
    const rawResults = await this.ormRepo.createQueryBuilder('sesion')
      .select('sesion.rutinaId', 'rutinaId')
      .addSelect('COUNT(*)', 'cantidad')
      .where('sesion.alumnoId = :alumnoId', { alumnoId })
      .andWhere('sesion.planId = :planId', { planId })
      .andWhere('sesion.estado = :estado', { estado: 'FINALIZADA' })
      .groupBy('sesion.rutinaId')
      .getRawMany();

    // 4. Convertimos los resultados a un objeto con la estructura deseada
    const result: Record<number, number> = {};
    rawResults.forEach((row: any) => {
      result[Number(row.rutinaId)] = Number(row.cantidad);
    });

    return result;
  }
}