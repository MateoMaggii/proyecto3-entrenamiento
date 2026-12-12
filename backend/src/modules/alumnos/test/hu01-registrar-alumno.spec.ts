import { CrearAlumnoUseCase } from '../application/use-cases/crear-alumno/crear-alumno.use-case';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CrearAlumnoDto } from '../infrastructure/adapters/in/http/dtos/crear-alumno.dto';
import { ObjetivoAlumno } from '../domain/enums/objetivo-alumno.enum';

describe('HU 01 - Registrar Alumno', () => {
  const repository = { save: jest.fn() };
  const validator = { 
    validarCorreoUnico: jest.fn(), 
    validarDniUnico: jest.fn() 
  };
  const reloj = { ahora: () => new Date('2026-12-10T12:00:00Z') };

  const useCase = new CrearAlumnoUseCase(
    repository as any, 
    validator as any, 
    reloj as any
  );

  const datos = {
    nombre: 'Juan',
    apellido: 'Pérez',
    dni: '12345678',
    telefono: '1122334455',
    correo: 'juan@test.com',
    contrasenia: 'password123',
    objetivos: [ObjetivoAlumno.GANANCIA_MUSCULAR],
  };

  beforeEach(() => {
    jest.resetAllMocks();
    repository.save.mockImplementation(async (a: any) => a);
    validator.validarCorreoUnico.mockResolvedValue(undefined);
    validator.validarDniUnico.mockResolvedValue(undefined);
  });

  it('CP-001-01: Registro exitoso con todos los datos', async () => {
    await useCase.execute(datos as any);

    expect(repository.save).toHaveBeenCalled();
    const alumnoGuardado = repository.save.mock.calls[0][0];
    expect(alumnoGuardado.getNombre()).toBe('Juan');
    expect(alumnoGuardado.getCorreo().getValor()).toBe('juan@test.com');
  });

  // 👇 AGREGADO EL CP-001-02
  it('CP-001-02: Registro con objetivo de entrenamiento y observación', async () => {
    const datosConObjetivo = {
      ...datos,
      objetivos: [ObjetivoAlumno.PERDIDA_PESO, ObjetivoAlumno.TONIFICACION],
    };

    await useCase.execute(datosConObjetivo as any);

    expect(repository.save).toHaveBeenCalled();
    const alumnoGuardado = repository.save.mock.calls[0][0];
    expect(alumnoGuardado.getObjetivos()).toEqual([
      ObjetivoAlumno.PERDIDA_PESO,
      ObjetivoAlumno.TONIFICACION,
    ]);
  });

  it('CP-001-03: Campos obligatorios vacíos', async () => {
    await expect(useCase.execute({ ...datos, nombre: '' } as any))
      .rejects.toThrow('El nombre es obligatorio.'); 
  });

  it('CP-001-04: DNI con formato inválido', async () => {
    await expect(useCase.execute({ ...datos, dni: 'ABC123' } as any))
      .rejects.toThrow('El DNI debe tener 7 u 8 dígitos numéricos.'); 
  });

  it('CP-001-05: Correo con formato inválido', async () => {
    await expect(useCase.execute({ ...datos, correo: 'juan.mail.com' } as any))
      .rejects.toThrow('El correo electrónico no es válido.');
  });

  it('CP-001-06: Correo duplicado', async () => {
    validator.validarCorreoUnico.mockRejectedValue(new Error('Ya existe un alumno con ese correo'));
    await expect(useCase.execute(datos as any)).rejects.toThrow('Ya existe un alumno con ese correo');
  });

  it('CP-001-08: Correo de alumno inactivo', async () => {
    validator.validarCorreoUnico.mockRejectedValue(new Error('El correo pertenece a un alumno inactivo'));
    await expect(useCase.execute(datos as any)).rejects.toThrow('El correo pertenece a un alumno inactivo');
  });

  it('CP-001-09: DNI de alumno inactivo', async () => {
    validator.validarDniUnico.mockRejectedValue(new Error('El DNI pertenece a un alumno inactivo'));
    await expect(useCase.execute(datos as any)).rejects.toThrow('El DNI pertenece a un alumno inactivo');
  });

  it('CP-001-03 (DTO): Validar que el DTO rechace nombres muy largos', async () => {
    const dto = plainToInstance(CrearAlumnoDto, { ...datos, nombre: 'a'.repeat(51) });
    const errores = await validate(dto);
    expect(errores.map(e => e.property)).toContain('nombre');
  });
});