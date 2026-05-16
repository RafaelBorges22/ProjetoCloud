require("dotenv").config();

const app              = require("./app");
const { conectar }     = require("./config/database");

const PORT = parseInt(process.env.PORT || "3000");

async function iniciar() {
  await conectar();

  const server = app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Servidor rodando em http://0.0.0.0:${PORT}`);
    console.log(`📦 Ambiente: ${process.env.NODE_ENV || "development"}`);
    console.log(`🩺 Health check: http://localhost:${PORT}/health`);
    console.log(`📋 API Produtos: http://localhost:${PORT}/api/produtos`);
  });

  // Graceful shutdown
  const encerrar = (sinal) => {
    console.log(`\n⚠️  Sinal ${sinal} recebido. Encerrando servidor...`);
    server.close(() => {
      console.log("✅ Servidor encerrado.");
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => encerrar("SIGTERM"));
  process.on("SIGINT",  () => encerrar("SIGINT"));
}

iniciar().catch((err) => {
  console.error("❌ Falha crítica na inicialização:", err);
  process.exit(1);
});
