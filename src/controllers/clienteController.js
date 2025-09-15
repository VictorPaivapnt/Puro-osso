const Cliente = require('../models/Cliente');

class ClienteController {
  static async index(req, res) {
    try {
      const clientes = await Cliente.findAll();
      res.json({
        success: true,
        data: clientes,
        message: 'Clientes listados com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar clientes',
        error: error.message
      });
    }
  }

  static async show(req, res) {
    try {
      const { id } = req.params;
      const cliente = await Cliente.findById(id);

      if (!cliente) {
        return res.status(404).json({
          success: false,
          message: 'Cliente não encontrado'
        });
      }

      res.json({
        success: true,
        data: cliente,
        message: 'Cliente encontrado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao buscar cliente',
        error: error.message
      });
    }
  }

  static async store(req, res) {
    try {
      const {
        cpf, nome, telefone, email, endereco, cep, convenio,
        toma_remedio, nome_remedio, doenca_cronica, nome_doenca
      } = req.body;

      // Validações básicas
      if (!cpf || !nome || !telefone) {
        return res.status(400).json({
          success: false,
          message: 'CPF, nome e telefone são obrigatórios'
        });
      }

      // Verificar se CPF já existe
      const clienteExistente = await Cliente.findByCpf(cpf);
      if (clienteExistente) {
        return res.status(400).json({
          success: false,
          message: 'CPF já cadastrado'
        });
      }

      const cliente = await Cliente.create({
        cpf, nome, telefone, email, endereco, cep, convenio,
        toma_remedio, nome_remedio, doenca_cronica, nome_doenca
      });

      res.status(201).json({
        success: true,
        data: cliente,
        message: 'Cliente criado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao criar cliente',
        error: error.message
      });
    }
  }

  static async update(req, res) {
    try {
      const { id } = req.params;
      const {
        cpf, nome, telefone, email, endereco, cep, convenio,
        toma_remedio, nome_remedio, doenca_cronica, nome_doenca
      } = req.body;

      // Verificar se cliente existe
      const clienteExistente = await Cliente.findById(id);
      if (!clienteExistente) {
        return res.status(404).json({
          success: false,
          message: 'Cliente não encontrado'
        });
      }

      // Verificar se CPF já existe em outro cliente
      if (cpf && cpf !== clienteExistente.cpf) {
        const cpfExistente = await Cliente.findByCpf(cpf);
        if (cpfExistente && cpfExistente.id !== parseInt(id)) {
          return res.status(400).json({
            success: false,
            message: 'CPF já cadastrado para outro cliente'
          });
        }
      }

      const cliente = await Cliente.update(id, {
        cpf, nome, telefone, email, endereco, cep, convenio,
        toma_remedio, nome_remedio, doenca_cronica, nome_doenca
      });

      res.json({
        success: true,
        data: cliente,
        message: 'Cliente atualizado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao atualizar cliente',
        error: error.message
      });
    }
  }

  static async destroy(req, res) {
    try {
      const { id } = req.params;

      const cliente = await Cliente.findById(id);
      if (!cliente) {
        return res.status(404).json({
          success: false,
          message: 'Cliente não encontrado'
        });
      }

      await Cliente.delete(id);

      res.json({
        success: true,
        message: 'Cliente deletado com sucesso'
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Erro ao deletar cliente',
        error: error.message
      });
    }
  }
}

module.exports = ClienteController;