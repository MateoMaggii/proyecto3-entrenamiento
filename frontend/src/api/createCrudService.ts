import { ApiService } from "./ApiService";


export const createCrudService = <T>(baseEndpoint: string) => ({
  
  // GET /api/exercises
  obtenerTodos: (filtros?: any): Promise<T[]> => 
    ApiService.get(`/${baseEndpoint}`, filtros),

  // GET /api/exercises/:id
  obtenerPorId: (id: number | number): Promise<T> => 
    ApiService.get(`/${baseEndpoint}/${id}`),

  // POST /api/exercises
  crear: (payload: Partial<T>): Promise<T> => 
    ApiService.post(`/${baseEndpoint}`, payload),

  // PUT /api/exercises/:id
  actualizar: (id: number | number, payload: Partial<T>): Promise<T> => 
    ApiService.put(`/${baseEndpoint}/${id}`, payload),

  // PATCH /api/exercises/:id
  patch: (id: number | number, payload: Partial<T>): Promise<T> => 
    ApiService.patch(`/${baseEndpoint}/${id}`, payload),

  // DELETE /api/exercises/:id
  eliminar: (id: number, usuarioId?: number): Promise<void> => 
    ApiService.delete(`/${baseEndpoint}/${id}`, usuarioId),
});