import { useEffect, useMemo, useState } from "react";
import { getReservasByRango, type Reserva } from "../lib/api";

function formatDateInput(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date: Date): string {
  return new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}
export default function CalendarioSection() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [reservasMes, setReservasMes] = useState<Reserva[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const loadReservasMes = async () => {
      setLoading(true);
      setError("");
      try {
        const year = selectedDate.getFullYear();
        const month = selectedDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const data = await getReservasByRango(
          formatDateInput(firstDay),
          formatDateInput(lastDay),
        );
        setReservasMes(data);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo cargar el calendario",
        );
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
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
  ];
  const weekdayNames = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];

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
    () =>
      (reservasPorDia.get(selectedDateKey) ?? [])
        .slice()
        .sort((a, b) => a.hora_inicio.localeCompare(b.hora_inicio)),
    [reservasPorDia, selectedDateKey],
  );

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-gray-800">
        Calendario de Reservas
      </h2>

      {error ? (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="mx-auto max-w-3xl rounded-2xl border border-emerald-100 bg-gradient-to-b from-white to-emerald-50/40 p-4 shadow-sm md:p-5 lg:mx-0">
            <div className="mb-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() =>
                  setSelectedDate(
                    new Date(
                      selectedDate.getFullYear(),
                      selectedDate.getMonth() - 1,
                    ),
                  )
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-white text-emerald-700 transition-colors hover:bg-emerald-50"
                aria-label="Mes anterior"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 19l-7-7 7-7"
                  />
                </svg>
              </button>

              <h3 className="text-base font-semibold tracking-wide text-gray-800 md:text-lg">
                {monthNames[selectedDate.getMonth()]} {selectedDate.getFullYear()}
              </h3>

              <button
                type="button"
                onClick={() =>
                  setSelectedDate(
                    new Date(
                      selectedDate.getFullYear(),
                      selectedDate.getMonth() + 1,
                    ),
                  )
                }
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-emerald-200 bg-white text-emerald-700 transition-colors hover:bg-emerald-50"
                aria-label="Mes siguiente"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 5l7 7-7 7"
                  />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {weekdayNames.map((day) => (
                <div
                  key={day}
                  className="py-1 text-center text-[11px] font-semibold uppercase tracking-wider text-emerald-700/80"
                >
                  {day}
                </div>
              ))}

              {getDaysInMonth().map((day, index) => {
                if (!day) {
                  return <div key={index} className="h-11 sm:h-12" />;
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
                    className={`group h-11 rounded-xl border text-sm transition-all sm:h-12 ${
                      isSelected
                        ? "border-emerald-700 bg-emerald-600 font-semibold text-white shadow-sm"
                        : "border-emerald-100 bg-white text-gray-700 hover:-translate-y-0.5 hover:border-emerald-300 hover:bg-emerald-50"
                    }`}
                  >
                    <span className="flex h-full flex-col items-center justify-center leading-tight">
                      <span>{day}</span>
                      {totalReservasDia > 0 ? (
                        <span
                          className={`mt-0.5 text-[10px] ${
                            isSelected ? "text-emerald-100" : "text-emerald-700"
                          }`}
                        >
                          {totalReservasDia} res
                        </span>
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="mb-1 text-lg font-semibold text-gray-800">Reservas del dia</h3>
          <p className="mb-4 text-sm text-gray-600">{formatDisplayDate(selectedDate)}</p>

          {loading ? (
            <p className="text-sm text-gray-600">Cargando reservas...</p>
          ) : null}

          {!loading && reservasDelDia.length === 0 ? (
            <p className="text-sm text-gray-600">
              No hay reservas para la fecha seleccionada.
            </p>
          ) : null}

          <div className="space-y-2.5">
            {reservasDelDia.map((reserva) => {
              const estado =
                reserva.estado_pago === "pagado" ? "Pagado" : "Pendiente";

              return (
                <div
                  key={reserva.id}
                  className="rounded-xl border border-gray-200 bg-gray-50 p-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-gray-800">
                        {reserva.hora_inicio.slice(0, 5)} - {reserva.hora_fin.slice(0, 5)}
                      </p>
                      <p className="mt-1 text-xs text-gray-600">{reserva.cancha_nombre}</p>
                      <p className="text-xs text-gray-600">{reserva.cliente_nombre}</p>
                    </div>

                    <span
                      className={`rounded-full px-2 py-1 text-xs font-medium ${
                        estado === "Pagado"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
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
