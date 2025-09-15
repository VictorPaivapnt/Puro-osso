const errorHandler = (err, req, res, next) => {
  console.error('❌ Erro:', err);

  // Erro de validação do PostgreSQL
  if (err.code === '23505') {
    return res.status(400).json({
      success: false,
      message: 'Dados duplicados - registro já existe',
      error: 'Duplicate entry'
    });
  }

  // Erro de chave estrangeira
  if (err.code === '23503') {
    return res.status(400).json({
      success: false,
      message: 'Referência inválida - registro relacionado não existe',
      error: 'Foreign key constraint'
    });
  }

  // Erro de sintaxe SQL
  if (err.code === '42601') {
    return res.status(500).json({
      success: false,
      message: 'Erro interno do servidor',
      error: 'SQL syntax error'
    });
  }

  // Erro genérico
  res.status(500).json({
    success: false,
    message: 'Erro interno do servidor',
    error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
};

module.exports = errorHandler;