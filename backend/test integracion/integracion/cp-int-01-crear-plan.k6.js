import http from 'k6/http';
import { check, fail } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

export const options = {
  vus: 1,
  iterations: 1,
  thresholds: {
    checks: ['rate==1.0'],
  },
};

function parseJson(res, contexto) {
  try {
    return res.json();
  } catch (e) {
    fail(`${contexto}: respuesta no es JSON válido (status ${res.status}): ${res.body}`);
  }
}

function crearEjercicio(nombre, tipoEjercicio, grupoMuscular) {
  const res = http.post(
    `${BASE_URL}/ejercicios`,
    JSON.stringify({
      nombre,
      tipoEjercicio,
      gruposMusculares: [grupoMuscular],
      observacion: 'Creado por prueba de integración CP-INT-01',
    }),
    { headers: JSON_HEADERS },
  );

  if (res.status !== 201) {
    fail(`No se pudo crear ejercicio ${nombre} (${tipoEjercicio}): ${res.status} - ${res.body}`);
  }
  return parseJson(res, `POST /ejercicios (${nombre})`);
}

export function setup() {
  const sufijo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const dni = String(30000000 + (Date.now() % 60000000));

  // 1. Crear un alumno nuevo sin plan activo
  const alumnoPayload = {
    nombre: 'Alumno',
    apellido: 'Integracion',
    dni,
    telefono: '3515551234',
    correo: `cp.int.01.${sufijo}@test.utn.edu.ar`,
    contrasenia: 'TestIntegracion123!',
    objetivos: ['GANANCIA_MUSCULAR'],
  };

  const resAlumno = http.post(`${BASE_URL}/alumnos`, JSON.stringify(alumnoPayload), {
    headers: JSON_HEADERS,
  });

  if (resAlumno.status !== 201) {
    fail(`Error creando alumno de prueba: ${resAlumno.status} - ${resAlumno.body}`);
  }
  const alumno = parseJson(resAlumno, 'POST /alumnos');

  // 2. Obtener al menos 2 ejercicios CORE y 5 ejercicios FUERZA activos
  const resEjercicios = http.get(`${BASE_URL}/ejercicios`);
  if (resEjercicios.status !== 200) {
    fail(`Error listando ejercicios: ${resEjercicios.status} - ${resEjercicios.body}`);
  }
  const ejercicios = parseJson(resEjercicios, 'GET /ejercicios');

  const coreIds = ejercicios
    .filter((e) => e.tipoEjercicio === 'CORE')
    .slice(0, 2)
    .map((e) => e.id);
  const fuerzaIds = ejercicios
    .filter((e) => e.tipoEjercicio === 'FUERZA')
    .slice(0, 5)
    .map((e) => e.id);

  while (coreIds.length < 2) {
    const nuevo = crearEjercicio(
      `Core Int ${sufijo} ${coreIds.length + 1}`,
      'CORE',
      'ABDOMEN',
    );
    coreIds.push(nuevo.id);
  }

  while (fuerzaIds.length < 5) {
    const nuevo = crearEjercicio(
      `Fuerza Int ${sufijo} ${fuerzaIds.length + 1}`,
      'FUERZA',
      'PECHO',
    );
    fuerzaIds.push(nuevo.id);
  }

  return {
    alumnoId: alumno.id,
    coreIds,
    fuerzaIds,
    sufijo,
  };
}

function construirItemsRutina(coreIds, fuerzaIds) {
  return [
    ...coreIds.map((ejercicioId) => ({
      ejercicioId,
      tipo: 'CORE',
      pesoInicialRecomendado: 10,
      observacion: 'Core válido',
    })),
    ...fuerzaIds.map((ejercicioId) => ({
      ejercicioId,
      tipo: 'FUERZA',
      pesoInicialRecomendado: 40,
      observacion: 'Fuerza válida',
    })),
  ];
}

export default function (data) {
  const payload = {
    alumnoId: data.alumnoId,
    nombre: `Plan Integracion CP-INT-01 ${data.sufijo}`,
    fechaInicio: '2026-04-01',
    microPausa: { minutos: 1, segundos: 30 },
    macroPausa: { minutos: 3, segundos: 0 },
    rutinas: [
      { items: construirItemsRutina(data.coreIds, data.fuerzaIds) },
      { items: construirItemsRutina(data.coreIds, data.fuerzaIds) },
      { items: construirItemsRutina(data.coreIds, data.fuerzaIds) },
    ],
    incluyeCardio: true,
    incluyeEstiramiento: true,
  };

  // 1. Enviar POST /planes-entrenamiento
  const resCrear = http.post(`${BASE_URL}/planes-entrenamiento`, JSON.stringify(payload), {
    headers: JSON_HEADERS,
  });

  const bodyCrear = resCrear.status === 201 ? parseJson(resCrear, 'POST /planes-entrenamiento') : null;

  check(resCrear, {
    'CP-INT-01: POST /planes-entrenamiento responde 201': (r) => r.status === 201,
    'CP-INT-01: respuesta trae id numérico válido': () =>
      Boolean(bodyCrear && typeof bodyCrear.id === 'number' && bodyCrear.id > 0),
    'CP-INT-01: respuesta tiene estado ACTIVO': () => bodyCrear?.estado === 'ACTIVO',
    'CP-INT-01: respuesta tiene numeroPlan igual a 1': () => bodyCrear?.numeroPlan === 1,
    'CP-INT-01: respuesta devuelve exactamente 3 rutinas': () =>
      Array.isArray(bodyCrear?.rutinas) && bodyCrear.rutinas.length === 3,
  });

  // 2. Verificar persistencia real en BD mediante GET /planes-entrenamiento/alumno/:alumnoId/activo
  const resActivo = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${data.alumnoId}/activo`);
  const bodyActivo = resActivo.status === 200 ? parseJson(resActivo, 'GET plan activo') : null;

  check(resActivo, {
    'CP-INT-01: GET /planes-entrenamiento/alumno/:id/activo responde 200': (r) => r.status === 200,
    'CP-INT-01: BD persiste el plan con el mismo id': () =>
      Boolean(bodyActivo && bodyCrear && bodyActivo.id === bodyCrear.id),
    'CP-INT-01: BD persiste estado ACTIVO': () => bodyActivo?.estado === 'ACTIVO',
    'CP-INT-01: BD persiste numeroPlan igual a 1': () => bodyActivo?.numeroPlan === 1,
    'CP-INT-01: BD persiste exactamente 3 rutinas asociadas': () =>
      Array.isArray(bodyActivo?.rutinas) && bodyActivo.rutinas.length === 3,
    'CP-INT-01: cada rutina persistida conserva sus 7 ítems (2 CORE + 5 FUERZA)': () =>
      Array.isArray(bodyActivo?.rutinas) &&
      bodyActivo.rutinas.length === 3 &&
      bodyActivo.rutinas.every(
        (rut) =>
          Array.isArray(rut.items) &&
          rut.items.filter((i) => i.tipo === 'CORE').length === 2 &&
          rut.items.filter((i) => i.tipo === 'FUERZA').length === 5,
      ),
  });

  // 3. Verificar también listado del alumno
  const resHistorial = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${data.alumnoId}`);
  const bodyHistorial = resHistorial.status === 200 ? parseJson(resHistorial, 'GET historial alumno') : null;

  check(resHistorial, {
    'CP-INT-01: GET /planes-entrenamiento/alumno/:id responde 200': (r) => r.status === 200,
    'CP-INT-01: historial en BD contiene el plan ACTIVO numero 1': () =>
      Array.isArray(bodyHistorial) &&
      bodyHistorial.some((p) => p.id === bodyCrear?.id && p.estado === 'ACTIVO' && p.numeroPlan === 1),
  });
}

export function teardown(data) {
  if (__ENV.CLEANUP === 'true' && data?.alumnoId) {
    const resActivo = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${data.alumnoId}/activo`);
    if (resActivo.status === 200 && resActivo.body) {
      const plan = resActivo.json();
      if (plan?.id) {
        http.patch(`${BASE_URL}/planes-entrenamiento/${plan.id}/inactivar`);
      }
    }
    http.del(`${BASE_URL}/alumnos/${data.alumnoId}`);
  }
}
