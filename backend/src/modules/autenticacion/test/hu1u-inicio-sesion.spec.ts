import { LoginUseCase } from '../aplication/use-cases/login/login.use-case';
import { LoginCommand } from '../aplication/use-cases/login/login.command';
import { AlumnoParaAuth } from '../aplication/ports/alumno-consulta.port';
import { ValidacionDeNegocioException } from 'src/shared/domain/exceptions/validacion-de-negocio.exception';

const alumnoActivo: AlumnoParaAuth = {
  id: 1,
  nombre: 'Juan',
  apellido: 'Pérez',
  correo: 'juan@test.com',
  contrasenia: 'clave123',
  activo: true,
};

describe('HU 1U - Inicio de sesión', () => {
  const alumnoConsulta = { obtenerPorCorreo: jest.fn() };
  const useCase = new LoginUseCase(alumnoConsulta as any);

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('CP-1U-01: inicio de sesión exitoso según el rol (alumno)', async () => {
    alumnoConsulta.obtenerPorCorreo.mockResolvedValue(alumnoActivo);

    const respuesta = await useCase.execute(new LoginCommand('juan@test.com', 'clave123'));

    expect(respuesta).toEqual(
      expect.objectContaining({ id: 1, correo: 'juan@test.com', rol: 'ALUMNO' }),
    );
  });

  it('CP-1U-02: credenciales incorrectas, mismo mensaje sin indicar cuál dato falla', async () => {
    alumnoConsulta.obtenerPorCorreo
      .mockResolvedValueOnce(alumnoActivo) // correo registrado, contraseña mal
      .mockResolvedValueOnce(null);        // correo no registrado

    const errorClave = await useCase
      .execute(new LoginCommand('juan@test.com', 'incorrecta'))
      .catch((e) => e);
    const errorCorreo = await useCase
      .execute(new LoginCommand('noexiste@test.com', 'clave123'))
      .catch((e) => e);

    expect(errorClave).toBeInstanceOf(ValidacionDeNegocioException);
    expect(errorCorreo).toBeInstanceOf(ValidacionDeNegocioException);
    expect(errorClave.message).toBe('Correo o contraseña incorrectos.');
    expect(errorCorreo.message).toBe(errorClave.message);
  });

  it('CP-1U-03: un alumno inactivo no puede iniciar sesión', async () => {
    alumnoConsulta.obtenerPorCorreo.mockResolvedValue({ ...alumnoActivo, activo: false });

    await expect(
      useCase.execute(new LoginCommand('juan@test.com', 'clave123')),
    ).rejects.toThrow(ValidacionDeNegocioException);
  });
});