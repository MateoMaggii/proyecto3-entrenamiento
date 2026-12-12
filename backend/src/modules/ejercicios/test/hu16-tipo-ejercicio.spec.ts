import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Ejercicio } from 'src/modules/ejercicios/domain/entities/ejercicio.entity';
import { CrearEjercicioUseCase } from 'src/modules/ejercicios/application/use-cases/crear-ejercicio/crear-ejercicio.use-case';
import { CrearEjercicioDto } from '../infrastructure/adapters/in/http/dtos/crear-ejercicio.dto';
import { TipoEjercicio } from 'src/shared/domain/enums/tipo-ejercicio.enum';
import { GrupoMuscular } from 'src/shared/domain/enums/grupo-muscular.enum';

const [grupo] = Object.values(GrupoMuscular).filter(
  (g) => g !== GrupoMuscular.SIN_GRUPO_MUSCULAR,
) as GrupoMuscular[];

const datos = {
  nombre: 'Sentadilla libre',
  tipoEjercicio: TipoEjercicio.FUERZA,
  gruposMusculares: [grupo],
  observacion: 'Espalda recta',
  imagenUrl: 'https://img.test/sentadilla.png',
};

const reloj = { ahora: () => new Date('2026-12-10T12:00:00Z') };

describe('HU 16 - Gestionar tipo de ejercicio', () => {
  const repository = { guardar: jest.fn() };
  const validator = { validarCreacion: jest.fn() };
  const useCase = new CrearEjercicioUseCase(repository as any, validator as any, reloj as any);

  beforeEach(() => {
    jest.resetAllMocks();
    repository.guardar.mockImplementation(async (e: Ejercicio) => e);
  });

  it('CP-016-01: asignación de un tipo de ejercicio durante el registro', async () => {
    for (const tipoEjercicio of Object.values(TipoEjercicio)) {
      await useCase.execute({ ...datos, tipoEjercicio } as any);

      expect(repository.guardar).toHaveBeenLastCalledWith(
        expect.objectContaining({ tipoEjercicio }),
      );
    }

    const dto = plainToInstance(CrearEjercicioDto, { ...datos, tipoEjercicio: 'YOGA' });
    const errores = (await validate(dto)).map((e) => e.property);
    expect(errores).toContain('tipoEjercicio');
  });

  // DEUDA TÉCNICA
  it.skip('CP-016-02: Registro de un tipo de ejercicio con sus datos (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-016-03: Validación de nombre duplicado al registrar un tipo (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-016-04: Modificación del nombre de un tipo de ejercicio (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-016-05: Modificación del tipo de ejercicio asociado a una rutina (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-016-06: Consulta de un tipo de ejercicio por su nombre (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-016-07: Validación de asociaciones al dar de baja un tipo (Deuda técnica)', () => {
    // No implementado
  });

  it.skip('CP-016-08: Restauración de un tipo de ejercicio dado de baja (Deuda técnica)', () => {
    // No implementado
  });
});