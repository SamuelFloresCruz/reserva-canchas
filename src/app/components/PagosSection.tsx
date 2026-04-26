import { useEffect, useMemo, useState } from "react";
import { actualizarEstadoPago, getPagos, type Pago } from "../lib/api";
type EstadoPago = "Pagado" | "Pendiente";
export default function PagosSection() {
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [selectedPagoId, setSelectedPagoId] = useState<number | null>(null);
  const [nuevoEstado, setNuevoEstado] = useState<EstadoPago>("Pendiente");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    const loadPagos = async () => {
      try {
        setError("");
        const pagosData = await getPagos();
        setPagos(pagosData);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo cargar la lista de pagos",
        );
      } finally {
        setLoading(false);
      }
    };
    loadPagos();
  }, []);
  const totalPagado = useMemo(
    () =>
      pagos
        .filter((p) => p.estado === "Pagado")
        .reduce((sum, p) => sum + p.monto, 0),
    [pagos],
  );
  const totalPendiente = useMemo(
    () =>
      pagos
        .filter((p) => p.estado === "Pendiente")
        .reduce((sum, p) => sum + p.monto, 0),
    [pagos],
  );
  const pagoSeleccionado = useMemo(
    () => pagos.find((p) => p.id === selectedPagoId) ?? null,
    [pagos, selectedPagoId],
  );
  const handleSeleccionPago = (pago: Pago) => {
    setSelectedPagoId(pago.id);
    setNuevoEstado(pago.estado);
  };
  const handleEditarEstado = async () => {
    if (!selectedPagoId) {
      return;
    }
    try {
      setSaving(true);
      setError("");
      setMessage("");
      const pagoActualizado = await actualizarEstadoPago(
        selectedPagoId,
        nuevoEstado,
      );
      setPagos((prev) =>
        prev.map((pago) =>
          pago.id === selectedPagoId ? pagoActualizado : pago,
        ),
      );
      setMessage("Estado de pago actualizado correctamente");
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "No se pudo actualizar el estado del pago",
      );
    } finally {
      setSaving(false);
    }
  };
  if (loading) {
    return <p className="text-gray-600">Cargando pagos...</p>;
  }
  return (
    <div>
      {" "}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Gestión de Pagos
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
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        {" "}
        <div className="bg-white rounded-lg shadow-md p-6">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-gray-600">Total Recaudado</p>{" "}
              <p className="text-3xl font-bold text-green-600">
                ${totalPagado}
              </p>{" "}
            </div>{" "}
            <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
              {" "}
              <svg
                className="w-6 h-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {" "}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />{" "}
              </svg>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="bg-white rounded-lg shadow-md p-6">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-gray-600">Pagos Pendientes</p>{" "}
              <p className="text-3xl font-bold text-yellow-600">
                ${totalPendiente}
              </p>{" "}
            </div>{" "}
            <div className="w-12 h-12 bg-yellow-100 rounded-full flex items-center justify-center">
              {" "}
              <svg
                className="w-6 h-6 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {" "}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />{" "}
              </svg>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
        <div className="bg-white rounded-lg shadow-md p-6">
          {" "}
          <div className="flex items-center justify-between">
            {" "}
            <div>
              {" "}
              <p className="text-sm text-gray-600">Total Reservas</p>{" "}
              <p className="text-3xl font-bold text-blue-600">
                {pagos.length}
              </p>{" "}
            </div>{" "}
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              {" "}
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                {" "}
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />{" "}
              </svg>{" "}
            </div>{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {" "}
        <table className="w-full">
          {" "}
          <thead className="bg-gray-50">
            {" "}
            <tr>
              {" "}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                ID
              </th>{" "}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cliente
              </th>{" "}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Cancha
              </th>{" "}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Fecha
              </th>{" "}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Monto
              </th>{" "}
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Estado
              </th>{" "}
            </tr>{" "}
          </thead>{" "}
          <tbody className="bg-white divide-y divide-gray-200">
            {" "}
            {pagos.map((pago) => (
              <tr
                key={pago.id}
                onClick={() => handleSeleccionPago(pago)}
                className={`hover:bg-gray-50 cursor-pointer ${selectedPagoId === pago.id ? "bg-blue-50" : ""}`}
              >
                {" "}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {pago.id}
                </td>{" "}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {pago.cliente}
                </td>{" "}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {pago.cancha}
                </td>{" "}
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                  {pago.fecha}
                </td>{" "}
                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">
                  ${pago.monto}
                </td>{" "}
                <td className="px-6 py-4 whitespace-nowrap">
                  {" "}
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${pago.estado === "Pagado" ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}`}
                  >
                    {" "}
                    {pago.estado}{" "}
                  </span>{" "}
                </td>{" "}
              </tr>
            ))}{" "}
          </tbody>{" "}
        </table>{" "}
      </div>{" "}
      <div className="mt-4 flex items-center justify-start gap-3">
        {" "}
        <select
          value={nuevoEstado}
          onChange={(event) => setNuevoEstado(event.target.value as EstadoPago)}
          disabled={!pagoSeleccionado}
          className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 disabled:bg-gray-100"
        >
          {" "}
          <option value="Pagado">Pagado</option>{" "}
          <option value="Pendiente">Pendiente</option>{" "}
        </select>{" "}
        <button
          type="button"
          onClick={handleEditarEstado}
          disabled={!pagoSeleccionado || saving}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-60"
        >
          {" "}
          {saving ? "Guardando..." : "Guardar"}{" "}
        </button>{" "}
      </div>{" "}
      <p className="mt-2 text-sm text-gray-600">
        {" "}
        {pagoSeleccionado
          ? `Pago seleccionado: #${pagoSeleccionado.id} - ${pagoSeleccionado.cliente}`
          : ""}{" "}
      </p>{" "}
    </div>
  );
}
