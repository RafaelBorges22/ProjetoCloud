const { pool } = require("../config/database");

/* ------------------------------------------------------------------ */
/* Produtos                                                             */
/* ------------------------------------------------------------------ */

/**
 * Lista produtos com paginação e filtros opcionais.
 */
async function listar({ pagina = 1, limite = 10, busca, categoriaId, ativo } = {}) {
  const offset = (pagina - 1) * limite;
  const params = [];
  const where  = ["1=1"];

  if (busca) {
    params.push(`%${busca}%`);
    where.push(`(p.nome ILIKE $${params.length} OR p.sku ILIKE $${params.length})`);
  }
  if (categoriaId) {
    params.push(categoriaId);
    where.push(`p.categoria_id = $${params.length}`);
  }
  if (ativo !== undefined) {
    params.push(ativo);
    where.push(`p.ativo = $${params.length}`);
  }

  const whereClause = where.join(" AND ");

  const [{ rows: produtos }, { rows: total }] = await Promise.all([
    pool.query(
      `SELECT
         p.id, p.nome, p.descricao, p.preco, p.estoque, p.sku,
         p.ativo, p.criado_em, p.atualizado_em,
         c.id   AS categoria_id,
         c.nome AS categoria_nome
       FROM produtos p
       LEFT JOIN categorias c ON c.id = p.categoria_id
       WHERE ${whereClause}
       ORDER BY p.criado_em DESC
       LIMIT $${params.length + 1} OFFSET $${params.length + 2}`,
      [...params, limite, offset]
    ),
    pool.query(
      `SELECT COUNT(*) AS total FROM produtos p WHERE ${whereClause}`,
      params
    ),
  ]);

  return {
    dados: produtos,
    paginacao: {
      total: parseInt(total[0].total),
      pagina,
      limite,
      totalPaginas: Math.ceil(parseInt(total[0].total) / limite),
    },
  };
}

/**
 * Busca um produto pelo ID (UUID).
 */
async function buscarPorId(id) {
  const { rows } = await pool.query(
    `SELECT
       p.id, p.nome, p.descricao, p.preco, p.estoque, p.sku,
       p.ativo, p.criado_em, p.atualizado_em,
       c.id   AS categoria_id,
       c.nome AS categoria_nome
     FROM produtos p
     LEFT JOIN categorias c ON c.id = p.categoria_id
     WHERE p.id = $1`,
    [id]
  );
  return rows[0] || null;
}

/**
 * Cria um novo produto.
 */
async function criar({ nome, descricao, preco, estoque = 0, sku, categoriaId, ativo = true }) {
  const { rows } = await pool.query(
    `INSERT INTO produtos (nome, descricao, preco, estoque, sku, categoria_id, ativo)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [nome, descricao, preco, estoque, sku || null, categoriaId || null, ativo]
  );
  return rows[0];
}

/**
 * Atualiza um produto existente (PATCH parcial).
 */
async function atualizar(id, campos) {
  const mapa = {
    nome:        "nome",
    descricao:   "descricao",
    preco:       "preco",
    estoque:     "estoque",
    sku:         "sku",
    categoriaId: "categoria_id",
    ativo:       "ativo",
  };

  const sets   = [];
  const params = [];

  for (const [chave, coluna] of Object.entries(mapa)) {
    if (campos[chave] !== undefined) {
      params.push(campos[chave] === "" ? null : campos[chave]);
      sets.push(`${coluna} = $${params.length}`);
    }
  }

  if (sets.length === 0) return buscarPorId(id);

  params.push(id);
  const { rows } = await pool.query(
    `UPDATE produtos SET ${sets.join(", ")} WHERE id = $${params.length} RETURNING *`,
    params
  );
  return rows[0] || null;
}

/**
 * Remove um produto pelo ID.
 */
async function remover(id) {
  const { rowCount } = await pool.query("DELETE FROM produtos WHERE id = $1", [id]);
  return rowCount > 0;
}

/* ------------------------------------------------------------------ */
/* Categorias                                                           */
/* ------------------------------------------------------------------ */

async function listarCategorias() {
  const { rows } = await pool.query(
    "SELECT * FROM categorias WHERE ativo = TRUE ORDER BY nome"
  );
  return rows;
}

module.exports = { listar, buscarPorId, criar, atualizar, remover, listarCategorias };
