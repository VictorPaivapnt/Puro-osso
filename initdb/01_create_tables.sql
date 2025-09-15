
-- tabela Especializacao
CREATE TABLE IF NOT EXISTS Especializacao (
    id SERIAL PRIMARY KEY,
    descricao VARCHAR(255)
);

--tabela Cliente
CREATE TABLE IF NOT EXISTS Cliente (
    id SERIAL PRIMARY KEY,
    cpf CHAR(11) UNIQUE, 
    nome VARCHAR(255),
    telefone VARCHAR(20),
    email VARCHAR(255),
    endereco VARCHAR(255),
    cep CHAR(8), 
    convenio VARCHAR(100),
    toma_remedio BOOLEAN,
    nome_remedio VARCHAR(255),
    doenca_cronica BOOLEAN,
    nome_doenca VARCHAR(255)
);

-- tabela Medico
CREATE TABLE IF NOT EXISTS Medico (
    id SERIAL PRIMARY KEY,
    cpf CHAR(11) UNIQUE, 
    crm VARCHAR(15) UNIQUE, 
    telefone VARCHAR(20),
    email VARCHAR(255),
    endereco VARCHAR(255),
    cep CHAR(8), 
    especializacao_id INTEGER NOT NULL, -- FK será adicionada posteriormente
    turno_atendimento VARCHAR(100)
);

-- Criar tabela Consulta
-- Notas sobre as chaves estrangeiras circulares com Receita e Exame_imagem:
-- Para evitar problemas de dependência circular durante a criação,
-- `receita_id` e `exame_imagem_id` são criados como UNIQUE e INTEGER.
-- As referências FK completas serão adicionadas no script 02.
-- Eles são nullable porque não há 'not null' explícito no DBML para esses campos em Consulta,
-- o que permite criar a Consulta antes de Receita/Exame_imagem se existirem.
CREATE TABLE IF NOT EXISTS Consulta (
    id SERIAL PRIMARY KEY,
    cliente_id INTEGER, -- FK será adicionada posteriormente
    medico_id INTEGER,  -- FK será adicionada posteriormente
    sintomas VARCHAR(500),
    motivo_consulta VARCHAR(500),
    data_hora_consulta TIMESTAMP NOT NULL,
    especializacao_id INTEGER NOT NULL, -- FK será adicionada posteriormente
    receita_id INTEGER UNIQUE,          -- UNIQUE, FK será adicionada posteriormente (nullable)
    exame_imagem_id INTEGER UNIQUE      -- UNIQUE, FK será adicionada posteriormente (nullable)
);

-- Criar tabela Receita
-- 'consulta_id' é UNIQUE e NOT NULL para enforce 1:1, FK será adicionada posteriormente
CREATE TABLE IF NOT EXISTS Receita (
    id SERIAL PRIMARY KEY,
    consulta_id INTEGER UNIQUE NOT NULL, -- UNIQUE e NOT NULL, FK será adicionada posteriormente
    medicacao VARCHAR(255),
    forma_de_uso VARCHAR(255),
    quantidade VARCHAR(50),
    frequencia VARCHAR(100),
    data_inicio DATE,
    data_fim DATE
);

-- Criar tabela Exame_imagem
-- 'consulta_id' é UNIQUE e NOT NULL para enforce 1:1, FK será adicionada posteriormente
CREATE TABLE IF NOT EXISTS Exame_imagem (
    id SERIAL PRIMARY KEY,
    consulta_id INTEGER UNIQUE NOT NULL, -- UNIQUE e NOT NULL, FK será adicionada posteriormente
    especializacao_id INTEGER NOT NULL, -- FK será adicionada posteriormente
    laudo TEXT, -- Usando TEXT para laudos potencialmente longos
    caminho_arquivo VARCHAR(255)
);

-- Criar tabela Medico_Especializacao (tabela de junção)
CREATE TABLE IF NOT EXISTS Medico_Especializacao (
    medico_id INTEGER NOT NULL,        -- FK será adicionada posteriormente
    especializacao_id INTEGER NOT NULL, -- FK será adicionada posteriormente
    PRIMARY KEY (medico_id, especializacao_id) -- Chave primária composta para evitar duplicidade
);