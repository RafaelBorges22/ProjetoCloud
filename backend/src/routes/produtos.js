const { Router } = require("express");
const { body, param } = require("express-validator");
const ctrl = require("../controllers/produtoController");

const router = Router();

/* ------------------------------------------------------------------ */
/* Validações reutilizáveis                                             */
/* ------------------------------------------------------------------ */

const uuidParam = param("id")
  .isUUID()
  .withMessage("ID deve ser um UUID válido");

const validacoesCriar = [
  body("nome")
    .trim()
    .notEmpty().withMessage("Nome é obrigatório")
    .isLength({ max: 255 }).withMessage("Nome deve ter no máximo 255 caracteres"),
  body("preco")
    .notEmpty().withMessage("Preço é obrigatório")
    .isFloat({ min: 0 }).withMessage("Preço deve ser um número positivo"),
  body("estoque")
    .optional()
    .isInt({ min: 0 }).withMessage("Estoque deve ser um inteiro não negativo"),
  body("sku")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 }).withMessage("SKU deve ter no máximo 100 caracteres"),
  body("categoriaId")
    .optional({ nullable: true })
    .isInt({ min: 1 }).withMessage("categoriaId deve ser um inteiro positivo"),
  body("ativo")
    .optional()
    .isBoolean().withMessage("ativo deve ser true ou false"),
];

const validacoesAtualizar = [
  uuidParam,
  body("nome")
    .optional()
    .trim()
    .notEmpty().withMessage("Nome não pode ser vazio")
    .isLength({ max: 255 }),
  body("preco")
    .optional()
    .isFloat({ min: 0 }).withMessage("Preço deve ser positivo"),
  body("estoque")
    .optional()
    .isInt({ min: 0 }),
  body("sku")
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 100 }),
  body("categoriaId")
    .optional({ nullable: true })
    .isInt({ min: 1 }),
  body("ativo")
    .optional()
    .isBoolean(),
];

/* ------------------------------------------------------------------ */
/* Rotas                                                                */
/* ------------------------------------------------------------------ */

// Categorias
router.get("/categorias", ctrl.listarCategorias);

// Produtos — CRUD
router.get("/",        ctrl.listar);
router.get("/:id",     [uuidParam],              ctrl.buscar);
router.post("/",       validacoesCriar,           ctrl.criar);
router.patch("/:id",   validacoesAtualizar,       ctrl.atualizar);
router.delete("/:id",  [uuidParam],              ctrl.remover);

module.exports = router;
