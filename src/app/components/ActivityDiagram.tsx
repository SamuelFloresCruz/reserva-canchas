export default function ActivityDiagram() {
  return (
    <svg width="600" height="900" viewBox="0 0 600 900" className="mx-auto">
      {/* Start Node */}
      <circle cx="300" cy="40" r="15" fill="black"/>

      {/* Activity: Iniciar sesión */}
      <rect x="200" y="80" width="200" height="50" rx="25" fill="#bbdefb" stroke="black" strokeWidth="2"/>
      <text x="300" y="110" fontSize="12" textAnchor="middle">Iniciar sesión en el sistema</text>

      {/* Activity: Registrar o seleccionar cliente */}
      <rect x="200" y="160" width="200" height="50" rx="25" fill="#c5e1a5" stroke="black" strokeWidth="2"/>
      <text x="300" y="180" fontSize="12" textAnchor="middle">Registrar o seleccionar</text>
      <text x="300" y="195" fontSize="12" textAnchor="middle">el cliente</text>

      {/* Activity: Consultar disponibilidad */}
      <rect x="200" y="240" width="200" height="50" rx="25" fill="#fff9c4" stroke="black" strokeWidth="2"/>
      <text x="300" y="260" fontSize="12" textAnchor="middle">Consultar disponibilidad</text>
      <text x="300" y="275" fontSize="12" textAnchor="middle">de canchas</text>

      {/* Activity: Seleccionar horario */}
      <rect x="200" y="320" width="200" height="50" rx="25" fill="#f8bbd0" stroke="black" strokeWidth="2"/>
      <text x="300" y="340" fontSize="12" textAnchor="middle">Seleccionar el horario</text>
      <text x="300" y="355" fontSize="12" textAnchor="middle">disponible</text>

      {/* Activity: Registrar la reserva */}
      <rect x="200" y="400" width="200" height="50" rx="25" fill="#d1c4e9" stroke="black" strokeWidth="2"/>
      <text x="300" y="420" fontSize="12" textAnchor="middle">Registrar la reserva</text>
      <text x="300" y="435" fontSize="12" textAnchor="middle">en el sistema</text>

      {/* Activity: Confirmar y notificar */}
      <rect x="200" y="480" width="200" height="50" rx="25" fill="#ffccbc" stroke="black" strokeWidth="2"/>
      <text x="300" y="500" fontSize="12" textAnchor="middle">Confirmar la reserva y</text>
      <text x="300" y="515" fontSize="12" textAnchor="middle">notificar al cliente</text>

      {/* End Node */}
      <circle cx="300" cy="570" r="15" fill="none" stroke="black" strokeWidth="2"/>
      <circle cx="300" cy="570" r="10" fill="black"/>

      {/* Flow Arrows */}
      <line x1="300" y1="55" x2="300" y2="80" stroke="black" strokeWidth="2" markerEnd="url(#arrowhead)"/>
      <line x1="300" y1="130" x2="300" y2="160" stroke="black" strokeWidth="2" markerEnd="url(#arrowhead)"/>
      <line x1="300" y1="210" x2="300" y2="240" stroke="black" strokeWidth="2" markerEnd="url(#arrowhead)"/>
      <line x1="300" y1="290" x2="300" y2="320" stroke="black" strokeWidth="2" markerEnd="url(#arrowhead)"/>
      <line x1="300" y1="370" x2="300" y2="400" stroke="black" strokeWidth="2" markerEnd="url(#arrowhead)"/>
      <line x1="300" y1="450" x2="300" y2="480" stroke="black" strokeWidth="2" markerEnd="url(#arrowhead)"/>
      <line x1="300" y1="530" x2="300" y2="555" stroke="black" strokeWidth="2" markerEnd="url(#arrowhead)"/>

      {/* Arrow Marker Definition */}
      <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="10" refX="9" refY="3" orient="auto">
          <polygon points="0 0, 10 3, 0 6" fill="black"/>
        </marker>
      </defs>

      {/* Legend */}
      <g transform="translate(50, 650)">
        <text x="0" y="0" fontSize="14" fontWeight="bold">Flujo del Proceso:</text>
        <text x="0" y="25" fontSize="11" fill="#666">1. Iniciar sesión en el sistema</text>
        <text x="0" y="45" fontSize="11" fill="#666">2. Registrar o seleccionar el cliente</text>
        <text x="0" y="65" fontSize="11" fill="#666">3. Consultar disponibilidad de canchas</text>
        <text x="0" y="85" fontSize="11" fill="#666">4. Seleccionar el horario disponible</text>
        <text x="0" y="105" fontSize="11" fill="#666">5. Registrar la reserva en el sistema</text>
        <text x="0" y="125" fontSize="11" fill="#666">6. Confirmar la reserva y notificar al cliente</text>
        <text x="0" y="145" fontSize="11" fill="#666">7. Fin del proceso</text>
      </g>
    </svg>
  );
}
