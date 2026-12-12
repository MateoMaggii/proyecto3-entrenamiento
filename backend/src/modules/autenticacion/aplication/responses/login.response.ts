export class LoginResponse {
  constructor(
    public readonly id: number,
    public readonly nombre: string,
    public readonly apellido: string,
    public readonly correo: string,
    public readonly rol: string,
  ) {}
}