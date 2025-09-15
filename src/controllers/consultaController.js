const Consulta = require('../models/Consulta');

class ConsultaController {
  static async index(req, res) {
    try {
      const consultas = await Consulta.findAll();
      res.json({
        success: true,
        data: consultas,
        message: 'Consultas listadas com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar consultas',
        error: error.message
      });
    }
  }

  static async show(req, res) {
    try {
      const { id } = req.params;
      const consulta = await Consulta.findById(id);

      if (!consulta) {
        return res.status(404).json({
          success: false,
          message: 'Consulta não encontrada'
        });
      }

      res.json({
        success: true,
        data: consulta,
        message: 'Consulta encontrada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar consulta',
        error: error.message
      });
    }
  }

  static async store(req, res) {
    try {
      const {
        cliente_id, medico_id, sintomas, motivo_consulta,
        data_hora_consulta, especializacao_id,
        receita, exame_imagem
      } = req.body;

      // Validações básicas
      if (!cliente_id || !medico_id || !data_hora_consulta || !especializacao_id) {
        return res.status(400).json({
          success: false,
          message: 'Cliente, médico, data/hora e especialização são obrigatórios'
        });
      }

      const consulta = await Consulta.create({
        cliente_id, medico_id, sintomas, motivo_consulta,
        data_hora_consulta, especializacao_id,
        receita, exame_imagem
      });

      res.status(201).json({
        success: true,
        data: consulta,
        message: 'Consulta agendada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao agendar consulta',
        error: error.message
      });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const {
        cliente_id, medico_id, sintomas, motivo_consulta,
        data_hora_consulta, especializacao_id
      } = req.body;

      // Verificar se consulta existe
      const consultaExistente = await Consulta.findById(id);
      if (!consultaExistente) {
        return res.status(404).json({
          success: false,
          message: 'Consulta não encontrada'
        });
      }

      const consulta = await Consulta.update(id, {
        cliente_id, medico_id, sintomas, motivo_consulta,
        data_hora_consulta, especializacao_id
      });

      res.json({
        success: true,
        data: consulta,
        message: 'Consulta atualizada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao atualizar consulta',
        error: error.message
      });
    }
  }

  static async destroy(req, res) {
    try {
      const { id } = req.params;

      const consulta = await Consulta.findById(id);
      if (!consulta) {
        return res.status(404).json({
          success: false,
          message: 'Consulta não encontrada'
        });
      }

      await Consulta.delete(id);

      res.json({
        success: true,
        message: 'Consulta cancelada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao cancelar consulta',
        error: error.message
      });
    }
  }
}

module.exports = ConsultaController;