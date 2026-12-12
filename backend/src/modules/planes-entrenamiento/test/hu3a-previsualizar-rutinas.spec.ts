import { ObtenerPlanActivoUseCase } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.use-case';
import { ObtenerPlanActivoQuery } from '../application/use-cases/obtener-plan-activo/obtener-plan-activo.query';
import { PlanEntrenamiento } from '../domain/entities/plan-entrenamiento.entity';
import { Rutina } from '../domain/entities/rutina.entity';
import { ItemRutina } from '../domain/entities/item-rutina.entity';
import { EstadoPlan } from '../domain/enums/estado-plan.enum';
import { NumeroPlan } from '../domain/value-objects/numero-plan.vo';
import { NumeroRutina } from '../domain/value-objects/numero-rutina.vo';
import { Pausa } from '../domain/value-objects/pausa.vo';
import { PeriodoPlan } from '../domain/value-objects/periodo-plan.vo';
import { TipoEjercicio } from 'src/shared/domain/enums/tipo-ejercicio.enum';
import { IniciarSesionUseCase } from 'src/modules/sesiones-entrenamiento/application/use-cases/iniciar-sesion/iniciar-sesion.use-case';
import { IniciarSesionCommand } from 'src/modules/sesiones-entrenamiento/application/use-cases/iniciar-sesion/iniciar-sesion.command';
import { ValidarPuedeIniciarSesionValidator } from 'src/modules/sesiones-entrenamiento/application/validators/validar-puede-iniciar-sesion.validator';
import { PlanNoActivoParaSesionException } from 'src/modules/sesiones-entrenamiento/domain/exceptions/plan-no-activo-para-sesion.exception';

const { CORE, FUERZA } = TipoEjercicio;
const reloj = { ahora: () => new Date('2026-12-10T12:00:00Z') };

// ---------- Datos de prueba ----------
let proximoItemId = 1;
const item = (
  ejercicioId: number,
  tipo: TipoEjercicio,
  pesoInicial: number | null,
  observacion: string | null = null,
) =>
  ItemRutina.reconstituir({
    id: proximoItemId++,
    ejercicioId,
    tipo,
    pesoInicial,
    observacion,
    series: null,
    repeticiones: null,
    orden: 1,
  });

const rutina = (id: number, numero: number, items: ItemRutina[]) =>
  Rutina.reconstituir({ id, numero: NumeroRutina.crear(numero), items });

const crearPlan = (cambios: { estiramiento?: string } = {}) =>
  PlanEntrenamiento.reconstituir({
    id: 10,
    alumnoId: 1,
    nombre: 'Plan diciembre',
    numero: NumeroPlan.crear(2),
    periodo: PeriodoPlan.desdeInicio(new Date('2026-12-01T00:00:00Z')),
    microPausa: Pausa.crear({ minutos: 1, segundos: 30 }),
    macroPausa: Pausa.crear({ minutos: 3, segundos: 0 }),
    estado: EstadoPlan.ACTIVO,
    rutinas: [
      rutina(101, 1, [item(1, CORE, null, 'Mantener la zona media firme'), item(3, FUERZA, 40), item(4, FUERZA, 30)]),
      rutina(102, 2, [item(2, CORE, null), item(5, FUERZA, 60)]),
      rutina(103, 3, [item(1, CORE, null), item(6, FUERZA, 35), item(7, FUERZA, 25), item(3, FUERZA, 40)]),
    ],
    calentamiento: '10 minutos de bicicleta',
    estiramiento: 'Estirar isquiotibiales 30 segundos',
    cardio: '15 minutos de cinta',
    ...cambios,
  });

const nombresEjercicios = [
  { id: 1, nombre: 'Plancha' },
  { id: 2, nombre: 'Crunch' },
  { id: 3, nombre: 'Sentadilla' },
  { id: 4, nombre: 'Press banca' },
  { id: 5, nombre: 'Peso muerto' },
  { id: 6, nombre: 'Remo con barra' },
  { id: 7, nombre: 'Press militar' },
];

describe('HU 3A - Previsualizar rutinas', () => {
  // ---------- Consulta del plan activo (CP-3A-01 a 14 y 17) ----------
  describe('Consulta de rutinas del plan activo', () => {
    const repository = { buscarActivoPorAlumno: jest.fn(), buscarHistorialPorAlumno: jest.fn() };
    const ejercicioConsulta = { obtenerPorIds: jest.fn() };
    const sesionConsulta = { obtenerPesoAnterior: jest.fn() };
    const useCase = new ObtenerPlanActivoUseCase(
      repository as any,
      ejercicioConsulta as any,
      sesionConsulta as any,
      reloj as any,
    );

    const consultar = async () => (await useCase.execute(new ObtenerPlanActivoQuery(1)))!;

    beforeEach(() => {
      jest.resetAllMocks();
      repository.buscarActivoPorAlumno.mockResolvedValue(crearPlan());
      ejercicioConsulta.obtenerPorIds.mockResolvedValue(nombresEjercicios);
      sesionConsulta.obtenerPesoAnterior.mockResolvedValue(null);
    });

    it('CP-3A-01: visualización de las tres rutinas del plan activo', async () => {
      const plan = await consultar();

      expect(plan.rutinas).toHaveLength(3);
      expect(plan.rutinas.map((r) => r.numero)).toEqual([1, 2, 3]);
    });

    it('CP-3A-02: cantidad de ejercicios por rutina', async () => {
      const plan = await consultar();

      expect(plan.rutinas.map((r) => r.items.length)).toEqual([3, 2, 4]);
    });

    it('CP-3A-03: visualización exclusiva del plan activo', async () => {
      const plan = await consultar();

      expect(repository.buscarActivoPorAlumno).toHaveBeenCalledWith(1);
      expect(repository.buscarHistorialPorAlumno).not.toHaveBeenCalled();
      expect(plan.estado).toBe(EstadoPlan.ACTIVO);
      expect(plan.rutinas.map((r) => r.id)).toEqual([101, 102, 103]);
    });

    it('CP-3A-04: detalle de los ejercicios de una rutina', async () => {
      const [core, fuerza] = (await consultar()).rutinas[0].items;

      expect(core).toEqual(expect.objectContaining({
        tipo: CORE, nombreEjercicio: 'Plancha', pesoInicial: null, observacion: 'Mantener la zona media firme',
      }));
      expect(fuerza).toEqual(expect.objectContaining({
        tipo: FUERZA, nombreEjercicio: 'Sentadilla', pesoInicial: 40,
      }));
    });

    it('CP-3A-05: peso inicial recomendado en ejercicios de fuerza', async () => {
      const items = (await consultar()).rutinas.flatMap((r) => r.items).filter((i) => i.tipo === FUERZA);

      items.forEach((i) => expect(i.pesoInicial).toBeGreaterThan(0));
    });

    it('CP-3A-06: ejercicios sin peso inicial recomendado', async () => {
      const items = (await consultar()).rutinas.flatMap((r) => r.items).filter((i) => i.tipo === CORE);

      items.forEach((i) => expect(i.pesoInicial).toBeNull());
    });

    it('CP-3A-07: observaciones registradas por el profesor', async () => {
      const [conObs, sinObs] = (await consultar()).rutinas[0].items;

      expect(conObs.observacion).toBe('Mantener la zona media firme');
      expect(sinObs.observacion).toBeNull();
    });

    it('CP-3A-08: progresión semanal de ejercicios de fuerza', async () => {
      const plan = await consultar();

      expect(plan.progresionSemanal).toEqual([
        { semana: 1, series: 3, repeticiones: 12, rir: 3 },
        { semana: 2, series: 3, repeticiones: 10, rir: 3 },
        { semana: 3, series: 4, repeticiones: 8, rir: 3 },
        { semana: 4, series: 3, repeticiones: 9, rir: 2 },
      ]);
    });

    it('CP-3A-09: progresión semanal de ejercicios de core', async () => {
      const plan = await consultar();

      expect(plan.rutinas[0].items.some((i) => i.tipo === CORE)).toBe(true);
      expect(plan.progresionSemanal.map((p) => p.semana)).toEqual([1, 2, 3, 4]);
    });

    it('CP-3A-10: calentamiento y cardio no tienen progresión semanal', async () => {
      const plan = await consultar();
      const tipos = plan.rutinas.flatMap((r) => r.items.map((i) => i.tipo));

      expect(typeof plan.calentamiento).toBe('string');
      expect(typeof plan.cardio).toBe('string');
      tipos.forEach((t) => expect([CORE, FUERZA]).toContain(t));
    });

    it('CP-3A-11: visualización de micropausas y macropausas', async () => {
      const plan = await consultar();

      expect(plan.microPausa).toEqual({ minutos: 1, segundos: 30 });
      expect(plan.macroPausa).toEqual({ minutos: 3, segundos: 0 });
    });

    it('CP-3A-12: consulta de ejercicios por tipo', async () => {
      const plan = await consultar();

      plan.rutinas.flatMap((r) => r.items).forEach((i) =>
        expect(Object.values(TipoEjercicio)).toContain(i.tipo),
      );
      expect(plan.calentamiento).toBe('10 minutos de bicicleta');
      expect(plan.estiramiento).toBe('Estirar isquiotibiales 30 segundos');
      expect(plan.cardio).toBe('15 minutos de cinta');
    });

    it('CP-3A-13: indicaciones de estiramiento definidas', async () => {
      const plan = await consultar();

      expect(plan.estiramiento).toBe('Estirar isquiotibiales 30 segundos');
    });

    it('CP-3A-14: indicaciones de estiramiento no definidas', async () => {
      repository.buscarActivoPorAlumno.mockResolvedValue(crearPlan({ estiramiento: '' }));

      const plan = await consultar();

      expect(plan.estiramiento).toBe('');
      expect(plan.rutinas).toHaveLength(3);
      expect(plan.rutinas[0].items).toHaveLength(3);
    });

    it('CP-3A-17: alumno sin plan de entrenamiento activo', async () => {
      repository.buscarActivoPorAlumno.mockResolvedValue(null);

      const plan = await useCase.execute(new ObtenerPlanActivoQuery(1));

      expect(plan).toBeNull();
      expect(ejercicioConsulta.obtenerPorIds).not.toHaveBeenCalled();
    });
  });

  // ---------- Inicio de sesión desde la rutina (CP-3A-15, 16 y 18) ----------
  describe('Inicio de sesión desde una rutina', () => {
    const sesionRepo = { guardar: jest.fn(), buscarEnCursoPorAlumno: jest.fn(), buscarPorId: jest.fn() };
    const planConsulta = { obtenerPlanActivo: jest.fn() };
    const validator = new ValidarPuedeIniciarSesionValidator(sesionRepo as any, planConsulta as any);
    const iniciarSesion = new IniciarSesionUseCase(sesionRepo as any, planConsulta as any, validator, reloj as any);

    const planParaSesion = {
      id: 10,
      alumnoId: 1,
      estado: 'ACTIVO',
      semanaActual: 2,
      rutinas: [1, 2, 3].map((n) => ({
        id: 100 + n,
        numero: n,
        items: [
          { ejercicioId: 1, nombreEjercicio: 'Plancha', tipo: CORE, pesoAnterior: null, observacion: null },
          { ejercicioId: 3, nombreEjercicio: 'Sentadilla', tipo: FUERZA, pesoAnterior: 40, observacion: null },
        ],
      })),
      progresion: [
        { semana: 1, series: 3, repeticiones: 12, rir: 3 },
        { semana: 2, series: 3, repeticiones: 10, rir: 3 },
      ],
    };

    beforeEach(() => {
      jest.resetAllMocks();
      sesionRepo.buscarEnCursoPorAlumno.mockResolvedValue(null);
      sesionRepo.guardar.mockImplementation(async (s) => s);
      planConsulta.obtenerPlanActivo.mockResolvedValue(planParaSesion);
    });

    it('CP-3A-15: selección de una rutina para iniciar sesión', async () => {
      const sesion = await iniciarSesion.execute(new IniciarSesionCommand(1, 102));

      expect(sesion.getRutinaId()).toBe(102);
      expect(sesion.getRutinaNumero()).toBe(2);
      expect(sesion.getEjercicios()).toHaveLength(2);
      expect(sesionRepo.guardar).toHaveBeenCalled();
    });

    it('CP-3A-16: realización de rutinas sin orden predeterminado', async () => {
      const sesion = await iniciarSesion.execute(new IniciarSesionCommand(1, 103));

      expect(sesion.getRutinaNumero()).toBe(3);
      expect(sesionRepo.guardar).toHaveBeenCalled();
    });

    it('CP-3A-18: imposibilidad de iniciar una rutina sin plan activo', async () => {
      planConsulta.obtenerPlanActivo.mockResolvedValue(null);

      await expect(iniciarSesion.execute(new IniciarSesionCommand(1, 101))).rejects.toThrow(
        PlanNoActivoParaSesionException,
      );
      expect(sesionRepo.guardar).not.toHaveBeenCalled();
    });
  });
});