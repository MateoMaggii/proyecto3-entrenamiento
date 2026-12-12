
// CP-EST-01: Carga progresiva de alumnos iniciando sesiones de entrenamiento.

import http from 'k6/http';
import exec from 'k6/execution';
import { sleep } from 'k6';
import { Counter, Rate } from 'k6/metrics';

const URL = __ENV.URL;
const ALUMNOS = (__ENV.ALUMNOS || '').split(',').map(x => x.trim()).filter(Boolean);
const RUTINAS = (__ENV.RUTINAS || '').split(',').map(x => x.trim()).filter(Boolean);
const TOKEN = __ENV.TOKEN;

const sesionesCreadas = new Counter('sesiones_creadas');
const respuestasNoEsperadas = new Counter('respuestas_no_esperadas');
const erroresInicio = new Rate('errores_inicio');

// Cada VU ejecuta una única creación de sesión.
let yaInicio = false;

export const options = {
  scenarios: {
    carga_progresiva: {
      executor: 'ramping-vus',
      startVUs: 2,
      stages: [
        { duration: '30s', target: 2 },  // Línea base
        { duration: '10s', target: 5 },  // Incremento a 5
        { duration: '1m', target: 5 },   // Carga sostenida
        { duration: '10s', target: 10 }, // Incremento a 10
        { duration: '1m', target: 10 },  // Carga máxima
        { duration: '10s', target: 2 },  // Retirada de carga
        { duration: '30s', target: 2 },  // Recuperación
      ],
    },
  },

  thresholds: {
    http_req_duration: ['p(95)<=800'],
    http_req_failed: ['rate<0.01'],
    errores_inicio: ['rate<0.01'],
    respuestas_no_esperadas: ['count==0'],
  },
};

function iniciarSesion(alumnoId, rutinaId, fase) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (TOKEN) {
    headers.Authorization = `Bearer ${TOKEN}`;
  }

  const payload = JSON.stringify({
    alumnoId: Number(alumnoId),
    rutinaId: Number(rutinaId),
  });

  return http.post(URL, payload, {
    headers,
    tags: {
      fase,
      name: 'iniciar_sesion',
    },
  });
}

export function setup() {
  if (!URL || ALUMNOS.length === 0 || RUTINAS.length === 0) {
    exec.test.abort(
      'Uso: k6 run -e URL=... -e ALUMNOS=1,2,... -e RUTINAS=10,11,... CP-EST-02.js'
    );
  }

  if (ALUMNOS.length !== RUTINAS.length) {
    exec.test.abort('Debe existir una rutina asignada para cada alumno.');
  }

  if (ALUMNOS.length < 10) {
    exec.test.abort('Se necesitan al menos 10 alumnos para esta prueba.');
  }

  if (new Set(ALUMNOS).size !== ALUMNOS.length) {
    exec.test.abort('Hay alumnos duplicados en la lista.');
  }

  if (new Set(RUTINAS).size !== RUTINAS.length) {
    exec.test.abort('Hay rutinas duplicadas en la lista.');
  }

  const ids = [...ALUMNOS, ...RUTINAS];

  if (ids.some(id => !/^[1-9]\d*$/.test(id))) {
    exec.test.abort('Los IDs deben ser números enteros positivos.');
  }

  return {
    cantidadAlumnos: ALUMNOS.length,
  };
}

export default function () {
  const indice = exec.vu.idInTest - 1;

  if (indice >= ALUMNOS.length) {
    exec.test.abort('No hay suficientes alumnos para los VUs configurados.');
  }

  if (yaInicio) {
    sleep(1);
    return;
  }

  yaInicio = true;

  const tiempo = (Date.now() - exec.scenario.startTime) / 1000;

  const fase =
    tiempo < 30 ? 'base' :
    tiempo < 40 ? 'incremento_5' :
    tiempo < 100 ? 'sostenida_5' :
    tiempo < 110 ? 'incremento_10' :
    tiempo < 170 ? 'sostenida_10' :
    'recuperacion';

  const alumnoId = ALUMNOS[indice];
  const rutinaId = RUTINAS[indice];

  const res = iniciarSesion(alumnoId, rutinaId, fase);

  const correcto = res.status === 201;

  erroresInicio.add(!correcto);

  if (correcto) {
    sesionesCreadas.add(1);
  } else {
    respuestasNoEsperadas.add(1);
  }

  sleep(1);
}
