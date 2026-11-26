const express = require('express');
const mysql = require('mysql2/promise');

const app = express();
app.use(express.json());

const FRONT_ORIGIN = process.env.FRONT_ORIGIN || '*';

// CORS: libera a origem da VM1 para GET e POST, e responde ao preflight OPTIONS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', FRONT_ORIGIN);
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  next();
});

let pool;

async function conectar() {
  for (let i = 1; i <= 30; i++) {
    try {
      pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME
      });
      await pool.query(`CREATE TABLE IF NOT EXISTS cursos (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(150) NOT NULL,
        instrutor VARCHAR(150) NOT NULL,
        preco DECIMAL(10,2) NOT NULL,
        vagas INT NOT NULL
      )`);
      console.log('MySQL conectado');
      return;
    } catch (e) {
      console.log(`Aguardando MySQL (${i}/30)...`);
      await new Promise(r => setTimeout(r, 3000));
    }
  }
  process.exit(1);
}

app.post('/curso', async (req, res) => {
  const { nome, instrutor, preco, vagas } = req.body;
  if (!nome || !instrutor || isNaN(parseFloat(preco)) || !Number.isInteger(Number(vagas))) {
    return res.status(400).json({ erro: 'Campos inválidos: nome, instrutor, preco (decimal), vagas (inteiro)' });
  }
  try {
    const [r] = await pool.query(
      'INSERT INTO cursos (nome, instrutor, preco, vagas) VALUES (?, ?, ?, ?)',
      [nome, instrutor, parseFloat(preco), parseInt(vagas, 10)]
    );
    res.status(201).json({ id: r.insertId, nome, instrutor, preco, vagas });
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

app.get('/cursos', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM cursos ORDER BY id');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ erro: e.message });
  }
});

conectar().then(() => app.listen(3000, () => console.log('API na porta 3000')));
