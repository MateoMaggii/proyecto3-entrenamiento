import { AggregateRoot } from '../../../../shared/domain/aggregate-root.base';
import { Email } from '../value-objects/email.vo';
import { ObjetivoAlumno } from '../enums/objetivo-alumno.enum';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';
import { AlumnoCreadoEvent } from '../events/alumno-creado.event';

export interface AlumnoProps {
  id: number | null;
  nombre: string;
  apellido: string;
  dni: string;
  telefono: string;
  correo: Email;
  contrasenia: string;
  objetivos: ObjetivoAlumno[];
  activo: boolean;
  creadoEn: Date;
}

const REGEX_DNI = /^\d{7,8}$/;

export class Alumno extends AggregateRoot<number | null> {
  private constructor(private readonly props: AlumnoProps) {
    super(props.id);
  }

  static crear(params: {
    nombre: string;
    apellido: string;
    dni: string;
    telefono: string;
    correo: Email;
    contrasenia: string;
    objetivos: ObjetivoAlumno[];
    fechaActual: Date;
  }): Alumno {
    // Validaciones básicas
    if (!params.nombre.trim()) throw new ValidacionDeNegocioException('El nombre es obligatorio.');
    if (!params.apellido.trim()) throw new ValidacionDeNegocioException('El apellido es obligatorio.');

    const dniValidado = Alumno.validarDni(params.dni);

    const alumno = new Alumno({
      id: null,
      nombre: params.nombre.trim(),
      apellido: params.apellido.trim(),
      dni: dniValidado,
      telefono: params.telefono.trim(),
      correo: params.correo,
      contrasenia: params.contrasenia,
      objetivos: [...params.objetivos],
      activo: true,
      creadoEn: params.fechaActual,
    });

    // ⚠️ Según la nueva convención: "Los eventos se emiten DESPUÉS de guardar".
    // Por eso el evento NO se agrega acá, se agrega cuando el repo ya le asignó el ID.
    return alumno;
  }

  private static validarDni(dni: string): string {
    const limpio = dni?.trim();
    if (!limpio) {
      throw new ValidacionDeNegocioException('El DNI es obligatorio.');
    }
    if (!REGEX_DNI.test(limpio)) {
      throw new ValidacionDeNegocioException('El DNI debe tener 7 u 8 dígitos numéricos.');
    }
    return limpio;
  }

  static reconstituir(props: AlumnoProps): Alumno {
    return new Alumno(props);
  }

  // 👇 Este método lo usa el repositorio después de guardar para setear el ID de la BD
  asignarId(id: number): void {
    this.props.id = id;
  }

  // 👇 Lo llama el use case después de guardar para emitir el evento
  registrarCreacion(): void {
    if (this.props.id === null) return;
    this.addDomainEvent(
      new AlumnoCreadoEvent(this.props.id, this.props.correo.getValor(), this.props.creadoEn),
    );
  }

  // Getters
  getId(): number | null { return this.props.id; }
  getNombre(): string { return this.props.nombre; }
  getApellido(): string { return this.props.apellido; }
  getDni(): string { return this.props.dni; }
  getTelefono(): string { return this.props.telefono; }
  getCorreo(): Email { return this.props.correo; }
  getContrasenia(): string { return this.props.contrasenia; }
  getObjetivos(): ReadonlyArray<ObjetivoAlumno> { return [...this.props.objetivos]; }
  estaActivo(): boolean { return this.props.activo; }
  getCreadoEn(): Date { return this.props.creadoEn; }

    // ... dentro de la clase Alumno ...

  modificar(params: {
    nombre: string;
    apellido: string;
    dni: string;
    telefono: string;
    correo: Email;
    contrasenia?: string;
    objetivos: ObjetivoAlumno[];
  }): void {
    if (!this.props.activo) {
      throw new ValidacionDeNegocioException('No se puede modificar un alumno inactivo.');
    }
    
    // Validaciones básicas
    if (!params.nombre.trim()) throw new ValidacionDeNegocioException('El nombre es obligatorio.');
    if (!params.apellido.trim()) throw new ValidacionDeNegocioException('El apellido es obligatorio.');

    const dniValidado = Alumno.validarDni(params.dni);

    this.props.nombre = params.nombre.trim();
    this.props.apellido = params.apellido.trim();
    this.props.dni = dniValidado;
    this.props.telefono = params.telefono.trim();
    this.props.correo = params.correo;
    if (params.contrasenia && params.contrasenia.trim().length > 0) {
      this.props.contrasenia = params.contrasenia;
    }
    this.props.objetivos = [...params.objetivos];
  }

  darDeBaja(): void {
    if (!this.props.activo) {
      throw new ValidacionDeNegocioException('El alumno ya se encuentra inactivo.');
    }
    this.props.activo = false;
  }
}