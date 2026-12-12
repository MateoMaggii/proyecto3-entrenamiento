interface Props {
  nombre: string;
  error?: string;
  onCambiar: (nombre: string) => void;
}

export default function NombrePlanCard({ nombre, error, onCambiar }: Props) {
  return (
    <section className="plan-card">
      <h2 className="plan-card__titulo">Nombre del plan</h2>
      <label className="plan-campo">
        <span className="plan-card__etiqueta">Ej: Plan de Hipertrofia Diciembre</span>
        <input
          type="text"
          className="plan-input"
          maxLength={100}
          value={nombre}
          onChange={(e) => onCambiar(e.target.value)}
        />
        {error && <span className="plan-card__error">{error}</span>}
      </label>
    </section>
  );
}