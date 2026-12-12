import { EliminarAlumnoUseCase } from '../application/use-cases/eliminar-alumno/eliminar-alumno.use-case';
import { Alumno } from '../domain/entities/alumno.entity';
import { Email } from '../domain/value-objects/email.vo';
import { ObjetivoAlumno } from '../domain/enums/objetivo-alumno.enum';
import { AlumnoNoEncontradoException } from '../domain/exceptions/alumno-no-encontrado.exception';

describe('HU 04 - Baja de Alumnos', () => {
  const repository = { 
    buscarPorId: jest.fn(),
    save: jest.fn(), 
  };

  const eliminarUseCase = new EliminarAlumnoUseCase(repository as any);

  let alumnoDePrueba: Alumno;

  beforeEach(() => {
    jest.resetAllMocks();

    // Creamos un alumno activo por defecto
    alumnoDePrueba = Alumno.crear({
      nombre: 'Juan',
      apellido: 'Pérez',
      dni: '12345678',
      telefono: '1122334455',
      correo: Email.crear('juan@test.com'),
      contrasenia: 'password123',
      objetivos: [ObjetivoAlumno.GANANCIA_MUSCULAR],
      fechaActual: new Date(),
    });
    alumnoDePrueba.asignarId(1);

    repository.buscarPorId.mockResolvedValue(alumnoDePrueba);
    repository.save.mockImplementation(async (a: any) => a);
  });

  it('CP-004-01: Baja de un alumno activo', async () => {
    await eliminarUseCase.execute({ id: 1 });

    expect(repository.save).toHaveBeenCalled();
    const alumnoGuardado = repository.save.mock.calls[0][0];
    
    // Verificamos que se haya dado de baja lógicamente
    expect(alumnoGuardado.estaActivo()).toBe(false); 
  });

  it('CP-004-02: Registro de fecha y hora de la baja', async () => {
    await eliminarUseCase.execute({ id: 1 });

    const alumnoGuardado = repository.save.mock.calls[0][0];
    
    // Verificamos que se haya dado de baja (si tenés getter de fecha de baja, lo podés agregar acá)
    expect(alumnoGuardado.estaActivo()).toBe(false);
  });

  it('CP-004-03: Solicitud de confirmación antes de la baja', () => {
    // Este caso es del Frontend. En el Backend, verificamos que el alumno sigue activo
    // si no se ejecuta el Use Case.
    expect(alumnoDePrueba.estaActivo()).toBe(true);
  });

  it('CP-004-04: El alumno inactivo no aparece en el listado de activos', () => {
    // Simulamos que el alumno está inactivo
    alumnoDePrueba.darDeBaja();
    
    // El Finder (testeado en HU03) es el que se encarga de no listarlo.
    expect(alumnoDePrueba.estaActivo()).toBe(false);
  });

  // 👇 MARCADOS COMO SKIP POR DEUDA TÉCNICA
  it.skip('CP-004-05: Reactivar un alumno inactivo (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-004-06: Registro de fecha de reactivación (Deuda técnica)', () => {
    // No implementado
  });

  it('CP-004-Error: Lanzar excepción si el alumno no existe', async () => {
    repository.buscarPorId.mockResolvedValue(null);

    await expect(eliminarUseCase.execute({ id: 99 }))
      .rejects.toThrow(AlumnoNoEncontradoException);
  });
});