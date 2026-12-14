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
      observacion: 'Creado por prueba de integración CP-INT-03',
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

export function setup() {
  const sufijo = `${Date.now()}${Math.floor(Math.random() * 1000)}`;
  const dni = String(30000000 + (Date.now() % 60000000));

  // 1. Crear alumno nuevo sin plan activo
  const resAlumno = http.post(
    `${BASE_URL}/alumnos`,
    JSON.stringify({
      nombre: 'Alumno',
      apellido: 'RutinasInvalidas',
      dni,
      telefono: '3515551234',
      correo: `cp.int.03.${sufijo}@test.utn.edu.ar`,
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
    const nuevo = crearEjercicio(`Core Int03 ${sufijo} ${coreIds.length + 1}`, 'CORE', 'ABDOMEN');
    coreIds.push(nuevo.id);
  }
  while (fuerzaIds.length < 5) {
    const nuevo = crearEjercicio(`Fuerza Int03 ${sufijo} ${fuerzaIds.length + 1}`, 'FUERZA', 'PECHO');
    fuerzaIds.push(nuevo.id);
  }

  // 3. Confirmar precondición: el alumno inicia con 0 planes
  const resInicial = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${alumno.id}`);
  if (resInicial.status !== 200) {
    fail(`Error verificando historial inicial del alumno: ${resInicial.status} - ${resInicial.body}`);
  }
  const planesIniciales = parseJson(resInicial, 'GET historial inicial');
  if (!Array.isArray(planesIniciales) || planesIniciales.length !== 0) {
    fail(`Precondición incumplida: alumno ${alumno.id} ya tenía ${planesIniciales?.length} planes.`);
  }

  return {
    alumnoId: alumno.id,
    coreIds,
    fuerzaIds,
    sufijo,
  };
}

export default function (data) {
  // Enviar POST /planes-entrenamiento con exactamente 2 rutinas (en lugar de 3)
  const payload = {
    alumnoId: data.alumnoId,
    nombre: `Plan Dos Rutinas ${data.sufijo}`,
    fechaInicio: '2026-04-01',
    microPausa: { minutos: 1, segundos: 30 },
    macroPausa: { minutos: 3, segundos: 0 },
    rutinas: [
      { items: construirItemsRutina(data.coreIds, data.fuerzaIds) },
      { items: construirItemsRutina(data.coreIds, data.fuerzaIds) },
    ],
    incluyeCardio: true,
    incluyeEstiramiento: true,
  };

  const resCrear = http.post(`${BASE_URL}/planes-entrenamiento`, JSON.stringify(payload), {
    headers: JSON_HEADERS,
  });

  const bodyCrear = parseJson(resCrear, 'POST /planes-entrenamiento (2 rutinas)');
  const mensajeTexto = Array.isArray(bodyCrear?.message)
    ? bodyCrear.message.join(' | ')
    : String(bodyCrear?.message || '');

  console.log(`CP-INT-03 respuesta POST -> status: ${resCrear.status}, body: ${resCrear.body}`);

  check(resCrear, {
    'CP-INT-03: POST /planes-entrenamiento con 2 rutinas responde 400 Bad Request': (r) =>
      r.status === 400,
    'CP-INT-03: mensaje indica que el plan debe tener exactamente 3 rutinas': () =>
      /exactamente 3 rutinas/i.test(mensajeTexto),
  });

  // Verificar que no se guardó ningún registro parcial en BD
  const resHistorial = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${data.alumnoId}`);
  const historial = resHistorial.status === 200 ? parseJson(resHistorial, 'GET historial alumno') : null;

  check(resHistorial, {
    'CP-INT-03: GET /planes-entrenamiento/alumno/:id responde 200': (r) => r.status === 200,
    'CP-INT-03: no se guarda ningún registro del plan en la BD (0 planes)': () =>
      Array.isArray(historial) && historial.length === 0,
  });

  const resActivo = http.get(`${BASE_URL}/planes-entrenamiento/alumno/${data.alumnoId}/activo`);
  const bodyActivo = parseJson(resActivo, 'GET plan activo');
  check(resActivo, {
    'CP-INT-03: GET /planes-entrenamiento/alumno/:id/activo responde 404 (sin plan vigente)': (r) =>
      r.status === 404,
    'CP-INT-03: el alumno sigue sin plan activo en BD': () =>
      /no tiene un plan vigente/i.test(String(bodyActivo?.message || '')),
  });
}

export function teardown(data) {
  if (__ENV.CLEANUP === 'true' && data?.alumnoId) {
    http.del(`${BASE_URL}/alumnos/${data.alumnoId}`);
  }
}
