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
      observacion: 'Creado por prueba de integración CP-INT-02',
    }),
    { headers: JSON_HEADERS },
  );

  if (res.status !== 201) {
    fail(`No se pudo crear ejercicio ${nombre} (${tipoEjercicio}): ${res.status} - ${res.body}`);
  }
  return parseJson(res, `POST /ejercicios (${nombre})`);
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

function construirPlanPayload(alumnoId, nombre, coreIds, fuerzaIds) {
  return {
    alumnoId,
    nombre,
    fechaInicio: '2026-04-01',
    microPausa: { minutos: 1, segundos: 30 },
    macroPausa: { minutos: 3, segundos: 0 },
    rutinas: [
      { items: construirItemsRutina(coreIds, fuerzaIds) },
      { items: construirItemsRutina(coreIds, fuerzaIds) },
      { items: construirItemsRutina(coreIds, fuerzaIds) },
    ],
    incluyeCardio: true,
    incluyeEstiramiento: true,
  };
}

export function setup() {
  const sufijo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const dni = String(30000000 + (Date.now() % 60000000));

  // 1. Crear alumno nuevo
  const resAlumno = http.post(
    `${BASE_URL}/alumnos`,
    JSON.stringify({
      nombre: 'Alumno',
      apellido: 'PlanActivoDuplicado',
      dni,
      telefono: '3515551234',
      correo: `cp.int.02.${sufijo}@test.utn.edu.ar`,
      contrasenia: 'TestIntegracion123!',
      objetivos: ['GANANCIA_MUSCULAR'],
    }),
    { headers: JSON_HEADERS },
  );

  if (resAlumno.status !== 201) {
    fail(`Error creando alumno de prueba: ${resAlumno.status} - ${resAlumno.body}`);
  }
  const alumno = parseJson(resAlumno, 'POST /alumnos');

  // 2. Asegurar 2 ejercicios CORE y 5 FUERZA activos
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
    const nuevo = crearEjercicio(`Core Int02 ${sufijo} ${coreIds.length + 1}`, 'CORE', 'ABDOMEN');
    coreIds.push(nuevo.id);
  }
  while (fuerzaIds.length < 5) {
    const nuevo = crearEjercicio(`Fuerza Int02 ${sufijo} ${fuerzaIds.length + 1}`, 'FUERZA', 'PECHO');
    fuerzaIds.push(nuevo.id);
  }

  // 3. Crear primer plan ACTIVO (precondición de CP-INT-02)
  const primerPlanPayload = construirPlanPayload(
    alumno.id,
    `Plan Activo Inicial ${sufijo}`,
    coreIds,
    fuerzaIds,
  );
  const resPrimerPlan = http.post(
    `${BASE_URL}/planes-entrenamiento`,
    JSON.stringify(primerPlanPayload),
    { headers: JSON_HEADERS },
  );

  if (resPrimerPlan.status !== 201) {
    fail(`Error creando primer plan activo (precondición): ${resPrimerPlan.status} - ${resPrimerPlan.body}`);
  }
  const primerPlan = parseJson(resPrimerPlan, 'POST /planes-entrenamiento (precondición)');

  // 4. Medir cantidad de planes antes del intento duplicado
  const resAntes = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${alumno.id}`);
  if (resAntes.status !== 200) {
    fail(`Error consultando planes previos del alumno: ${resAntes.status} - ${resAntes.body}`);
  }
  const planesAntes = parseJson(resAntes, 'GET planes previos');

  return {
    alumnoId: alumno.id,
    primerPlanId: primerPlan.id,
    cantidadPlanesAntes: planesAntes.length,
    coreIds,
    fuerzaIds,
    sufijo,
  };
}

export default function (data) {
  // Intentar registrar un segundo plan para el alumno que ya posee uno ACTIVO
  const segundoPlanPayload = construirPlanPayload(
    data.alumnoId,
    `Segundo Plan Rechazado ${data.sufijo}`,
    data.coreIds,
    data.fuerzaIds,
  );

  const resSegundo = http.post(
    `${BASE_URL}/planes-entrenamiento`,
    JSON.stringify(segundoPlanPayload),
    { headers: JSON_HEADERS },
  );

  const bodySegundo = parseJson(resSegundo, 'POST /planes-entrenamiento (plan activo duplicado)');
  console.log(`CP-INT-02 respuesta segundo POST -> status: ${resSegundo.status}, body: ${resSegundo.body}`);

  check(resSegundo, {
    'CP-INT-02: POST /planes-entrenamiento responde 409 Conflict': (r) => r.status === 409,
    'CP-INT-02: respuesta incluye mensaje de plan activo existente': () =>
      /plan activo/i.test(bodySegundo?.message || ''),
    'CP-INT-02: la petición no crea un nuevo plan (status !== 201)': (r) => r.status !== 201,
  });

  // Verificar que la cantidad de planes en la BD no cambió
  const resDespues = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${data.alumnoId}`);
  const planesDespues = resDespues.status === 200 ? parseJson(resDespues, 'GET historial alumno') : null;

  check(resDespues, {
    'CP-INT-02: GET /planes-entrenamiento/alumno/:id responde 200': (r) => r.status === 200,
    'CP-INT-02: cantidad de planes del alumno en BD no cambia': () =>
      Array.isArray(planesDespues) &&
      planesDespues.length === data.cantidadPlanesAntes &&
      planesDespues.some((p) => p.id === data.primerPlanId),
  });

  // Verificar que el plan activo original sigue intacto
  const resActivo = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${data.alumnoId}/activo`);
  const planActivoActual = resActivo.status === 200 ? parseJson(resActivo, 'GET plan activo') : null;

  check(resActivo, {
    'CP-INT-02: plan activo original permanece intacto en BD': () =>
      Boolean(
        planActivoActual &&
          planActivoActual.id === data.primerPlanId &&
          planActivoActual.estado === 'ACTIVO',
      ),
  });
}

export function teardown(data) {
  if (__ENV.CLEANUP === 'true' && data?.alumnoId) {
    if (data.primerPlanId) {
      http.patch(`${BASE_URL}/planes-entrenamiento/${data.primerPlanId}/inactivar`);
    }
    http.del(`${BASE_URL}/alumnos/${data.alumnoId}`);
  }
}
