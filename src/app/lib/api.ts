export interface Cliente {
  id: number;
  nombre: string;
  telefono: string | null;
  correo: string | null;
  reservas?: number;
}

export interface ClientePayload {
  nombre: string;
  telefono?: string;
  correo?: string;
}

export interface Cancha {
  id: number;
  nombre: string;
  tipo: string;
  activa: boolean;
}

export interface Reserva {
  id: number;
  fecha: string;
  hora_inicio: string;
  hora_fin: string;
  monto: string;
  estado_pago: 'pendiente' | 'pagado';
  cancha_id: number;
  cancha_nombre: string;
  cliente_id: number;
  cliente_nombre: string;
}

export interface Pago {
  id: number;
  cliente: string;
  cancha: string;
  fecha: string;
  monto: number;
  estado: 'Pagado' | 'Pendiente';
}

export interface NuevaReservaPayload {
  clienteId: number;
  canchaId: number;
  fecha: string;
  horarioInicio: string;
  horarioFin: string;
  monto: number;
  estadoPago: 'pendiente' | 'pagado';
}

const API_BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers ?? {}),
    },
    ...options,
  });

  if (!response.ok) {
    let message = `Error HTTP ${response.status}`;
    try {
      const errorBody = (await response.json()) as { message?: string };
      if (errorBody.message) {
        message = errorBody.message;
      }
    } catch {
      // Keep default message when the body is not JSON.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getClientes(): Promise<Cliente[]> {
  return fetchJson<Cliente[]>('/api/clientes');
}

export function crearCliente(payload: ClientePayload): Promise<Cliente> {
  return fetchJson<Cliente>('/api/clientes', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function actualizarCliente(id: number, payload: ClientePayload): Promise<Cliente> {
  return fetchJson<Cliente>(`/api/clientes/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
}

export async function eliminarCliente(id: number): Promise<void> {
  await fetchJson<unknown>(`/api/clientes/${id}`, {
    method: 'DELETE',
  });
}

export function getCanchas(): Promise<Cancha[]> {
  return fetchJson<Cancha[]>('/api/canchas');
}

export function getReservasByFecha(fecha: string): Promise<Reserva[]> {
  return fetchJson<Reserva[]>(`/api/reservas?fecha=${encodeURIComponent(fecha)}`);
}

export function getReservasByRango(desde: string, hasta: string): Promise<Reserva[]> {
  return fetchJson<Reserva[]>(
    `/api/reservas/rango?desde=${encodeURIComponent(desde)}&hasta=${encodeURIComponent(hasta)}`,
  );
}

export function crearReserva(payload: NuevaReservaPayload): Promise<Reserva> {
  return fetchJson<Reserva>('/api/reservas', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getPagos(): Promise<Pago[]> {
  return fetchJson<Pago[]>('/api/pagos');
}

export function actualizarEstadoPago(id: number, estado: 'Pagado' | 'Pendiente'): Promise<Pago> {
  return fetchJson<Pago>(`/api/pagos/${id}/estado`, {
    method: 'PUT',
    body: JSON.stringify({ estado }),
  });
}
