import { Ejercicio } from 'src/modules/ejercicios/domain/entities/ejercicio.entity';
import { TipoEjercicio } from 'src/shared/domain/enums/tipo-ejercicio.enum';
import { GrupoMuscular } from 'src/shared/domain/enums/grupo-muscular.enum';
import { CrearEjercicioUseCase } from 'src/modules/ejercicios/application/use-cases/crear-ejercicio/crear-ejercicio.use-case';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CrearEjercicioDto } from '../infrastructure/adapters/in/http/dtos/crear-ejercicio.dto';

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

describe('HU 6 - Registrar ejercicio', () => {
  const repository = { guardar: jest.fn() };
  const validator = { validarCreacion: jest.fn() };
  const useCase = new CrearEjercicioUseCase(repository as any, validator as any, reloj as any);

  beforeEach(() => {
    jest.resetAllMocks();
    repository.guardar.mockImplementation(async (e: Ejercicio) => e);
  });

  it('CP-006-01: registro exitoso con todos los datos', async () => {
    await useCase.execute(datos as any);

    expect(repository.guardar).toHaveBeenCalledWith(expect.objectContaining({ nombre: datos.nombre }));
  });

  it('CP-006-02: campos obligatorios incompletos', async () => {
    await expect(useCase.execute({ ...datos, nombre: '' } as any)).rejects.toThrow('El nombre es obligatorio.');
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-006-04: formato inválido (nombre solo con espacios)', async () => {
    await expect(useCase.execute({ ...datos, nombre: '   ' } as any)).rejects.toThrow('El nombre es obligatorio.');
    expect(repository.guardar).not.toHaveBeenCalled();
  });

  it('CP-006-03: nombre de más de 255 caracteres o con caracteres no permitidos', async () => {
    const camposConError = async (nombre: string) => {
      const dto = plainToInstance(CrearEjercicioDto, { ...datos, nombre });
      return (await validate(dto)).map((error) => error.property);
    };

    expect(await camposConError('a'.repeat(256))).toContain('nombre');
    expect(await camposConError('Press @ banca')).toContain('nombre');
  });

  it('CP-006-07: selección del tipo de ejercicio', async () => {
    for (const tipoEjercicio of [TipoEjercicio.FUERZA, TipoEjercicio.CORE]) {
      await useCase.execute({ ...datos, tipoEjercicio } as any);

      expect(repository.guardar).toHaveBeenLastCalledWith(
        expect.objectContaining({ tipoEjercicio }),
      );
    }
  });

  it('CP-006-06: selección de grupos musculares', async () => {
    await useCase.execute({ ...datos, gruposMusculares: [grupoA, grupoB] } as any);

    expect(repository.guardar.mock.calls[0][0].gruposMusculares).toEqual([grupoA, grupoB]);
  });

  it('CP-006-08: nombre de ejercicio duplicado', async () => {
    validator.validarCreacion.mockRejectedValue(new Error('Ya existe un ejercicio con ese nombre'));

    await expect(useCase.execute(datos as any)).rejects.toThrow('Ya existe un ejercicio con ese nombre');
    expect(repository.guardar).not.toHaveBeenCalled();
  });
});
