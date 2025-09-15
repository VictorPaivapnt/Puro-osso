require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const { Pool } = require('pg');

const app = express();
const port = process.env.PORT || 3000;

console.log('--- Debug de Variáveis de Ambiente ---');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '****** (presente)' : '!! AUSENTE OU VAZIO !!');
console.log('Tipo de DB_PASSWORD:', typeof process.env.DB_PASSWORD);
console.log('--- Fim Debug ---');

// Configuração do banco de dados
const pool = new Pool({
  user: process.env.DB_USER,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: parseInt(process.env.DB_PORT), // Garante que a porta seja um número inteiro
});

// ... (resto do código)

// Middlewares de segurança
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100 // máximo 100 requests por IP por janela de tempo
});
app.use(limiter);

// Middlewares básicos
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Teste de conexão com banco
pool.connect((err, client, release) => {
  if (err) {
    console.error('❌ Erro ao conectar com o banco de dados:', err);
  } else {
    console.log('✅ Conectado ao banco de dados PostgreSQL');
    release();
  }
});

// ==================== ROTAS ESPECIALIZACAO ====================
app.get('/api/especializacoes', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM especializacao ORDER BY descricao');
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar especializações:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/especializacoes', async (req, res) => {
  try {
    const { descricao } = req.body;
    
    if (!descricao) {
      return res.status(400).json({ error: 'Descrição é obrigatória' });
    }

    const result = await pool.query(
      'INSERT INTO especializacao (descricao) VALUES ($1) RETURNING *',
      [descricao]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao criar especialização:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.put('/api/especializacoes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { descricao } = req.body;
    
    if (!descricao) {
      return res.status(400).json({ error: 'Descrição é obrigatória' });
    }

    const result = await pool.query(
      'UPDATE especializacao SET descricao = $1 WHERE id = $2 RETURNING *',
      [descricao, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Especialização não encontrada' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao atualizar especialização:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.delete('/api/especializacoes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM especializacao WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Especialização não encontrada' });
    }
    
    res.json({ message: 'Especialização excluída com sucesso' });
  } catch (err) {
    console.error('Erro ao excluir especialização:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ==================== ROTAS CLIENTE ====================
app.get('/api/clientes', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM cliente ORDER BY nome');
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar clientes:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.get('/api/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM cliente WHERE id = $1', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao buscar cliente:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/clientes', async (req, res) => {
  try {
    const {
      cpf, nome, telefone, email, endereco, cep, convenio,
      toma_remedio, nome_remedio, doenca_cronica, nome_doenca
    } = req.body;
    
    if (!cpf || !nome) {
      return res.status(400).json({ error: 'CPF e nome são obrigatórios' });
    }

    const result = await pool.query(
      `INSERT INTO cliente (
        cpf, nome, telefone, email, endereco, cep, convenio,
        toma_remedio, nome_remedio, doenca_cronica, nome_doenca
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11) RETURNING *`,
      [cpf, nome, telefone, email, endereco, cep, convenio,
       toma_remedio, nome_remedio, doenca_cronica, nome_doenca]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') { // Violação de unique constraint
      return res.status(400).json({ error: 'CPF já cadastrado' });
    }
    console.error('Erro ao criar cliente:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.put('/api/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      cpf, nome, telefone, email, endereco, cep, convenio,
      toma_remedio, nome_remedio, doenca_cronica, nome_doenca
    } = req.body;
    
    if (!cpf || !nome) {
      return res.status(400).json({ error: 'CPF e nome são obrigatórios' });
    }

    const result = await pool.query(
      `UPDATE cliente SET 
        cpf = $1, nome = $2, telefone = $3, email = $4, endereco = $5, 
        cep = $6, convenio = $7, toma_remedio = $8, nome_remedio = $9, 
        doenca_cronica = $10, nome_doenca = $11
       WHERE id = $12 RETURNING *`,
      [cpf, nome, telefone, email, endereco, cep, convenio,
       toma_remedio, nome_remedio, doenca_cronica, nome_doenca, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'CPF já cadastrado' });
    }
    console.error('Erro ao atualizar cliente:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.delete('/api/clientes/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM cliente WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    
    res.json({ message: 'Cliente excluído com sucesso' });
  } catch (err) {
    console.error('Erro ao excluir cliente:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ==================== ROTAS MEDICO ====================
app.get('/api/medicos', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT m.*, e.descricao as especializacao_nome 
      FROM medico m 
      LEFT JOIN especializacao e ON m.especializacao_id = e.id 
      ORDER BY m.id
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar médicos:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.get('/api/medicos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const result = await pool.query(`
      SELECT m.*, e.descricao as especializacao_nome 
      FROM medico m 
      LEFT JOIN especializacao e ON m.especializacao_id = e.id 
      WHERE m.id = $1
    `, [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Médico não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao buscar médico:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/medicos', async (req, res) => {
  try {
    const {
      cpf, crm, telefone, email, endereco, cep, 
      especializacao_id, turno_atendimento
    } = req.body;
    
    if (!cpf || !crm || !especializacao_id) {
      return res.status(400).json({ error: 'CPF, CRM e especialização são obrigatórios' });
    }

    const result = await pool.query(
      `INSERT INTO medico (
        cpf, crm, telefone, email, endereco, cep, 
        especializacao_id, turno_atendimento
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [cpf, crm, telefone, email, endereco, cep, especializacao_id, turno_atendimento]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'CPF ou CRM já cadastrado' });
    }
    console.error('Erro ao criar médico:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.put('/api/medicos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      cpf, crm, telefone, email, endereco, cep, 
      especializacao_id, turno_atendimento
    } = req.body;
    
    if (!cpf || !crm || !especializacao_id) {
      return res.status(400).json({ error: 'CPF, CRM e especialização são obrigatórios' });
    }

    const result = await pool.query(
      `UPDATE medico SET 
        cpf = $1, crm = $2, telefone = $3, email = $4, endereco = $5, 
        cep = $6, especializacao_id = $7, turno_atendimento = $8
       WHERE id = $9 RETURNING *`,
      [cpf, crm, telefone, email, endereco, cep, especializacao_id, turno_atendimento, id]
    );
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Médico não encontrado' });
    }
    
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') {
      return res.status(400).json({ error: 'CPF ou CRM já cadastrado' });
    }
    console.error('Erro ao atualizar médico:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.delete('/api/medicos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const result = await pool.query('DELETE FROM medico WHERE id = $1 RETURNING *', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Médico não encontrado' });
    }
    
    res.json({ message: 'Médico excluído com sucesso' });
  } catch (err) {
    console.error('Erro ao excluir médico:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ==================== ROTAS CONSULTA ====================
app.get('/api/consultas', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        c.*,
        cl.nome as cliente_nome,
        m.crm as medico_crm,
        e.descricao as especializacao_nome
      FROM consulta c
      LEFT JOIN cliente cl ON c.cliente_id = cl.id
      LEFT JOIN medico m ON c.medico_id = m.id
      LEFT JOIN especializacao e ON c.especializacao_id = e.id
      ORDER BY c.data_hora_consulta DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Erro ao buscar consultas:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

app.post('/api/consultas', async (req, res) => {
  try {
    const {
      cliente_id, medico_id, sintomas, motivo_consulta,
      data_hora_consulta, especializacao_id
    } = req.body;
    
    if (!cliente_id || !medico_id || !data_hora_consulta || !especializacao_id) {
      return res.status(400).json({ error: 'Cliente, médico, data/hora e especialização são obrigatórios' });
    }

    const result = await pool.query(
      `INSERT INTO consulta (
        cliente_id, medico_id, sintomas, motivo_consulta,
        data_hora_consulta, especializacao_id
      ) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [cliente_id, medico_id, sintomas, motivo_consulta, data_hora_consulta, especializacao_id]
    );
    
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Erro ao criar consulta:', err);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// ==================== ROTA PRINCIPAL ====================
app.get('/', (req, res) => {
  res.json({
    message: '🦴 Bem-vindo ao Sistema Puro Osso!',
    version: '1.0.0',
    endpoints: {
      especializacoes: '/api/especializacoes',
      clientes: '/api/clientes',
      medicos: '/api/medicos',
      consultas: '/api/consultas'
    }
  });
});

// Middleware de tratamento de erros
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// Iniciar servidor
app.listen(port, () => {
  console.log(`🦴 Servidor Puro Osso rodando na porta ${port}`);
  console.log(`📍 Acesse: http://localhost:${port}`);
});

// Tratamento de encerramento gracioso
process.on('SIGINT', async () => {
  console.log('\n🔄 Encerrando servidor...');
  await pool.end();
  console.log('✅ Conexões com o banco de dados encerradas.');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🔄 Encerrando servidor...');
  await pool.end();
  console.log('✅ Conexões com o banco de dados encerradas.');
  process.exit(0);
});