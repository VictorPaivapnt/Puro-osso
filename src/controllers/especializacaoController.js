const Especializacao = require('../models/Especializacao');

class EspecializacaoController {
  static async index(req, res) {
    try {
      const especializacoes = await Especializacao.findAll();
      res.json({
        success: true,
        data: especializacoes,
        message: 'Especializações listadas com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar especializações',
        error: error.message
      });
    }
  }

  static async show(req, res) {
    try {
      const { id } = req.params;
      const especializacao = await Especializacao.findById(id);

      if (!especializacao) {
        return res.status(404).json({
          success: false,
          message: 'Especialização não encontrada'
        });
      }

      res.json({
        success: true,
        data: especializacao,
        message: 'Especialização encontrada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar especialização',
        error: error.message
      });
    }
  }

  static async store(req, res) {
    try {
      const { descricao } = req.body;

      if (!descricao) {
        return res.status(400).json({
          success: false,
          message: 'Descrição é obrigatória'
        });
      }

      const especializacao = await Especializacao.create(descricao);

      res.status(201).json({
        success: true,
        data: especializacao,
        message: 'Especialização criada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao criar especialização',
        error: error.message
      });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const { descricao } = req.body;

      const especializacaoExistente = await Especializacao.findById(id);
      if (!especializacaoExistente) {
        return res.status(404).json({
          success: false,
          message: 'Especialização não encontrada'
        });
      }

      const especializacao = await Especializacao.update(id, descricao);

      res.json({
        success: true,
        data: especializacao,
        message: 'Especialização atualizada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao atualizar especialização',
        error: error.message
      });
    }
  }

  static async destroy(req, res) {
    try {
      const { id } = req.params;

      const especializacao = await Especializacao.findById(id);
      if (!especializacao) {
        return res.status(404).json({
          success: false,
          message: 'Especialização não encontrada'
        });
      }

      await Especializacao.delete(id);

      res.json({
        success: true,
        message: 'Especialização deletada com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao deletar especialização',
        error: error.message
      });
    }
  }
}

module.exports = EspecializacaoController;