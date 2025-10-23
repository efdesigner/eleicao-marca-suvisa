import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { uploadWhitelist, resetVoting, exportVotes, getResults } from '../services/api';
import type { ResultsResponse } from '../types';
import './AdminPage.css';

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [results, setResults] = useState<ResultsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchResults = async () => {
    try {
      const data = await getResults();
      setResults(data);
    } catch (err) {
      console.error('Erro ao carregar resultados:', err);
    }
  };

  useEffect(() => {
    if (authenticated) {
      fetchResults();
      const interval = setInterval(fetchResults, 5000);
      return () => clearInterval(interval);
    }
  }, [authenticated]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminKey.trim()) {
      setAuthenticated(true);
      setMessage(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setMessage(null);

    try {
      const result = await uploadWhitelist(file, adminKey);
      setMessage({ type: 'success', text: result.message });
      e.target.value = '';
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (clearWhitelist: boolean) => {
    const confirmText = clearWhitelist
      ? 'Tem certeza que deseja resetar a votação E limpar a whitelist?'
      : 'Tem certeza que deseja resetar a votação?';

    if (!confirm(confirmText)) return;

    setLoading(true);
    setMessage(null);

    try {
      const result = await resetVoting(adminKey, clearWhitelist);
      setMessage({ type: 'success', text: result.message });
      await fetchResults();
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async () => {
    setLoading(true);
    setMessage(null);

    try {
      const blob = await exportVotes(adminKey);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `votes-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      setMessage({ type: 'success', text: 'Votos exportados com sucesso!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="admin-page">
        <div className="container">
          <div className="admin-login card">
            <h1>Painel Administrativo</h1>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label htmlFor="adminKey">Senha de Administrador</label>
                <input
                  id="adminKey"
                  type="password"
                  className="input"
                  placeholder="Digite a senha"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  autoFocus
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary">
                Entrar
              </button>
            </form>
            <div className="mt-3 text-center">
              <Link to="/" className="btn btn-outline">
                Voltar à votação
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="admin-page">
      <div className="container">
        <header className="admin-header">
          <h1>Painel Administrativo</h1>
          <button
            onClick={() => setAuthenticated(false)}
            className="btn btn-outline btn-sm"
          >
            Sair
          </button>
        </header>

        {message && (
          <div className={`alert alert-${message.type}`}>
            {message.text}
          </div>
        )}

        {results && (
          <div className="admin-stats card">
            <h2>Estatísticas Gerais</h2>
            <div className="stats-grid">
              <div className="stat-item">
                <p className="stat-label">Total de Votos</p>
                <p className="stat-value">{results.total}</p>
              </div>
              <div className="stat-item">
                <p className="stat-label">Marca A</p>
                <p className="stat-value">{results.A} ({results.percentA.toFixed(1)}%)</p>
              </div>
              <div className="stat-item">
                <p className="stat-label">Marca B</p>
                <p className="stat-value">{results.B} ({results.percentB.toFixed(1)}%)</p>
              </div>
            </div>
          </div>
        )}

        <div className="admin-actions">
          <div className="action-card card">
            <h3>📋 Upload Whitelist</h3>
            <p>Envie um arquivo CSV com a coluna "rg" contendo os RGs elegíveis.</p>
            <input
              type="file"
              accept=".csv"
              onChange={handleFileUpload}
              disabled={loading}
              className="file-input"
            />
          </div>

          <div className="action-card card">
            <h3>🔄 Resetar Votação</h3>
            <p>Limpa todos os votos registrados.</p>
            <button
              onClick={() => handleReset(false)}
              disabled={loading}
              className="btn btn-danger"
            >
              Resetar Votos
            </button>
          </div>

          <div className="action-card card">
            <h3>🗑️ Resetar Tudo</h3>
            <p>Limpa votos e whitelist.</p>
            <button
              onClick={() => handleReset(true)}
              disabled={loading}
              className="btn btn-danger"
            >
              Resetar Votos + Whitelist
            </button>
          </div>

          <div className="action-card card">
            <h3>📥 Exportar Votos</h3>
            <p>Baixe um CSV com todos os votos (created_at, brand_id).</p>
            <button
              onClick={handleExport}
              disabled={loading}
              className="btn btn-secondary"
            >
              Exportar CSV
            </button>
          </div>
        </div>

        <div className="text-center mt-4">
          <Link to="/resultado" className="btn btn-outline">
            Ver Resultados
          </Link>
        </div>
      </div>
    </div>
  );
}

