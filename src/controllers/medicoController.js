const Medico = require('../models/Medico');

class MedicoController {
  static async index(req, res) {
    try {
      const medicos = await Medico.findAll();
      res.json({
        success: true,
        data: medicos,
        message: 'Médicos listados com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar médicos',
        error: error.message
      });
    }
  }

  static async show(req, res) {
    try {
      const { id } = req.params;
      const medico = await Medico.findById(id);

      if (!medico) {
        return res.status(404).json({
          success: false,
          message: 'Médico não encontrado'
        });
      }

      res.json({
        success: true,
        data: medico,
        message: 'Médico encontrado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar médico',
        error: error.message
      });
    }
  }

  static async store(req, res) {
    try {
      const {
        cpf, crm, nome, telefone, email, endereco, cep,
        especializacao_id, turno_atendimento
      } = req.body;

      // Validações básicas
      if (!cpf || !crm || !nome || !especializacao_id) {
        return res.status(400).json({
          success: false,
          message: 'CPF, CRM, nome e especialização são obrigatórios'
        });
      }

      // Verificar se CRM já existe
      const medicoExistente = await Medico.findByCrm(crm);
      if (medicoExistente) {
        return res.status(400).json({
          success: false,
          message: 'CRM já cadastrado'
        });
      }

      const medico = await Medico.create({
        cpf, crm, nome, telefone, email, endereco, cep,
        especializacao_id, turno_atendimento
      });

      res.status(201).json({
        success: true,
        data: medico,
        message: 'Médico criado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao criar médico',
        error: error.message
      });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const {
        cpf, crm, nome, telefone, email, endereco, cep,
        especializacao_id, turno_atendimento
      } = req.body;

      // Verificar se médico existe
      const medicoExistente = await Medico.findById(id);
      if (!medicoExistente) {
        return res.status(404).json({
          success: false,
          message: 'Médico não encontrado'
        });
      }

      // Verificar se CRM já existe em outro médico
      if (crm && crm !== medicoExistente.crm) {
        const crmExistente = await Medico.findByCrm(crm);
        if (crmExistente && crmExistente.id !== parseInt(id)) {
          return res.status(400).json({
            success: false,
            message: 'CRM já cadastrado para outro médico'
          });
        }
      }

      const medico = await Medico.update(id, {
        cpf, crm, nome, telefone, email, endereco, cep,
        especializacao_id, turno_atendimento
      });

      res.json({
        success: true,
        data: medico,
        message: 'Médico atualizado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao atualizar médico',
        error: error.message
      });
    }
  }

  static async destroy(req, res) {
    try {
      const { id } = req.params;

      const medico = await Medico.findById(id);
      if (!medico) {
        return res.status(404).json({
          success: false,
          message: 'Médico não encontrado'
        });
      }

      await Medico.delete(id);

      res.json({
        success: true,
        message: 'Médico deletado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao deletar médico',
        error: error.message
      });
    }
  }
}

module.exports = MedicoController;