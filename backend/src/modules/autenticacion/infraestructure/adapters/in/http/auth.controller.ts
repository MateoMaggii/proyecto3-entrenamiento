import { Body, Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { LoginUseCase } from '../../../../aplication/use-cases/login/login.use-case';
import { LoginCommand } from '../../../../aplication/use-cases/login/login.command';
import { LoginDto } from './dtos/login.dto';
import { LoginResponse } from '../../../../aplication/responses/login.response';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly loginUseCase: LoginUseCase,
  ) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto): Promise<LoginResponse> {
    const command = new LoginCommand(dto.correo, dto.contrasenia);
    return this.loginUseCase.execute(command);
  }
}