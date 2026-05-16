const { validationResult } = require("express-validator");
const Produto = require("../models/produto");

/* ------------------------------------------------------------------ */
/* Helpers                                                              */
/* ------------------------------------------------------------------ */

function ok(res, dados, status = 200) {
  return res.status(status).json({ sucesso: true, dados });
}

function erro(res, mensagem, status = 400, detalhes = null) {
  const body = { sucesso: false, erro: mensagem };
  if (detalhes) body.detalhes = detalhes;
  return res.status(status).json(body);
}

function validar(req, res) {
  const erros = validationResult(req);
  if (!erros.isEmpty()) {
    erro(res, "Dados inválidos", 422, erros.array());
    return false;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Produtos                                                             */
/* ------------------------------------------------------------------ */

exports.listar = async (req, res) => {
  try {
    const { pagina = 1, limite = 10, busca, categoriaId, ativo } = req.query;
    const resultado = await Produto.listar({
      pagina:     parseInt(pagina),
      limite:     Math.min(parseInt(limite), 100),
      busca,
      categoriaId: categoriaId ? parseInt(categoriaId) : undefined,
      ativo:       ativo !== undefined ? ativo === "true" : undefined,
    });
    ok(res, resultado);
  } catch (err) {
    console.error("listar:", err);
    erro(res, "Erro ao listar produtos", 500);
  }
};

exports.buscar = async (req, res) => {
  try {
    const produto = await Produto.buscarPorId(req.params.id);
    if (!produto) return erro(res, "Produto não encontrado", 404);
    ok(res, produto);
  } catch (err) {
    console.error("buscar:", err);
    erro(res, "Erro ao buscar produto", 500);
  }
};

exports.criar = async (req, res) => {
  if (!validar(req, res)) return;
  try {
    const { nome, descricao, preco, estoque, sku, categoriaId, ativo } = req.body;
    const produto = await Produto.criar({ nome, descricao, preco, estoque, sku, categoriaId, ativo });
    ok(res, produto, 201);
  } catch (err) {
    if (err.code === "23505") return erro(res, "SKU já cadastrado para outro produto", 409);
    console.error("criar:", err);
    erro(res, "Erro ao criar produto", 500);
  }
};

exports.atualizar = async (req, res) => {
  if (!validar(req, res)) return;
  try {
    const produto = await Produto.atualizar(req.params.id, req.body);
    if (!produto) return erro(res, "Produto não encontrado", 404);
    ok(res, produto);
  } catch (err) {
    if (err.code === "23505") return erro(res, "SKU já cadastrado para outro produto", 409);
    console.error("atualizar:", err);
    erro(res, "Erro ao atualizar produto", 500);
  }
};

exports.remover = async (req, res) => {
  try {
    const removido = await Produto.remover(req.params.id);
    if (!removido) return erro(res, "Produto não encontrado", 404);
    ok(res, { mensagem: "Produto removido com sucesso" });
  } catch (err) {
    console.error("remover:", err);
    erro(res, "Erro ao remover produto", 500);
  }
};

/* ------------------------------------------------------------------ */
/* Categorias                                                           */
/* ------------------------------------------------------------------ */

exports.listarCategorias = async (req, res) => {
  try {
    const categorias = await Produto.listarCategorias();
    ok(res, categorias);
  } catch (err) {
    console.error("listarCategorias:", err);
    erro(res, "Erro ao listar categorias", 500);
  }
};
