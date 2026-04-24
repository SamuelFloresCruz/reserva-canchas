export default function ClassDiagram() {
  return (
    <svg width="900" height="500" viewBox="0 0 900 500" className="mx-auto">
      {/* Cliente Class */}
      <g id="cliente">
        <rect x="50" y="150" width="200" height="180" fill="white" stroke="black" strokeWidth="2"/>
        <rect x="50" y="150" width="200" height="40" fill="#e3f2fd" stroke="black" strokeWidth="2"/>
        <text x="150" y="175" fontSize="14" fontWeight="bold" textAnchor="middle">Cliente</text>
        <line x1="50" y1="190" x2="250" y2="190" stroke="black" strokeWidth="2"/>
        <text x="60" y="210" fontSize="12">- id: int</text>
        <text x="60" y="230" fontSize="12">- nombre: string</text>
        <text x="60" y="250" fontSize="12">- teléfono: string</text>
        <text x="60" y="270" fontSize="12">- correo: string</text>
        <line x1="50" y1="280" x2="250" y2="280" stroke="black" strokeWidth="2"/>
        <text x="60" y="300" fontSize="12">+ obtenerDatos()</text>
        <text x="60" y="320" fontSize="12">+ actualizarDatos()</text>
      </g>

      {/* Reserva Class */}
      <g id="reserva">
        <rect x="350" y="150" width="200" height="200" fill="white" stroke="black" strokeWidth="2"/>
        <rect x="350" y="150" width="200" height="40" fill="#fff9c4" stroke="black" strokeWidth="2"/>
        <text x="450" y="175" fontSize="14" fontWeight="bold" textAnchor="middle">Reserva</text>
        <line x1="350" y1="190" x2="550" y2="190" stroke="black" strokeWidth="2"/>
        <text x="360" y="210" fontSize="12">- id: int</text>
        <text x="360" y="230" fontSize="12">- fecha: date</text>
        <text x="360" y="250" fontSize="12">- horario: string</text>
        <text x="360" y="270" fontSize="12">- estado: string</text>
        <text x="360" y="290" fontSize="12">- monto: float</text>
        <line x1="350" y1="300" x2="550" y2="300" stroke="black" strokeWidth="2"/>
        <text x="360" y="320" fontSize="12">+ crearReserva()</text>
        <text x="360" y="340" fontSize="12">+ cancelarReserva()</text>
      </g>

      {/* Cancha Class */}
      <g id="cancha">
        <rect x="650" y="150" width="200" height="180" fill="white" stroke="black" strokeWidth="2"/>
        <rect x="650" y="150" width="200" height="40" fill="#c8e6c9" stroke="black" strokeWidth="2"/>
        <text x="750" y="175" fontSize="14" fontWeight="bold" textAnchor="middle">Cancha</text>
        <line x1="650" y1="190" x2="850" y2="190" stroke="black" strokeWidth="2"/>
        <text x="660" y="210" fontSize="12">- id: int</text>
        <text x="660" y="230" fontSize="12">- nombre: string</text>
        <text x="660" y="250" fontSize="12">- tipo: string</text>
        <text x="660" y="270" fontSize="12">- capacidad: int</text>
        <line x1="650" y1="280" x2="850" y2="280" stroke="black" strokeWidth="2"/>
        <text x="660" y="300" fontSize="12">+ verificarDisponibilidad()</text>
        <text x="660" y="320" fontSize="12">+ obtenerDatos()</text>
      </g>

      {/* Association Cliente - Reserva */}
      <line x1="250" y1="240" x2="350" y2="240" stroke="black" strokeWidth="2"/>
      <text x="270" y="230" fontSize="12">1</text>
      <text x="330" y="230" fontSize="12">*</text>
      <text x="280" y="260" fontSize="11" fill="#666">realiza</text>
      <polygon points="350,240 340,235 340,245" fill="black"/>

      {/* Association Cancha - Reserva */}
      <line x1="650" y1="240" x2="550" y2="240" stroke="black" strokeWidth="2"/>
      <text x="630" y="230" fontSize="12">1</text>
      <text x="560" y="230" fontSize="12">*</text>
      <text x="580" y="260" fontSize="11" fill="#666">tiene</text>
      <polygon points="550,240 560,235 560,245" fill="black"/>
    </svg>
  );
}
