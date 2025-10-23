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
    const { rg, brandId } = req.body;

    // Validações
    if (!rg || typeof rg !== 'string' || rg.trim() === '') {
      return res.status(400).json({
        error: 'RG é obrigatório e deve ser uma string não vazia.'
      });
    }

    if (!brandId || (brandId !== 'A' && brandId !== 'B')) {
      return res.status(400).json({
        error: 'brandId deve ser "A" ou "B".'
      });
    }

    const salt = process.env.APP_SALT || 'default-salt-change-me';
    const rgHash = db.hashRG(rg, salt);

    // Verifica whitelist
    if (!db.isInWhitelist(rgHash)) {
      return res.status(401).json({
        error: 'RG não elegível para esta votação.'
      });
    }

    // Tenta adicionar voto
    try {
      db.addVote(rgHash, brandId);
      
      return res.status(201).json({
        success: true,
        message: 'Voto registrado com sucesso!'
      });
    } catch (voteError) {
      if (voteError.message === 'RG já votou') {
        return res.status(409).json({
          error: 'Este RG já votou.'
        });
      }
      throw voteError;
    }
  } catch (error) {
    console.error('Erro ao registrar voto:', error);
    return res.status(500).json({
      error: 'Erro interno ao registrar voto.'
    });
  }
};

