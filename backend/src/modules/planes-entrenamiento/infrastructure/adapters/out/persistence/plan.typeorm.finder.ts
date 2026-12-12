import { Inject, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlanEntrenamientoFinder } from '../../../../application/finders/plan-entrenamiento.finder';
import { ItemRutinaResponse, PlanResponse, ProgresionSemanalResponse, RutinaResponse } from '../../../../application/responses/plan-entrenamiento.response';
import { PlanEntrenamientoOrmEntity } from './orm-entities/plan-entrenamiento.orm-entity';
import { ProgresionSemanal } from 'src/modules/planes-entrenamiento/domain/value-objects/progresion-semanal.vo';
import { EJERCICIO_CONSULTA_PORT, type EjercicioConsultaPort } from '../../../../application/ports/ejercicio-consulta.port';

@Injectable()
export class PlanTypeOrmFinder implements PlanEntrenamientoFinder {
  constructor(
    @InjectRepository(PlanEntrenamientoOrmEntity)
    private readonly ormRepo: Repository<PlanEntrenamientoOrmEntity>,
    @Inject(EJERCICIO_CONSULTA_PORT)
    private readonly ejercicioPort: EjercicioConsultaPort,
  ) {}

  async buscarActivoPorAlumno(alumnoId: number): Promise<PlanResponse | null> {
    const orm = await this.ormRepo.findOne({ where: { alumnoId, estado: 'ACTIVO' } });
    return orm ? this.mapearResponse(orm) : null;
  }

  async buscarPorId(id: number): Promise<PlanResponse | null> {
    const orm = await this.ormRepo.findOne({ where: { id },
    relations: { rutinas: { items: true } } });
    if (!orm) return null;

    const ejerciciosMap = await this.obtenerNombresEjercicios([orm]);
    return this.mapearResponse(orm, ejerciciosMap);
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

  async listarTodos(filtros?: {estado?:string}): Promise<PlanResponse[]> {
    const where: any = {};
    if (filtros?.estado) {
      where.estado = filtros.estado;
    }
    const orms = await this.ormRepo.find({ where });
    return orms.map(o => this.mapearResponse(o));
  }

  private async obtenerNombresEjercicios(planes: PlanEntrenamientoOrmEntity[]): Promise<Map<number, string>> {
    const ejercicioIds = planes
      .flatMap(p => p.rutinas || [])
      .flatMap(r => r.items || [])
      .map(i => i.ejercicioId);

    if (ejercicioIds.length === 0) return new Map();

    // Usamos el adaptador para traer los ejercicios
    const ejercicios = await this.ejercicioPort.obtenerPorIds(ejercicioIds);
    
    // Lo convertimos a un Map para búsquedas rápidas
    return new Map(ejercicios.map(e => [e.id, e.nombre]));
  }

    private mapearResponse(orm: PlanEntrenamientoOrmEntity, ejerciciosMap?: Map<number, string>): PlanResponse {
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
          ejerciciosMap?.get(i.ejercicioId) || 'Ejercicio', 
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