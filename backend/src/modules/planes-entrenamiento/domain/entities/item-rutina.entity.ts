import { Entity } from '../../../../shared/domain/entity.base';
import { TipoEjercicio } from '../../../../shared/domain/enums/tipo-ejercicio.enum';

export interface ItemRutinaProps {
  id: number | null;
  ejercicioId: number;
  tipo: TipoEjercicio;
  pesoInicial: number | null;
  observacion: string | null;
  series: number | null;
  repeticiones: number | null;
  orden: number;
}

export class ItemRutina extends Entity<number | null> {
  private constructor(private readonly props: ItemRutinaProps) { super(props.id); }

  static crear(params: { 
    ejercicioId: number; 
    tipo: TipoEjercicio; 
    pesoInicial?: number | null; 
    observacion?: string | null; 
    series?: number | null;
    repeticiones?: number | null; 
    orden: number; 
  }): ItemRutina {
    return new ItemRutina({
      id: null,
      ejercicioId: params.ejercicioId,
      tipo: params.tipo,
      pesoInicial: params.pesoInicial ?? null,
      observacion: params.observacion ?? null,
      series: params.series ?? null,
      repeticiones: params.repeticiones ?? null,
      orden: params.orden,
    });
  }

  static reconstituir(props: ItemRutinaProps): ItemRutina { 
    return new ItemRutina({ ...props }); 
  }

  getId(): number | null { return this.props.id; }
  getEjercicioId(): number { return this.props.ejercicioId; }
  getTipo(): TipoEjercicio { return this.props.tipo; }
  getPesoInicial(): number | null { return this.props.pesoInicial; }
  getObservacion(): string | null { return this.props.observacion; }
  getSeries(): number | null { return this.props.series; }
  getRepeticiones(): number | null { return this.props.repeticiones; }
  getOrden(): number { return this.props.orden; }
  
}