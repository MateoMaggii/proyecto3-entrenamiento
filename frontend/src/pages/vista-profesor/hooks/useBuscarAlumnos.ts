import { useEffect, useState } from "react";
import type { AlumnoResumen } from "../gestionar-alumno/components-comunes/types";
import { AlumnoService } from "../../../services/alumnoService";

export function useBuscarAlumnos() {
  const [texto, setTexto] = useState("");
  const [resultados, setResultados] = useState<AlumnoResumen[]>([]);
  const [buscando, setBuscando] = useState(false);

  useEffect(() => {
    if (texto.trim().length < 2) {
      setResultados([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        setBuscando(true);
        setResultados(await AlumnoService.buscarPorNombre(texto.trim()));
      } catch (err) {
        console.error("Error al buscar alumnos:", err);
        setResultados([]);
      } finally {
        setBuscando(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [texto]);

  return { texto, setTexto, resultados, buscando, limpiar: () => { setTexto(""); setResultados([]); } };
}