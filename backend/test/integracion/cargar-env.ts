import { readFileSync } from 'fs';
import { resolve } from 'path';
import { parseEnv } from 'util';

const archivo = resolve(__dirname, '../../.env.test.local');
Object.assign(process.env, parseEnv(readFileSync(archivo, 'utf8')));

// Freno de seguridad: solo se corre contra la BD de pruebas
if (process.env.TIDB_DATABASE !== 'gimnasiomaggi') {
  throw new Error(
    `Las pruebas de integración solo corren contra gimnasiomaggi. TIDB_DATABASE=${process.env.TIDB_DATABASE}`,
  );
}