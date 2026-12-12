import { IsArray, IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ObjetivoAlumno } from '../../../../../domain/enums/objetivo-alumno.enum';

export class ModificarAlumnoDto {
  @IsNotEmpty()
  @IsString()
  nombre!: string;

  @IsNotEmpty()
  @IsString()
  apellido!: string;

  @IsNotEmpty()
  @IsString()
  dni!: string;

  @IsNotEmpty()
  @IsString()
  telefono!: string;

  @IsNotEmpty()
  @IsEmail()
  correo!: string;

  @IsOptional()
  @IsString()
  contrasenia?: string;

  @IsArray()
  @IsEnum(ObjetivoAlumno, { each: true })
  objetivos!: ObjetivoAlumno[];
}