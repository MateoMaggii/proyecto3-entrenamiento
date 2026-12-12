import { useState } from "react";
import { ApiError } from "../api/ApiError";

export function useReglaDeNegocio() {
  const [regla, setRegla] = useState<ApiError | null>(null);
  const manejar = (error: unknown): boolean => {
    if (error instanceof ApiError && error.esDominio) {
        setRegla(error);
        return true;
    }
    return false;
    };

    const limpiar = () => setRegla(null); 

  return { regla, manejar, limpiar };
}