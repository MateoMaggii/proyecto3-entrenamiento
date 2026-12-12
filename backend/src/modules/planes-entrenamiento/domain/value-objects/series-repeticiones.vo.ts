import { ValueObject } from '../../../../shared/domain/value-object.base';
import { ValidacionDeNegocioException } from '../../../../shared/domain/exceptions/validacion-de-negocio.exception';

export interface SeriesRepeticionesProps {
  series: number;
  repeticiones: number;
}

export class SeriesRepeticiones extends ValueObject<SeriesRepeticionesProps> {
  private constructor(props: SeriesRepeticionesProps) { super(props); }

  static crear(series: number, repeticiones: number): SeriesRepeticiones {
    if (!Number.isInteger(series) || series < 1) throw new ValidacionDeNegocioException('Las series deben ser >= 1.');
    if (!Number.isInteger(repeticiones) || repeticiones < 1) throw new ValidacionDeNegocioException('Las repeticiones deben ser >= 1.');
    return new SeriesRepeticiones({ series, repeticiones });
  }

  getSeries(): number { return this.props.series; }
  getRepeticiones(): number { return this.props.repeticiones; }
}