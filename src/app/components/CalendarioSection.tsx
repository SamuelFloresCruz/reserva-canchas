import { useEffect, useMemo, useState } from 'react';
import { getReservasByRango, type Reserva } from '../lib/api';

function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date: Date): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export default function CalendarioSection() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [reservasMes, setReservasMes] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadReservasMes = async () => {
      setLoading(true);
      setError('');
      try {
        const year = selectedDate.getFullYear();
        const month = selectedDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const data = await getReservasByRango(formatDateInput(firstDay), formatDateInput(lastDay));
        setReservasMes(data);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : 'No se pudo cargar el calendario');
      } finally {
        setLoading(false);
      }
    };

    loadReservasMes();
  }, [selectedDate]);

  const getDaysInMonth = () => {
    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const days = [];

    for (let i = 0; i < firstDay.getDay(); i++) {
      days.push(null);
    }

    for (let i = 1; i <= lastDay.getDate(); i++) {
      days.push(i);
    }

    return days;
  };

  const monthNames = [
    'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
    'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
  ];

  const reservasPorDia = useMemo(() => {
    const grouped = new Map<string, Reserva[]>();
    for (const reserva of reservasMes) {
      const dayKey = reserva.fecha.slice(0, 10);
      const current = grouped.get(dayKey) ?? [];
      current.push(reserva);
      grouped.set(dayKey, current);
    }
    return grouped;
  }, [reservasMes]);

  const selectedDateKey = formatDateInput(selectedDate);
  const reservasDelDia = useMemo(
    () => (reservasPorDia.get(selectedDateKey) ?? []).slice().sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio)),
    [reservasPorDia, selectedDateKey],
  );

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Calendario de Reservas</h2>

      {error ? <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p> : null}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendario */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1))}
              className="px-3 py-1 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <h3 className="text-xl font-semibold">
              {monthNames[selectedDate.getMonth()]} {selectedDate.getFullYear()}
            </h3>
            <button
              onClick={() => setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1))}
              className="px-3 py-1 hover:bg-gray-100 rounded-lg"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map((day) => (
              <div key={day} className="text-center font-semibold text-gray-600 py-2">
                {day}
              </div>
            ))}

            {getDaysInMonth().map((day, index) => {
              if (!day) {
                return <div key={index} className="aspect-square" />;
              }

              const year = selectedDate.getFullYear();
              const month = selectedDate.getMonth();
              const dayDate = new Date(year, month, day);
              const dayKey = formatDateInput(dayDate);
              const totalReservasDia = (reservasPorDia.get(dayKey) ?? []).length;
              const isSelected = dayKey === selectedDateKey;

              return (
                <button
                  type="button"
                  key={index}
                  onClick={() => setSelectedDate(dayDate)}
                  className={`aspect-square rounded-lg border transition-colors p-1 ${
                    isSelected
                      ? 'bg-green-500 text-white border-green-600 font-bold'
                      : 'bg-gray-50 hover:bg-green-100 border-gray-200'
                  }`}
                >
                  <div className="flex h-full flex-col items-center justify-center">
                    <span>{day}</span>
                    {totalReservasDia > 0 ? (
                      <span className={`text-[10px] ${isSelected ? 'text-green-50' : 'text-green-700'}`}>
                        {totalReservasDia} res.
                      </span>
                    ) : null}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Reservas del Día */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Reservas del Día</h3>
          <p className="text-sm text-gray-600 mb-4">{formatDisplayDate(selectedDate)}</p>

          {loading ? <p className="text-sm text-gray-600">Cargando reservas...</p> : null}

          {!loading && reservasDelDia.length === 0 ? (
            <p className="text-sm text-gray-600">No hay reservas para la fecha seleccionada.</p>
          ) : null}

          <div className="space-y-3">
            {reservasDelDia.map((reserva) => {
              const estado = reserva.estado_pago === 'pagado' ? 'Pagado' : 'Pendiente';
              return (
                <div key={reserva.id} className="p-3 bg-gray-50 rounded-lg border border-gray-200">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-sm text-gray-800">
                        {reserva.hora_inicio.slice(0, 5)} - {reserva.hora_fin.slice(0, 5)}
                      </p>
                      <p className="text-xs text-gray-600 mt-1">{reserva.cancha_nombre}</p>
                      <p className="text-xs text-gray-600">{reserva.cliente_nombre}</p>
                    </div>
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        estado === 'Pagado' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      {estado}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
