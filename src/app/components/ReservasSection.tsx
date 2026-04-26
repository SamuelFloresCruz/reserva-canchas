import { useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import type { Cancha, Cliente, Reserva } from "../lib/api";
import {
  crearReserva,
  getCanchas,
  getClientes,
  getReservasByFecha,
} from "../lib/api";
const HORARIOS = [
  { value: "07:00-09:00", label: "07:00 - 09:00" },
  { value: "10:00-12:00", label: "10:00 - 12:00" },
  { value: "14:00-16:00", label: "14:00 - 16:00" },
  { value: "17:00-19:00", label: "17:00 - 19:00" },
  { value: "20:00-22:00", label: "20:00 - 22:00" },
];
function toMinutes(time: string): number {
  const [hour, minute] = time.slice(0, 5).split(":").map(Number);
  return hour * 60 + minute;
}
function getTodayString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}
export default function ReservasSection() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [canchas, setCanchas] = useState<Cancha[]>([]);
  const [reservasFecha, setReservasFecha] = useState<Reserva[]>([]);
  const [selectedCliente, setSelectedCliente] = useState("");
  const [selectedCancha, setSelectedCancha] = useState("");
  const [selectedFecha, setSelectedFecha] = useState(getTodayString());
  const [selectedHorario, setSelectedHorario] = useState("");
  const [selectedCanchaCardId, setSelectedCanchaCardId] = useState<
    number | null
  >(null);
  const [monto, setMonto] = useState("50");
  const [estadoPago, setEstadoPago] = useState<"pendiente" | "pagado">(
    "pendiente",
  );
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        const [clientesData, canchasData] = await Promise.all([
          getClientes(),
          getCanchas(),
        ]);
        setClientes(clientesData);
        setCanchas(canchasData);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo cargar la informacion base",
        );
      } finally {
        setLoading(false);
      }
    };
    loadInitialData();
  }, []);
  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);
  useEffect(() => {
    if (!selectedFecha) {
      setReservasFecha([]);
      return;
    }
    const loadReservas = async () => {
      try {
        setError("");
        const reservas = await getReservasByFecha(selectedFecha);
        setReservasFecha(reservas);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo cargar la disponibilidad",
        );
      }
    };
    loadReservas();
    const pollId = window.setInterval(loadReservas, 30000);
    return () => {
      window.clearInterval(pollId);
    };
  }, [selectedFecha]);
  const hasConflict = (canchaId: number, inicio: string, fin: string) => {
    return reservasFecha.some((reserva) => {
      if (reserva.cancha_id !== canchaId) {
        return false;
      }
      const inicioReserva = reserva.hora_inicio.slice(0, 5);
      const finReserva = reserva.hora_fin.slice(0, 5);
      return inicio < finReserva && fin > inicioReserva;
    });
  };
  const isSelectedDateToday = selectedFecha === getTodayString();
  const todayString = getTodayString();
  const currentTimeMinutes = now.getHours() * 60 + now.getMinutes();
  const disponibilidadCanchas = useMemo(() => {
    return canchas.map((cancha) => {
      if (!selectedFecha) {
        return { ...cancha, disponible: cancha.activa };
      }
      if (selectedHorario) {
        const [inicioSeleccionado, finSeleccionado] =
          selectedHorario.split("-");
        const yaInicio =
          isSelectedDateToday &&
          currentTimeMinutes >= toMinutes(inicioSeleccionado);
        const conflicto = hasConflict(
          cancha.id,
          inicioSeleccionado,
          finSeleccionado,
        );
        return {
          ...cancha,
          disponible: cancha.activa && !conflicto && !yaInicio,
        };
      }
      const tieneAlMenosUnHorarioDisponible = HORARIOS.some((horario) => {
        const [inicio, fin] = horario.value.split("-");
        const yaInicio =
          isSelectedDateToday && currentTimeMinutes >= toMinutes(inicio);
        if (yaInicio) {
          return false;
        }
        return !hasConflict(cancha.id, inicio, fin);
      });
      return {
        ...cancha,
        disponible: cancha.activa && tieneAlMenosUnHorarioDisponible,
      };
    });
  }, [
    canchas,
    currentTimeMinutes,
    isSelectedDateToday,
    reservasFecha,
    selectedFecha,
    selectedHorario,
  ]);
  const reservasCanchaSeleccionada = useMemo(() => {
    if (!selectedCanchaCardId || !selectedFecha) {
      return [];
    }
    return reservasFecha
      .filter((reserva) => reserva.cancha_id === selectedCanchaCardId)
      .sort((a, b) => toMinutes(a.hora_inicio) - toMinutes(b.hora_inicio));
  }, [reservasFecha, selectedCanchaCardId, selectedFecha]);
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setMessage("");
    setError("");
    if (
      !selectedCliente ||
      !selectedCancha ||
      !selectedFecha ||
      !selectedHorario
    ) {
      setError(
        "Completa todos los campos obligatorios para registrar la reserva",
      );
      return;
    }
    if (selectedFecha < todayString) {
      setError("No se permiten reservas con fecha anterior a hoy");
      return;
    }
    const [horarioInicio, horarioFin] = selectedHorario.split("-");
    const canchaDisponible = disponibilidadCanchas.find(
      (cancha) => cancha.id === Number(selectedCancha),
    );
    if (!canchaDisponible?.disponible) {
      setError(
        "La cancha ya no esta disponible para ese horario. Actualiza la seleccion.",
      );
      return;
    }
    try {
      setSubmitting(true);
      await crearReserva({
        clienteId: Number(selectedCliente),
        canchaId: Number(selectedCancha),
        fecha: selectedFecha,
        horarioInicio,
        horarioFin,
        monto: Number(monto),
        estadoPago,
      });
      setMessage("Reserva registrada correctamente");
      const reservasActualizadas = await getReservasByFecha(selectedFecha);
      setReservasFecha(reservasActualizadas);
      setSelectedCliente("");
      setSelectedFecha(todayString);
      setSelectedCancha("");
      setSelectedHorario("");
      setSelectedCanchaCardId(null);
      setMonto("50");
      setEstadoPago("pendiente");
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "No se pudo registrar la reserva",
      );
    } finally {
      setSubmitting(false);
    }
  };
  if (loading) {
    return <p className="text-gray-600">Cargando datos iniciales...</p>;
  }
  return (
    <div>
      {" "}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Nueva Reserva
      </h2>{" "}
      {error ? (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}{" "}
      {message ? (
        <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
          {message}
        </p>
      ) : null}{" "}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {" "}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          {" "}
          <h3 className="text-lg font-semibold mb-4">
            Datos de la Reserva
          </h3>{" "}
          <form className="space-y-4" onSubmit={handleSubmit}>
            {" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Seleccionar Cliente
              </label>{" "}
              <select
                value={selectedCliente}
                onChange={(e) => setSelectedCliente(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                {" "}
                <option value="">-- Seleccione un cliente --</option>{" "}
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {" "}
                    {cliente.nombre}{" "}
                  </option>
                ))}{" "}
              </select>{" "}
            </div>{" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha
              </label>{" "}
              <input
                type="date"
                value={selectedFecha}
                onChange={(e) => setSelectedFecha(e.target.value)}
                min={todayString}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Horario
              </label>{" "}
              <select
                value={selectedHorario}
                onChange={(e) => setSelectedHorario(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                <option value="">-- Seleccione un horario --</option>{" "}
                {HORARIOS.map((horario) => (
                  <option key={horario.value} value={horario.value}>
                    {" "}
                    {horario.label}{" "}
                  </option>
                ))}{" "}
              </select>{" "}
            </div>{" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cancha
              </label>{" "}
              <select
                value={selectedCancha}
                onChange={(e) => setSelectedCancha(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                {" "}
                <option value="">-- Seleccione una cancha --</option>{" "}
                {disponibilidadCanchas.map((cancha) => (
                  <option
                    key={cancha.id}
                    value={cancha.id}
                    disabled={!cancha.disponible}
                  >
                    {" "}
                    {cancha.nombre} - {cancha.tipo}{" "}
                    {!cancha.disponible && "(Ocupada en ese horario)"}{" "}
                  </option>
                ))}{" "}
              </select>{" "}
            </div>{" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Monto ($)
              </label>{" "}
              <input
                type="number"
                value={monto}
                onChange={(e) => setMonto(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              />{" "}
            </div>{" "}
            <div>
              {" "}
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Estado del Pago
              </label>{" "}
              <select
                value={estadoPago}
                onChange={(e) =>
                  setEstadoPago(e.target.value as "pendiente" | "pagado")
                }
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
              >
                {" "}
                <option value="pendiente">Pendiente</option>{" "}
                <option value="pagado">Pagado</option>{" "}
              </select>{" "}
            </div>{" "}
            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-4 px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg transition-colors disabled:opacity-60"
            >
              {" "}
              {submitting ? "Guardando..." : "Confirmar Reserva"}{" "}
            </button>{" "}
          </form>{" "}
        </div>{" "}
        <div className="bg-white rounded-lg shadow-md p-6">
          {" "}
          <h3 className="text-lg font-semibold mb-4">
            Canchas Disponibles
          </h3>{" "}
          <div className="space-y-3">
            {" "}
            {disponibilidadCanchas.map((cancha) => (
              <div
                key={cancha.id}
                onClick={() => {
                  setSelectedCanchaCardId(cancha.id);
                  setSelectedCancha(String(cancha.id));
                }}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${selectedCanchaCardId === cancha.id ? "ring-2 ring-blue-400 " : ""} ${cancha.disponible ? "border-green-200 bg-green-50 hover:border-green-400" : "border-red-200 bg-red-50 opacity-60"}`}
              >
                {" "}
                <div className="flex items-center justify-between">
                  {" "}
                  <div>
                    {" "}
                    <p className="font-semibold text-gray-800">
                      {cancha.nombre}
                    </p>{" "}
                    <p className="text-sm text-gray-600">{cancha.tipo}</p>{" "}
                  </div>{" "}
                  <div
                    className={`px-2 py-1 rounded-full text-xs font-medium ${cancha.disponible ? "bg-green-500 text-white" : "bg-red-500 text-white"}`}
                  >
                    {" "}
                    {cancha.disponible ? "Disponible" : "No disponible"}{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            ))}{" "}
          </div>{" "}
          <div className="mt-6 border-t pt-4">
            {" "}
            <h4 className="font-semibold text-gray-800">
              Reservas del dia por cancha
            </h4>{" "}
            {!selectedFecha ? (
              <p className="text-sm text-gray-600 mt-2">
              </p>
            ) : !selectedCanchaCardId ? (
              <p className="text-sm text-gray-600 mt-2">
                Haz clic en una cancha para ver su detalle.
              </p>
            ) : reservasCanchaSeleccionada.length === 0 ? (
              <p className="text-sm text-green-700 mt-2">
                Sin reservas para esta cancha en la fecha seleccionada.
              </p>
            ) : (
              <ul className="mt-3 space-y-2">
                {" "}
                {reservasCanchaSeleccionada.map((reserva) => {
                  const inicio = reserva.hora_inicio.slice(0, 5);
                  const fin = reserva.hora_fin.slice(0, 5);
                  const inicioMin = toMinutes(inicio);
                  const finMin = toMinutes(fin);
                  const estadoTemporal =
                    isSelectedDateToday && currentTimeMinutes >= finMin
                      ? "Finalizada"
                      : isSelectedDateToday && currentTimeMinutes >= inicioMin
                        ? "En curso"
                        : "Programada";
                  return (
                    <li
                      key={reserva.id}
                      className="rounded-lg bg-gray-50 p-3 border border-gray-200"
                    >
                      {" "}
                      <p className="text-sm font-medium text-gray-800">
                        {" "}
                        {inicio} - {fin} | {reserva.cliente_nombre}{" "}
                      </p>{" "}
                      <p className="text-xs text-gray-600 mt-1">
                        {" "}
                        Pago: {reserva.estado_pago} | Estado:{" "}
                        {estadoTemporal}{" "}
                      </p>{" "}
                    </li>
                  );
                })}{" "}
              </ul>
            )}{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
