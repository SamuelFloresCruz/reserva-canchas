CREATE TABLE IF NOT EXISTS clientes (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  telefono VARCHAR(30),
  correo VARCHAR(120) UNIQUE,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS canchas (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL UNIQUE,
  tipo VARCHAR(60) NOT NULL,
  activa BOOLEAN NOT NULL DEFAULT TRUE,
  creado_en TIMESTAMP NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reservas (
  id SERIAL PRIMARY KEY,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id) ON DELETE RESTRICT,
  cancha_id INTEGER NOT NULL REFERENCES canchas(id) ON DELETE RESTRICT,
  fecha DATE NOT NULL,
  hora_inicio TIME NOT NULL,
  hora_fin TIME NOT NULL,
  monto NUMERIC(10, 2) NOT NULL CHECK (monto >= 0),
  estado_pago VARCHAR(20) NOT NULL CHECK (estado_pago IN ('pendiente', 'pagado')),
  creado_en TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT chk_hora_valida CHECK (hora_inicio < hora_fin)
);

CREATE INDEX IF NOT EXISTS idx_reservas_fecha ON reservas(fecha);
CREATE INDEX IF NOT EXISTS idx_reservas_cancha_fecha ON reservas(cancha_id, fecha);

INSERT INTO clientes (nombre, telefono, correo)
SELECT * FROM (
  VALUES
    ('Juan Perez', '555-0101', 'juan@email.com'),
    ('Maria Garcia', '555-0102', 'maria@email.com'),
    ('Carlos Lopez', '555-0103', 'carlos@email.com'),
    ('Ana Martinez', '555-0104', 'ana@email.com')
) AS seed(nombre, telefono, correo)
WHERE NOT EXISTS (SELECT 1 FROM clientes);

INSERT INTO canchas (nombre, tipo, activa)
SELECT * FROM (
  VALUES
    ('Cancha Futbol 1', 'Futbol 11', TRUE),
    ('Cancha Futbol 2', 'Futbol 7', TRUE),
    ('Cancha Tenis 1', 'Tenis', TRUE),
    ('Cancha Basket 1', 'Basquetbol', TRUE)
) AS seed(nombre, tipo, activa)
WHERE NOT EXISTS (SELECT 1 FROM canchas);
