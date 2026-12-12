import { IsArray, IsEnum, IsNotEmpty, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import { GrupoMuscular } from 'src/shared/domain/enums/grupo-muscular.enum';
import { TipoEjercicio } from 'src/shared/domain/enums/tipo-ejercicio.enum';


export class ModificarEjercicioDto {
  @IsOptional()
  @Matches(/^[\w áéíóúÁÉÍÓÚñÑ.\-/%]+$/, {
    message: 'El nombre contiene caracteres inválidos.',
  })
  @IsString({ message: 'El nombre debe ser una cadena de texto.' })
  @MaxLength(150, { message: 'El nombre no puede exceder los 150 caracteres.' })
  nombre!: string;

  @IsOptional()
  @IsEnum(TipoEjercicio, { message: 'El tipo de ejercicio no es válido.' })
  tipoEjercicio!: TipoEjercicio;

  @IsOptional()
  @IsArray({ message: 'Los grupos musculares deben ser una lista.' })
  @IsEnum(GrupoMuscular, { each: true, message: 'Uno o más grupos musculares son válidos.' })
  gruposMusculares?: GrupoMuscular[];

  @IsOptional()
  @IsString({ message: 'La observación debe ser una cadena de texto.' })
  @MaxLength(500, { message: 'La observación no puede exceder los 500 caracteres.' })
  observacion?: string;

  @IsOptional()
  @IsString({ message: 'La URL de la imagen debe ser una cadena de texto.' })
  imagenUrl?: string;
}