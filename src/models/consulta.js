const pool = require('../config/database');

class Consulta {
  static async findAll() {
    const query = `
      SELECT 
        c.*,
        cl.nome as cliente_nome,
        m.nome as medico_nome,
        e.descricao as especializacao_descricao
      FROM consulta c
      LEFT JOIN cliente cl ON c.cliente_id = cl.id
      LEFT JOIN medico m ON c.medico_id = m.id
      LEFT JOIN especializacao e ON c.especializacao_id = e.id
      ORDER BY c.data_hora_consulta DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async findById(id) {
    const query = `
      SELECT 
        c.*,
        cl.nome as cliente_nome, cl.cpf as cliente_cpf,
        m.nome as medico_nome, m.crm as medico_crm,
        e.descricao as especializacao_descricao,
        r.medicacao, r.forma_de_uso, r.quantidade, r.frequencia,
        r.data_inicio, r.data_fim,
        ei.laudo, ei.caminho_arquivo
      FROM consulta c
      LEFT JOIN cliente cl ON c.cliente_id = cl.id
      LEFT JOIN medico m ON c.medico_id = m.id
      LEFT JOIN especializacao e ON c.especializacao_id = e.id
      LEFT JOIN receita r ON c.receita_id = r.id
      LEFT JOIN exame_imagem ei ON c.exame_imagem_id = ei.id
      WHERE c.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async create(consultaData) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      const {
        cliente_id, medico_id, sintomas, motivo_consulta,
        data_hora_consulta, especializacao_id,
        receita, exame_imagem
      } = consultaData;

      // Criar consulta
      const consultaQuery = `
        INSERT INTO consulta (
          cliente_id, medico_id, sintomas, motivo_consulta,
          data_hora_consulta, especializacao_id
        ) VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;

      const consultaValues = [
        cliente_id, medico_id, sintomas, motivo_consulta,
        data_hora_consulta, especializacao_id
      ];

      const consultaResult = await client.query(consultaQuery, consultaValues);
      const consulta = consultaResult.rows[0];

      let receitaId = null;
      let exameId = null;

      // Criar receita se fornecida
      if (receita) {
        const receitaQuery = `
          INSERT INTO receita (
            consulta_id, medicacao, forma_de_uso, quantidade,
            frequencia, data_inicio, data_fim
          ) VALUES ($1, $2, $3, $4, $5, $6, $7)
          RETURNING id
        `;

        const receitaValues = [
          consulta.id, receita.medicacao, receita.forma_de_uso,
          receita.quantidade, receita.frequencia,
          receita.data_inicio, receita.data_fim
        ];

        const receitaResult = await client.query(receitaQuery, receitaValues);
        receitaId = receitaResult.rows[0].id;
      }

      // Criar exame se fornecido
      if (exame_imagem) {
        const exameQuery = `
          INSERT INTO exame_imagem (
            consulta_id, especializacao_id, laudo, caminho_arquivo
          ) VALUES ($1, $2, $3, $4)
          RETURNING id
        `;

        const exameValues = [
          consulta.id, especializacao_id,
          exame_imagem.laudo, exame_imagem.caminho_arquivo
        ];

        const exameResult = await client.query(exameQuery, exameValues);
        exameId = exameResult.rows[0].id;
      }

      // Atualizar consulta com IDs da receita e exame
      if (receitaId || exameId) {
        const updateQuery = `
          UPDATE consulta SET
            receita_id = $2,
            exame_imagem_id = $3
          WHERE id = $1
          RETURNING *
        `;

        const updateResult = await client.query(updateQuery, [consulta.id, receitaId, exameId]);
        await client.query('COMMIT');
        return updateResult.rows[0];
      }

      await client.query('COMMIT');
      return consulta;

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async update(id, consultaData) {
    const {
      cliente_id, medico_id, sintomas, motivo_consulta,
      data_hora_consulta, especializacao_id
    } = consultaData;

    const query = `
      UPDATE consulta SET
        cliente_id = $2, medico_id = $3, sintomas = $4,
        motivo_consulta = $5, data_hora_consulta = $6,
        especializacao_id = $7
      WHERE id = $1
      RETURNING *
    `;

    const values = [
      id, cliente_id, medico_id, sintomas, motivo_consulta,
      data_hora_consulta, especializacao_id
    ];

    const result = await pool.query(query, values);
    return result.rows[0];
  }

  static async delete(id) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');

      // Buscar IDs relacionados
      const consultaQuery = 'SELECT receita_id, exame_imagem_id FROM consulta WHERE id = $1';
      const consultaResult = await client.query(consultaQuery, [id]);
      const consulta = consultaResult.rows[0];

      if (!consulta) {
        throw new Error('Consulta não encontrada');
      }

      // Deletar receita se existir
      if (consulta.receita_id) {
        await client.query('DELETE FROM receita WHERE id = $1', [consulta.receita_id]);
      }

      // Deletar exame se existir
      if (consulta.exame_imagem_id) {
        await client.query('DELETE FROM exame_imagem WHERE id = $1', [consulta.exame_imagem_id]);
      }

      // Deletar consulta
      const deleteQuery = 'DELETE FROM consulta WHERE id = $1 RETURNING *';
      const deleteResult = await client.query(deleteQuery, [id]);

      await client.query('COMMIT');
      return deleteResult.rows[0];

    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}

module.exports = Consulta;