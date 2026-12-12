import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { TipoEjercicio } from '../../../../../../../shared/domain/enums/tipo-ejercicio.enum';

export class CrearItemRutinaDto {
  @IsInt({ message: 'El ejercicioId debe ser un número entero.' })
  @Min(1, { message: 'El ejercicioId debe ser mayor a 0.' })
  ejercicioId!: number;

  @IsEnum(TipoEjercicio, { message: 'El tipo de ejercicio no es válido.' })
  tipo!: TipoEjercicio;

  @IsOptional()
  @IsNumber({}, { message: 'El peso inicial debe ser un número.' })
  @Min(0, { message: 'El peso inicial no puede ser negativo.' })
  pesoInicialRecomendado?: number | null;

  @IsOptional()
  @IsString({ message: 'La observación debe ser texto.' })
  observacion?: string | null;

  // 👇 SE ELIMINARON SERIES, REPETICIONES Y SeriesRepeticionesDto
}