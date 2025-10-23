const db = require('./db');

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  // Verifica autenticação admin
  const adminKey = req.headers['x-admin-key'];
  const validKey = process.env.ADMIN_PASSWORD || 'admin123';

  if (!adminKey || adminKey !== validKey) {
    return res.status(401).json({
      error: 'Acesso negado. Chave de administrador inválida.'
    });
  }

  try {
    const { clearWhitelist } = req.body || {};

    // Limpa votos
    db.clearVotes();

    // Limpa whitelist se solicitado
    if (clearWhitelist === true) {
      db.clearWhitelist();
    }

    return res.status(200).json({
      success: true,
      message: clearWhitelist
        ? 'Votação e whitelist resetadas com sucesso.'
        : 'Votação resetada com sucesso.'
    });
  } catch (error) {
    console.error('Erro ao resetar votação:', error);
    return res.status(500).json({
      error: 'Erro interno ao resetar votação.'
    });
  }
};

