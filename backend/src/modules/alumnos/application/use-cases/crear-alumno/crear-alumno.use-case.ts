import { Inject, Injectable } from '@nestjs/common';
import { ALUMNO_REPOSITORY, type AlumnoRepository } from '../../../domain/repositories/alumno.repository';
import { Alumno } from '../../../domain/entities/alumno.entity';
import { Email } from '../../../domain/value-objects/email.vo';
import { AlumnoUnicoValidator } from '../../validators/alumno-unico.validator';
import { CrearAlumnoCommand } from './crear-alumno.command';
import { RELOJ_PORT, type RelojPort } from '../../../../../shared/application/ports/reloj.port';
import { AlumnoResponse } from '../../responses/alumno.response';

@Injectable()
export class CrearAlumnoUseCase {
  constructor(
    @Inject(ALUMNO_REPOSITORY)
    private readonly repository: AlumnoRepository,
    private readonly validator: AlumnoUnicoValidator,
    @Inject(RELOJ_PORT)
    private readonly reloj: RelojPort,
  ) {}

  async execute(command: CrearAlumnoCommand): Promise<AlumnoResponse> {
    const correoVo = Email.crear(command.correo);

    // 1. Validar reglas de negocio (correo y DNI únicos)
    await this.validator.validarCorreoUnico(correoVo.getValor());
    await this.validator.validarDniUnico(command.dni.trim());

    // 2. Crear agregado (id: null)
    const alumno = Alumno.crear({
      nombre: command.nombre,
      apellido: command.apellido,
      dni: command.dni,
      telefono: command.telefono,
      correo: correoVo,
      contrasenia: command.contrasenia,
      objetivos: command.objetivos,
      fechaActual: this.reloj.ahora(),
    });

    // 3. Persistir (el repo le asigna el ID numérico)
    const alumnoGuardado = await this.repository.save(alumno);

    // 4. Emitir evento (según nueva convención, después de guardar)
    alumnoGuardado.registrarCreacion();

    // 5. Retornar response
    return AlumnoResponse.desdeDominio(alumnoGuardado);
  }
}