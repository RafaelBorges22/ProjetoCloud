/**
 * Middleware de tratamento de erros global.
 * Deve ser registrado após todas as rotas.
 */
function errorHandler(err, req, res, _next) {
  console.error("❌ Erro não tratado:", err);

  const status  = err.status || err.statusCode || 500;
  const message = err.expose ? err.message : "Erro interno do servidor";

  res.status(status).json({
    sucesso: false,
    erro:    message,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
}

/**
 * Middleware para rotas não encontradas.
 */
function notFound(req, res) {
  res.status(404).json({
    sucesso: false,
    erro:    `Rota não encontrada: ${req.method} ${req.originalUrl}`,
  });
}

module.exports = { errorHandler, notFound };
