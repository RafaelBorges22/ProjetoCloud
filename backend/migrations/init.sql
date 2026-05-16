-- ============================================================
-- Inicialização do banco de dados: produtos_db
-- ============================================================

-- Extensão para UUIDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de categorias
CREATE TABLE IF NOT EXISTS categorias (
  id        SERIAL PRIMARY KEY,
  nome      VARCHAR(100) NOT NULL UNIQUE,
  descricao TEXT,
  ativo     BOOLEAN     NOT NULL DEFAULT TRUE,
  criado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tabela de produtos
CREATE TABLE IF NOT EXISTS produtos (
  id           UUID         PRIMARY KEY DEFAULT uuid_generate_v4(),
  nome         VARCHAR(255) NOT NULL,
  descricao    TEXT,
  preco        NUMERIC(12,2) NOT NULL CHECK (preco >= 0),
  estoque      INTEGER      NOT NULL DEFAULT 0 CHECK (estoque >= 0),
  sku          VARCHAR(100) UNIQUE,
  categoria_id INTEGER      REFERENCES categorias(id) ON DELETE SET NULL,
  ativo        BOOLEAN      NOT NULL DEFAULT TRUE,
  criado_em    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_produtos_categoria  ON produtos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_produtos_ativo       ON produtos(ativo);
CREATE INDEX IF NOT EXISTS idx_produtos_nome        ON produtos USING gin(to_tsvector('portuguese', nome));

-- Função para atualizar atualizado_em automaticamente
CREATE OR REPLACE FUNCTION atualizar_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.atualizado_em = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger na tabela produtos
DROP TRIGGER IF EXISTS trg_produtos_atualizado_em ON produtos;
CREATE TRIGGER trg_produtos_atualizado_em
  BEFORE UPDATE ON produtos
  FOR EACH ROW EXECUTE FUNCTION atualizar_timestamp();

-- ============================================================
-- Dados iniciais
-- ============================================================
INSERT INTO categorias (nome, descricao) VALUES
  ('Eletrônicos',   'Smartphones, notebooks, gadgets e acessórios'),
  ('Vestuário',     'Roupas, calçados e acessórios de moda'),
  ('Alimentos',     'Produtos alimentícios e bebidas'),
  ('Casa & Jardim', 'Móveis, decoração e ferramentas'),
  ('Esportes',      'Equipamentos e acessórios esportivos')
ON CONFLICT (nome) DO NOTHING;

INSERT INTO produtos (nome, descricao, preco, estoque, sku, categoria_id) VALUES
  ('Smartphone Galaxy X10', 'Tela AMOLED 6.7", 256GB, câmera 108MP', 3299.90, 50,  'ELE-001', 1),
  ('Notebook UltraSlim Pro', 'Intel i7, 16GB RAM, SSD 512GB',         5499.00, 20,  'ELE-002', 1),
  ('Camiseta Premium Dry-Fit', 'Tecido respirável, diversas cores',     89.90, 200, 'VES-001', 2),
  ('Tênis RunFast 4.0',       'Amortecimento avançado, solado EVA',    349.90, 80,  'VES-002', 2),
  ('Café Especial Arábica',   'Grãos selecionados, torra média, 500g', 49.90, 500,  'ALI-001', 3)
ON CONFLICT (sku) DO NOTHING;
