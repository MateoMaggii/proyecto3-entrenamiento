import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { LessThan, Repository } from 'typeorm';
import { PlanEntrenamientoRepository } from '../../../../domain/repositories/plan-entrenamiento.repository';
import { PlanEntrenamiento } from '../../../../domain/entities/plan-entrenamiento.entity';
import { PlanEntrenamientoOrmEntity } from './orm-entities/plan-entrenamiento.orm-entity';
import { PlanPersistenceMapper } from './mappers/plan-entrenamiento.persistence-mapper';

@Injectable()
export class PlanTypeOrmRepository implements PlanEntrenamientoRepository {
  constructor(
    @InjectRepository(PlanEntrenamientoOrmEntity)
    private readonly ormRepo: Repository<PlanEntrenamientoOrmEntity>,
  ) {}

  async buscarPlanesActivosVencidos(fechaActual: Date): Promise<PlanEntrenamiento[]> {
    const orms = await this.ormRepo.find({
      where: { 
        estado: 'ACTIVO',
        fechaFin: LessThan(fechaActual) // Importar LessThan de typeorm
      },
      relations: { rutinas: { items: true } } 
    });
    return orms.map(PlanPersistenceMapper.toDomain);
  }

  async guardar(plan: PlanEntrenamiento): Promise<PlanEntrenamiento> {
    const orm = PlanPersistenceMapper.toOrm(plan);
    const guardado = await this.ormRepo.save(orm);
    const domain = PlanPersistenceMapper.toDomain(guardado);
    plan.asignarId(domain.getId()!);
    return domain;
  }

  async buscarPorId(id: number): Promise<PlanEntrenamiento | null> {
    const orm = await this.ormRepo.findOne({ where: { id }, relations:{ rutinas: { items: true } } });
    return orm ? PlanPersistenceMapper.toDomain(orm) : null;
  }

  async buscarActivoPorAlumno(alumnoId: number): Promise<PlanEntrenamiento | null> {
    const orm = await this.ormRepo.findOne({ where: { alumnoId, estado: 'ACTIVO' }, relations: { rutinas: { items: true } } });
    return orm ? PlanPersistenceMapper.toDomain(orm) : null;
  }

  async buscarHistorialPorAlumno(alumnoId: number): Promise<PlanEntrenamiento[]> {
    const orms = await this.ormRepo.find({ where: { alumnoId }, relations: { rutinas: { items: true } } });
    return orms.map(PlanPersistenceMapper.toDomain);
  }

  async findHistorialByAlumno(alumnoId: number): Promise<PlanEntrenamiento[]> {
    const orms = await this.ormRepo.find({ where: { alumnoId }, relations: { rutinas: { items: true } } });
    return orms.map(PlanPersistenceMapper.toDomain);
  }

  async buscarTodosActivos(): Promise<PlanEntrenamiento[]> {
    const orms = await this.ormRepo.find({ where: { estado: 'ACTIVO' } });
    return orms.map(PlanPersistenceMapper.toDomain);
  }

  async buscarTodosInactivos(): Promise<PlanEntrenamiento[]> {
    const orms = await this.ormRepo.find({
      where: { estado: 'INACTIVO' },
      relations: { rutinas: { items: true } },
    });
    return orms.map(PlanPersistenceMapper.toDomain);
  }
}