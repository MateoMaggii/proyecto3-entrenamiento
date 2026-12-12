export class LoginCommand {
  constructor(
    public readonly correo: string,
    public readonly contrasenia: string,
  ) {}
}