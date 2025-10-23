const db = require('./db');

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const { rg } = req.body;

    if (!rg || typeof rg !== 'string' || rg.trim() === '') {
      return res.status(400).json({
        error: 'RG é obrigatório e deve ser uma string não vazia.'
      });
    }

    const salt = process.env.APP_SALT || 'default-salt-change-me';
    const rgHash = db.hashRG(rg, salt);

    const eligible = db.isInWhitelist(rgHash);
    const alreadyVoted = db.hasVoted(rgHash);

    return res.status(200).json({
      eligible,
      alreadyVoted
    });
  } catch (error) {
    console.error('Erro ao verificar elegibilidade:', error);
    return res.status(500).json({
      error: 'Erro interno ao verificar elegibilidade.'
    });
  }
};

