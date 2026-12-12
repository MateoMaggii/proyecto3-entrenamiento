// GraficoEvolucion.tsx
import type { RegistroPeso } from "../../../../types/evolucion";
import { UNIDAD_PESO } from "../../../../types/evolucion";

interface Props {
  puntos: RegistroPeso[];
}

const W = 320, H = 150, PAD_X = 28, PAD_TOP = 22, PAD_BOTTOM = 28;

const formatearFecha = (iso: string) =>
  new Date(iso).toLocaleDateString("es-AR", { day: "2-digit", month: "2-digit", timeZone: "UTC" });

export default function GraficoEvolucion({ puntos }: Props) {
  if (puntos.length === 0) return null;

  const pesos = puntos.map((p) => p.peso);
  const min = Math.min(...pesos);
  const max = Math.max(...pesos);
  const rango = max - min || 1;

  const x = (i: number) =>
    puntos.length === 1 ? W / 2 : PAD_X + (i * (W - PAD_X * 2)) / (puntos.length - 1);
  const y = (peso: number) =>
    PAD_TOP + (1 - (peso - min) / rango) * (H - PAD_TOP - PAD_BOTTOM);

  const linea = puntos.map((p, i) => `${x(i)},${y(p.peso)}`).join(" ");
  const ultimo = puntos.length - 1;

  return (
    <svg
      className="estadisticas__grafico"
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={`Evolución de pesos del plan actual, en ${UNIDAD_PESO}`}
    >
      {puntos.length > 1 && (
        <polyline points={linea} fill="none" stroke="currentColor" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round" />
      )}

      {puntos.map((p, i) => (
        <g key={`${p.fecha}-${i}`}>
          <circle cx={x(i)} cy={y(p.peso)} r="3.5" fill="currentColor" />
          <text x={x(i)} y={y(p.peso) - 8} textAnchor="middle" fontSize="10" fill="currentColor">
            {p.peso}
          </text>
        </g>
      ))}

      <text x={x(0)} y={H - 8} textAnchor={puntos.length === 1 ? "middle" : "start"}
        fontSize="10" fill="currentColor" opacity="0.7">
        {formatearFecha(puntos[0].fecha)}
      </text>
      {ultimo > 0 && (
        <text x={x(ultimo)} y={H - 8} textAnchor="end" fontSize="10" fill="currentColor" opacity="0.7">
          {formatearFecha(puntos[ultimo].fecha)}
        </text>
      )}
    </svg>
  );
}