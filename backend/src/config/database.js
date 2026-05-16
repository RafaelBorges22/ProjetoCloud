const { Pool } = require("pg");

const pool = new Pool({
  host:     process.env.DB_HOST     || "localhost",
  port:     parseInt(process.env.DB_PORT || "5432"),
  user:     process.env.DB_USER     || "admin",
  password: process.env.DB_PASSWORD || "secret123",
  database: process.env.DB_NAME     || "produtos_db",
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

pool.on("error", (err) => {
  console.error("❌ Erro inesperado no pool do PostgreSQL:", err.message);
});

/**
 * Testa a conexão com o banco de dados.
 * Faz até `retries` tentativas com delay entre elas.
 */
async function conectar(retries = 8, delayMs = 3000) {
  for (let i = 1; i <= retries; i++) {
    try {
      const client = await pool.connect();
      const { rows } = await client.query("SELECT NOW() AS agora, current_database() AS db");
      client.release();
      console.log(`✅ PostgreSQL conectado | DB: ${rows[0].db} | ${rows[0].agora}`);
      return;
    } catch (err) {
      console.warn(`⏳ Tentativa ${i}/${retries} – aguardando PostgreSQL... (${err.message})`);
      if (i < retries) await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  console.error("❌ Não foi possível conectar ao PostgreSQL. Encerrando.");
  process.exit(1);
}

module.exports = { pool, conectar };
