import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsuarioRepository, UsuarioValidado } from '../../../../domain/repositories/usuario.repository';
import { AlumnoOrmEntity } from '../../../../../alumnos/infrastructure/adapters/out/persistence/orm-entities/alumno.orm-entity';

@Injectable()
export class UsuarioTypeOrmRepository implements UsuarioRepository {
  constructor(
    @InjectRepository(AlumnoOrmEntity)
    private readonly alumnoRepo: Repository<AlumnoOrmEntity>,
  ) {}

  async buscarPorCorreo(correo: string): Promise<UsuarioValidado | null> {
    // Buscamos en la tabla de alumnos
    const alumno = await this.alumnoRepo.findOne({
      where: { correo: correo.toLowerCase().trim(), activo: true },
    });

    if (!alumno) return null;

    return {
      id: alumno.id,
      nombre: alumno.nombre,
      apellido: alumno.apellido,
      correo: alumno.correo,
      rol: 'ALUMNO', 
    };
  }
}