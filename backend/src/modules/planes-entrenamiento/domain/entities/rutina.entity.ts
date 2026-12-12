import { Entity } from '../../../../shared/domain/entity.base';
import { ItemRutina } from './item-rutina.entity';
import { NumeroRutina } from '../value-objects/numero-rutina.vo';
import { ComposicionRutinaPolicy } from '../policies/composicion-rutina.policy';

export interface RutinaProps {
  id: number | null;
  numero: NumeroRutina;
  items: ItemRutina[];
}

export class Rutina extends Entity<number | null> {
  private constructor(private readonly props: RutinaProps) { super(props.id); }

  static crear(numero: NumeroRutina, items: ItemRutina[]): Rutina {
    // Validamos la composición antes de crear la rutina
    ComposicionRutinaPolicy.validar(items.map(i => ({ tipo: i.getTipo() })));
    
    return new Rutina({ id: null, numero, items: [...items] });
  }

  static reconstituir(props: RutinaProps): Rutina { return new Rutina({ ...props, items: [...props.items] }); }

  getId(): number | null { return this.props.id; }
  getNumero(): number { return this.props.numero.getValor(); }
  getItems(): ReadonlyArray<ItemRutina> { return this.props.items; }
}