import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDto {
  @IsNotEmpty({ message: 'El correo es obligatorio.' })
  @IsEmail({}, { message: 'El correo no tiene un formato válido.' })
  correo!: string;

  @IsNotEmpty({ message: 'La contraseña es obligatoria.' })
  @IsString()
  contrasenia!: string;
}