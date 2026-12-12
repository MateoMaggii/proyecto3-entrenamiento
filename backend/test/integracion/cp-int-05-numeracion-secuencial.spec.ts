import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { armarPlanValido, crearAlumnoDePrueba, levantarApp, limpiarAlumno, planesDelAlumno } from './contexto';

describe('CP-INT-05 - Numeración secuencial en el repositorio', () => {
  let app: INestApplication;
  let alumnoId: number;

  beforeAll(async () => {
    app = await levantarApp();
    alumnoId = await crearAlumnoDePrueba(app);
  });

  afterAll(async () => {
    await limpiarAlumno(app, alumnoId);
    await app.close();
  });

  it('con dos planes anteriores inactivos (1 y 2), el nuevo plan se guarda con número 3', async () => {
    const http = request(app.getHttpServer());

    // Dado: dos planes anteriores inactivos
    for (const numeroEsperado of [1, 2]) {
      const creado = await http.post('/planes-entrenamiento').send(await armarPlanValido(app, alumnoId));
      expect(creado.status).toBe(201);
      expect(creado.body.numeroPlan).toBe(numeroEsperado);

      const inactivado = await http.patch(`/planes-entrenamiento/${creado.body.id}/inactivar`);
      expect(inactivado.status).toBe(200);
    }

    // Cuando: se crea un nuevo plan por la API
    const res = await http.post('/planes-entrenamiento').send(await armarPlanValido(app, alumnoId));

    // Entonces: se guarda con el número 3
    expect(res.status).toBe(201);
    expect(res.body.numeroPlan).toBe(3);

    const planes = await planesDelAlumno(app, alumnoId);
    expect(planes.map((p) => p.numero_plan)).toEqual([1, 2, 3]);
    expect(planes.map((p) => p.estado)).toEqual(['INACTIVO', 'INACTIVO', 'ACTIVO']);
  });
});