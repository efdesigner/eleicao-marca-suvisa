const db = require('./db');
const multiparty = require('multiparty');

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
    const form = new multiparty.Form();

    form.parse(req, (err, fields, files) => {
      if (err) {
        return res.status(400).json({ error: 'Erro ao processar arquivo' });
      }

      const file = files.file?.[0];
      if (!file) {
        return res.status(400).json({ error: 'Arquivo CSV é obrigatório.' });
      }

      const fs = require('fs');
      const content = fs.readFileSync(file.path, 'utf8');
      const lines = content.split('\n').filter(line => line.trim());
      
      // Remove header se existir
      const rgs = lines.slice(1).map(line => {
        const parts = line.split(',');
        return parts[0]?.trim();
      }).filter(rg => rg);

      if (rgs.length === 0) {
        return res.status(400).json({
          error: 'Nenhum RG válido encontrado no CSV.'
        });
      }

      const salt = process.env.APP_SALT || 'default-salt-change-me';
      
      rgs.forEach(rg => {
        const rgHash = db.hashRG(rg, salt);
        db.addToWhitelist(rgHash);
      });

      return res.status(200).json({
        success: true,
        message: `${rgs.length} RGs adicionados à whitelist.`,
        count: rgs.length
      });
    });
  } catch (error) {
    console.error('Erro ao fazer upload da whitelist:', error);
    return res.status(500).json({
      error: 'Erro interno ao processar whitelist.'
    });
  }
};

