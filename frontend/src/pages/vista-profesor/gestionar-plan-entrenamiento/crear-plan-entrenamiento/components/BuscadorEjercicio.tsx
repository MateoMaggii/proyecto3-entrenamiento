interface Props {
  valor: string;
  onChange: (texto: string) => void;
}

export default function BuscadorEjercicio({ valor, onChange }: Props) {
  return (
    <input
      type="text"
      placeholder="Buscar ejercicio..."
      className="input-buscar"
      value={valor}
      onChange={(e) => onChange(e.target.value)}
      aria-label="Buscar ejercicio"
    />
  );
}