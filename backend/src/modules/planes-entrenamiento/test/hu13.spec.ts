import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { PlanEntrenamiento } from '../domain/entities/plan-entrenamiento.entity';
import { EstadoPlan } from '../domain/enums/estado-plan.enum';
import { PlanEntrenamientoFactory } from '../domain/factories/plan-entrenamiento.factory';
import { PlanEntrenamientoRepository } from '../domain/repositories/plan-entrenamiento.repository';
import { AlumnoSinPlanActivoValidator } from '../application/validators/alumno-sin-plan-activo.validator';
import { EjerciciosDeRutinaValidosValidator } from '../application/validators/ejercicios-de-rutina-validos.validator';
import { CrearPlanEntrenamientoUseCase } from '../application/use-cases/crear-plan-entrenamiento/crear-plan-entrenamiento.use-case';
import {
  CrearItemRutinaCommand,
  CrearPlanEntrenamientoCommand,
  CrearRutinaCommand,
} from '../application/use-cases/crear-plan-entrenamiento/crear-plan-entrenamiento.command';
import { AlumnoConsultaPort } from '../application/ports/alumno-consulta.ports';
import { EjercicioConsultaPort, EjercicioParaPlan } from '../application/ports/ejercicio-consulta.port';
import { CrearItemRutinaDto } from '../infrastructure/adapters/in/http/dtos/crear-item-rutina.dto';
import { PlanPersistenceMapper } from '../infrastructure/adapters/out/persistence/mappers/plan-entrenamiento.persistence-mapper';
import { RelojPort } from '../../../shared/application/ports/reloj.port';
import { TipoEjercicio } from '../../../shared/domain/enums/tipo-ejercicio.enum';
import { ValidacionDeNegocioException } from '../../../shared/domain/exceptions/validacion-de-negocio.exception';

class InMemoryPlanEntrenamientoRepository implements PlanEntrenamientoRepository {
  private readonly planes = new Map<number, PlanEntrenamiento>();
  private secuenciaPlan = 1;
  private secuenciaRutina = 100;
  private secuenciaItem = 1000;
  public guardarCalls = 0;

  async guardar(plan: PlanEntrenamiento): Promise<PlanEntrenamiento> {
    this.guardarCalls += 1;
    const planId = plan.getId() ?? this.secuenciaPlan++;

    const orm = PlanPersistenceMapper.toOrm(plan);
    orm.id = planId;
    orm.rutinas = orm.rutinas.map((r) => {
      if (!r.id) r.id = this.secuenciaRutina++;
      r.items = r.items.map((i) => {
        if (!i.id) i.id = this.secuenciaItem++;
        return i;
      });
      return r;
    });

    const persistido = PlanPersistenceMapper.toDomain(orm);
    this.planes.set(planId, persistido);
    return persistido;
  }

  async buscarPorId(id: number): Promise<PlanEntrenamiento | null> {
    return this.planes.get(id) ?? null;
  }

  async buscarActivoPorAlumno(alumnoId: number): Promise<PlanEntrenamiento | null> {
    for (const plan of this.planes.values()) {
      if (plan.getAlumnoId() === alumnoId && plan.getEstado() === EstadoPlan.ACTIVO) {
        return plan;
      }
    }
    return null;
  }

  async buscarHistorialPorAlumno(alumnoId: number): Promise<PlanEntrenamiento[]> {
    return Array.from(this.planes.values()).filter((p) => p.getAlumnoId() === alumnoId);
  }

  async findHistorialByAlumno(alumnoId: number): Promise<PlanEntrenamiento[]> {
    return this.buscarHistorialPorAlumno(alumnoId);
  }

  async buscarPlanesActivosVencidos(fechaActual: Date): Promise<PlanEntrenamiento[]> {
    return Array.from(this.planes.values()).filter(
      (p) => p.getEstado() === EstadoPlan.ACTIVO && p.getPeriodo().getFin() < fechaActual,
    );
  }

  async buscarTodosActivos(): Promise<PlanEntrenamiento[]> {
    return Array.from(this.planes.values()).filter((p) => p.getEstado() === EstadoPlan.ACTIVO);
  }

  async buscarTodosInactivos(): Promise<PlanEntrenamiento[]> {
    return Array.from(this.planes.values()).filter((p) => p.getEstado() === EstadoPlan.INACTIVO);
  }
}

function crearItemsMinimosValidos(): CrearItemRutinaCommand[] {
  return [
    new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 10, null),
    new CrearItemRutinaCommand(102, TipoEjercicio.CORE, 15, null),
    new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 60, null),
    new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 50, null),
    new CrearItemRutinaCommand(203, TipoEjercicio.FUERZA, 40, null),
    new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 70, null),
    new CrearItemRutinaCommand(205, TipoEjercicio.FUERZA, 30, null),
  ];
}

function crearComandoPlan(
  rutina1Items: CrearItemRutinaCommand[],
  rutina2Items: CrearItemRutinaCommand[] = crearItemsMinimosValidos(),
  rutina3Items: CrearItemRutinaCommand[] = crearItemsMinimosValidos(),
): CrearPlanEntrenamientoCommand {
  return new CrearPlanEntrenamientoCommand(
    1,
    'Plan Fuerza Base',
    new Date('2026-04-01T00:00:00.000Z'),
    { minutos: 1, segundos: 30 },
    { minutos: 3, segundos: 0 },
    [
      new CrearRutinaCommand(rutina1Items),
      new CrearRutinaCommand(rutina2Items),
      new CrearRutinaCommand(rutina3Items),
    ],
    'Movilidad articular 10 min',
    'Elongación general 10 min',
    'Bicicleta 15 min',
  );
}

describe('HU 13 - Creación de rutina', () => {
  let repo: InMemoryPlanEntrenamientoRepository;
  let crearPlanUseCase: CrearPlanEntrenamientoUseCase;
  let catalogoEjercicios: Map<number, EjercicioParaPlan>;
  let ejercicioConsultaFake: EjercicioConsultaPort;
  let alumnoConsultaFake: AlumnoConsultaPort;
  let relojFijo: RelojPort;

  beforeEach(() => {
    repo = new InMemoryPlanEntrenamientoRepository();
    relojFijo = { ahora: () => new Date('2026-04-01T10:00:00.000Z') };

    catalogoEjercicios = new Map<number, EjercicioParaPlan>([
      [101, { id: 101, tipo: TipoEjercicio.CORE, nombre: 'Plancha abdominal', activo: true }],
      [102, { id: 102, tipo: TipoEjercicio.CORE, nombre: 'Crunch en polea', activo: true }],
      [103, { id: 103, tipo: TipoEjercicio.CORE, nombre: 'Rueda abdominal', activo: true }],
      [201, { id: 201, tipo: TipoEjercicio.FUERZA, nombre: 'Press banca', activo: true }],
      [202, { id: 202, tipo: TipoEjercicio.FUERZA, nombre: 'Sentadilla', activo: true }],
      [203, { id: 203, tipo: TipoEjercicio.FUERZA, nombre: 'Peso muerto', activo: true }],
      [204, { id: 204, tipo: TipoEjercicio.FUERZA, nombre: 'Remo con barra', activo: true }],
      [205, { id: 205, tipo: TipoEjercicio.FUERZA, nombre: 'Press militar', activo: true }],
      [206, { id: 206, tipo: TipoEjercicio.FUERZA, nombre: 'Dominadas', activo: true }],
      [999, { id: 999, tipo: TipoEjercicio.FUERZA, nombre: 'Ejercicio Inactivo', activo: false }],
    ]);

    ejercicioConsultaFake = {
      obtenerPorIds: jest.fn(async (ids: number[]) =>
        ids
          .map((id) => catalogoEjercicios.get(id))
          .filter((e): e is EjercicioParaPlan => e !== undefined),
      ),
    };

    alumnoConsultaFake = {
      obtenerAlumno: jest.fn(async (id: number) => ({ id, activo: true })),
      obtenerTodos: jest.fn(async () => []),
    };

    const alumnoValidator = new AlumnoSinPlanActivoValidator(alumnoConsultaFake, repo);
    const ejercicioValidator = new EjerciciosDeRutinaValidosValidator(ejercicioConsultaFake);
    const factory = new PlanEntrenamientoFactory();

    crearPlanUseCase = new CrearPlanEntrenamientoUseCase(
      repo,
      alumnoValidator,
      ejercicioValidator,
      factory,
      relojFijo,
    );
  });

  it('CP-013-01 (CA-13.1, CA-13.2, CA-13.5): creación de rutina con al menos 2 ejercicios de core y 5 de fuerza', async () => {
    const command = crearComandoPlan(crearItemsMinimosValidos());

    const response = await crearPlanUseCase.execute(command);

    expect(repo.guardarCalls).toBe(1);
    expect(response.estado).toBe(EstadoPlan.ACTIVO);
    expect(response.rutinas).toHaveLength(3);
    expect(response.rutinas[0].items).toHaveLength(7);
    expect(response.rutinas[0].items.filter((i) => i.tipo === TipoEjercicio.CORE)).toHaveLength(2);
    expect(response.rutinas[0].items.filter((i) => i.tipo === TipoEjercicio.FUERZA)).toHaveLength(5);

    const persistido = await repo.buscarPorId(response.id);
    expect(persistido).not.toBeNull();
    expect(persistido?.getRutinas()).toHaveLength(3);
  });

  it('CP-013-02 (CA-13.1): consulta y selección de ejercicios de core disponibles para incorporarlos a la rutina', async () => {
    const disponiblesCore = Array.from(catalogoEjercicios.values()).filter(
      (e) => e.activo && e.tipo === TipoEjercicio.CORE,
    );
    expect(disponiblesCore.map((e) => e.id)).toEqual([101, 102, 103]);

    const items = [
      new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 10, null),
      new CrearItemRutinaCommand(103, TipoEjercicio.CORE, 5, null),
      new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 60, null),
      new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 50, null),
      new CrearItemRutinaCommand(203, TipoEjercicio.FUERZA, 40, null),
      new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 70, null),
      new CrearItemRutinaCommand(205, TipoEjercicio.FUERZA, 30, null),
    ];

    const response = await crearPlanUseCase.execute(crearComandoPlan(items));
    const coreIncorporados = response.rutinas[0].items
      .filter((i) => i.tipo === TipoEjercicio.CORE)
      .map((i) => i.ejercicioId);

    expect(coreIncorporados).toEqual([101, 103]);
  });

  it('CP-013-03 (CA-13.1): consulta y selección de ejercicios de fuerza disponibles para incorporarlos a la rutina', async () => {
    const disponiblesFuerza = Array.from(catalogoEjercicios.values()).filter(
      (e) => e.activo && e.tipo === TipoEjercicio.FUERZA,
    );
    expect(disponiblesFuerza.map((e) => e.id)).toEqual([201, 202, 203, 204, 205, 206]);

    const items = [
      new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 10, null),
      new CrearItemRutinaCommand(102, TipoEjercicio.CORE, 15, null),
      new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 60, null),
      new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 50, null),
      new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 70, null),
      new CrearItemRutinaCommand(205, TipoEjercicio.FUERZA, 30, null),
      new CrearItemRutinaCommand(206, TipoEjercicio.FUERZA, 20, null),
    ];

    const response = await crearPlanUseCase.execute(crearComandoPlan(items));
    const fuerzaIncorporados = response.rutinas[0].items
      .filter((i) => i.tipo === TipoEjercicio.FUERZA)
      .map((i) => i.ejercicioId);

    expect(fuerzaIncorporados).toEqual([201, 202, 204, 205, 206]);
  });

  it('CP-013-04 (CA-13.2): impide crear una rutina con menos de 2 ejercicios de core', async () => {
    const itemsConUnSoloCore = [
      new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 10, null),
      new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 60, null),
      new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 50, null),
      new CrearItemRutinaCommand(203, TipoEjercicio.FUERZA, 40, null),
      new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 70, null),
      new CrearItemRutinaCommand(205, TipoEjercicio.FUERZA, 30, null),
    ];

    const promesa = crearPlanUseCase.execute(crearComandoPlan(itemsConUnSoloCore));

    await expect(promesa).rejects.toBeInstanceOf(ValidacionDeNegocioException);
    await expect(promesa).rejects.toThrow(/al menos 2 ejercicios de core/i);
    expect(repo.guardarCalls).toBe(0);
  });

  it('CP-013-05 (CA-13.2): impide crear una rutina con menos de 5 ejercicios de fuerza', async () => {
    const itemsConCuatroFuerza = [
      new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 10, null),
      new CrearItemRutinaCommand(102, TipoEjercicio.CORE, 15, null),
      new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 60, null),
      new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 50, null),
      new CrearItemRutinaCommand(203, TipoEjercicio.FUERZA, 40, null),
      new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 70, null),
    ];

    const promesa = crearPlanUseCase.execute(crearComandoPlan(itemsConCuatroFuerza));

    await expect(promesa).rejects.toBeInstanceOf(ValidacionDeNegocioException);
    await expect(promesa).rejects.toThrow(/al menos 5 ejercicios de fuerza/i);
    expect(repo.guardarCalls).toBe(0);
  });

  it('CP-013-06 (CA-13.2): impide incorporar un ejercicio en estado inactivo a la rutina', async () => {
    const itemsConEjercicioInactivo = [
      new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 10, null),
      new CrearItemRutinaCommand(102, TipoEjercicio.CORE, 15, null),
      new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 60, null),
      new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 50, null),
      new CrearItemRutinaCommand(203, TipoEjercicio.FUERZA, 40, null),
      new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 70, null),
      new CrearItemRutinaCommand(999, TipoEjercicio.FUERZA, 30, null),
    ];

    const promesa = crearPlanUseCase.execute(crearComandoPlan(itemsConEjercicioInactivo));

    await expect(promesa).rejects.toBeInstanceOf(ValidacionDeNegocioException);
    await expect(promesa).rejects.toThrow(/inactivo/i);
    expect(repo.guardarCalls).toBe(0);
  });

  it('CP-013-07 (CA-13.3): registra y conserva el peso inicial recomendado asociado a ejercicios de core y fuerza', async () => {
    const items = [
      new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 17.5, null),
      new CrearItemRutinaCommand(102, TipoEjercicio.CORE, null, null),
      new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 82.5, null),
      new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 100, null),
      new CrearItemRutinaCommand(203, TipoEjercicio.FUERZA, 90, null),
      new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 55, null),
      new CrearItemRutinaCommand(205, TipoEjercicio.FUERZA, 42.5, null),
    ];

    const response = await crearPlanUseCase.execute(crearComandoPlan(items));
    const planGuardado = await repo.buscarPorId(response.id);

    expect(response.rutinas[0].items.find((i) => i.ejercicioId === 101)?.pesoInicial).toBe(17.5);
    expect(response.rutinas[0].items.find((i) => i.ejercicioId === 102)?.pesoInicial).toBeNull();
    expect(response.rutinas[0].items.find((i) => i.ejercicioId === 201)?.pesoInicial).toBe(82.5);
    expect(planGuardado?.getRutinas()[0].getItems()[0].getPesoInicial()).toBe(17.5);
    expect(planGuardado?.getRutinas()[0].getItems()[2].getPesoInicial()).toBe(82.5);

    const dtoInvalido = plainToInstance(CrearItemRutinaDto, {
      ejercicioId: 201,
      tipo: TipoEjercicio.FUERZA,
      pesoInicialRecomendado: -5,
    });
    const erroresDto = await validate(dtoInvalido);
    expect(erroresDto.some((e) => e.property === 'pesoInicialRecomendado')).toBe(true);
  });

  it('CP-013-08 (CA-13.3): guarda observaciones asociadas individualmente a cada ejercicio sin mezclarlas', async () => {
    const items = [
      new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 10, 'Mantener zona lumbar neutra'),
      new CrearItemRutinaCommand(102, TipoEjercicio.CORE, 15, null),
      new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 60, 'Bajar controlado en 3 segundos'),
      new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 50, null),
      new CrearItemRutinaCommand(203, TipoEjercicio.FUERZA, 40, 'Usar cinturón en última serie'),
      new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 70, null),
      new CrearItemRutinaCommand(205, TipoEjercicio.FUERZA, 30, null),
    ];

    const response = await crearPlanUseCase.execute(crearComandoPlan(items));
    const itemsGuardados = response.rutinas[0].items;

    expect(itemsGuardados.find((i) => i.ejercicioId === 101)?.observacion).toBe(
      'Mantener zona lumbar neutra',
    );
    expect(itemsGuardados.find((i) => i.ejercicioId === 102)?.observacion).toBeNull();
    expect(itemsGuardados.find((i) => i.ejercicioId === 201)?.observacion).toBe(
      'Bajar controlado en 3 segundos',
    );
    expect(itemsGuardados.find((i) => i.ejercicioId === 203)?.observacion).toBe(
      'Usar cinturón en última serie',
    );
    expect(itemsGuardados.find((i) => i.ejercicioId === 205)?.observacion).toBeNull();
  });

  it('CP-013-09 (CA-13.4): asigna automáticamente el número inicial (1) a la primera rutina creada', async () => {
    const response = await crearPlanUseCase.execute(crearComandoPlan(crearItemsMinimosValidos()));

    expect(response.rutinas[0].numero).toBe(1);
  });

  it('CP-013-10 (CA-13.4): asigna automáticamente los números siguientes (2 y 3) a las rutinas posteriores', async () => {
    const response = await crearPlanUseCase.execute(crearComandoPlan(crearItemsMinimosValidos()));

    expect(response.rutinas.map((r) => r.numero)).toEqual([1, 2, 3]);
  });

  it('CP-013-11 (CA-13.2, CA-13.5): impide crear una rutina sin ejercicios e indica que no se cumplen los datos mínimos requeridos', async () => {
    const promesa = crearPlanUseCase.execute(crearComandoPlan([]));

    await expect(promesa).rejects.toBeInstanceOf(ValidacionDeNegocioException);
    await expect(promesa).rejects.toThrow(/datos mínimos requeridos/i);
    expect(repo.guardarCalls).toBe(0);
  });

  it('CP-013-12 (CA-13.1, CA-13.2, CA-13.5): impide crear una rutina con ejercicios de una sola categoría e indica ambas categorías', async () => {
    const soloCore = [
      new CrearItemRutinaCommand(101, TipoEjercicio.CORE, 10, null),
      new CrearItemRutinaCommand(102, TipoEjercicio.CORE, 15, null),
    ];
    const soloFuerza = [
      new CrearItemRutinaCommand(201, TipoEjercicio.FUERZA, 60, null),
      new CrearItemRutinaCommand(202, TipoEjercicio.FUERZA, 50, null),
      new CrearItemRutinaCommand(203, TipoEjercicio.FUERZA, 40, null),
      new CrearItemRutinaCommand(204, TipoEjercicio.FUERZA, 70, null),
      new CrearItemRutinaCommand(205, TipoEjercicio.FUERZA, 30, null),
    ];

    const promesaSoloCore = crearPlanUseCase.execute(crearComandoPlan(soloCore));
    await expect(promesaSoloCore).rejects.toBeInstanceOf(ValidacionDeNegocioException);
    await expect(promesaSoloCore).rejects.toThrow(/ambas categorías/i);

    const promesaSoloFuerza = crearPlanUseCase.execute(crearComandoPlan(soloFuerza));
    await expect(promesaSoloFuerza).rejects.toBeInstanceOf(ValidacionDeNegocioException);
    await expect(promesaSoloFuerza).rejects.toThrow(/ambas categorías/i);

    expect(repo.guardarCalls).toBe(0);
  });
});
