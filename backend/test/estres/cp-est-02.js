// CP-EST-02: pico súbito de consultas de rutinas del plan activo
import http from 'k6/http';
import exec from 'k6/execution';
import { sleep } from 'k6';
import { Counter } from 'k6/metrics';

const URL = __ENV.URL; // con {id} donde va el alumno
const IDS = (__ENV.IDS || '').split(',').filter(Boolean);
const TOKEN = __ENV.TOKEN; // opcional

const datosIncorrectos = new Counter('datos_incorrectos');

export const options = {
  scenarios: {
    pico: {
      executor: 'ramping-vus',
      startVUs: 5,
      stages: [
        { duration: '30s', target: 5 }, // línea base
        { duration: '10s', target: 50 }, // subida brusca
        { duration: '1m', target: 50 }, // pico
        { duration: '10s', target: 5 }, // bajada
        { duration: '30s', target: 5 }, // recuperación
      ],
    },
  },
  thresholds: {
    'http_req_duration{fase:base}': ['p(95)<=800'],
    'http_req_duration{fase:pico}': ['p(95)<=800'],
    'http_req_duration{fase:recuperacion}': ['p(95)<=800'],
    http_req_failed: ['rate<0.01'],
    datos_incorrectos: ['count==0'],
  },
};

function consultar(id, fase) {
  const headers = TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {};
  return http.get(URL.replace('{id}', id), { headers, tags: { fase, name: 'rutinas' } });
}

// antes de la carga: guarda la respuesta correcta de cada alumno
export function setup() {
  if (!URL || !URL.includes('{id}') || IDS.length === 0) {
    exec.test.abort('Uso: -e URL=.../{id}... -e IDS=2,3,4');
  }
  const esperadas = {};
  for (const id of IDS) {
    const res = consultar(id, 'setup');
    if (res.status !== 200) {
      exec.test.abort(`Alumno ${id}: respondió ${res.status}: ${res.body}`);
    }
    const data = res.json();
    const rutinas = Array.isArray(data) ? data : data.rutinas;
    if (!rutinas || rutinas.length !== 3) {
      exec.test.abort(`Alumno ${id}: no llegaron 3 rutinas: ${res.body}`);
    }
    esperadas[id] = res.body;
  }
  return esperadas;
}

export default function (esperadas) {
  const t = (Date.now() - exec.scenario.startTime) / 1000;
  const fase = t < 30 ? 'base' : t < 110 ? 'pico' : 'recuperacion';

  const id = IDS[(exec.vu.idInTest - 1) % IDS.length];
  const res = consultar(id, fase);

  if (res.status === 200 && res.body !== esperadas[id]) {
    datosIncorrectos.add(1);
  } else {
    datosIncorrectos.add(0);
  }
  sleep(1);
}