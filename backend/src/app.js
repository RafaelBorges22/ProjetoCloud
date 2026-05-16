require("dotenv").config();

const express  = require("express");
const cors     = require("cors");
const helmet   = require("helmet");
const morgan   = require("morgan");

const produtosRouter           = require("./routes/produtos");
const { errorHandler, notFound } = require("./middleware/errorHandler");

const app = express();

/* ------------------------------------------------------------------ */
/* Middlewares globais                                                  */
/* ------------------------------------------------------------------ */

app.use(helmet());
app.use(cors({ origin: "*" }));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(morgan(process.env.NODE_ENV === "production" ? "combined" : "dev"));

/* ------------------------------------------------------------------ */
/* Rotas                                                                */
/* ------------------------------------------------------------------ */

app.get("/health", (_req, res) => {
  res.json({
    status:    "ok",
    timestamp: new Date().toISOString(),
    uptime:    process.uptime(),
  });
});

app.use("/api/produtos", produtosRouter);

/* ------------------------------------------------------------------ */
/* Tratamento de erros                                                  */
/* ------------------------------------------------------------------ */

app.use(notFound);
app.use(errorHandler);

module.exports = app;
