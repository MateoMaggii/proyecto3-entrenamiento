import { Entity } from '../../../../shared/domain/entity.base';
import { TipoEjercicio } from '../../../../shared/domain/enums/tipo-ejercicio.enum';
import { SerieEjercicio } from '../value-objects/serie-ejercicio.vo';

export interface EjercicioSesionProps {
  id: number | null;
  ejercicioId: number;
  nombre: string;
  tipo: TipoEjercicio;
  orden: number;
  seriesPlanificadas: number;
  pesoAnterior: number | null;
  series: SerieEjercicio[];
  repeticionesPlanificadas: number;
  completado: boolean;
}

export class EjercicioSesion extends Entity<number | null> {
  private constructor(private readonly props: EjercicioSesionProps) { super(props.id); }

  static crear(params: Omit<EjercicioSesionProps, 'id' | 'series' | 'completado'>): EjercicioSesion {
    return new EjercicioSesion({ ...params, id: null, series: [], completado: false });
  }

  static reconstituir(props: EjercicioSesionProps): EjercicioSesion { return new EjercicioSesion(props); }

  registrarSerie(numeroSerie: number, peso: number, repeticiones: number): void {
    const nueva = SerieEjercicio.crear({ numeroSerie, peso, repeticiones });
    const idx = this.props.series.findIndex(s => s.getNumeroSerie() === numeroSerie);
    
    if (idx >= 0) this.props.series[idx] = nueva;
    else this.props.series.push(nueva);

    this.props.completado = this.props.series.length >= this.props.seriesPlanificadas;
  }

  getEjercicioId(): number { return this.props.ejercicioId; }
  getNombre(): string { return this.props.nombre; }
  getSeriesPlanificadas(): number { return this.props.seriesPlanificadas; }
  estaCompletado(): boolean { return this.props.completado; }
  getSeries(): ReadonlyArray<SerieEjercicio> { return this.props.series; }
  getId(): number | null { return this.props.id; }
  getTipo(): TipoEjercicio { return this.props.tipo; }
  getOrden(): number { return this.props.orden; }
  getPesoAnterior(): number | null { return this.props.pesoAnterior; }
  getRepeticionesPlanificadas(): number { return this.props.repeticionesPlanificadas; }
}