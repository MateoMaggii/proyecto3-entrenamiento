export default function EncabezadoPlan() {
  return (
    <header className="plan-header">
      <div className="plan-header-icon">
        <svg width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>
      </div>
      <div>
        <h1>Nuevo Plan de Entrenamiento</h1>
        <p>Cree y asigne las tres rutinas personalizadas para el alumno seleccionando los ejercicios de la librería.</p>
      </div>
    </header>
  );
}