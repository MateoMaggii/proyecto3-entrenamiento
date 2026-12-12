import { Transform } from 'class-transformer';
import {IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, MaxLength} from 'class-validator';
import { GrupoMuscular } from 'src/shared/domain/enums/grupo-muscular.enum';
import { TipoEjercicio } from 'src/shared/domain/enums/tipo-ejercicio.enum';
import { Matches } from 'class-validator';

export class CrearEjercicioDto {
  @IsNotEmpty({ message: 'El nombre es obligatorio.' })
  @IsString({ message: 'El nombre debe ser una cadena de texto.' })
  @MaxLength(150, { message: 'El nombre no puede exceder los 150 caracteres.' })
  @Matches(/^[\w áéíóúÁÉÍÓÚñÑ.\-/%]+$/, {
    message: 'El nombre contiene caracteres inválidos.',
  })
  nombre!: string;

  @Transform(({ value }) => {
    return TipoEjercicio[value as keyof typeof TipoEjercicio] || value;
  })
  @IsEnum(TipoEjercicio, { message: 'El tipo de ejercicio no es válido.' })
  tipoEjercicio!: TipoEjercicio;

  @IsOptional()
  @IsArray({ message: 'Los grupos musculares deben ser una lista.' })
  @IsEnum(GrupoMuscular, { each: true, message: 'Uno o más grupos musculares no son válidos.' })
  gruposMusculares?: GrupoMuscular[];

  @IsOptional()
  @IsString({ message: 'La observación debe ser una cadena de texto.' })
  @MaxLength(500, { message: 'La observación no puede exceder los 500 caracteres.' })
  observacion?: string;

  @IsOptional()
  @IsString({ message: 'La URL de la imagen debe ser una cadena de texto.' })
  imagenUrl?: string;
}
