import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { EstadoPlan } from 'src/modules/planes-entrenamiento/domain/enums/estado-plan.enum';
import {
  levantarApp,
  crearAlumnoDePrueba,
  armarPlanValido,
  limpiarAlumno,
} from './contexto';

describe('CP-INT-06: Consulta del plan activo con sus rutinas', () => {
  let app: INestApplication;
  let alumnoId: number;
  let planAnteriorId: number;
  let planActivoId: number;
  let rutinasEnviadas: {
    items: {
      ejercicioId: number;
      tipo: string;
      pesoInicialRecomendado: number | null;
      observacion: string;
    }[];
  }[];

  const crearPlan = async (body: object): Promise<number> => {
    const response = await request(app.getHttpServer())
      .post('/planes-entrenamiento')
      .send(body)
      .expect(201);
    return response.body.id;
  };

  beforeAll(async () => {
    app = await levantarApp();
    alumnoId = await crearAlumnoDePrueba(app);

    // Plan anterior: se crea y se inactiva, porque no puede haber dos activos
    const anterior = await armarPlanValido(app, alumnoId);
    planAnteriorId = await crearPlan({ ...anterior, nombre: 'Plan anterior' });
    await request(app.getHttpServer())
      .patch(`/planes-entrenamiento/${planAnteriorId}/inactivar`)
      .expect(200);

    // Plan activo: tres rutinas, con peso inicial y observaciones
    const base = await armarPlanValido(app, alumnoId);
    rutinasEnviadas = base.rutinas.map((rutina, r) => ({
      items: rutina.items.map((item, i) => ({
        ...item,
        observacion: `Observación rutina ${r + 1}, ejercicio ${i + 1}`,
      })),
    }));
    planActivoId = await crearPlan({
      ...base,
      nombre: 'Plan activo',
      rutinas: rutinasEnviadas,
    });
  });

  afterAll(async () => {
    await limpiarAlumno(app, alumnoId);
    await app.close();
  });

  it('responde 200 con el plan activo completo, sin incluir planes anteriores', async () => {
    const { body: plan } = await request(app.getHttpServer())
      .get(`/planes-entrenamiento/alumno/${alumnoId}/activo`)
      .expect(200);

    // Solo el plan activo
    expect(plan.id).toBe(planActivoId);
    expect(plan.id).not.toBe(planAnteriorId);
    expect(plan.nombre).toBe('Plan activo');
    expect(plan.estado).toBe(EstadoPlan.ACTIVO);

    // Tres rutinas con todos sus ejercicios
    expect(plan.rutinas).toHaveLength(3);
    plan.rutinas.forEach((rutina: any, r: number) => {
      const enviados = rutinasEnviadas[r].items;
      expect(rutina.items).toHaveLength(enviados.length);

      enviados.forEach((enviado) => {
        const item = rutina.items.find((i: any) => i.ejercicioId === enviado.ejercicioId);
        expect(item).toMatchObject({
          tipo: enviado.tipo,
          pesoInicial: enviado.pesoInicialRecomendado,
          observacion: enviado.observacion,
        });
        expect(item.nombreEjercicio).toEqual(expect.any(String));
        expect(item.nombreEjercicio).not.toBe('Ejercicio Desconocido');
      });
    });

    // Progresión semanal (una sola tabla para todo el plan)
    expect(plan.progresionSemanal).toEqual([
      { semana: 1, series: 3, repeticiones: 12, rir: 3 },
      { semana: 2, series: 3, repeticiones: 10, rir: 3 },
      { semana: 3, series: 4, repeticiones: 8, rir: 3 },
      { semana: 4, series: 3, repeticiones: 9, rir: 2 },
    ]);

    // Micropausa y macropausa
    expect(plan.microPausa).toEqual({ minutos: 1, segundos: 30 });
    expect(plan.macroPausa).toEqual({ minutos: 3, segundos: 0 });
  });
});