// Sistema de "banco de dados" usando arquivos JSON
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = '/tmp/voting-data';
const BRANDS_FILE = path.join(DATA_DIR, 'brands.json');
const WHITELIST_FILE = path.join(DATA_DIR, 'whitelist.json');
const VOTES_FILE = path.join(DATA_DIR, 'votes.json');

// Garante que o diretório existe
function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Lê arquivo JSON
function readJSON(file, defaultValue = []) {
  ensureDataDir();
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, JSON.stringify(defaultValue, null, 2));
    return defaultValue;
  }
  try {
    const data = fs.readFileSync(file, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return defaultValue;
  }
}

// Escreve arquivo JSON
function writeJSON(file, data) {
  ensureDataDir();
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

// Hash de RG
function hashRG(rg, salt) {
  const normalized = rg.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  return crypto.createHash('sha256').update(salt + normalized).digest('hex');
}

// Inicializa marcas
function initBrands() {
  const brands = readJSON(BRANDS_FILE);
  if (brands.length === 0) {
    const defaultBrands = [
      { id: 'A', name: 'Marca A', imageUrl: '/img/marcaA.png' },
      { id: 'B', name: 'Marca B', imageUrl: '/img/marcaB.png' }
    ];
    writeJSON(BRANDS_FILE, defaultBrands);
    return defaultBrands;
  }
  return brands;
}

// Operações de banco
const db = {
  // Brands
  getBrands: () => {
    return initBrands();
  },

  // Whitelist
  getWhitelist: () => {
    return readJSON(WHITELIST_FILE);
  },

  addToWhitelist: (rgHash) => {
    const whitelist = readJSON(WHITELIST_FILE);
    if (!whitelist.find(item => item.rgHash === rgHash)) {
      whitelist.push({
        id: crypto.randomUUID(),
        rgHash,
        createdAt: new Date().toISOString()
      });
      writeJSON(WHITELIST_FILE, whitelist);
    }
  },

  isInWhitelist: (rgHash) => {
    const whitelist = readJSON(WHITELIST_FILE);
    return whitelist.some(item => item.rgHash === rgHash);
  },

  clearWhitelist: () => {
    writeJSON(WHITELIST_FILE, []);
  },

  // Votes
  getVotes: () => {
    return readJSON(VOTES_FILE);
  },

  hasVoted: (rgHash) => {
    const votes = readJSON(VOTES_FILE);
    return votes.some(vote => vote.rgHash === rgHash);
  },

  addVote: (rgHash, brandId) => {
    const votes = readJSON(VOTES_FILE);
    
    // Verifica duplicata
    if (votes.some(vote => vote.rgHash === rgHash)) {
      throw new Error('RG já votou');
    }

    votes.push({
      id: crypto.randomUUID(),
      rgHash,
      brandId,
      createdAt: new Date().toISOString()
    });
    
    writeJSON(VOTES_FILE, votes);
  },

  getResults: () => {
    const votes = readJSON(VOTES_FILE);
    const brandA = votes.filter(v => v.brandId === 'A').length;
    const brandB = votes.filter(v => v.brandId === 'B').length;
    const total = votes.length;
    
    return {
      A: brandA,
      B: brandB,
      total,
      percentA: total > 0 ? (brandA / total) * 100 : 0,
      percentB: total > 0 ? (brandB / total) * 100 : 0
    };
  },

  clearVotes: () => {
    writeJSON(VOTES_FILE, []);
  },

  // Utils
  hashRG
};

module.exports = db;

