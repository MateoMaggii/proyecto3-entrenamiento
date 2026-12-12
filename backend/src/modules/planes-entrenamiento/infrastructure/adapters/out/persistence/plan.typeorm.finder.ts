import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlanEntrenamientoFinder } from '../../../../application/finders/plan-entrenamiento.finder';
import { ItemRutinaResponse, PlanResponse, ProgresionSemanalResponse, RutinaResponse } from '../../../../application/responses/plan-entrenamiento.response';
import { PlanEntrenamientoOrmEntity } from './orm-entities/plan-entrenamiento.orm-entity';
import { ProgresionSemanal } from 'src/modules/planes-entrenamiento/domain/value-objects/progresion-semanal.vo';

@Injectable()
export class PlanTypeOrmFinder implements PlanEntrenamientoFinder {
  constructor(
    @InjectRepository(PlanEntrenamientoOrmEntity)
    private readonly ormRepo: Repository<PlanEntrenamientoOrmEntity>,
  ) {}

  async buscarActivoPorAlumno(alumnoId: number): Promise<PlanResponse | null> {
    const orm = await this.ormRepo.findOne({ where: { alumnoId, estado: 'ACTIVO' } });
    return orm ? this.mapearResponse(orm) : null;
  }

  async buscarPorId(id: number): Promise<PlanResponse | null> {
    const orm = await this.ormRepo.findOne({ where: { id } });
    return orm ? this.mapearResponse(orm) : null;
  }

  async listarPorAlumno(alumnoId: number): Promise<PlanResponse[]> {
    const orms = await this.ormRepo.find({ where: { alumnoId } });
    return orms.map(o => this.mapearResponse(o));
  }

  async existeEjercicioEnPlanActivo(ejercicioId: number): Promise<boolean> {
    const count = await this.ormRepo.createQueryBuilder('plan')
      .innerJoin('plan.rutinas', 'rutina')
      .innerJoin('rutina.items', 'item')
      .where('plan.estado = :estado', { estado: 'ACTIVO' })
      .andWhere('item.ejercicioId = :ejercicioId', { ejercicioId })
      .getCount();
    return count > 0;
  }

    private mapearResponse(orm: PlanEntrenamientoOrmEntity): PlanResponse {
    return new PlanResponse(
      orm.id,
      orm.alumnoId,
      orm.nombre,
      orm.numeroPlan,
      orm.fechaInicio.toISOString(),
      orm.fechaFin.toISOString(),  
      1, // semanaActual (en el Finder no tenemos el reloj, pero el caso de uso real lo calcula)
      { minutos: orm.microPausaMinutos, segundos: orm.microPausaSegundos },
      { minutos: orm.macroPausaMinutos, segundos: orm.macroPausaSegundos },
      orm.estado,
      // RUTINAS
      (orm.rutinas || []).map(r => new RutinaResponse(
        r.id,
        r.numero,
        (r.items || []).map(i => new ItemRutinaResponse(
          i.id,
          i.ejercicioId,
          'Ejercicio', // El Finder no consulta el nombre real
          i.tipo,
          i.pesoInicial ?? null,
          null, // El Finder no consulta el peso anterior
          i.observacion ?? null
        ))
      )),
      // PROGRESIÓN SEMANAL 
      ProgresionSemanal.obtener().map((p) => 
        new ProgresionSemanalResponse(
          p.semana,
          p.seriesRepeticiones.getSeries(),
          p.seriesRepeticiones.getRepeticiones(),
          p.rir
        )
      ),
      orm.calentamiento ?? '',
      orm.estiramiento ?? '',
      orm.cardio ?? ''  
    );
  }

    async listarTodos(): Promise<PlanResponse[]> {
    // Buscamos todos los planes sin filtros
    const orms = await this.ormRepo.find({
      relations: { rutinas: { items: true } } 
    });
    
    return orms.map(o => this.mapearResponse(o));
  }
}