import { Type } from 'class-transformer';
import { IsArray, IsBoolean, IsInt, IsNumber, IsOptional, Min, ValidateNested } from 'class-validator';

export class SerieRegistradaDto  {
  @IsInt()
  @Min(1)
  numeroSerie!: number;

  @IsNumber()
  @Min(0)
  peso!: number;

  @IsInt()
  @Min(1)
  repeticiones!: number;
}

export class RegistroEjercicioDto {
  @IsInt()
  @Min(1)
  ejercicioId!: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SerieRegistradaDto)
  series!: SerieRegistradaDto[];
}

export class BloquesDto {
  @IsOptional()
  @IsBoolean()
  calentamiento?: boolean;

  @IsOptional()
  @IsBoolean()
  cardio?: boolean;

  @IsOptional()
  @IsBoolean()
  estiramiento?: boolean;
}

export class RegistrarAvanceSesionDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RegistroEjercicioDto)
  registros!: RegistroEjercicioDto[];

  @IsOptional()
  @ValidateNested()
  @Type(() => BloquesDto)
  bloques?: BloquesDto;
}