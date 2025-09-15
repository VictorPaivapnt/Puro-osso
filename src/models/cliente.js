const pool = require('../config/database');

class Cliente {
  static async findAll() {
    const query = 'SELECT * FROM cliente ORDER BY nome';
    const result = await pool.query(query);
    return result.rows;
  }

  static async findById(id) {
    const query = 'SELECT * FROM cliente WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByCpf(cpf) {
    const query = 'SELECT * FROM cliente WHERE cpf = $1';
    const result = await pool.query(query, [cpf]);
    return result.rows[0];
  }

  static async create(clienteData) {
    const {
      cpf, nome, telefone, email, endereco, cep, convenio,
      toma_remedio, nome_remedio, doenca_cronica, nome_doenca
    } = clienteData;

    const query = `
      INSERT INTO cliente (
        cpf, nome, telefone, email, endereco, cep, convenio,
        toma_remedio, nome_remedio, doenca_cronica, nome_doenca
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
      RETURNING *
    `;

    const values = [
      cpf, nome, telefone, email, endereco, cep, convenio,
      toma_remedio, nome_remedio, doenca_cronica, nome_doenca
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async update(id, clienteData) {
    const {
      cpf, nome, telefone, email, endereco, cep, convenio,
      toma_remedio, nome_remedio, doenca_cronica, nome_doenca
    } = clienteData;

    const query = `
      UPDATE cliente SET
        cpf = $2, nome = $3, telefone = $4, email = $5,
        endereco = $6, cep = $7, convenio = $8,
        toma_remedio = $9, nome_remedio = $10,
        doenca_cronica = $11, nome_doenca = $12
      WHERE id = $1
      RETURNING *
    `;

    const values = [
      id, cpf, nome, telefone, email, endereco, cep, convenio,
      toma_remedio, nome_remedio, doenca_cronica, nome_doenca
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const query = 'DELETE FROM cliente WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = Cliente;