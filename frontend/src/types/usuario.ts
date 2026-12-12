// src/types/usuario.ts
export interface Usuario {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rol: 'PROFESOR' | 'ALUMNO';
}