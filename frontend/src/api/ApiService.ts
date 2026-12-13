import axios from 'axios';
import { ApiError } from './ApiError';

const api = axios.create({
  baseURL: (import.meta.env.VITE_API_URL as string) || "http://localhost:3000",
  headers: {
    "Content-Type": "application/json",
  },
});


// Interceptor: Antes de cada petición, inyecta el token si existe
api.interceptors.request.use((config:any) => {
  const token = localStorage.getItem('token'); // O como guardes tu token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error);

    // Sin respuesta: backend caído o sin red
    if (!error.response) {
      return Promise.reject(
        new ApiError(0, 'SinConexion', 'No se pudo conectar con el servidor.', false),
      );
    }

    const { status, data } = error.response;

    // ValidationPipe devuelve message como array
    const mensaje = Array.isArray(data?.message)
      ? data.message.join('. ')
      : data?.message ?? 'Ocurrió un error inesperado.';

    const tipo: string = data?.error ?? 'Error';

    const esDominio = [400, 404, 409].includes(status) && !tipo.includes(' ');

    return Promise.reject(new ApiError(status, tipo, mensaje, esDominio));
  },
);


export const ApiService = {
  get: async (url: string, params?: any) => {
    try {
      const { data } = await api.get(url, { params });
      return data;
    } catch (error) {
      console.error(`GET ${url} →`, error);
      throw error;
    }
  },

  post: async (url: string, body: any) => {
    try {
      const { data } = await api.post(url, body);
      return data;
    } catch (error) {
      console.error(`POST ${url} →`, error);
      throw error;
    }
  },

  put: async (url: string, body: any) => {
    try {
      const { data } = await api.put(url, body);
      return data;
    } catch (error) {
      console.error(`PUT ${url} →`, error);
      throw error;
    }
  },

  patch: async (url: string, body?: any) => {
    try {
      const { data } = await api.patch(url, body);
      return data;
    } catch (error:any) {
      throw error;
    }
  },

  delete: async (url: string, usuarioId?: number) => {
    try {
      // Si el backend requiere un usuarioId para auditar quién borró, se lo pasamos por query param
      const { data } = await api.delete(url, { params: { usuarioId } });
      return data;
    } catch (error) {
      console.error(`DELETE ${url} →`, error);
      throw error;
    }
  },
};

export default ApiService;