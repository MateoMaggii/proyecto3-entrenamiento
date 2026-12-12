import { EjercicioQueryService } from 'src/modules/ejercicios/application/services/ejercicio.query-service';
import { EjercicioMapper } from 'src/modules/ejercicios/application/mappers/ejercicio.mapper';
import { PaginaResponse } from 'src/shared/application/responses/pagina.response';

describe('HU 8 - Consultar ejercicios', () => {
  const repository = { buscarEjercicios: jest.fn() };
  const finder = { obtenerPorIdOrThrow: jest.fn() };
  const service = new EjercicioQueryService(repository as any, finder as any);

  let paginaSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetAllMocks();
    jest.spyOn(EjercicioMapper, 'toDto').mockImplementation((e: any) => e);
    paginaSpy = jest.spyOn(PaginaResponse, 'crear').mockReturnValue({} as any);
  });

  afterEach(() => jest.restoreAllMocks());

  it('CP-008-01: consulta de los datos de un ejercicio', async () => {
    const ejercicio = { id: 1, nombre: 'Press de banca' };
    finder.obtenerPorIdOrThrow.mockResolvedValue(ejercicio);

    await expect(service.findDtoById(1)).resolves.toEqual(ejercicio);
  });

  it('CP-008-02: búsqueda por nombre, grupo muscular o tipo', async () => {
    const query = { termino: 'press', tipoEjercicio: 'FUERZA', grupoMuscular: 'PECHO', pagina: 1, limite: 10 };
    repository.buscarEjercicios.mockResolvedValue({ data: [{ id: 1 }], total: 1 });

    await service.findBy(query as any);

    expect(repository.buscarEjercicios).toHaveBeenCalledWith(query);
    expect(paginaSpy).toHaveBeenCalledWith([{ id: 1 }], 1, 1, 10);
  });

  it('CP-008-03: búsqueda sin resultados', async () => {
    repository.buscarEjercicios.mockResolvedValue({ data: [], total: 0 });

    await service.findBy({ pagina: 1, limite: 10 } as any);

    expect(paginaSpy).toHaveBeenCalledWith([], 0, 1, 10);
  });
});
