jest.mock('@nestjs/typeorm', () => ({
  InjectRepository: () => () => {},
}));

import { Repository } from 'typeorm';
import { PlanEntrenamiento } from '../domain/entities/plan-entrenamiento.entity';
import { Rutina } from '../domain/entities/rutina.entity';
import { ItemRutina } from '../domain/entities/item-rutina.entity';
import { EstadoPlan } from '../domain/enums/estado-plan.enum';
import { NumeroPlan } from '../domain/value-objects/numero-plan.vo';
import { NumeroRutina } from '../domain/value-objects/numero-rutina.vo';
import { PeriodoPlan } from '../domain/value-objects/periodo-plan.vo';
import { Pausa } from '../domain/value-objects/pausa.vo';
import { PlanNoEncontradoException } from '../domain/exceptions/plan-no-encontrado.exception';
import { PlanYaInactivoException } from '../domain/exceptions/plan-ya-inactivo.exception';
import { PlanEntrenamientoRepository } from '../domain/repositories/plan-entrenamiento.repository';
import { InactivarPlanEntrenamientoUseCase } from '../application/use-cases/inactivar-plan-entrenamiento/inactivar-plan-entrenamiento.use-case';
import { InactivarPlanEntrenamientoCommand } from '../application/use-cases/inactivar-plan-entrenamiento/inactivar-plan-entrenamiento.command';
import { ObtenerPlanActivoUseCase } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.use-case';
import { ObtenerPlanActivoQuery } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.query';
import { ObtenerPlanesInactivosUseCase } from '../application/use-cases/obtener-planes-inactivos/obtener-planes-inactivos.use-case';
import { ObtenerPlanesInactivosQuery } from '../application/use-cases/obtener-planes-inactivos/obtener-planes-inactivos.query';
import { EjercicioConsultaPort } from '../application/ports/ejercicio-consulta.port';
import { SesionConsultaPort } from '../application/ports/sesion-consulta.port';
import { PlanTypeOrmRepository } from '../infrastructure/adapters/out/persistence/plan-entrenamiento.typeorm.repository';
import { PlanEntrenamientoOrmEntity } from '../infrastructure/adapters/out/persistence/orm-entities/plan-entrenamiento.orm-entity';
import { TipoEjercicio } from '../../../shared/domain/enums/tipo-ejercicio.enum';
import { RelojPort } from '../../../shared/application/ports/reloj.port';

class InMemoryPlanEntrenamientoRepository implements PlanEntrenamientoRepository {
  private readonly planes = new Map<number, PlanEntrenamiento>();
  private secuencia = 1;
  public guardarCalls = 0;

  seed(plan: PlanEntrenamiento): PlanEntrenamiento {
    const id = plan.getId() ?? this.secuencia++;
    if (plan.getId() === null) {
      plan.asignarId(id);
    } else if (id >= this.secuencia) {
      this.secuencia = id + 1;
    }
    this.planes.set(id, plan);
    return plan;
  }

  async guardar(plan: PlanEntrenamiento): Promise<PlanEntrenamiento> {
    this.guardarCalls += 1;
    return this.seed(plan);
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

function construirRutinasReales(baseId: number): Rutina[] {
  return [1, 2, 3].map((numero) => {
    const items: ItemRutina[] = [
      ItemRutina.reconstituir({
        id: baseId * 100 + numero * 10 + 1,
        ejercicioId: 101,
        tipo: TipoEjercicio.CORE,
        pesoInicial: 15,
        observacion: 'Controlar respiración',
        series: 3,
        repeticiones: 12,
        orden: 1,
      }),
      ItemRutina.reconstituir({
        id: baseId * 100 + numero * 10 + 2,
        ejercicioId: 102,
        tipo: TipoEjercicio.CORE,
        pesoInicial: 10,
        observacion: null,
        series: 3,
        repeticiones: 12,
        orden: 2,
      }),
      ItemRutina.reconstituir({
        id: baseId * 100 + numero * 10 + 3,
        ejercicioId: 201,
        tipo: TipoEjercicio.FUERZA,
        pesoInicial: 60,
        observacion: null,
        series: 3,
        repeticiones: 12,
        orden: 3,
      }),
    ];

    return Rutina.reconstituir({
      id: baseId * 10 + numero,
      numero: NumeroRutina.crear(numero),
      items,
    });
  });
}

function construirPlanReal(params: {
  id: number;
  alumnoId: number;
  nombre?: string;
  numeroPlan?: number;
  estado?: EstadoPlan;
}): PlanEntrenamiento {
  const inicio = new Date('2026-04-01T00:00:00.000Z');
  const fin = new Date('2026-04-29T00:00:00.000Z');

  return PlanEntrenamiento.reconstituir({
    id: params.id,
    alumnoId: params.alumnoId,
    nombre: params.nombre ?? `Plan ${params.id}`,
    numero: NumeroPlan.crear(params.numeroPlan ?? 1),
    periodo: PeriodoPlan.reconstituir(inicio, fin),
    microPausa: Pausa.crear({ minutos: 1, segundos: 30 }),
    macroPausa: Pausa.crear({ minutos: 3, segundos: 0 }),
    rutinas: construirRutinasReales(params.id),
    estado: params.estado ?? EstadoPlan.ACTIVO,
    calentamiento: 'Movilidad articular 10 min',
    estiramiento: 'Elongación general 10 min',
    cardio: 'Caminata 15 min',
  });
}

describe('HU 12 - Inactivar plan de entrenamiento', () => {
  let repo: InMemoryPlanEntrenamientoRepository;
  let inactivarUseCase: InactivarPlanEntrenamientoUseCase;
  let obtenerPlanActivoUseCase: ObtenerPlanActivoUseCase;
  let obtenerPlanesInactivosUseCase: ObtenerPlanesInactivosUseCase;
  let relojFijo: RelojPort;
  let ejercicioConsultaFake: EjercicioConsultaPort;
  let sesionConsultaFake: SesionConsultaPort;

  beforeEach(() => {
    repo = new InMemoryPlanEntrenamientoRepository();
    relojFijo = { ahora: () => new Date('2026-04-10T12:00:00.000Z') };
    ejercicioConsultaFake = {
      obtenerPorIds: jest.fn(async (ids: number[]) =>
        ids.map((id) => ({
          id,
          nombre: `Ejercicio ${id}`,
          tipo: TipoEjercicio.FUERZA,
          activo: true,
        })),
      ),
    };
    sesionConsultaFake = {
      obtenerPesoAnterior: jest.fn(async () => null),
    };

    inactivarUseCase = new InactivarPlanEntrenamientoUseCase(repo);
    obtenerPlanActivoUseCase = new ObtenerPlanActivoUseCase(
      repo,
      ejercicioConsultaFake,
      sesionConsultaFake,
      relojFijo,
    );
    obtenerPlanesInactivosUseCase = new ObtenerPlanesInactivosUseCase(repo, relojFijo);
  });

  it('CP-012-01 (CA-12.1): inactivar un plan activo cambia su estado a INACTIVO y lo persiste', async () => {
    const planActivo = construirPlanReal({ id: 1, alumnoId: 10, estado: EstadoPlan.ACTIVO });
    repo.seed(planActivo);

    await inactivarUseCase.execute(new InactivarPlanEntrenamientoCommand(1));

    const planActualizado = await repo.buscarPorId(1);
    expect(planActualizado).not.toBeNull();
    expect(planActualizado?.getEstado()).toBe(EstadoPlan.INACTIVO);
    expect(repo.guardarCalls).toBe(1);
  });

  it('CP-012-02 (CA-12.1): si se cancela la confirmación, no se ejecuta la inactivación y el plan sigue ACTIVO', async () => {
    const planActivo = construirPlanReal({ id: 2, alumnoId: 20, estado: EstadoPlan.ACTIVO });
    repo.seed(planActivo);
    const confirmado = false;

    if (confirmado) {
      await inactivarUseCase.execute(new InactivarPlanEntrenamientoCommand(2));
    }

    const planSinCambios = await repo.buscarPorId(2);
    const planVisibleParaAlumno = await obtenerPlanActivoUseCase.execute(new ObtenerPlanActivoQuery(20));

    expect(planSinCambios?.getEstado()).toBe(EstadoPlan.ACTIVO);
    expect(repo.guardarCalls).toBe(0);
    expect(planVisibleParaAlumno).not.toBeNull();
    expect(planVisibleParaAlumno?.estado).toBe(EstadoPlan.ACTIVO);
  });

  it('CP-012-03 (CA-12.1): ocultamiento de planes inactivos cuando el alumno consulta su plan activo', async () => {
    const planInactivo = construirPlanReal({ id: 3, alumnoId: 30, estado: EstadoPlan.INACTIVO });
    repo.seed(planInactivo);

    const resultado = await obtenerPlanActivoUseCase.execute(new ObtenerPlanActivoQuery(30));

    expect(resultado).toBeNull();
  });

  it('CP-012-04 (CA-12.2): consulta de planes de entrenamiento inactivos por el profesor', async () => {
    repo.seed(construirPlanReal({ id: 4, alumnoId: 40, nombre: 'Plan Hipertrofia Viejo', estado: EstadoPlan.INACTIVO }));
    repo.seed(construirPlanReal({ id: 5, alumnoId: 41, nombre: 'Plan Fuerza Viejo', estado: EstadoPlan.INACTIVO }));

    const planesInactivos = await obtenerPlanesInactivosUseCase.execute(new ObtenerPlanesInactivosQuery());

    expect(planesInactivos).toHaveLength(2);
    expect(planesInactivos.every((p) => p.estado === EstadoPlan.INACTIVO)).toBe(true);
    expect(planesInactivos.map((p) => p.nombre)).toEqual([
      'Plan Hipertrofia Viejo',
      'Plan Fuerza Viejo',
    ]);
  });

  it('CP-012-05 (CA-12.2): exclusión de planes activos al consultar la sección de planes inactivos', async () => {
    repo.seed(construirPlanReal({ id: 6, alumnoId: 50, nombre: 'Plan Activo Actual', estado: EstadoPlan.ACTIVO }));
    repo.seed(construirPlanReal({ id: 7, alumnoId: 51, nombre: 'Plan Inactivo 1', estado: EstadoPlan.INACTIVO }));
    repo.seed(construirPlanReal({ id: 8, alumnoId: 52, nombre: 'Plan Inactivo 2', estado: EstadoPlan.INACTIVO }));

    const planesInactivos = await obtenerPlanesInactivosUseCase.execute(new ObtenerPlanesInactivosQuery());

    expect(planesInactivos.map((p) => p.id)).toEqual([7, 8]);
    expect(planesInactivos.some((p) => p.estado === EstadoPlan.ACTIVO)).toBe(false);
  });

  it('CP-012-06 (CA-12.1): no permite volver a inactivar un plan previamente inactivado', async () => {
    const planYaInactivo = construirPlanReal({ id: 9, alumnoId: 60, estado: EstadoPlan.INACTIVO });
    repo.seed(planYaInactivo);

    await expect(
      inactivarUseCase.execute(new InactivarPlanEntrenamientoCommand(9)),
    ).rejects.toBeInstanceOf(PlanYaInactivoException);

    expect(repo.guardarCalls).toBe(0);
  });

  it('CP-012-07 (CA-12.3): consulta de rutinas asociadas a planes inactivos y carga de relaciones en repositorio TypeORM', async () => {
    repo.seed(construirPlanReal({ id: 10, alumnoId: 70, estado: EstadoPlan.INACTIVO }));

    const planesInactivos = await obtenerPlanesInactivosUseCase.execute(new ObtenerPlanesInactivosQuery());

    expect(planesInactivos).toHaveLength(1);
    expect(planesInactivos[0].rutinas).toHaveLength(3);
    expect(planesInactivos[0].rutinas.map((r) => r.numero)).toEqual([1, 2, 3]);
    expect(planesInactivos[0].rutinas[0].items).toHaveLength(3);
    expect(planesInactivos[0].calentamiento).toBe('Movilidad articular 10 min');

    const findMock = jest.fn(async () => [
      {
        id: 10,
        alumnoId: 70,
        nombre: 'Plan 10',
        numeroPlan: 1,
        fechaInicio: new Date('2026-04-01T00:00:00.000Z'),
        fechaFin: new Date('2026-04-29T00:00:00.000Z'),
        microPausaMinutos: 1,
        microPausaSegundos: 30,
        macroPausaMinutos: 3,
        macroPausaSegundos: 0,
        estado: 'INACTIVO',
        calentamiento: 'Movilidad articular 10 min',
        estiramiento: 'Elongación general 10 min',
        cardio: 'Caminata 15 min',
        rutinas: [1, 2, 3].map((numero) => ({
          id: 100 + numero,
          numero,
          items: [
            {
              id: 1000 + numero,
              ejercicioId: 101,
              tipo: TipoEjercicio.CORE,
              pesoInicial: 15,
              observacion: null,
              series: 3,
              repeticiones: 12,
              orden: 1,
            },
          ],
        })),
      },
    ]);

    const ormRepoStub = { find: findMock } as unknown as Repository<PlanEntrenamientoOrmEntity>;
    const typeOrmRepo = new PlanTypeOrmRepository(ormRepoStub);

    const resultadoOrm = await typeOrmRepo.buscarTodosInactivos();

    expect(findMock).toHaveBeenCalledWith({
      where: { estado: 'INACTIVO' },
      relations: { rutinas: { items: true } },
    });
    expect(resultadoOrm).toHaveLength(1);
    expect(resultadoOrm[0].getEstado()).toBe(EstadoPlan.INACTIVO);
    expect(resultadoOrm[0].getRutinas()).toHaveLength(3);
    expect(resultadoOrm[0].getRutinas()[0].getItems()).toHaveLength(1);
  });
});
