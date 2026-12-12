import { Ejercicio } from 'src/modules/ejercicios/domain/entities/ejercicio.entity';
import { TipoEjercicio } from 'src/shared/domain/enums/tipo-ejercicio.enum';
import { GrupoMuscular } from 'src/shared/domain/enums/grupo-muscular.enum';
import { ModificarEjercicioUseCase } from 'src/modules/ejercicios/application/use-cases/modificar-ejercicio/modificar-ejercicio.use-case';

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

describe('HU 7 - Modificar ejercicio', () => {
  const repository = { guardar: jest.fn() };
  const finder = { obtenerPorIdOrThrow: jest.fn() };
  const validator = { validarParaModificar: jest.fn() };
  const useCase = new ModificarEjercicioUseCase(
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

  const modificar = (cambios: object) => useCase.execute({ id: 1, ...datos, ...cambios } as any);

  it('CP-007-01: modificación exitosa', async () => {
    await modificar({ nombre: 'Plancha', tipoEjercicio: TipoEjercicio.CORE, gruposMusculares: [grupoB] });

    expect(ejercicio.nombre).toBe('Plancha');
    expect(ejercicio.tipoEjercicio).toBe(TipoEjercicio.CORE);
    expect(ejercicio.gruposMusculares).toEqual([grupoB]);
    expect(repository.guardar).toHaveBeenCalledWith(ejercicio);
  });

  it('CP-007-02: actualización de la observación', async () => {
    await modificar({ observacion: 'Nueva observación' });

    expect(ejercicio.observacion).toBe('Nueva observación');
    expect(ejercicio.nombre).toBe(datos.nombre);
  });

  it('CP-007-03: campos obligatorios incompletos', async () => {
    await expect(modificar({ nombre: '   ' })).rejects.toThrow('El nombre es obligatorio.');
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-007-04: actualización de la imagen', async () => {
    await modificar({ imagenUrl: 'https://img.test/nueva.png' });

    expect(ejercicio.imagenUrl).toBe('https://img.test/nueva.png');
  });

  it('CP-007-05: aviso de ejercicio con los mismos datos', async () => {
    validator.validarParaModificar.mockRejectedValue(new Error('Ya existe un ejercicio con ese nombre'));

    await expect(modificar({})).rejects.toThrow('Ya existe un ejercicio con ese nombre');
    expect(repository.guardar).not.toHaveBeenCalled();
  });
});
