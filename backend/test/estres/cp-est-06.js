// CP-EST-06: recuperación tras retirar la carga
import http from 'k6/http';
import exec from 'k6/execution';
import { check, sleep } from 'k6';
import { Counter } from 'k6/metrics';

const BASE = __ENV.BASE || 'http://localhost:3000';
const JSON_HEADERS = { 'Content-Type': 'application/json' };

const datosIncorrectos = new Counter('datos_incorrectos');

// Línea de tiempo (segundos)
const BASE_SEG = 60; // 1) línea base: 5 usuarios
const INICIO_CARGA = 120;
const CARGA_SEG = 60; // 2) carga: 50 usuarios
const ESPERA_MAX = 60; // lo que se espera a que terminen los pedidos en curso
const PAUSA = 60; // 3) un minuto sin carga
const INICIO_RECUPERACION = INICIO_CARGA + CARGA_SEG + ESPERA_MAX + PAUSA;
const RECUPERACION_SEG = 60; // 4) recuperación: 5 usuarios

function escenario(exec, fase, vus, inicio, duracion) {
  return {
    executor: 'constant-vus',
    exec,
    vus,
    startTime: `${inicio}s`,
    duration: `${duracion}s`,
    gracefulStop: `${ESPERA_MAX}s`,
    env: { FASE: fase },
    tags: { fase },
  };
}

export const options = {
  setupTimeout: '3m',
  teardownTimeout: '3m',
  scenarios: {
    base_consulta: escenario('consultar', 'base', 4, 0, BASE_SEG),
    base_crear: escenario('crear', 'base', 1, 0, BASE_SEG),
    carga_consulta: escenario('consultar', 'carga', 49, INICIO_CARGA, CARGA_SEG),
    carga_crear: escenario('crear', 'carga', 1, INICIO_CARGA, CARGA_SEG),
    recuperacion_consulta: escenario('consultar', 'recuperacion', 4, INICIO_RECUPERACION, RECUPERACION_SEG),
    recuperacion_crear: escenario('crear', 'recuperacion', 1, INICIO_RECUPERACION, RECUPERACION_SEG),
    recuperacion_salud: escenario('salud', 'recuperacion', 1, INICIO_RECUPERACION, RECUPERACION_SEG),
  },
  thresholds: {
    // Criterios del documento, sobre la etapa de recuperación
    'http_req_duration{fase:recuperacion,tipo:salud}': ['p(95)<500'],
    'http_req_failed{fase:recuperacion}': ['rate<0.01'],
    datos_incorrectos: ['count==0'],
    // Solo informativos: sirven para comparar
    'http_req_duration{fase:base,tipo:consulta}': ['p(95)>=0'],
    'http_req_duration{fase:base,tipo:crear}': ['p(95)>=0'],
    'http_req_duration{fase:carga,tipo:consulta}': ['p(95)>=0'],
    'http_req_duration{fase:recuperacion,tipo:consulta}': ['p(95)>=0'],
    'http_req_duration{fase:recuperacion,tipo:crear}': ['p(95)>=0'],
    'http_req_failed{fase:base}': ['rate>=0'],
    'http_req_failed{fase:carga}': ['rate>=0'],
  },
};

function planActivo(alumnoId, tipo) {
  return http.get(`${BASE}/planes-entrenamiento/alumno/${alumnoId}/activo`, {
    tags: { tipo, name: 'plan_activo' },
  });
}

function inactivar(planId) {
  return http.patch(`${BASE}/planes-entrenamiento/${planId}/inactivar`, null, {
    tags: { tipo: 'inactivar', name: 'inactivar_plan' },
  });
}

// elige los alumnos y arma un plan válido
export function setup() {
  const res = http.get(`${BASE}/planes-entrenamiento/alumnos`);
  if (res.status !== 200) exec.test.abort(`El back no responde bien: ${res.status} ${res.body}`);

  const alumnos = res.json();
  const conPlan = alumnos.find((a) => a.tienePlanActivo);
  const sinPlan = alumnos.filter((a) => !a.tienePlanActivo).slice(-3);
  if (!conPlan || sinPlan.length < 3) {
    exec.test.abort('Hace falta 1 alumno con plan activo y 3 sin plan activo.');
  }

  const plan = planActivo(conPlan.id, 'setup').json();
  console.log(`Consulta: alumno ${conPlan.id}. Creación: alumnos ${sinPlan.map((a) => a.id).join(', ')}`);

  return {
    alumnoConsulta: conPlan.id,
    // Un alumno por etapa
    alumnosCrear: { base: sinPlan[0].id, carga: sinPlan[1].id, recuperacion: sinPlan[2].id },
    rutinas: plan.rutinas.map((r) => ({
      items: r.items.map((i) => ({ ejercicioId: i.ejercicioId, tipo: i.tipo })),
    })),
  };
}

// Alumno que consulta las rutinas de su plan activo
export function consultar(datos) {
  const res = planActivo(datos.alumnoConsulta, 'consulta');
  if (res.status === 200) {
    const plan = res.json();
    const correcto = plan && plan.alumnoId === datos.alumnoConsulta && plan.rutinas.length === 3;
    datosIncorrectos.add(correcto ? 0 : 1);
  }
  sleep(1);
}

// Profesor que crea un plan. Después se inactiva para poder crear otro
export function crear(datos) {
  const body = JSON.stringify({
    alumnoId: datos.alumnosCrear[__ENV.FASE],
    nombre: 'Plan CP-EST-06',
    fechaInicio: new Date().toISOString().slice(0, 10),
    microPausa: { minutos: 1, segundos: 30 },
    macroPausa: { minutos: 3, segundos: 0 },
    rutinas: datos.rutinas,
    calentamiento: 'Bicicleta',
    estiramiento: 'Estirar',
    cardio: 'Cinta',
  });
  const res = http.post(`${BASE}/planes-entrenamiento`, body, {
    headers: JSON_HEADERS,
    tags: { tipo: 'crear', name: 'crear_plan' },
  });
  if (check(res, { 'plan creado (201)': (r) => r.status === 201 })) {
    const plan = res.json();
    datosIncorrectos.add(plan.rutinas.length === 3 ? 0 : 1);
    inactivar(plan.id);
  } else {
    console.error(`Crear plan (${__ENV.FASE}): ${res.status} ${res.body || res.error}`);
  }
  sleep(1);
}

// Health check: el back responde, sin pasar por la BD
export function salud() {
  const res = http.get(`${BASE}/`, { tags: { tipo: 'salud', name: 'salud' } });
  check(res, { 'health check (200)': (r) => r.status === 200 });
  sleep(1);
}

// Al final: no deja planes activos en los alumnos que se usaron para crear
export function teardown(datos) {
  for (const id of Object.values(datos.alumnosCrear)) {
    const res = planActivo(id, 'teardown');
    if (res.status === 200 && res.body) inactivar(res.json().id);
  }
}

export function handleSummary(data) {
  const valor = (metrica, campo) => {
    const m = data.metrics[metrica];
    return m && m.values[campo] !== undefined ? m.values[campo] : null;
  };
  const p95 = (fase, tipo) => valor(`http_req_duration{fase:${fase},tipo:${tipo}}`, 'p(95)');
  const ms = (v) => (v === null ? 'sin datos' : `${Math.round(v)} ms`);
  const errores = (fase) => {
    const v = valor(`http_req_failed{fase:${fase}}`, 'rate');
    return v === null ? 'sin datos' : `${(v * 100).toFixed(2)} %`;
  };
  const cumple = (ok) => (ok ? 'PASA' : 'FALLA');
  const consulta = p95('recuperacion', 'consulta');
  const creacion = p95('recuperacion', 'crear');
  const salud = p95('recuperacion', 'salud');
  const fallos = valor('http_req_failed{fase:recuperacion}', 'rate');
  const malos = valor('datos_incorrectos', 'count');

  return {
    stdout: `
CP-EST-06 - Recuperación tras retirar la carga
                            Base (5)     Carga (50)   Recuperación (5)
p95 consultar rutinas       ${ms(p95('base', 'consulta')).padEnd(12)} ${ms(p95('carga', 'consulta')).padEnd(12)} ${ms(consulta)}
p95 crear plan              ${ms(p95('base', 'crear')).padEnd(12)} ${'-'.padEnd(12)} ${ms(creacion)}
Errores                     ${errores('base').padEnd(12)} ${errores('carga').padEnd(12)} ${errores('recuperacion')}
p95 health check            ${'-'.padEnd(12)} ${'-'.padEnd(12)} ${ms(salud)}

Criterios en la recuperación
  p95 GET / < 500 ms        ${cumple(salud !== null && salud < 500)}
  Errores < 1 %             ${cumple(fallos !== null && fallos < 0.01)}
  Datos incorrectos = 0     ${cumple(malos === 0)} (${malos})
`,
  };
}
