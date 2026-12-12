interface Props {
  onCancelar: () => void;
  onGuardar: () => void;
  guardando?: boolean;
}

export default function BotoneraPlan({ onCancelar, onGuardar, guardando = false }: Props) {
  return (
    <footer className="plan-footer">
      <button type="button" className="btn-secundario" onClick={onCancelar} disabled={guardando}>
        Cancelar
      </button>
      <button type="button" className="btn-primario" onClick={onGuardar} disabled={guardando}>
        {guardando ? "Guardando..." : "Guardar Plan"}
      </button>
    </footer>
  );
}