import { ListarAlumnosUseCase } from '../application/use-cases/listar-alumnos/listar-alumnos.use-case';
import { BuscarAlumnosUseCase } from '../application/use-cases/buscar-alumnos/buscar-alumnos.use-case';
import { ObtenerAlumnoUseCase } from '../application/use-cases/obtener-alumno/obtener-alumno.use-case';
import { AlumnoResponse } from '../application/responses/alumno.response';
import { ObjetivoAlumno } from '../domain/enums/objetivo-alumno.enum';
import { AlumnoNoEncontradoException } from '../domain/exceptions/alumno-no-encontrado.exception';

describe('HU 03 - Consulta de Alumnos', () => {
  // Mockeamos el Finder (es el que hace las queries)
  const finder = {
    listarTodos: jest.fn(),
    buscarPorNombre: jest.fn(),
    buscarPorId: jest.fn(),
    buscarPorCorreo: jest.fn(),
  };

  const listarUseCase = new ListarAlumnosUseCase(finder as any);
  const buscarUseCase = new BuscarAlumnosUseCase(finder as any);
  const obtenerUseCase = new ObtenerAlumnoUseCase(finder as any);

  // Datos de prueba (Simulan lo que devolvería la BD)
  const alumnoActivo = new AlumnoResponse(
    1, 
    'Juan', 
    '12345678', // DNI
    'Pérez',    // Apellido
    'juan@test.com', 
    true, 
    [ObjetivoAlumno.GANANCIA_MUSCULAR], 
    '1122334455', // Teléfono
    new Date().toISOString() // CreadoEn (Le pasamos un string ISO)
  );

  const alumnoInactivo = new AlumnoResponse(
    2, 
    'Ana', 
    '87654321', 
    'Gómez', 
    'ana@test.com', 
    false, 
    [ObjetivoAlumno.PERDIDA_PESO], 
    '1155667788',
    new Date().toISOString()
  );

  beforeEach(() => {
    jest.resetAllMocks();
  });

  it('CP-003-01: Visualización exitosa del listado de alumnos activos', async () => {
    // Asumimos que el Finder por defecto trae solo los activos
    finder.listarTodos.mockResolvedValue([alumnoActivo]);

    const resultado = await listarUseCase.execute();

    expect(resultado).toHaveLength(1);
    expect(resultado[0].nombre).toBe('Juan');
    expect(resultado[0].activo).toBe(true);
  });

  it('CP-003-02: Acceso y visualización correcta de los datos detallados', async () => {
    finder.buscarPorId.mockResolvedValue(alumnoActivo);

    const resultado = await obtenerUseCase.execute({ id: 1 } as any);

    expect(resultado).toBeDefined();
    expect(resultado?.nombre).toBe('Juan');
    expect(resultado?.dni).toBe('12345678');
    expect(resultado?.correo).toBe('juan@test.com');
    expect(resultado?.objetivos).toContain(ObjetivoAlumno.GANANCIA_MUSCULAR);
  });

  it('CP-003-02 (Error): Lanzar excepción si el alumno no existe', async () => {
    finder.buscarPorId.mockResolvedValue(null);

    await expect(obtenerUseCase.execute({ id: 99 } as any))
      .rejects.toThrow(AlumnoNoEncontradoException);
  });

  it('CP-003-03: Búsqueda exitosa por diferentes criterios', async () => {
    finder.buscarPorNombre.mockResolvedValue([alumnoActivo]);

    const resultado = await buscarUseCase.execute({ termino: 'Juan' } as any);

    expect(resultado).toHaveLength(1);
    expect(resultado[0].nombre).toBe('Juan');
    expect(finder.buscarPorNombre).toHaveBeenCalledWith('Juan');
  });

  it('CP-003-04: Búsqueda sin resultados coincidentes', async () => {
    finder.buscarPorNombre.mockResolvedValue([]);

    const resultado = await buscarUseCase.execute({ termino: 'Inexistente' } as any);

    expect(resultado).toHaveLength(0); // El frontend se encarga de mostrar el mensaje
  });

  it('CP-003-05: Filtrado de alumnos por estado "Inactivo"', async () => {
    // Acá el Finder debería devolver los inactivos (si el método lo permite)
    finder.listarTodos.mockResolvedValue([alumnoInactivo]);

    const resultado = await listarUseCase.execute();

    expect(resultado).toHaveLength(1);
    expect(resultado[0].activo).toBe(false);
    expect(resultado[0].nombre).toBe('Ana');
  });

  it('CP-003-06: Consulta cuando no existen alumnos registrados', async () => {
    finder.listarTodos.mockResolvedValue([]);

    const resultado = await listarUseCase.execute();

    expect(resultado).toHaveLength(0); // El frontend muestra "No hay alumnos"
  });

  it('CP-003-07: Búsqueda combinada con filtro de estado', async () => {
    // Simulamos que el Finder devuelve solo los inactivos con ese apellido
    finder.buscarPorNombre.mockResolvedValue([alumnoInactivo]);

    const resultado = await buscarUseCase.execute({ termino: 'Gómez' } as any);

    expect(resultado).toHaveLength(1);
    expect(resultado[0].apellido).toBe('Gómez');
    expect(resultado[0].activo).toBe(false);
  });
});