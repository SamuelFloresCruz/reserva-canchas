import dotenv from 'dotenv';
import cors from 'cors';
import express from 'express';
import pg from 'pg';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '.env') });
dotenv.config();

const { Pool } = pg;

const app = express();
const PORT = Number(process.env.PORT || 4000);

const pool = new Pool(
  process.env.DATABASE_URL
    ? { connectionString: process.env.DATABASE_URL }
    : {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 5432),
        database: process.env.DB_NAME || 'reserva_canchas',
        user: process.env.DB_USER || 'postgres',
        password: process.env.DB_PASSWORD || 'postgres',
      },
);

app.use(cors());
app.use(express.json());

app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ ok: true, message: 'API y PostgreSQL conectados' });
  } catch (error) {
    res.status(500).json({ ok: false, message: 'Sin conexion a PostgreSQL', error: String(error) });
  }
});

app.get('/api/clientes', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `
      SELECT c.id, c.nombre, c.telefono, c.correo,
             COUNT(r.id)::int AS reservas
      FROM clientes c
      LEFT JOIN reservas r ON r.cliente_id = c.id
      GROUP BY c.id
      ORDER BY c.nombre ASC
      `,
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al listar clientes', error: String(error) });
  }
});

app.post('/api/clientes', async (req, res) => {
  const { nombre, telefono, correo } = req.body;

  if (!nombre) {
    res.status(400).json({ message: 'El nombre del cliente es obligatorio' });
    return;
  }

  try {
    const { rows } = await pool.query(
      `
      INSERT INTO clientes (nombre, telefono, correo)
      VALUES ($1, $2, $3)
      RETURNING id, nombre, telefono, correo
      `,
      [nombre, telefono || null, correo || null],
    );

    res.status(201).json({ ...rows[0], reservas: 0 });
  } catch (error) {
    res.status(500).json({ message: 'Error al crear cliente', error: String(error) });
  }
});

app.put('/api/clientes/:id', async (req, res) => {
  const { id } = req.params;
  const { nombre, telefono, correo } = req.body;

  if (!nombre) {
    res.status(400).json({ message: 'El nombre del cliente es obligatorio' });
    return;
  }

  try {
    const { rows, rowCount } = await pool.query(
      `
      UPDATE clientes
      SET nombre = $1,
          telefono = $2,
          correo = $3
      WHERE id = $4
      RETURNING id, nombre, telefono, correo
      `,
      [nombre, telefono || null, correo || null, Number(id)],
    );

    if (!rowCount) {
      res.status(404).json({ message: 'Cliente no encontrado' });
      return;
    }

    const reservasResult = await pool.query(
      'SELECT COUNT(*)::int AS total FROM reservas WHERE cliente_id = $1',
      [Number(id)],
    );

    res.json({ ...rows[0], reservas: reservasResult.rows[0].total });
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar cliente', error: String(error) });
  }
});

app.delete('/api/clientes/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const reservasResult = await pool.query(
      'SELECT COUNT(*)::int AS total FROM reservas WHERE cliente_id = $1',
      [Number(id)],
    );

    if (reservasResult.rows[0].total > 0) {
      res.status(409).json({
        message: 'No se puede eliminar el cliente porque tiene reservas asociadas',
      });
      return;
    }

    const result = await pool.query('DELETE FROM clientes WHERE id = $1', [Number(id)]);

    if (!result.rowCount) {
      res.status(404).json({ message: 'Cliente no encontrado' });
      return;
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ message: 'Error al eliminar cliente', error: String(error) });
  }
});

app.get('/api/canchas', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, nombre, tipo, activa FROM canchas ORDER BY nombre ASC',
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al listar canchas', error: String(error) });
  }
});

app.get('/api/reservas', async (req, res) => {
  const { fecha } = req.query;

  if (!fecha) {
    res.status(400).json({ message: 'El parametro fecha es obligatorio (YYYY-MM-DD)' });
    return;
  }

  try {
    const { rows } = await pool.query(
      `
      SELECT r.id, r.fecha, r.hora_inicio, r.hora_fin, r.monto, r.estado_pago,
             c.id AS cancha_id, c.nombre AS cancha_nombre,
             cl.id AS cliente_id, cl.nombre AS cliente_nombre
      FROM reservas r
      INNER JOIN canchas c ON c.id = r.cancha_id
      INNER JOIN clientes cl ON cl.id = r.cliente_id
      WHERE r.fecha = $1::date
      ORDER BY r.hora_inicio ASC
      `,
      [fecha],
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al listar reservas', error: String(error) });
  }
});

app.get('/api/reservas/rango', async (req, res) => {
  const { desde, hasta } = req.query;

  if (!desde || !hasta) {
    res.status(400).json({ message: 'Los parametros desde y hasta son obligatorios (YYYY-MM-DD)' });
    return;
  }

  try {
    const { rows } = await pool.query(
      `
      SELECT r.id, r.fecha, r.hora_inicio, r.hora_fin, r.monto, r.estado_pago,
             c.id AS cancha_id, c.nombre AS cancha_nombre,
             cl.id AS cliente_id, cl.nombre AS cliente_nombre
      FROM reservas r
      INNER JOIN canchas c ON c.id = r.cancha_id
      INNER JOIN clientes cl ON cl.id = r.cliente_id
      WHERE r.fecha BETWEEN $1::date AND $2::date
      ORDER BY r.fecha ASC, r.hora_inicio ASC
      `,
      [desde, hasta],
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al listar reservas por rango', error: String(error) });
  }
});

app.post('/api/reservas', async (req, res) => {
  const { clienteId, canchaId, fecha, horarioInicio, horarioFin, monto, estadoPago } = req.body;

  if (!clienteId || !canchaId || !fecha || !horarioInicio || !horarioFin || !monto || !estadoPago) {
    res.status(400).json({ message: 'Faltan campos obligatorios para crear la reserva' });
    return;
  }

  try {
    const conflicto = await pool.query(
      `
      SELECT id
      FROM reservas
      WHERE cancha_id = $1
        AND fecha = $2::date
        AND ($3::time < hora_fin AND $4::time > hora_inicio)
      LIMIT 1
      `,
      [canchaId, fecha, horarioInicio, horarioFin],
    );

    if (conflicto.rowCount && conflicto.rowCount > 0) {
      res.status(409).json({ message: 'La cancha ya tiene una reserva en ese rango horario' });
      return;
    }

    const { rows } = await pool.query(
      `
      INSERT INTO reservas (cliente_id, cancha_id, fecha, hora_inicio, hora_fin, monto, estado_pago)
      VALUES ($1, $2, $3::date, $4::time, $5::time, $6, $7)
      RETURNING id, cliente_id, cancha_id, fecha, hora_inicio, hora_fin, monto, estado_pago
      `,
      [clienteId, canchaId, fecha, horarioInicio, horarioFin, monto, estadoPago],
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error al crear reserva', error: String(error) });
  }
});

app.get('/api/pagos', async (_req, res) => {
  try {
    const { rows } = await pool.query(
      `
      SELECT r.id,
             cl.nombre AS cliente,
             c.nombre AS cancha,
             TO_CHAR(r.fecha, 'DD/MM/YYYY') AS fecha,
             r.monto::float AS monto,
             CASE WHEN r.estado_pago = 'pagado' THEN 'Pagado' ELSE 'Pendiente' END AS estado
      FROM reservas r
      INNER JOIN clientes cl ON cl.id = r.cliente_id
      INNER JOIN canchas c ON c.id = r.cancha_id
      ORDER BY r.fecha DESC, r.hora_inicio DESC
      `,
    );

    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error al listar pagos', error: String(error) });
  }
});

app.put('/api/pagos/:id/estado', async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  if (estado !== 'Pagado' && estado !== 'Pendiente') {
    res.status(400).json({ message: 'Estado invalido. Debe ser Pagado o Pendiente' });
    return;
  }

  const estadoDb = estado === 'Pagado' ? 'pagado' : 'pendiente';

  try {
    const { rows, rowCount } = await pool.query(
      `
      UPDATE reservas
      SET estado_pago = $1
      WHERE id = $2
      RETURNING id
      `,
      [estadoDb, Number(id)],
    );

    if (!rowCount) {
      res.status(404).json({ message: 'Pago no encontrado' });
      return;
    }

    const pagoActualizado = await pool.query(
      `
      SELECT r.id,
             cl.nombre AS cliente,
             c.nombre AS cancha,
             TO_CHAR(r.fecha, 'DD/MM/YYYY') AS fecha,
             r.monto::float AS monto,
             CASE WHEN r.estado_pago = 'pagado' THEN 'Pagado' ELSE 'Pendiente' END AS estado
      FROM reservas r
      INNER JOIN clientes cl ON cl.id = r.cliente_id
      INNER JOIN canchas c ON c.id = r.cancha_id
      WHERE r.id = $1
      `,
      [rows[0].id],
    );

    res.json(pagoActualizado.rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error al actualizar estado de pago', error: String(error) });
  }
});

app.use((_req, res) => {
  res.status(404).json({ message: 'Ruta no encontrada' });
});

app.listen(PORT, () => {
  console.log(`API escuchando en http://localhost:${PORT}`);
});
