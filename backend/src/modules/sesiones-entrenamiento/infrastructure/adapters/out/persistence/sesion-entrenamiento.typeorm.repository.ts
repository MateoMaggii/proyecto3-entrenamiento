import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SesionEntrenamientoRepository } from '../../../../domain/repositories/sesion-entrenamiento.repository';
import { SesionEntrenamiento } from '../../../../domain/entities/sesion-entrenamiento.entity';
import { SesionOrmEntity } from './orm-entities/sesion-entrenamiento.orm-entity';
import { SesionPersistenceMapper } from './mappers/sesion.persistence-mapper';

@Injectable()
export class SesionTypeOrmRepository implements SesionEntrenamientoRepository {
  constructor(
    @InjectRepository(SesionOrmEntity)
    private readonly ormRepo: Repository<SesionOrmEntity>,
  ) {}

  async guardar(sesion: SesionEntrenamiento): Promise<SesionEntrenamiento> {
    const orm = SesionPersistenceMapper.toOrm(sesion);
    const guardado = await this.ormRepo.save(orm);
    const domain = SesionPersistenceMapper.toDomain(guardado);
    sesion.asignarId(domain.getId()!);
    return sesion;
  }

  async buscarPorId(id: number): Promise<SesionEntrenamiento | null> {
    const orm = await this.ormRepo.findOne({ 
      where: { id }, 
      relations: { ejercicios: { series: true } } 
    });
    return orm ? SesionPersistenceMapper.toDomain(orm) : null;
  }

  async buscarEnCursoPorAlumno(alumnoId: number): Promise<SesionEntrenamiento | null> {
    const orm = await this.ormRepo.findOne({ 
      where: { alumnoId, estado: 'EN_CURSO' }, 
      relations: { ejercicios: { series: true } } 
    });
    return orm ? SesionPersistenceMapper.toDomain(orm) : null;
  }
}