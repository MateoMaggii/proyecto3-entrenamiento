import { AggregateRoot } from '../../../../shared/domain/aggregate-root.base';
import { NumeroPlan } from '../value-objects/numero-plan.vo';
import { PeriodoPlan } from '../value-objects/periodo-plan.vo';
import { Pausa } from '../value-objects/pausa.vo';
import { Rutina } from './rutina.entity';
import { EstadoPlan } from '../enums/estado-plan.enum';
import { CANTIDAD_RUTINAS_POR_PLAN } from '../constants/reglas-plan.constants';
import { PlanConRutinasInvalidasException } from '../exceptions/plan-con-rutinas-invalidas.exception';
import { PlanYaInactivoException } from '../exceptions/plan-ya-inactivo.exception';
import { PlanCreadoEvent } from '../events/plan-creado.event';

export interface PlanEntrenamientoProps {
  id: number | null;
  alumnoId: number;
  nombre: string;
  numero: NumeroPlan;
  periodo: PeriodoPlan;
  microPausa: Pausa;
  macroPausa: Pausa;
  rutinas: Rutina[];
  estado: EstadoPlan;
  calentamiento: string;  
  estiramiento: string | null;    
  cardio: string | null;  
}

export class PlanEntrenamiento extends AggregateRoot<number | null> {
  private constructor(private readonly props: PlanEntrenamientoProps) { super(props.id); }

  static crear(params: Omit<PlanEntrenamientoProps, 'id' | 'estado'>): PlanEntrenamiento {
    if (params.rutinas.length !== CANTIDAD_RUTINAS_POR_PLAN) {
      throw new PlanConRutinasInvalidasException(`El plan debe tener exactamente ${CANTIDAD_RUTINAS_POR_PLAN} rutinas.`);
    }
    return new PlanEntrenamiento({ ...params, id: null, estado: EstadoPlan.ACTIVO });
  }

  static reconstituir(props: PlanEntrenamientoProps): PlanEntrenamiento { return new PlanEntrenamiento(props); }

  asignarId(id: number): void { this.props.id = id; }

  // Este método se llama después de guardar en el repositorio
  registrarCreacion(fechaActual: Date): void {
    if (this.props.id === null) return;
    this.addDomainEvent(
      new PlanCreadoEvent(this.props.id, this.props.alumnoId, fechaActual)
    );
  }

  inactivar(): void {
    if (this.props.estado === EstadoPlan.INACTIVO) {
      throw new PlanYaInactivoException(this.props.id);
    }
    this.props.estado = EstadoPlan.INACTIVO;
  }

  getId(): number | null { return this.props.id; }
  getAlumnoId(): number { return this.props.alumnoId; }
  getNombre(): string { return this.props.nombre; }
  getNumeroPlan(): number { return this.props.numero.getValor(); }
  getPeriodo(): PeriodoPlan { return this.props.periodo; }
  getMicroPausa(): Pausa { return this.props.microPausa; }
  getMacroPausa(): Pausa { return this.props.macroPausa; }
  getRutinas(): ReadonlyArray<Rutina> { return this.props.rutinas; }
  getEstado(): EstadoPlan { return this.props.estado; }
  marcarVencidoSiCorresponde(fechaActual: Date): void {
    if (this.props.periodo.getFin() < fechaActual) {
      this.props.estado = EstadoPlan.INACTIVO;
    }
  }
  getCalentamiento(): string { return this.props.calentamiento; }
  getEstiramiento(): string|null { return this.props.estiramiento; }
  getCardio(): string|null { return this.props.cardio; }
}