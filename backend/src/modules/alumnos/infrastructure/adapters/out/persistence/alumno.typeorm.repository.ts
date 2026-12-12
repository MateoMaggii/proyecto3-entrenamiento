import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AlumnoRepository } from '../../../../domain/repositories/alumno.repository';
import { Alumno } from '../../../../domain/entities/alumno.entity';
import { AlumnoOrmEntity } from './orm-entities/alumno.orm-entity';
import { AlumnoPersistenceMapper } from './mappers/alumno.persistence-mapper';

@Injectable()
export class AlumnoTypeOrmRepository implements AlumnoRepository {
  constructor(
    @InjectRepository(AlumnoOrmEntity)
    private readonly ormRepo: Repository<AlumnoOrmEntity>,
  ) {}

  async save(alumno: Alumno): Promise<Alumno> {
    const orm = AlumnoPersistenceMapper.toOrm(alumno);
    const guardado = await this.ormRepo.save(orm);
    
    // Al guardar, TypeORM nos devuelve el ID asignado.
    // Actualizamos la entidad de dominio con ese ID y la devolvemos.
    const domainActualizado = AlumnoPersistenceMapper.toDomain(guardado);
    alumno.asignarId(domainActualizado.getId()!);
    
    return alumno;
  }

  async buscarPorId(id: number): Promise<Alumno | null> {
    const orm = await this.ormRepo.findOne({ where: { id } });
    return orm ? AlumnoPersistenceMapper.toDomain(orm) : null;
  }

  async existePorId(id: number): Promise<boolean> {
    const count = await this.ormRepo.count({ where: { id } });
    return count > 0;
  }
}