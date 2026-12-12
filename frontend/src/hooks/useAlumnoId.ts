//hook auxiliar que lanza error si no hay usuario
import { useAuth } from "../context/AuthContext";

export const useAlumnoId = (): number => {
  const { usuario } = useAuth();
  if (!usuario) throw new Error("No hay un usuario autenticado");
  return usuario.id; 
};