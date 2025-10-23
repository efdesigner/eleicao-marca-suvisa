const db = require('./db');

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-admin-key');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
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
    const votes = db.getVotes();

    // Gera CSV
    let csv = 'created_at,brand_id\n';
    votes.forEach((vote) => {
      csv += `${vote.createdAt},${vote.brandId}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=votes.csv');
    return res.status(200).send(csv);
  } catch (error) {
    console.error('Erro ao exportar votos:', error);
    return res.status(500).json({
      error: 'Erro interno ao exportar votos.'
    });
  }
};

