import { ModificarAlumnoUseCase } from '../application/use-cases/modificar-alumno/modificar-alumno.use-case';
import { Alumno } from '../domain/entities/alumno.entity';
import { Email } from '../domain/value-objects/email.vo';
import { ObjetivoAlumno } from '../domain/enums/objetivo-alumno.enum';

describe('HU 02 - Modificar Alumno', () => {
  // 👇 Mocks con los nombres reales
  const repository = { 
    buscarPorId: jest.fn(),
    save: jest.fn(), 
  };
  const validator = { 
    validarCorreoUnicoParaModificar: jest.fn(), 
    validarDniUnicoParaModificar: jest.fn(),
  };
  
  const useCase = new ModificarAlumnoUseCase(
    repository as any, 
    validator as any
  );

  let alumnoExistente: Alumno;

  const datosModificacion = {
    id: 1,
    nombre: 'Juan Carlos',
    apellido: 'Pérez',
    dni: '12345678',
    telefono: '1199998888',
    correo: 'juancarlos@test.com',
    objetivos: [ObjetivoAlumno.RENDIMIENTO_DEPORTIVO],
  };

  beforeEach(() => {
    jest.resetAllMocks();

    // Creamos el alumno existente
    alumnoExistente = Alumno.crear({
      nombre: 'Juan',
      apellido: 'Pérez',
      dni: '12345678',
      telefono: '1122334455',
      correo: Email.crear('juan@test.com'),
      contrasenia: 'password123',
      objetivos: [ObjetivoAlumno.GANANCIA_MUSCULAR],
      fechaActual: new Date(),
    });
    alumnoExistente.asignarId(1);

    // Configuramos los mocks para que no fallen por defecto
    repository.buscarPorId.mockResolvedValue(alumnoExistente);
    repository.save.mockImplementation(async (a: any) => a);
    
    // 👇 Usamos los nombres reales
    validator.validarCorreoUnicoParaModificar.mockResolvedValue(undefined);
    validator.validarDniUnicoParaModificar.mockResolvedValue(undefined);
  });

  it('CP-002-01: Modificar todos los datos personales', async () => {
    await useCase.execute(datosModificacion as any);

    expect(repository.save).toHaveBeenCalled();
    const alumnoGuardado = repository.save.mock.calls[0][0];
    
    expect(alumnoGuardado.getNombre()).toBe('Juan Carlos');
    expect(alumnoGuardado.getTelefono()).toBe('1199998888');
    expect(alumnoGuardado.getCorreo().getValor()).toBe('juancarlos@test.com');
  });

  it('CP-002-02: Modificar un solo campo', async () => {
    const soloTelefono = {
      ...datosModificacion,
      nombre: 'Juan',
      apellido: 'Pérez',
      correo: 'juan@test.com',
      objetivos: [ObjetivoAlumno.GANANCIA_MUSCULAR],
    };

    await useCase.execute(soloTelefono as any);

    const alumnoGuardado = repository.save.mock.calls[0][0];
    expect(alumnoGuardado.getTelefono()).toBe('1199998888');
    expect(alumnoGuardado.getNombre()).toBe('Juan'); // No cambió
  });

  it('CP-002-03: Cambiar el objetivo de entrenamiento', async () => {
    const nuevoObjetivo = {
      ...datosModificacion,
      objetivos: [ObjetivoAlumno.PERDIDA_PESO],
    };

    await useCase.execute(nuevoObjetivo as any);

    const alumnoGuardado = repository.save.mock.calls[0][0];
    expect(alumnoGuardado.getObjetivos()).toEqual([ObjetivoAlumno.PERDIDA_PESO]);
  });

  it('CP-002-04: Correo ya registrado en otro alumno', async () => {
    // 👇 Usamos el nombre real del método
    validator.validarCorreoUnicoParaModificar.mockRejectedValue(
      new Error('Ya existe un alumno con ese correo')
    );

    await expect(useCase.execute(datosModificacion as any))
      .rejects.toThrow('Ya existe un alumno con ese correo');
      
    expect(repository.save).not.toHaveBeenCalled();
  });

  it('CP-002-05: DNI ya registrado en otro alumno', async () => {
    // 👇 Usamos el nombre real del método
    validator.validarDniUnicoParaModificar.mockRejectedValue(
      new Error('Ya existe un alumno con ese DNI')
    );

    await expect(useCase.execute(datosModificacion as any))
      .rejects.toThrow('Ya existe un alumno con ese DNI');
      
    expect(repository.save).not.toHaveBeenCalled();
  });
});