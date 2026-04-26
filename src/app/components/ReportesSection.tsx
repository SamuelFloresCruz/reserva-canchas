import { useEffect, useMemo, useState } from "react";
import { getPagos, type Pago } from "../lib/api";
interface ResumenMes {
  mes: string;
  total: number;
}
interface ResumenCancha {
  cancha: string;
  total: number;
}
function parseFechaPago(fecha: string): Date {
  const [day, month, year] = fecha.split("/").map(Number);
  return new Date(year, month - 1, day);
}
export default function ReportesSection() {
  const [pagos, setPagos] = useState<Pago[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    const loadReportes = async () => {
      try {
        setError("");
        const data = await getPagos();
        setPagos(data);
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "No se pudo cargar la informacion de reportes",
        );
      } finally {
        setLoading(false);
      }
    };
    loadReportes();
  }, []);
  const ingresosPorMes = useMemo(() => {
    const monthMap = new Map<string, number>();
    for (const pago of pagos) {
      const fecha = parseFechaPago(pago.fecha);
      const monthKey = `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}`;
      const current = monthMap.get(monthKey) ?? 0;
      monthMap.set(monthKey, current + Number(pago.monto));
    }
    return Array.from(monthMap.entries())
      .sort((a, b) => b[0].localeCompare(a[0]))
      .slice(0, 3)
      .map(([monthKey, total]) => {
        const [year, month] = monthKey.split("-").map(Number);
        const label = new Intl.DateTimeFormat("es-ES", {
          month: "long",
          year: "numeric",
        }).format(new Date(year, month - 1, 1));
        return {
          mes: label.charAt(0).toUpperCase() + label.slice(1),
          total,
        } as ResumenMes;
      });
  }, [pagos]);
  const canchasMasReservadas = useMemo(() => {
    const canchaMap = new Map<string, number>();
    for (const pago of pagos) {
      const current = canchaMap.get(pago.cancha) ?? 0;
      canchaMap.set(pago.cancha, current + 1);
    }
    return Array.from(canchaMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([cancha, total]) => ({ cancha, total }) as ResumenCancha);
  }, [pagos]);
  const maxReservasCancha = canchasMasReservadas[0]?.total ?? 1;
  if (loading) {
    return <p className="text-gray-600">Cargando reportes...</p>;
  }
  return (
    <div>
      {" "}
      <h2 className="text-2xl font-bold text-gray-800 mb-6">
        Reportes y Estadísticas
      </h2>{" "}
      {error ? (
        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {error}
        </p>
      ) : null}{" "}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        {" "}
        <div className="bg-white rounded-lg shadow-md p-6">
          {" "}
          <h3 className="text-lg font-semibold mb-4">Ingresos por Mes</h3>{" "}
          <div className="space-y-3">
            {" "}
            {ingresosPorMes.length === 0 ? (
              <p className="text-sm text-gray-600">
                No hay pagos registrados para mostrar ingresos.
              </p>
            ) : (
              ingresosPorMes.map((item, index) => (
                <div
                  key={item.mes}
                  className={`flex items-center justify-between p-3 rounded-lg ${index === 0 ? "bg-green-50" : "bg-gray-50"}`}
                >
                  {" "}
                  <span className="text-sm font-medium text-gray-700">
                    {item.mes}
                  </span>{" "}
                  <span
                    className={`text-lg font-bold ${index === 0 ? "text-green-600" : "text-gray-600"}`}
                  >
                    {" "}
                    ${item.total.toFixed(2)}{" "}
                  </span>{" "}
                </div>
              ))
            )}{" "}
          </div>{" "}
        </div>{" "}
        <div className="bg-white rounded-lg shadow-md p-6">
          {" "}
          <h3 className="text-lg font-semibold mb-4">
            Canchas Más Reservadas
          </h3>{" "}
          <div className="space-y-3">
            {" "}
            {canchasMasReservadas.length === 0 ? (
              <p className="text-sm text-gray-600">
                No hay reservas para mostrar ranking de canchas.
              </p>
            ) : (
              canchasMasReservadas.map((item, index) => {
                const width = Math.max(
                  8,
                  Math.round((item.total / maxReservasCancha) * 100),
                );
                return (
                  <div
                    key={item.cancha}
                    className={`p-3 rounded-lg ${index === 0 ? "bg-blue-50" : "bg-gray-50"}`}
                  >
                    {" "}
                    <div className="flex items-center justify-between mb-1">
                      {" "}
                      <span className="text-sm font-medium text-gray-700">
                        {item.cancha}
                      </span>{" "}
                      <span
                        className={`text-sm font-bold ${index === 0 ? "text-blue-600" : "text-gray-600"}`}
                      >
                        {" "}
                        {item.total} reservas{" "}
                      </span>{" "}
                    </div>{" "}
                    <div
                      className={`w-full rounded-full h-2 ${index === 0 ? "bg-blue-200" : "bg-gray-200"}`}
                    >
                      {" "}
                      <div
                        className={`h-2 rounded-full ${index === 0 ? "bg-blue-600" : "bg-gray-600"}`}
                        style={{ width: `${width}%` }}
                      ></div>{" "}
                    </div>{" "}
                  </div>
                );
              })
            )}{" "}
          </div>{" "}
        </div>{" "}
      </div>{" "}
    </div>
  );
}
