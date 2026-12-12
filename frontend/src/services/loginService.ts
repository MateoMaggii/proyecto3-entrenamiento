import { ApiService } from "../api/ApiService";
import type { Usuario } from "../types/usuario";


export interface LoginDTO {
    correo: string;
    contrasenia: string;
}

export interface AuthData {
  usuario: Usuario;
}

export const AuthService = {
  login: async (payload: LoginDTO): Promise<AuthData> => {
    try {
       const response: Usuario = await ApiService.post('/auth/login', payload);

      return {
        usuario: response,
      };
    } catch (error) {
      throw error;
    }
  },

};