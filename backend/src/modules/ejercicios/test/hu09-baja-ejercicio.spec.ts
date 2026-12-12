import { Ejercicio } from 'src/modules/ejercicios/domain/entities/ejercicio.entity';
import { TipoEjercicio } from 'src/shared/domain/enums/tipo-ejercicio.enum';
import { GrupoMuscular } from 'src/shared/domain/enums/grupo-muscular.enum';
import { EliminarEjercicioUseCase } from 'src/modules/ejercicios/application/use-cases/eliminar-ejercicio/eliminar-ejercicio.use-case';

const [grupoA, grupoB] = Object.values(GrupoMuscular).filter(
  (g) => g !== GrupoMuscular.SIN_GRUPO_MUSCULAR,
) as GrupoMuscular[];

const datos = {
  nombre: 'Sentadilla libre',
  tipoEjercicio: TipoEjercicio.FUERZA,
  gruposMusculares: [grupoA],
  observacion: 'Espalda recta',
  imagenUrl: 'https://img.test/sentadilla.png',
};

const reloj = { ahora: () => new Date('2026-12-09T12:00:00Z') };

const existente = () =>
  Ejercicio.reconstituir({ ...datos, id: 1, createdAt: reloj.ahora() });

describe('HU 9 - Dar de baja ejercicio', () => {
  const repository = { guardar: jest.fn() };
  const finder = { obtenerPorIdOrThrow: jest.fn() };
  const validator = { validar: jest.fn() };
  const useCase = new EliminarEjercicioUseCase(
    repository as any,
    finder as any,
    validator as any,
    reloj as any,
  );

  let ejercicio: Ejercicio;

  beforeEach(() => {
    jest.resetAllMocks();
    ejercicio = existente();
    finder.obtenerPorIdOrThrow.mockResolvedValue(ejercicio);
    repository.guardar.mockImplementation(async (e: Ejercicio) => e);
  });

  it('CP-009-01: baja de un ejercicio no asignado a un plan activo', async () => {
    await useCase.execute({ id: 1 } as any);

    expect(ejercicio.estaActivo).toBe(false);
    expect(repository.guardar).toHaveBeenCalledWith(ejercicio);
  });

  it('CP-009-03: el ejercicio dado de baja conserva sus datos', async () => {
    await useCase.execute({ id: 1 } as any);

    expect(ejercicio.nombre).toBe(datos.nombre);
    expect(ejercicio.gruposMusculares).toEqual(datos.gruposMusculares);
    expect(ejercicio.imagenUrl).toBe(datos.imagenUrl);
  });
});
