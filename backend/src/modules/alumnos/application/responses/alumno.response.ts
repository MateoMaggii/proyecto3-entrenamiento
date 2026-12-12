import { Alumno } from '../../domain/entities/alumno.entity';
import { ObjetivoAlumno } from '../../domain/enums/objetivo-alumno.enum';

export class AlumnoResponse {
  constructor(
    public readonly id: number,
    public readonly nombre: string,
    public readonly dni: string,
    public readonly apellido: string,
    public readonly correo: string,
    public readonly activo: boolean,
    public readonly objetivos: ObjetivoAlumno[],
    public readonly telefono: string,
    public readonly creadoEn: string,
  ) {}

  static desdeDominio(alumno: Alumno): AlumnoResponse {
    return new AlumnoResponse(
      alumno.getId()!, // Sabemos que no es null porque ya se guardó
      alumno.getNombre(),
      alumno.getDni(),
      alumno.getApellido(),
      alumno.getCorreo().getValor(),
      alumno.estaActivo(),
      [...alumno.getObjetivos()],
      alumno.getTelefono(),
      alumno.getCreadoEn().toISOString(),
    );
  }
}

export interface AlumnoParaAuthResponse {
  id: number;
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  correo: string;
  objetivos: string[];
  activo: boolean;
  contrasenia: string; // 👈 La clave
}