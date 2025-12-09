module.exports = (err, req, res, next) => {
  console.error('Erro:', err);
  return res.status(500).json({
    message: 'Erro interno no servidor',
    error: err.message
  });
};
