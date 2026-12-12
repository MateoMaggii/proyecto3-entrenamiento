import { IsInt, Min } from 'class-validator';

export class IniciarSesionDto {
  @IsInt() 
  @Min(1) 
  alumnoId!: number;

  @IsInt() 
  @Min(1) 
  rutinaId!: number;
}