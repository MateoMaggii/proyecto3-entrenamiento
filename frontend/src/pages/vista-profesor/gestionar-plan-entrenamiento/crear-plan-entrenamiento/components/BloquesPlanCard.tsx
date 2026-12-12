import { TEXTO_CALENTAMIENTO, TEXTO_CARDIO, TEXTO_ESTIRAMIENTO } from "../constants/bloquesRutina";


interface Props {
  incluyeCardio: boolean;
  incluyeEstiramiento: boolean;
  onCambiarCardio: (v: boolean) => void;
  onCambiarEstiramiento: (v: boolean) => void;
}

export default function BloquesPlanCard({
  incluyeCardio,
  incluyeEstiramiento,
  onCambiarCardio,
  onCambiarEstiramiento,
}: Props) {
  return (
    <div className="plan-card plan-card--ancha">
      <h3 className="plan-card__titulo">Calentamiento, estiramiento y cardio</h3>
      <p className="plan-card__descripcion">
        El calentamiento es obligatorio. Cardio y estiramiento son opcionales.
      </p>

      <div className="plan-bloques">
        <div className="plan-campo">
          <label className="plan-card__etiqueta" htmlFor="calentamiento">
            Calentamiento
          </label>
          <textarea
            id="calentamiento"
            className="plan-input plan-input--bloque"
            value={TEXTO_CALENTAMIENTO}
            rows={4}
            disabled
            readOnly
          />
        </div>

        <div className="plan-campo">
          <label className="plan-card__etiqueta" htmlFor="cardio">
            Cardio (opcional)
          </label>
          <input
            id="cardio"
            type="text"
            className="plan-input plan-input--bloque"
            value={TEXTO_CARDIO}
            disabled
            readOnly
          />
          <label className="plan-check">
            <input
              type="checkbox"
              checked={incluyeCardio}
              onChange={(e) => onCambiarCardio(e.target.checked)}
            />
            <span>Incluir cardio</span>
          </label>
        </div>

        <div className="plan-campo">
          <label className="plan-card__etiqueta" htmlFor="estiramiento">
            Estiramiento (opcional)
          </label>
          <textarea
            id="estiramiento"
            className="plan-input plan-input--bloque"
            value={TEXTO_ESTIRAMIENTO}
            rows={3}
            disabled
            readOnly
          />
          <label className="plan-check">
            <input
              type="checkbox"
              checked={incluyeEstiramiento}
              onChange={(e) => onCambiarEstiramiento(e.target.checked)}
            />
            <span>Incluir estiramiento</span>
          </label>
        </div>
      </div>
    </div>
  );
}