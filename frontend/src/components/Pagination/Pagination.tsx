import './Pagination.css';

interface PaginationProps {
  pagina: number; // empieza en 1
  totalPaginas: number; // lo informa el backend, el frontend no lo calcula
  onCambiarPagina: (pagina: number) => void;
}

function Flecha({ direccion }: { direccion: 'izquierda' | 'derecha' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={direccion === 'izquierda' ? 'M15 18l-6-6 6-6' : 'M9 18l6-6-6-6'} />
    </svg>
  );
}

export function Pagination({ pagina, totalPaginas, onCambiarPagina }: PaginationProps) {
  if (totalPaginas <= 1) return null;

  const irA = (destino: number) => {
    if (destino >= 1 && destino <= totalPaginas && destino !== pagina) onCambiarPagina(destino);
  };

  return (
    <nav className="paginacion" aria-label="Paginación">
      <button type="button" className="paginacion__boton" aria-label="Página anterior" onClick={() => irA(pagina - 1)} disabled={pagina === 1}>
        <Flecha direccion="izquierda" />
      </button>

      <span className="paginacion__actual" aria-live="polite" aria-label={`Página ${pagina}`}>
        {pagina}
      </span>

      <button type="button" className="paginacion__boton" aria-label="Página siguiente" onClick={() => irA(pagina + 1)} disabled={pagina === totalPaginas}>
        <Flecha direccion="derecha" />
      </button>
    </nav>
  );
}
