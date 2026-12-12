export interface UsuarioValidado {
  id: number;
  nombre: string;
  apellido: string;
  correo: string;
  rol: 'ALUMNO' | 'PROFESOR'; // Por ahora siempre ALUMNO
}

export interface UsuarioRepository {
  buscarPorCorreo(correo: string): Promise<UsuarioValidado | null>;
}

export const USUARIO_REPOSITORY = Symbol('USUARIO_REPOSITORY');