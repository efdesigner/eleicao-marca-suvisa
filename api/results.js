const db = require('./db');

module.exports = async (req, res) => {
  // CORS
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  try {
    const results = db.getResults();
    return res.status(200).json(results);
  } catch (error) {
    console.error('Erro ao buscar resultados:', error);
    return res.status(500).json({
      error: 'Erro interno ao buscar resultados.'
    });
  }
};

