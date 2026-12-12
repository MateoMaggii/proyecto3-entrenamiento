import { AggregateRoot } from '../../../../shared/domain/aggregate-root.base';
import { EstadoSesion } from '../enums/estado-sesion.enum';
import { EjercicioSesion } from './ejercicio-sesion.entity';
import { SesionIncompletaException } from '../exceptions/sesion-incompleta.exception';
import { SesionYaFinalizadaException } from '../exceptions/sesion-ya-finalizada.exception';
import { SesionIniciadaEvent } from '../events/sesion-iniciada.event';
import { SesionFinalizadaEvent } from '../events/sesion-finalizada.event';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';

export interface SesionEntrenamientoProps {
  id: number | null;
  alumnoId: number;
  planId: number;
  rutinaId: number;
  rutinaNumero: number;
  semana: number;
  estado: EstadoSesion;
  fechaInicio: Date;
  fechaFin: Date | null;
  bloqueCalentamientoCompletado: boolean;
  bloqueCardioCompletado: boolean | null; // null si la rutina no tiene cardio
  bloqueEstiramientoCompletado: boolean | null; // null si el plan no tiene estiramiento
  ejercicios: EjercicioSesion[];
}

export class SesionEntrenamiento extends AggregateRoot<number | null> {
  private constructor(private readonly props: SesionEntrenamientoProps) { super(props.id); }

  static iniciar(params: Omit<SesionEntrenamientoProps, 'id' | 'estado' | 'fechaFin' | 'bloqueCalentamientoCompletado' | 'bloqueCardioCompletado' | 'bloqueEstiramientoCompletado'> & { tieneCardio: boolean; tieneEstiramiento: boolean }): SesionEntrenamiento {
    const { tieneCardio, tieneEstiramiento, ...datos } = params;
    return new SesionEntrenamiento({
      ...datos,
      id: null,
      estado: EstadoSesion.EN_CURSO,
      fechaFin: null,
      bloqueCalentamientoCompletado: false,
      bloqueCardioCompletado: tieneCardio ? false : null, // Si no hay cardio, es null
      bloqueEstiramientoCompletado: tieneEstiramiento ? false : null, // Si no hay estiramiento, es null
    });
  }

  static reconstituir(props: SesionEntrenamientoProps): SesionEntrenamiento { return new SesionEntrenamiento(props); }

  asignarId(id: number): void { this.props.id = id; }

  registrarInicio(): void {
    if (this.props.id === null) return;
    this.addDomainEvent(new SesionIniciadaEvent(this.props.id, this.props.alumnoId, this.props.planId, this.props.fechaInicio));
  }

  // --- MÉTODOS DE BLOQUES ---
  marcarCalentamiento(completado: boolean): void {
    this.asegurarEnCurso();
    this.props.bloqueCalentamientoCompletado = completado;
  }

  marcarCardio(completado: boolean): void {
    this.asegurarEnCurso();
    if (this.props.bloqueCardioCompletado === null) {
      throw new ValidacionDeNegocioException('Esta rutina no incluye bloque de cardio.');
    }
    this.props.bloqueCardioCompletado = completado;
  }

  marcarEstiramiento(completado: boolean): void {
    this.asegurarEnCurso();
    if (this.props.bloqueEstiramientoCompletado === null) {
      throw new ValidacionDeNegocioException('Esta rutina no incluye bloque de estiramiento.');
    }
    this.props.bloqueEstiramientoCompletado = completado;
  }

  // --- MÉTODOS DE EJERCICIOS (CORE / FUERZA) ---
  registrarSerie(ejercicioId: number, numeroSerie: number, peso: number, repeticiones: number): void {
    this.asegurarEnCurso();
    const ej = this.props.ejercicios.find(e => e.getEjercicioId() === ejercicioId);
    if (!ej) throw new ValidacionDeNegocioException(`El ejercicio ${ejercicioId} no pertenece a esta sesión.`);
    
    ej.registrarSerie(numeroSerie, peso, repeticiones);
  }

  // --- FINALIZAR ---
  finalizar(fechaFin: Date): void {
    this.asegurarEnCurso();
    
    // 1. Validar que calentamiento esté completo
    if (!this.props.bloqueCalentamientoCompletado) {
      throw new SesionIncompletaException(['Calentamiento']);
    }

    // 2. Validar que todos los ejercicios (core/fuerza) tengan sus series
    const incompletos = this.props.ejercicios.filter(e => !e.estaCompletado()).map(e => e.getNombre());
    if (incompletos.length > 0) {
      throw new SesionIncompletaException(incompletos);
    }

    this.props.estado = EstadoSesion.FINALIZADA;
    this.props.fechaFin = fechaFin;
    this.addDomainEvent(new SesionFinalizadaEvent(this.props.id!, this.props.alumnoId, this.props.planId, fechaFin));
  }

  private asegurarEnCurso(): void {
    if (this.props.estado === EstadoSesion.FINALIZADA) {
      throw new SesionYaFinalizadaException(this.props.id!);
    }
  }

  // --- GETTERS ---
  getId(): number | null { return this.props.id; }
  getAlumnoId(): number { return this.props.alumnoId; }
  getEstado(): EstadoSesion { return this.props.estado; }
  getEjercicios(): ReadonlyArray<EjercicioSesion> { return this.props.ejercicios; }
  getFechaInicio(): Date { return this.props.fechaInicio; }
  getFechaFin(): Date | null { return this.props.fechaFin; }

  getPlanId(): number { return this.props.planId; }
  getRutinaId(): number { return this.props.rutinaId; }
  getRutinaNumero(): number { return this.props.rutinaNumero; }
  getSemana(): number { return this.props.semana; }
  isBloqueCalentamientoCompletado(): boolean { return this.props.bloqueCalentamientoCompletado; }
  isBloqueCardioCompletado(): boolean | null { return this.props.bloqueCardioCompletado; }
  isBloqueEstiramientoCompletado(): boolean | null { return this.props.bloqueEstiramientoCompletado; }
}