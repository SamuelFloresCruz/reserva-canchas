export default function UseCaseDiagram() {
  return (
    <svg width="800" height="600" viewBox="0 0 800 600" className="mx-auto">
      {/* Actor - Administrador */}
      <g>
        <circle cx="100" cy="100" r="20" fill="none" stroke="black" strokeWidth="2"/>
        <line x1="100" y1="120" x2="100" y2="170" stroke="black" strokeWidth="2"/>
        <line x1="100" y1="140" x2="70" y2="160" stroke="black" strokeWidth="2"/>
        <line x1="100" y1="140" x2="130" y2="160" stroke="black" strokeWidth="2"/>
        <line x1="100" y1="170" x2="70" y2="210" stroke="black" strokeWidth="2"/>
        <line x1="100" y1="170" x2="130" y2="210" stroke="black" strokeWidth="2"/>
        <text x="60" y="240" fontSize="14" fontWeight="bold">Administrador</text>
      </g>

      {/* System Boundary */}
      <rect x="250" y="50" width="500" height="500" fill="none" stroke="black" strokeWidth="2" strokeDasharray="5,5"/>
      <text x="450" y="40" fontSize="16" fontWeight="bold">Sistema de Reservas</text>

      {/* Use Cases */}
      <g id="registrar-cliente">
        <ellipse cx="400" cy="120" rx="80" ry="40" fill="white" stroke="black" strokeWidth="2"/>
        <text x="350" y="125" fontSize="12" textAnchor="middle">Registrar</text>
        <text x="350" y="140" fontSize="12" textAnchor="middle">Cliente</text>
      </g>

      <g id="consultar-disponibilidad">
        <ellipse cx="600" cy="120" rx="80" ry="40" fill="white" stroke="black" strokeWidth="2"/>
        <text x="600" y="115" fontSize="12" textAnchor="middle">Consultar</text>
        <text x="600" y="130" fontSize="12" textAnchor="middle">Disponibilidad</text>
      </g>

      <g id="crear-reserva">
        <ellipse cx="400" cy="220" rx="80" ry="40" fill="white" stroke="black" strokeWidth="2"/>
        <text x="400" y="225" fontSize="12" textAnchor="middle">Crear Reserva</text>
      </g>

      <g id="ver-calendario">
        <ellipse cx="600" cy="220" rx="80" ry="40" fill="white" stroke="black" strokeWidth="2"/>
        <text x="600" y="225" fontSize="12" textAnchor="middle">Ver Calendario</text>
      </g>

      <g id="verificar-pagos">
        <ellipse cx="400" cy="320" rx="80" ry="40" fill="white" stroke="black" strokeWidth="2"/>
        <text x="400" y="325" fontSize="12" textAnchor="middle">Verificar Pagos</text>
      </g>

      <g id="generar-reporte">
        <ellipse cx="600" cy="320" rx="80" ry="40" fill="white" stroke="black" strokeWidth="2"/>
        <text x="600" y="325" fontSize="12" textAnchor="middle">Generar Reporte</text>
      </g>

      {/* Associations */}
      <line x1="130" y1="150" x2="320" y2="120" stroke="black" strokeWidth="2"/>
      <line x1="130" y1="160" x2="520" y2="120" stroke="black" strokeWidth="2"/>
      <line x1="130" y1="180" x2="320" y2="220" stroke="black" strokeWidth="2"/>
      <line x1="130" y1="190" x2="520" y2="220" stroke="black" strokeWidth="2"/>
      <line x1="130" y1="200" x2="320" y2="320" stroke="black" strokeWidth="2"/>
      <line x1="130" y1="210" x2="520" y2="320" stroke="black" strokeWidth="2"/>
    </svg>
  );
}
