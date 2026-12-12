import type { ItemRutina } from '../../../../../types/plan';

interface Props {
  items: ItemRutina[];
}

export const TablaEjerciciosRutina = ({ items }: Props) => {
  if (items.length === 0) {
    return <p style={{ color: '#888', fontStyle: 'italic' }}>No hay ejercicios registrados en esta rutina.</p>;
  }

  return (
    <table className="tabla-ejercicios">
      <thead>
        <tr>
          <th>Ejercicio</th>
          <th>Tipo</th>
          <th>Series x Reps</th>
          <th>Último Peso</th>
        </tr>
      </thead>
      <tbody>
        {items.map((item) => (
          <tr key={item.id}>
            <td className="tabla-ejercicios__nombre">{item.nombreEjercicio}</td>
          <td>
              <span className="tabla-ejercicios__tipo">{item.tipo}</span>
            </td>
            <td>
              {item.series && item.repeticiones ? `${item.series} x ${item.repeticiones}` : '-'}
            </td>
            <td className="tabla-ejercicios__peso">
              {item.pesoAnterior !== null ? `${item.pesoAnterior} kg` : '-'}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};