import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { SesionEntrenamiento } from '../domain/entities/sesion-entrenamiento.entity';
import { EjercicioSesion } from '../domain/entities/ejercicio-sesion.entity';
import { EstadoSesion } from '../domain/enums/estado-sesion.enum';
import { Peso } from '../domain/value-objects/peso.vo';
import { Repeticiones } from '../domain/value-objects/repeticiones.vo';
import { SerieEjercicio } from '../domain/value-objects/serie-ejercicio.vo';
import { SesionIncompletaException } from '../domain/exceptions/sesion-incompleta.exception';
import { SesionYaFinalizadaException } from '../domain/exceptions/sesion-ya-finalizada.exception';
import { SesionEntrenamientoRepository } from '../domain/repositories/sesion-entrenamiento.repository';
import { SesionFinder } from '../application/finders/sesion.finder';
import { PlanConsultaPort, PlanParaSesion } from '../application/ports/plan-consulta.port';
import { RecordPesoResponse } from '../application/responses/record-peso.response';
import { HistorialPesoResponse } from '../application/responses/sesion-historial-peso.response';
import { HistorialSesionesPlanResponse } from '../application/responses/historial-sesiones-plan.response';
import { PesoPrevioResponse } from '../application/responses/peso-previo.response';
import { ValidarPuedeIniciarSesionValidator } from '../application/validators/validar-puede-iniciar-sesion.validator';
import { IniciarSesionUseCase } from '../application/use-cases/iniciar-sesion/iniciar-sesion.use-case';
import { IniciarSesionCommand } from '../application/use-cases/iniciar-sesion/iniciar-sesion.command';
import { RegistrarAvanceSesionUseCase } from '../application/use-cases/registrar-avance-sesion/registrar-avance-sesion.use-case';
import {
  RegistrarAvanceSesionCommand,
  RegistrarBloquesCommand,
  RegistrarEjercicioCommand,
  RegistrarSerieCommand,
} from '../application/use-cases/registrar-avance-sesion/registrar-avance-sesion.command';
import { FinalizarSesionUseCase } from '../application/use-cases/finalizar-sesion/finalizar-sesion.use-case';
import { FinalizarSesionCommand } from '../application/use-cases/finalizar-sesion/finalizar-sesion.command';
import { ConsultarPesoPrevioEjercicioUseCase } from '../application/use-cases/consultar-peso-previo-ejercicio/consultar-peso-previo-ejercicio.use-case';
import { ConsultarPesoPrevioEjercicioQuery } from '../application/use-cases/consultar-peso-previo-ejercicio/consultar-peso-previo-ejercicio.query';
import { ConsultarSesionEnCursoUseCase } from '../application/use-cases/consultar-sesion-en-curso/consultar-sesion-en-curso.use-case';
import { ConsultarSesionEnCursoQuery } from '../application/use-cases/consultar-sesion-en-curso/consultar-sesion-en-curso.query';
import { SerieRegistradaDto } from '../infrastructure/adapters/in/http/dtos/registrar-avance-sesion.dto';
import { SesionPersistenceMapper } from '../infrastructure/adapters/out/persistence/mappers/sesion.persistence-mapper';
import { TipoEjercicio } from '../../../shared/domain/enums/tipo-ejercicio.enum';
import { ValidacionDeNegocioException } from '../../../shared/domain/exceptions/validacion-de-negocio.exception';
import { RelojPort } from '../../../shared/application/ports/reloj.port';

class InMemorySesionEntrenamientoRepository implements SesionEntrenamientoRepository {
  private readonly sesiones = new Map<number, SesionEntrenamiento>();
  private secuenciaSesion = 1;
  private secuenciaEjercicio = 100;
  private secuenciaSerie = 1000;
  public guardarCalls = 0;

  seed(sesion: SesionEntrenamiento): SesionEntrenamiento {
    const id = sesion.getId() ?? this.secuenciaSesion++;
    const orm = SesionPersistenceMapper.toOrm(sesion);
    orm.id = id;
    orm.ejercicios = orm.ejercicios.map((ej) => {
      if (!ej.id) ej.id = this.secuenciaEjercicio++;
      ej.series = ej.series.map((s) => {
        if (!s.id) s.id = this.secuenciaSerie++;
        return s;
      });
      return ej;
    });

    const persistida = SesionPersistenceMapper.toDomain(orm);
    this.sesiones.set(id, persistida);
    if (id >= this.secuenciaSesion) this.secuenciaSesion = id + 1;
    return persistida;
  }

  async guardar(sesion: SesionEntrenamiento): Promise<SesionEntrenamiento> {
    this.guardarCalls += 1;
    return this.seed(sesion);
  }

  async buscarPorId(id: number): Promise<SesionEntrenamiento | null> {
    return this.sesiones.get(id) ?? null;
  }

  async buscarEnCursoPorAlumno(alumnoId: number): Promise<SesionEntrenamiento | null> {
    for (const s of this.sesiones.values()) {
      if (s.getAlumnoId() === alumnoId && s.getEstado() === EstadoSesion.EN_CURSO) {
        return s;
      }
    }
    return null;
  }

  listarTodas(): SesionEntrenamiento[] {
    return Array.from(this.sesiones.values());
  }
}

class InMemorySesionFinder implements SesionFinder {
  constructor(private readonly repo: InMemorySesionEntrenamientoRepository) {}

  async buscarPorId(id: number): Promise<SesionEntrenamiento | null> {
    return this.repo.buscarPorId(id);
  }

  async buscarEnCursoPorAlumno(alumnoId: number): Promise<unknown | null> {
    const sesion = await this.repo.buscarEnCursoPorAlumno(alumnoId);
    if (!sesion) return null;
    return {
      id: sesion.getId(),
      alumnoId: sesion.getAlumnoId(),
      estado: sesion.getEstado(),
      bloqueCalentamientoCompletado: sesion.isBloqueCalentamientoCompletado(),
      bloqueEstiramientoCompletado: sesion.isBloqueEstiramientoCompletado(),
      ejercicios: sesion.getEjercicios().map((e) => ({
        ejercicioId: e.getEjercicioId(),
        nombre: e.getNombre(),
        tipo: e.getTipo(),
        completado: e.estaCompletado(),
        series: e.getSeries().map((s) => ({
          numeroSerie: s.getNumeroSerie(),
          peso: s.getPesoValor(),
          repeticiones: s.getRepeticionesValor(),
        })),
      })),
    };
  }

  async buscarHistorialPorPlan(planId: number): Promise<SesionEntrenamiento[]> {
    return this.repo
      .listarTodas()
      .filter((s) => s.getPlanId() === planId && s.getEstado() === EstadoSesion.FINALIZADA);
  }

  async buscarUltimoPeso(alumnoId: number, ejercicioId: number): Promise<number | null> {
    const finalizadas = this.repo
      .listarTodas()
      .filter((s) => s.getAlumnoId() === alumnoId && s.getEstado() === EstadoSesion.FINALIZADA)
      .sort((a, b) => (b.getFechaFin()?.getTime() ?? 0) - (a.getFechaFin()?.getTime() ?? 0));

    for (const sesion of finalizadas) {
      const ej = sesion.getEjercicios().find((e) => e.getEjercicioId() === ejercicioId);
      if (ej && ej.getSeries().length > 0) {
        const series = ej.getSeries();
        return series[series.length - 1].getPesoValor();
      }
    }
    return null;
  }

  async buscarRecordsPeso(): Promise<RecordPesoResponse[]> {
    return [];
  }

  async obtenerHistorialPesos(): Promise<HistorialPesoResponse[]> {
    return [];
  }

  async contarSesionesPorRutina(): Promise<Record<number, number>> {
    return {};
  }

  async buscarHistorialDeAlumnoPorPlan(
    _alumnoId: number,
    planId: number,
  ): Promise<HistorialSesionesPlanResponse> {
    return new HistorialSesionesPlanResponse(String(planId), 0, 0, []);
  }

  async buscarUltimoRegistroEjercicio(
    alumnoId: number,
    ejercicioId: number,
  ): Promise<PesoPrevioResponse> {
    const peso = await this.buscarUltimoPeso(alumnoId, ejercicioId);
    return { ejercicioId: String(ejercicioId), peso, repeticiones: null };
  }
}

function construirPlanParaSesionFake(pesoAnteriorPress: number | null = 65): PlanParaSesion {
  return {
    id: 1,
    alumnoId: 10,
    estado: 'ACTIVO',
    semanaActual: 1,
    progresion: [
      { semana: 1, series: 3, repeticiones: 12, rir: 3 },
      { semana: 2, series: 3, repeticiones: 10, rir: 3 },
      { semana: 3, series: 4, repeticiones: 8, rir: 3 },
      { semana: 4, series: 3, repeticiones: 9, rir: 2 },
    ],
    cardio: "10' caminata",
    estiramiento: "Elongación de los grupos musculares durante 10'' cada uno desde abajo hacia arriba.",
    rutinas: [
      {
        id: 11,
        numero: 1,
        items: [
          {
            ejercicioId: 101,
            nombreEjercicio: 'Plancha abdominal',
            tipo: TipoEjercicio.CORE,
            pesoAnterior: null,
            observacion: 'Controlar respiración',
          },
          {
            ejercicioId: 201,
            nombreEjercicio: 'Press banca',
            tipo: TipoEjercicio.FUERZA,
            pesoAnterior: pesoAnteriorPress,
            observacion: null,
          },
        ],
      },
    ],
  };
}

describe('HU 1A - Iniciar una Sesión de Entrenamiento', () => {
  let repo: InMemorySesionEntrenamientoRepository;
  let finder: InMemorySesionFinder;
  let planConsultaFake: PlanConsultaPort;
  let relojFijo: RelojPort;
  let iniciarSesionUseCase: IniciarSesionUseCase;
  let registrarAvanceUseCase: RegistrarAvanceSesionUseCase;
  let finalizarSesionUseCase: FinalizarSesionUseCase;
  let consultarPesoPrevioUseCase: ConsultarPesoPrevioEjercicioUseCase;
  let consultarSesionEnCursoUseCase: ConsultarSesionEnCursoUseCase;

  beforeEach(() => {
    repo = new InMemorySesionEntrenamientoRepository();
    finder = new InMemorySesionFinder(repo);
    relojFijo = { ahora: () => new Date('2026-04-15T18:00:00.000Z') };

    const planFake = construirPlanParaSesionFake(65);
    planConsultaFake = {
      obtenerPlanActivo: jest.fn(async (alumnoId: number) =>
        alumnoId === 10 ? planFake : null,
      ),
    };

    const validator = new ValidarPuedeIniciarSesionValidator(repo, planConsultaFake);
    iniciarSesionUseCase = new IniciarSesionUseCase(repo, planConsultaFake, validator, relojFijo);
    registrarAvanceUseCase = new RegistrarAvanceSesionUseCase(repo);
    finalizarSesionUseCase = new FinalizarSesionUseCase(repo, relojFijo);
    consultarPesoPrevioUseCase = new ConsultarPesoPrevioEjercicioUseCase(finder);
    consultarSesionEnCursoUseCase = new ConsultarSesionEnCursoUseCase(finder);
  });

  it('CP-1A-01 (CA-1A.1, PU-1A.1): registro exitoso de peso y repeticiones en ejercicios de fuerza o core', async () => {
    const sesionIniciada = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    const sesionId = sesionIniciada.getId()!;

    await registrarAvanceUseCase.execute(
      new RegistrarAvanceSesionCommand(sesionId, [
        new RegistrarEjercicioCommand(101, [
          new RegistrarSerieCommand(1, 0, 12),
          new RegistrarSerieCommand(2, 5, 12),
          new RegistrarSerieCommand(3, 5, 12),
        ]),
        new RegistrarEjercicioCommand(201, [
          new RegistrarSerieCommand(1, 70, 12),
          new RegistrarSerieCommand(2, 72.5, 10),
          new RegistrarSerieCommand(3, 72.5, 9),
        ]),
      ]),
    );

    const persistida = await repo.buscarPorId(sesionId);
    const core = persistida?.getEjercicios().find((e) => e.getEjercicioId() === 101);
    const fuerza = persistida?.getEjercicios().find((e) => e.getEjercicioId() === 201);

    expect(core?.getSeries()).toHaveLength(3);
    expect(core?.getSeries()[1].getPesoValor()).toBe(5);
    expect(core?.getSeries()[1].getRepeticionesValor()).toBe(12);
    expect(fuerza?.getSeries()).toHaveLength(3);
    expect(fuerza?.getSeries()[1].getPesoValor()).toBe(72.5);
    expect(fuerza?.getSeries()[1].getRepeticionesValor()).toBe(10);
  });

  it('CP-1A-02 (CA-1A.1, PU-1A.2): permite registrar repeticiones diferentes a la progresión semanal sin bloquear ni emitir error', async () => {
    const sesion = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    const sesionId = sesion.getId()!;

    const pressBancaInicial = sesion.getEjercicios().find((e) => e.getEjercicioId() === 201);
    expect(pressBancaInicial?.getRepeticionesPlanificadas()).toBe(12);

    await expect(
      registrarAvanceUseCase.execute(
        new RegistrarAvanceSesionCommand(sesionId, [
          new RegistrarEjercicioCommand(201, [
            new RegistrarSerieCommand(1, 60, 8),
            new RegistrarSerieCommand(2, 60, 15),
            new RegistrarSerieCommand(3, 60, 10),
          ]),
        ]),
      ),
    ).resolves.toBeUndefined();

    const actual = await repo.buscarPorId(sesionId);
    const pressActual = actual?.getEjercicios().find((e) => e.getEjercicioId() === 201);
    expect(pressActual?.getSeries().map((s) => s.getRepeticionesValor())).toEqual([8, 15, 10]);
  });

  it('CP-1A-03 (CA-1A.2, PU-1A.3): muestra el peso registrado en la última sesión finalizada para el mismo ejercicio', async () => {
    repo.seed(
      SesionEntrenamiento.reconstituir({
        id: 50,
        alumnoId: 10,
        planId: 1,
        rutinaId: 11,
        rutinaNumero: 1,
        semana: 1,
        estado: EstadoSesion.FINALIZADA,
        fechaInicio: new Date('2026-04-08T18:00:00.000Z'),
        fechaFin: new Date('2026-04-08T19:00:00.000Z'),
        bloqueCalentamientoCompletado: true,
        bloqueCardioCompletado: null,
        bloqueEstiramientoCompletado: true,
        ejercicios: [
          EjercicioSesion.reconstituir({
            id: 501,
            ejercicioId: 201,
            nombre: 'Press banca',
            tipo: TipoEjercicio.FUERZA,
            orden: 1,
            seriesPlanificadas: 3,
            repeticionesPlanificadas: 12,
            pesoAnterior: 60,
            completado: true,
            series: [SerieEjercicio.crear({ numeroSerie: 1, peso: 65, repeticiones: 12 })],
          }),
        ],
      }),
    );

    const sesion = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    const pesoEnSesion = sesion
      .getEjercicios()
      .find((e) => e.getEjercicioId() === 201)
      ?.getPesoAnterior();
    const pesoPrevioConsultado = await consultarPesoPrevioUseCase.execute(
      new ConsultarPesoPrevioEjercicioQuery(10, 201),
    );

    expect(pesoEnSesion).toBe(65);
    expect(pesoPrevioConsultado).toBe(65);
  });

  it('CP-1A-04 (CA-1A.2): para un ejercicio sin historial previo no muestra peso de sesión anterior (null)', async () => {
    const sesion = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    const pesoEnSesion = sesion
      .getEjercicios()
      .find((e) => e.getEjercicioId() === 101)
      ?.getPesoAnterior();
    const pesoPrevioConsultado = await consultarPesoPrevioUseCase.execute(
      new ConsultarPesoPrevioEjercicioQuery(10, 101),
    );

    expect(pesoEnSesion).toBeNull();
    expect(pesoPrevioConsultado).toBeNull();
  });

  it('CP-1A-05 (CA-1A.3, CA-1A.4, PU-1A.4): guarda los avances de una sesión en curso y los conserva al volver a consultarla', async () => {
    const sesion = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    const sesionId = sesion.getId()!;

    await registrarAvanceUseCase.execute(
      new RegistrarAvanceSesionCommand(sesionId, [
        new RegistrarEjercicioCommand(201, [new RegistrarSerieCommand(1, 67.5, 11)]),
      ]),
    );

    const sesionRecuperada = (await consultarSesionEnCursoUseCase.execute(
      new ConsultarSesionEnCursoQuery(10),
    )) as {
      id: number;
      estado: string;
      ejercicios: Array<{
        ejercicioId: number;
        series: Array<{ numeroSerie: number; peso: number; repeticiones: number }>;
      }>;
    };

    expect(sesionRecuperada).not.toBeNull();
    expect(sesionRecuperada.estado).toBe(EstadoSesion.EN_CURSO);
    const pressRecuperado = sesionRecuperada.ejercicios.find((e) => e.ejercicioId === 201);
    expect(pressRecuperado?.series).toEqual([{ numeroSerie: 1, peso: 67.5, repeticiones: 11 }]);
  });

  it('CP-1A-06 (CA-1A.6, PU-1A.6): rechaza letras, símbolos o negativos y valida valores numéricos mayores o iguales a cero', async () => {
    expect(() => Peso.crear('abc')).toThrow(ValidacionDeNegocioException);
    expect(() => Peso.crear('10@')).toThrow(ValidacionDeNegocioException);
    expect(() => Peso.crear(-5)).toThrow(ValidacionDeNegocioException);

    expect(() => Repeticiones.crear('abc')).toThrow(ValidacionDeNegocioException);
    expect(() => Repeticiones.crear('12!')).toThrow(ValidacionDeNegocioException);
    expect(() => Repeticiones.crear(-1)).toThrow(ValidacionDeNegocioException);

    const sesion = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    await expect(
      registrarAvanceUseCase.execute(
        new RegistrarAvanceSesionCommand(sesion.getId()!, [
          new RegistrarEjercicioCommand(201, [new RegistrarSerieCommand(1, -10, 10)]),
        ]),
      ),
    ).rejects.toBeInstanceOf(ValidacionDeNegocioException);

    // CA-1A.6: peso >= 0 (acepta 0 y decimales), repeticiones >= 1 en DTO (mientras el VO permite >= 0)
    expect(Peso.crear(0).getValor()).toBe(0);
    expect(Repeticiones.crear(0).getValor()).toBe(0);

    const dtoValidoConPesoCeroYMinReps = plainToInstance(SerieRegistradaDto, {
      numeroSerie: 1,
      peso: 0,
      repeticiones: 1,
    });
    expect(await validate(dtoValidoConPesoCeroYMinReps)).toHaveLength(0);

    const dtoConDecimal = plainToInstance(SerieRegistradaDto, {
      numeroSerie: 1,
      peso: 62.5,
      repeticiones: 10,
    });
    expect(await validate(dtoConDecimal)).toHaveLength(0);

    const dtoRepsCero = plainToInstance(SerieRegistradaDto, {
      numeroSerie: 1,
      peso: 50,
      repeticiones: 0,
    });
    const erroresRepsCero = await validate(dtoRepsCero);
    expect(erroresRepsCero.some((e) => e.property === 'repeticiones')).toBe(true);

    const dtoInvalidoPeso = plainToInstance(SerieRegistradaDto, {
      numeroSerie: 1,
      peso: -5,
      repeticiones: 10,
    });
    expect((await validate(dtoInvalidoPeso)).some((e) => e.property === 'peso')).toBe(true);

    const dtoNoNumerico = plainToInstance(SerieRegistradaDto, {
      numeroSerie: 1,
      peso: 'abc',
      repeticiones: 'xyz',
    });
    const erroresNoNumericos = await validate(dtoNoNumerico);
    expect(erroresNoNumericos.some((e) => e.property === 'peso')).toBe(true);
    expect(erroresNoNumericos.some((e) => e.property === 'repeticiones')).toBe(true);
  });

  it('CP-1A-07 (CA-1A.5, PU-1A.5): permite completar calentamiento y estiramiento sin exigir peso ni repeticiones', async () => {
    const sesion = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    const sesionId = sesion.getId()!;

    await registrarAvanceUseCase.execute(
      new RegistrarAvanceSesionCommand(
        sesionId,
        [
          new RegistrarEjercicioCommand(101, [
            new RegistrarSerieCommand(1, 0, 12),
            new RegistrarSerieCommand(2, 0, 12),
            new RegistrarSerieCommand(3, 0, 12),
          ]),
          new RegistrarEjercicioCommand(201, [
            new RegistrarSerieCommand(1, 60, 12),
            new RegistrarSerieCommand(2, 60, 12),
            new RegistrarSerieCommand(3, 60, 12),
          ]),
        ],
        new RegistrarBloquesCommand(true, undefined, true),
      ),
    );

    await expect(
      finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId)),
    ).resolves.toBeUndefined();

    const finalizada = await repo.buscarPorId(sesionId);
    expect(finalizada?.getEstado()).toBe(EstadoSesion.FINALIZADA);
    expect(finalizada?.isBloqueCalentamientoCompletado()).toBe(true);
    expect(finalizada?.isBloqueEstiramientoCompletado()).toBe(true);
  });

  it('CP-1A-08 (CA-1A.4): impide finalizar la sesión si hay ejercicios o bloques obligatorios pendientes', async () => {
    const sesion = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    const sesionId = sesion.getId()!;

    // Caso A: sin calentamiento ni ejercicios completos
    await expect(
      finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId)),
    ).rejects.toBeInstanceOf(SesionIncompletaException);

    // Caso B: calentamiento completo pero faltan series de fuerza/core
    await registrarAvanceUseCase.execute(
      new RegistrarAvanceSesionCommand(
        sesionId,
        [new RegistrarEjercicioCommand(101, [new RegistrarSerieCommand(1, 0, 12)])],
        new RegistrarBloquesCommand(true, undefined, false),
      ),
    );

    await expect(
      finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId)),
    ).rejects.toBeInstanceOf(SesionIncompletaException);

    const aunEnCurso = await repo.buscarPorId(sesionId);
    expect(aunEnCurso?.getEstado()).toBe(EstadoSesion.EN_CURSO);
  });

  it('CP-1A-09 (CA-1A.4): bloquea cualquier modificación de pesos, repeticiones o bloques luego de finalizar la sesión', async () => {
    const sesion = await iniciarSesionUseCase.execute(new IniciarSesionCommand(10, 11));
    const sesionId = sesion.getId()!;

    await registrarAvanceUseCase.execute(
      new RegistrarAvanceSesionCommand(
        sesionId,
        [
          new RegistrarEjercicioCommand(101, [
            new RegistrarSerieCommand(1, 0, 12),
            new RegistrarSerieCommand(2, 0, 12),
            new RegistrarSerieCommand(3, 0, 12),
          ]),
          new RegistrarEjercicioCommand(201, [
            new RegistrarSerieCommand(1, 70, 12),
            new RegistrarSerieCommand(2, 70, 12),
            new RegistrarSerieCommand(3, 70, 12),
          ]),
        ],
        new RegistrarBloquesCommand(true, undefined, true),
      ),
    );

    await finalizarSesionUseCase.execute(new FinalizarSesionCommand(sesionId));
    const llamadasAntesDeEdicion = repo.guardarCalls;

    await expect(
      registrarAvanceUseCase.execute(
        new RegistrarAvanceSesionCommand(sesionId, [
          new RegistrarEjercicioCommand(201, [new RegistrarSerieCommand(1, 95, 5)]),
        ]),
      ),
    ).rejects.toBeInstanceOf(SesionYaFinalizadaException);

    await expect(
      registrarAvanceUseCase.execute(
        new RegistrarAvanceSesionCommand(
          sesionId,
          [],
          new RegistrarBloquesCommand(false, undefined, false),
        ),
      ),
    ).rejects.toBeInstanceOf(SesionYaFinalizadaException);

    const sesionIntacta = await repo.buscarPorId(sesionId);
    expect(repo.guardarCalls).toBe(llamadasAntesDeEdicion);
    expect(sesionIntacta?.getEstado()).toBe(EstadoSesion.FINALIZADA);
    expect(
      sesionIntacta?.getEjercicios().find((e) => e.getEjercicioId() === 201)?.getSeries()[0].getPesoValor(),
    ).toBe(70);
  });
});
