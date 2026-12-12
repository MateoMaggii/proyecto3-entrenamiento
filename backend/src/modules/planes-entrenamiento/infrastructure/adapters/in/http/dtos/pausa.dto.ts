import { IsInt, Min } from 'class-validator';

export class PausaDto {
  @IsInt({ message: 'Los minutos deben ser un número entero.' })
  @Min(0, { message: 'Los minutos no pueden ser negativos.' })
  minutos!: number;

  @IsInt({ message: 'Los segundos deben ser un número entero.' })
  @Min(0, { message: 'Los segundos no pueden ser negativos.' })
  segundos!: number;
}