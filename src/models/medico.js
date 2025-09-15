const pool = require('../config/database');

class Medico {
  static async findAll() {
    const query = `
      SELECT m.*, e.descricao as especializacao_descricao
      FROM medico m
      LEFT JOIN especializacao e ON m.especializacao_id = e.id
      ORDER BY m.nome
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async findById(id) {
    const query = `
      SELECT m.*, e.descricao as especializacao_descricao
      FROM medico m
      LEFT JOIN especializacao e ON m.especializacao_id = e.id
      WHERE m.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByCrm(crm) {
    const query = 'SELECT * FROM medico WHERE crm = $1';
    const result = await pool.query(query, [crm]);
    return result.rows[0];
  }

  static async create(medicoData) {
    const {
      cpf, crm, nome, telefone, email, endereco, cep,
      especializacao_id, turno_atendimento
    } = medicoData;

    const query = `
      INSERT INTO medico (
        cpf, crm, nome, telefone, email, endereco, cep,
        especializacao_id, turno_atendimento
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;

    const values = [
      cpf, crm, nome, telefone, email, endereco, cep,
      especializacao_id, turno_atendimento
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(id, medicoData) {
    const {
      cpf, crm, nome, telefone, email, endereco, cep,
      especializacao_id, turno_atendimento
    } = medicoData;

    const query = `
      UPDATE medico SET
        cpf = $2, crm = $3, nome = $4, telefone = $5,
        email = $6, endereco = $7, cep = $8,
        especializacao_id = $9, turno_atendimento = $10
      WHERE id = $1
      RETURNING *
    `;

    const values = [
      id, cpf, crm, nome, telefone, email, endereco, cep,
      especializacao_id, turno_atendimento
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const query = 'DELETE FROM medico WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = Medico;